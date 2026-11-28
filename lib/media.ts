import type { MemoryMedia } from "@/content/site";

export function memoryDate(date: string) {
  const value = new Date(`${date}T12:00:00Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(value.getTime())) return date;
  return new Intl.DateTimeFormat("en", { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" }).format(value);
}

export function localMedia(items: MemoryMedia[]) {
  const ids = new Set<string>();
  return items.filter((item) => {
    const prefix = item.type === "photo" ? "/media/photos/" : "/media/videos/";
    if (!item.id || ids.has(item.id) || !item.src.startsWith(prefix) || item.src.includes("..")) return false;
    ids.add(item.id);
    return true;
  });
}
