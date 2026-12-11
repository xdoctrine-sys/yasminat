import type { MetadataRoute } from 'next';

// App icons from the Gemini maquette (logo 01 · Floraison Jasmin, monogramme « ي »).
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: process.env.NEXT_PUBLIC_SITE_NAME || 'Yasminat',
    short_name: 'Yasminat',
    start_url: '/',
    display: 'standalone',
    background_color: '#F7F3EA',
    theme_color: '#1F4D36',
    icons: [
      { src: '/app-icons/ar/favicon-64.png', sizes: '64x64', type: 'image/png' },
      { src: '/app-icons/ar/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
      { src: '/app-icons/app-icon-01-bloom-ar-dark-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/app-icons/app-icon-01-bloom-ar-light-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
    ]
  };
}
