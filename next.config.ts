import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Next.js writes an AGENTS.md into the project unless both of these are off
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default nextConfig;
