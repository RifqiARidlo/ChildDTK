import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Konten dan tabel WHO dibaca dari disk, jadi harus ikut ke bundel serverless.
  outputFileTracingIncludes: {
    "/**": ["./content/**/*.json", "./data/who/csv/*.csv"],
  },
};

export default nextConfig;
