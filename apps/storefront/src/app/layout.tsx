import type { Metadata } from 'next';
import {yasLanguage} from '@/components/yasminat/server';
import {YasminatProvider} from '@/components/yasminat/Provider';
import './storefront.css';

import { Toaster } from '@medusajs/ui';
import Head from 'next/head';

import { retrieveCart } from '@/lib/data/cart';

import { Providers } from './providers';



export async function generateMetadata(): Promise<Metadata> {
  // Favicon follows the site language: « ي » for Arabic, « Y » for English.
  const icons = `/app-icons/${await yasLanguage()}`;

  return {
    ...metadata,
    icons: {
      icon: [
        { url: `${icons}/favicon-32.png`, sizes: '32x32', type: 'image/png' },
        { url: `${icons}/favicon-64.png`, sizes: '64x64', type: 'image/png' }
      ],
      apple: { url: `${icons}/apple-touch-icon.png`, sizes: '180x180', type: 'image/png' }
    }
  };
}

const metadata: Metadata = {
  title: {
    template: `%s | ${
      process.env.NEXT_PUBLIC_SITE_NAME || 'Yasminat'
    }`,
    default: process.env.NEXT_PUBLIC_SITE_NAME || 'Yasminat'
  },
  description:
    process.env.NEXT_PUBLIC_SITE_DESCRIPTION || 'Yasminat',
  metadataBase: new URL(process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000')
};

export default async function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cart = await retrieveCart();

  // Language from `?lang=` or the visitor cookie (see components/yasminat/server.ts)
  const htmlLang = await yasLanguage();

  return (
    <html
      lang={htmlLang}
      dir={htmlLang === 'ar' ? 'rtl' : 'ltr'}
      className=""
    >
      <Head>
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="dns-prefetch"
          href="https://fonts.gstatic.com"
        />
        <link
          rel="preconnect"
          href="https://fonts.googleapis.com"
          crossOrigin="anonymous"
        />
        <link
          rel="dns-prefetch"
          href="https://fonts.googleapis.com"
        />
        <link
          rel="preconnect"
          href="https://i.imgur.com"
          crossOrigin="anonymous"
        />
        <link
          rel="dns-prefetch"
          href="https://i.imgur.com"
        />
        {/* Image origins for faster LCP */}
        <link
          rel="preconnect"
          href="https://medusa-public-images.s3.eu-west-1.amazonaws.com"
          crossOrigin="anonymous"
        />
        <link
          rel="dns-prefetch"
          href="https://medusa-public-images.s3.eu-west-1.amazonaws.com"
        />
        <link
          rel="preconnect"
          href="https://mercur-connect.s3.eu-central-1.amazonaws.com"
          crossOrigin="anonymous"
        />
        <link
          rel="dns-prefetch"
          href="https://mercur-connect.s3.eu-central-1.amazonaws.com"
        />
        <link
          rel="preconnect"
          href="https://s3.eu-central-1.amazonaws.com"
          crossOrigin="anonymous"
        />
        <link
          rel="dns-prefetch"
          href="https://s3.eu-central-1.amazonaws.com"
        />
        <link
          rel="preconnect"
          href="https://api.mercurjs.com"
          crossOrigin="anonymous"
        />
        <link
          rel="dns-prefetch"
          href="https://api.mercurjs.com"
        />
      </Head>
      <body className={`yasminat-site relative bg-primary text-secondary antialiased`}>
        <YasminatProvider initialLanguage={htmlLang}>
          <Providers cart={cart}>{children}</Providers>
          <Toaster position="top-right" />
        </YasminatProvider>
      </body>
    </html>
  );
}
