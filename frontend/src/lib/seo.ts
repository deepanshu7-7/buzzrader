import type { Metadata } from 'next';

const rawSiteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : 'https://bizradar.in');

export const SITE_URL = rawSiteUrl.replace(/\/$/, '');
export const SITE_NAME = 'bizradar';
export const DEFAULT_TITLE = 'bizradar';
export const DEFAULT_DESCRIPTION =
  'Manage your business. Monitor your market. Find your next opportunity. Multi-tenant SaaS platform for Indian contractors, retailers, wholesalers, interior designers, and manufacturers with GST invoicing, CRM, competitor price tracking, and government tender radar.';

export const DEFAULT_KEYWORDS = [
  'bizradar',
  'BizRadar',
  'business management software India',
  'market intelligence platform',
  'GST billing and invoicing software',
  'government tender monitoring India',
  'CPWD GeM tender alerts',
  'competitor price monitoring',
  'multi-tenant SaaS ERP India',
  'CRM and inventory management',
  'construction contractor software India',
  'electrical shop billing software',
];

interface PageSeoOptions {
  title: string;
  description: string;
  path: string;
  keywords?: string[];
  noIndex?: boolean;
  absoluteTitle?: boolean;
}

/**
 * Build consistent Next.js Metadata for public and auth routes.
 */
export function buildPageMetadata({
  title,
  description,
  path,
  keywords = [],
  noIndex = false,
  absoluteTitle = false,
}: PageSeoOptions): Metadata {
  const canonicalUrl = `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;
  const resolvedTitle = absoluteTitle ? { absolute: title } : title;

  return {
    title: resolvedTitle,
    description,
    keywords: keywords.length > 0 ? [...DEFAULT_KEYWORDS, ...keywords] : DEFAULT_KEYWORDS,
    alternates: {
      canonical: path,
    },
    openGraph: {
      type: 'website',
      locale: 'en_IN',
      url: canonicalUrl,
      siteName: SITE_NAME,
      title: absoluteTitle ? title : `${title} | ${SITE_NAME}`,
      description,
      images: [
        {
          url: '/og-image.png',
          width: 1200,
          height: 630,
          alt: 'bizradar — Business Management & Market Intelligence Platform',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: absoluteTitle ? title : `${title} | ${SITE_NAME}`,
      description,
      images: ['/og-image.png'],
    },
    robots: noIndex
      ? {
          index: false,
          follow: false,
          nocache: true,
        }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            'max-video-preview': -1,
            'max-image-preview': 'large',
            'max-snippet': -1,
          },
        },
  };
}
