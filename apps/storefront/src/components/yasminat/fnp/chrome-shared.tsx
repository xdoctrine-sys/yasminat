'use client';
// Pieces shared by the FNP header, footer and tab bar.
import {useParams, usePathname} from 'next/navigation';
import {useYasminat} from '../Provider';

export {orderCategories, type FnpCategory} from './model';

export const WHATSAPP = process.env.NEXT_PUBLIC_YASMINAT_WHATSAPP?.replace(/\D/g, '') || '';

export function Brand({dark = false}: {dark?: boolean}) {
  const {language, tr} = useYasminat();
  const src = `/yasminat/fnp/yasminat-bloom-${language}${dark ? '-footer' : ''}.png`;
  return <img src={src} alt={tr('ياسمينات', 'Yasminat')} className="fnp-bloom-img" width={language === 'ar' ? 916 : 935} height={language === 'ar' ? 354 : 428} />;
}

export function useSection() {
  const pathname = usePathname(), params = useParams();
  const path = pathname.replace(new RegExp(`^/${params.locale}(?=/|$)`), '') || '/';
  if (path === '/') return 'home';
  if (path.startsWith('/cart') || path.startsWith('/checkout')) return 'cart';
  if (path.startsWith('/favorites')) return 'favorites';
  if (/^\/(user|account|login|register|forgot-password|reset-password)/.test(path)) return 'account';
  return 'categories';
}

/** Active top-level category handle when browsing /categories/<handle>. */
export function useActiveCategoryHandle() {
  const pathname = usePathname(), params = useParams();
  return pathname.match(new RegExp(`^/${params.locale}/categories/([^/?#]+)`))?.[1];
}
