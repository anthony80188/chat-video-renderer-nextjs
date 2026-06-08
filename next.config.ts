import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ['remotion', '@remotion/player', '@remotion/cli'],
};

export default nextConfig;
