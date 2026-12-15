/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  output: "standalone",
  // In the hosted setup the proxy sends everything except a few API paths to
  // this app, so forward /products to the API container server-side.
  async rewrites() {
    return [
      {
        source: "/products",
        destination: `${process.env.API_INTERNAL_URL || "http://prodapt-api:8000"}/products`,
      },
    ];
  },
};

module.exports = nextConfig;
