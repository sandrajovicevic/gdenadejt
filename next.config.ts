import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [{ source: "/", destination: "/sr", permanent: false }];
  },
};

export default nextConfig;
