/**
 * Two build modes:
 *  - Normal (npm run dev / npm run build + npm start): full Next.js server.
 *  - GitHub Pages (STATIC_EXPORT=1): static files in ./out.
 *    BASE_PATH is set to "/<repo-name>" by the deploy workflow for project pages.
 */
const isStatic = process.env.STATIC_EXPORT === '1';
const basePath = process.env.BASE_PATH || '';

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  trailingSlash: true,
  ...(isStatic ? { output: 'export' } : {}),
  basePath,
  assetPrefix: basePath || undefined,
  images: { unoptimized: true },
};

export default nextConfig;
