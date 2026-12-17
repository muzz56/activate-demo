/** The canonical address, for metadata, the sitemap and social cards. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'https://nimbus-activate.vercel.app')).replace(/\/$/, '');
export const SITE_NAME = 'Nimbus Activate (demo)';

/** Page-level openGraph replaces the root one, so pages that set it repeat the share image. */
export const OG_IMAGE = { url: '/og-image.png', width: 1200, height: 630, alt: 'Nimbus Mobile prepaid: plans, phones and your account' };
