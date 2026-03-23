/** @type {import('next').NextConfig} */
const nextConfig = {
  // 配置允许的图片域名
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },
}

module.exports = nextConfig
