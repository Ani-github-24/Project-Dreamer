import type { NextConfig } from 'next';

const isGithubPages = process.env.GITHUB_PAGES === 'true';
const basePath = process.env.GITHUB_PAGES_BASE_PATH ?? '/Project-Dreamer';

const nextConfig: NextConfig = {
  ...(isGithubPages
    ? {
        output: 'export',
        trailingSlash: true,
        basePath,
        assetPrefix: `${basePath}/`,
        images: {
          unoptimized: true,
        },
      }
    : {}),
};

export default nextConfig;
