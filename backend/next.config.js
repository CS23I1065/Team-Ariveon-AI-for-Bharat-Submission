/** @type {import('next').NextConfig} */
const nextConfig = {
  // Moved out of experimental
  serverExternalPackages: ['@google/generative-ai'],
  
  env: {
    CUSTOM_KEY: process.env.CUSTOM_KEY,
  },
};

module.exports = nextConfig;