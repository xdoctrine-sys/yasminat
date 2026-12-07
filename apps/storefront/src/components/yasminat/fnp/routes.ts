// Screens whose page content is already ported to the Gemini "FNP" template.
// Every other storefront page still gets the FNP header/footer (see FnpShell), with
// its content kept in the approved-design wrapper until it is ported too.
// Set NEXT_PUBLIC_YASMINAT_FNP=off to fall back to the approved design everywhere.
export const FNP_ENABLED = process.env.NEXT_PUBLIC_YASMINAT_FNP !== 'off';

const stripLocale = (pathname: string, locale: string) =>
  pathname.replace(new RegExp(`^/${locale}(?=/|$)`), '').replace(/\/$/, '') || '/';

export function isFnpRoute(pathname: string, locale: string) {
  if (!FNP_ENABLED) return false;
  const path = stripLocale(pathname, locale);
  return path === '/' || /^\/products\/[^/]+$/.test(path);
}

/** Pages rendered inside the shared FNP chrome (all but checkout, which keeps its minimal header). */
export function usesFnpChrome(pathname: string, locale: string) {
  return FNP_ENABLED && !stripLocale(pathname, locale).startsWith('/checkout');
}
