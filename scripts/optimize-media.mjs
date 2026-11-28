import { readdir, mkdir, stat, rename, writeFile, mkdtemp, rm } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import os from "node:os";
import { spawn } from "node:child_process";
import sharp from "sharp";
import ffmpeg from "ffmpeg-static";
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { draco, dedup, prune } from "@gltf-transform/functions";
import draco3d from "draco3dgltf";

const root = fileURLToPath(new URL("../public/media/", import.meta.url));
const publicRoot = fileURLToPath(new URL("../public/", import.meta.url));
const MAX_VIDEO_BYTES = 2_500_000;
const manifest = [];

async function files(directory) {
  const entries = await readdir(directory, { withFileTypes: true }).catch((error) => { if (error.code === "ENOENT") return []; throw error; });
  const nested = await Promise.all(entries.filter((entry) => !entry.name.startsWith(".") && entry.name !== "optimized").map(async (entry) => entry.isDirectory() ? files(path.join(directory, entry.name)) : [path.join(directory, entry.name)]));
  return nested.flat();
}

function run(binary, args, allowFailure = false) {
  return new Promise((resolve, reject) => {
    const process = spawn(binary, args, { stdio: ["ignore", "ignore", "pipe"] });
    let stderr = "";
    process.stderr.on("data", (data) => { stderr = (stderr + data).slice(-15000); });
    process.on("error", reject);
    process.on("close", (code) => code === 0 || allowFailure ? resolve(stderr) : reject(new Error(stderr || `${binary} exited ${code}`)));
  });
}

function publicUrl(file) { return `/${path.relative(publicRoot, file).split(path.sep).join("/")}`; }
async function record(input, output) {
  const before = (await stat(input)).size, after = (await stat(output)).size;
  manifest.push({ original: publicUrl(input), optimized: publicUrl(output), before, after });
  console.log(`${publicUrl(output)}: ${(before / 1024).toFixed(0)} → ${(after / 1024).toFixed(0)} KB`);
}

async function image(input) {
  const relative = path.relative(path.join(root, "photos"), input);
  const output = path.join(root, "photos", "optimized", `${relative.replace(/\.[^.]+$/, "")}-${path.extname(input).slice(1).toLowerCase()}.webp`);
  await mkdir(path.dirname(output), { recursive: true });
  const temp = `${output}.tmp`;
  await sharp(input).rotate().resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true }).webp({ quality: 78, effort: 5 }).toFile(temp);
  await rename(temp, output); await record(input, output);
}

async function video(input) {
  if (!ffmpeg) throw new Error("FFmpeg is unavailable on this platform.");
  const metadata = await run(ffmpeg, ["-hide_banner", "-i", input], true);
  const match = metadata.match(/Duration: (\d+):(\d+):(\d+(?:\.\d+)?)/);
  if (!match) throw new Error(`Cannot read video duration: ${input}`);
  const duration = Number(match[1]) * 3600 + Number(match[2]) * 60 + Number(match[3]);
  const bitrate = Math.min(1_600_000, Math.floor(MAX_VIDEO_BYTES * 0.85 * 8 / duration - 64_000));
  if (!Number.isFinite(bitrate) || bitrate < 50_000) throw new Error(`Shorten ${input} to fit a 2.5 MB mobile clip without destroying quality.`);
  const relative = path.relative(path.join(root, "videos"), input);
  const output = path.join(root, "videos", "optimized", `${relative.replace(/\.[^.]+$/, "")}-${path.extname(input).slice(1).toLowerCase()}.mp4`);
  await mkdir(path.dirname(output), { recursive: true });
  const work = await mkdtemp(path.join(os.tmpdir(), "masaya-video-"));
  const temp = path.join(work, "output.mp4");
  const common = ["-y", "-hide_banner", "-loglevel", "error", "-i", input, "-map", "0:v:0", "-vf", "scale=w='min(720,iw)':h='min(720,ih)':force_original_aspect_ratio=decrease:force_divisible_by=2,fps=24", "-c:v", "libx264", "-preset", "medium", "-b:v", String(bitrate), "-pix_fmt", "yuv420p", "-threads", "2", "-passlogfile", path.join(work, "pass")];
  try {
    await run(ffmpeg, [...common, "-pass", "1", "-an", "-f", "null", "-"]);
    await run(ffmpeg, [...common, "-pass", "2", "-map", "0:a?", "-c:a", "aac", "-b:a", "64k", "-movflags", "+faststart", temp]);
    if ((await stat(temp)).size > MAX_VIDEO_BYTES) throw new Error(`${input} still exceeds 2.5 MB; use a shorter clip.`);
    await rename(temp, output); await record(input, output);
  } finally { await rm(work, { recursive: true, force: true }); }
}

async function model(input) {
  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
    "draco3d.encoder": await draco3d.createEncoderModule(),
    "draco3d.decoder": await draco3d.createDecoderModule(),
  });
  const relative = path.relative(path.join(root, "models"), input);
  const output = path.join(root, "models", "optimized", `${relative.replace(/\.[^.]+$/, "")}-${path.extname(input).slice(1).toLowerCase()}.glb`);
  await mkdir(path.dirname(output), { recursive: true });
  const document = await io.read(input);
  await document.transform(dedup(), prune(), draco({ method: "edgebreaker" }));
  await io.write(`${output}.tmp.glb`, document); await rename(`${output}.tmp.glb`, output); await record(input, output);
}

async function audio(input) {
  if (!ffmpeg) throw new Error("FFmpeg is unavailable on this platform.");
  const output = input.replace(/\.wav$/i, ".m4a");
  const temporary = `${output}.tmp.m4a`;
  await run(ffmpeg, ["-y", "-hide_banner", "-loglevel", "error", "-i", input, "-c:a", "aac", "-b:a", "64k", "-ac", "1", "-movflags", "+faststart", temporary]);
  await rename(temporary, output); await record(input, output);
}

let errors = 0;
const tasks = [
  ...(await files(path.join(root, "photos"))).filter((file) => /\.(jpe?g|png|webp|avif|tiff?)$/i.test(file)).map((file) => [image, file]),
  ...(await files(path.join(root, "videos"))).filter((file) => /\.(mp4|mov|webm|m4v)$/i.test(file)).map((file) => [video, file]),
  ...(await files(path.join(root, "models"))).filter((file) => /\.(gltf|glb)$/i.test(file)).map((file) => [model, file]),
];
for (const file of await files(path.join(publicRoot, "audio"))) if (/\.wav$/i.test(file) && (await stat(file)).size > 128_000) tasks.push([audio, file]);
for (const [optimize, file] of tasks) {
  try { await optimize(file); } catch (error) { errors++; console.error(`${publicUrl(file)}: ${error.message}`); }
}
if (tasks.length) {
  await mkdir(root, { recursive: true });
  await writeFile(path.join(root, "optimized-manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
  console.log("Originals preserved. Use the optimized URLs from public/media/optimized-manifest.json in content/site.ts.");
} else console.log("No uploaded photos, videos, or models to optimize. The procedural scenes need no model downloads.");
if (errors) process.exitCode = 1;
