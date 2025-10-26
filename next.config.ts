import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  webpack: (config) => {
    config.externals.push({
      knex: "commonjs knex", // impede que o Next tente empacotar o Knex
    });
    return config;
  },
};

export default nextConfig;
