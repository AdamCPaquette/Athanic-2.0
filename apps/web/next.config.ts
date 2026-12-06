import path from "node:path";
import type { NextConfig } from "next";

const config: NextConfig = {
  // A self-contained server for the container image, traced from the workspace root so the
  // workspace packages it uses are included.
  output: "standalone",
  outputFileTracingRoot: path.join(import.meta.dirname, "../.."),
  // The platform package is TypeScript source, not a build.
  transpilePackages: ["@athanic/platform"],
  poweredByHeader: false,
};

export default config;
