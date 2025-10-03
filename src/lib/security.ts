export interface SecurityConfig {
  securityHeaders: Array<{
    key: string;
    value: string;
  }>;
  csp: {
    directives: Record<string, string[]>;
  };
}

export const frontendSecurityConfig: SecurityConfig = {
  securityHeaders: [
    {
      key: 'X-Content-Type-Options',
      value: 'nosniff',
    },
    {
      key: 'X-Frame-Options',
      value: 'DENY',
    },
    {
      key: 'X-XSS-Protection',
      value: '1; mode=block',
    },
    {
      key: 'Referrer-Policy',
      value: 'strict-origin-when-cross-origin',
    },
    {
      key: 'Permissions-Policy',
      value: 'camera=(), microphone=(), geolocation=()',
    },
  ],
  csp: {
    directives: {
      'default-src': ["'self'"],
      'script-src': [
        "'self'",
        "'unsafe-inline'",
        "'unsafe-eval'",
        'https://www.googletagmanager.com',
        'https://www.google-analytics.com',
        'https://vercel.live',
        'https://va.vercel-scripts.com',
      ],
      'style-src': [
        "'self'",
        "'unsafe-inline'",
        'https://fonts.googleapis.com',
      ],
      'img-src': [
        "'self'",
        'data:',
        'blob:',
        'https://images.unsplash.com',
        'https://static.videezy.com',
        'https://storage.googleapis.com',
        'https://www.googleapis.com',
        'https://youtube-script-crew-backend-qmkk5wkaea-uc.a.run.app',
        'https://project-soul-448918.web.app',
        'https://ai-soul-studio-backend-367279648644.us-central1.run.app',
        'https://ai-soul-studio.vercel.app',
        'https://project-soul-448918.firebasestorage.app',
        'https://apitest.myfatoorah.com',
      ],
      'font-src': [
        "'self'",
        'https://fonts.gstatic.com',
      ],
      'connect-src': [
        "'self'",
        'https://api.openai.com',
        'https://generativelanguage.googleapis.com',
        'https://youtube-script-crew-backend-qmkk5wkaea-uc.a.run.app',
        'https://ai-soul-studio-backend-367279648644.us-central1.run.app',
        'https://vercel.live',
        'wss://ws.vercel.live',
        'https://uxpmwlmryyvfwerimqcf.supabase.co',
        'wss://uxpmwlmryyvfwerimqcf.supabase.co',
        'http://127.0.0.1:8001',
        'http://localhost:8001',
        'ws://127.0.0.1:8001',
        'ws://localhost:8001',
      ],
      'media-src': [
        "'self'",
        'blob:',
        'data:',
      ],
      'object-src': ["'none'"],
      'base-uri': ["'self'"],
      'form-action': ["'self'"],
      'frame-ancestors': ["'none'"],
    },
  },
};