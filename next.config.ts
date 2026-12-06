import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["knex", "sqlite3"],
  webpack: (config) => {
    config.externals.push({
      knex: "commonjs knex",
      sqlite3: "commonjs sqlite3",
    });
    return config;
  },
};

export default nextConfig;
