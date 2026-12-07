// Screens already ported to the Gemini "FNP" template. They render their own chrome,
// so the approved frame, header and footer step aside there.
// Set NEXT_PUBLIC_YASMINAT_FNP=off to fall back to the approved design everywhere.
export const FNP_ENABLED = process.env.NEXT_PUBLIC_YASMINAT_FNP !== 'off';

export function isFnpRoute(pathname: string, locale: string) {
  if (!FNP_ENABLED) return false;
  const path = pathname.replace(new RegExp(`^/${locale}(?=/|$)`), '').replace(/\/$/, '') || '/';
  return path === '/' || /^\/products\/[^/]+$/.test(path);
}
