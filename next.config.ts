import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keep native/server-only packages out of the serverless bundle.
  // mongodb-memory-server is a dev-only fallback and must never be bundled.
  serverExternalPackages: ["mongoose", "mongodb-memory-server"],
};

export default nextConfig;
