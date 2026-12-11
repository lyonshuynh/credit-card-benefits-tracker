// Static export for GitHub Pages. Set NEXT_PUBLIC_BASE_PATH to "/<repo-name>" for project pages
// (the deploy workflow does this automatically); leave it empty for a custom domain or local dev.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
