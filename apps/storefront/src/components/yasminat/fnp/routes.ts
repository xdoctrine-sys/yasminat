// Screens whose page content is already ported to the Gemini "FNP" template.
// Every other storefront page still gets the FNP header/footer (see FnpShell), with
// its content kept in the approved-design wrapper until it is ported too.
const stripLocale = (pathname: string, locale: string) =>
  pathname.replace(new RegExp(`^/${locale}(?=/|$)`), '').replace(/\/$/, '') || '/';

const PORTED = [/^\/$/, /^\/products\/[^/]+$/, /^\/departments$/, /^\/categories(\/[^/]+)?$/, /^\/collections\/[^/]+$/, /^\/favorites$/, /^\/cart$/];

export function isFnpRoute(pathname: string, locale: string) {
  const path = stripLocale(pathname, locale);
  return PORTED.some(re => re.test(path));
}

/** Pages rendered inside the shared FNP chrome (all but checkout, which keeps its minimal header). */
export function usesFnpChrome(pathname: string, locale: string) {
  return !stripLocale(pathname, locale).startsWith('/checkout');
}
