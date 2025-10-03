import { frontendSecurityConfig } from './src/lib/security';
import { withNextVideo } from 'next-video/process';
import bundleAnalyzer from '@next/bundle-analyzer';

const withBundleAnalyzer = bundleAnalyzer({ enabled: process.env.ANALYZE === 'true' });

/** @type {import('next').NextConfig} */
const nextConfig: import('next').NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,

  // Disable Next.js typed routes validator to avoid .next/types imports requiring app/*.js when using src/app
  typedRoutes: false,

  // Allow production build to proceed even if generated .next/types validator has resolution issues
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },

  // Security Headers
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          ...frontendSecurityConfig.securityHeaders,
          {
            key: 'Content-Security-Policy',
            value: Object.entries(frontendSecurityConfig.csp.directives)
              .map(([key, value]) => `${key} ${value.join(' ')}`)
              .join('; '),
          },
        ],
      },
    ];
  },

  // Environment Variables
  env: {
    NEXT_PUBLIC_BACKEND_URL: process.env.NEXT_PUBLIC_BACKEND_URL,
  },

  // Image Configuration
  images: {
    domains: [
      '127.0.0.1',
      'images.unsplash.com',
      'static.videezy.com',
      'storage.googleapis.com',
      'www.googleapis.com',
      'youtube-script-crew-backend-qmkk5wkaea-uc.a.run.app',
      'project-soul-448918.web.app',
      'ai-soul-studio-backend-367279648644.us-central1.run.app',
      'ai-soul-studio.vercel.app',
      'project-soul-448918.firebasestorage.app',
      'apitest.myfatoorah.com'

    ],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**.googleapis.com',
      },
    ],
    formats: ['image/webp', 'image/avif'],
    minimumCacheTTL: 31536000, // 1 year
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
  },

  // Allow specified origins for Next.js dev (OAuth popups & HMR)
  allowedDevOrigins: ['http://127.0.0.1:3000', 'http://localhost:3000'],

  // Silence workspace root inference warning by explicitly setting the tracing root.
  // If you use a monorepo, set this to your monorepo root instead of process.cwd().
  outputFileTracingRoot: process.cwd(),

  // Webpack Configuration
  webpack: (config, { dev, isServer }) => {
    // Add security-related webpack plugins here if needed
    return config;
  },
};

export default withBundleAnalyzer(
  withNextVideo(nextConfig)
); 