/** @type {import('next').NextConfig} */
export default {
  async redirects() {
    return [
      {
        source: '/research',
        destination: '/academic',
        permanent: true,
      },
      {
        source: '/companies',
        destination: '/experience',
        permanent: true,
      },
    ]
  },
  images: {
    dangerouslyAllowSVG: true,
    contentDispositionType: 'attachment',
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'd3lkc3n5th01x7.cloudfront.net',
        port: '',
      },
      {
        protocol: 'https',
        hostname: 'i.imgur.com',
        port: '',
      },
      {
        protocol: 'https',
        hostname: 'substackcdn.com',
        port: '',
      },
    ],
  },
}
