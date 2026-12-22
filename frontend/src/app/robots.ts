import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/seo';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/about', '/features', '/pricing', '/contact', '/privacy', '/terms'],
        disallow: [
          '/dashboard',
          '/crm',
          '/products',
          '/projects',
          '/quotations',
          '/invoices',
          '/expenses',
          '/inventory',
          '/market-intel',
          '/opportunities',
          '/team',
          '/settings',
          '/onboarding',
          '/login',
          '/register',
          '/forgot-password',
          '/reset-password',
          '/api/',
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
