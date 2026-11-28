import type { NextConfig } from "next";

const config: NextConfig = {
  images: {
    formats: ["image/webp", "image/avif"],
    deviceSizes: [375, 640, 750, 828, 1080, 1600],
    imageSizes: [64, 96, 128, 256, 384],
    qualities: [60, 75, 85],
  },
};

export default config;
