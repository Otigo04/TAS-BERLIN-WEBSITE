import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // 90 nur für den Hero-Zoom, sonst Standard 75
    qualities: [75, 90],
  },
};

export default nextConfig;
