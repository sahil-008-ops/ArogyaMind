/** @type {import('next').NextConfig} */
const nextConfig = {
  serverExternalPackages: ["@react-pdf/renderer"],
  images: {
    domains: [],
  },
};

module.exports = nextConfig;
