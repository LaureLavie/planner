import type { NextConfig } from "next";

const repoName = process.env.GITHUB_PAGES === "true" ? "/planner" : "";

const nextConfig: NextConfig = {
  output: "export",
  basePath: repoName,
  assetPrefix: repoName ? `${repoName}/` : undefined,
  images: {
    unoptimized: true,
  },
};

export default nextConfig;