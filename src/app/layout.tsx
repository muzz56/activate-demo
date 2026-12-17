import type { Metadata, Viewport } from 'next';
import { Instrument_Sans, Schibsted_Grotesk } from 'next/font/google';
import { Header, TestModeRibbon } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { DemoControls } from '@/components/DemoControls';
import { Providers, SkipLink } from '@/components/Providers';
import { OG_IMAGE, SITE_NAME, SITE_URL } from '@/lib/site';
import './globals.css';

const display = Schibsted_Grotesk({ subsets: ['latin'], variable: '--font-schibsted', display: 'swap' });
const text = Instrument_Sans({ subsets: ['latin'], variable: '--font-instrument', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: 'Prepaid plans, phones and your account · Nimbus Mobile (demo)', template: `%s · ${SITE_NAME}` },
  description: 'Activate is a demo of a prepaid carrier’s sign-up, account and phone upgrade journeys, for Nimbus Mobile, a fictional brand. Built with Next.js on a live GraphQL API.',
  applicationName: SITE_NAME,
  icons: { icon: '/favicon.svg', apple: '/apple-touch-icon.png' },
  openGraph: { type: 'website', siteName: SITE_NAME, images: [OG_IMAGE] },
  twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#151312' },
    { media: '(prefers-color-scheme: light)', color: '#F8F5F2' },
  ],
};

/** Sets the theme before first paint, so there is no flash. */
const themeScript = `(function(){var t;try{t=localStorage.getItem('nimbus-theme')}catch(e){}if(t!=='light'&&t!=='dark')t=matchMedia('(prefers-color-scheme: light)').matches?'light':'dark';document.documentElement.dataset.theme=t})()`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${text.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <SkipLink />
        <Providers />
        <div className="flex min-h-screen flex-col">
          <TestModeRibbon />
          <Header />
          <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
            {children}
          </main>
          <Footer />
          <DemoControls />
        </div>
      </body>
    </html>
  );
}
