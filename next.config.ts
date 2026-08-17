import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "plus.unsplash.com" },
      { protocol: "https", hostname: "*.cloudinary.com" },
    ],
  },
  // Keep WASM/font-heavy libraries external to the server bundle so they load
  // from node_modules at runtime (required for PGlite's embedded Postgres).
  serverExternalPackages: ["@electric-sql/pglite", "pdfkit", "postgres"],
};

export default nextConfig;
