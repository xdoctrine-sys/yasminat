import { withLanguage } from "./language"

// The site is bilingual (Arabic default, English) and served under a country prefix
// (/qa/...). Arabic is the plain URL, English the same URL with `?lang=en`
// (see middleware.ts), so both languages are crawlable and get hreflang links.
export const SITE_LANGUAGES = ["ar", "en"] as const
export type SiteLanguage = (typeof SITE_LANGUAGES)[number]

const DEFAULT_REGION = process.env.NEXT_PUBLIC_DEFAULT_REGION || "qa"

// Requests without a country prefix are 307-redirected by the middleware, so
// x-default must point at a prefixed URL that returns 200.
export const resolveXDefaultLocale = (locales: string[]): string =>
  locales.includes(DEFAULT_REGION) ? DEFAULT_REGION : locales[0] || DEFAULT_REGION

export const getStorefrontLocales = (
  regions: { countries?: { iso_2?: string | null }[] | null }[] | null
): string[] =>
  Array.from(
    new Set(
      (regions || []).flatMap(
        (r) => r.countries?.map((c) => c.iso_2).filter(Boolean) || []
      )
    )
  ) as string[]

/** Canonical URL of this page in this language + every country/language alternate. */
export const buildHreflangAlternates = ({
  baseUrl,
  path,
  locale,
  locales,
  language,
}: {
  baseUrl: string
  // Path after the locale segment, starting with "/" (empty string for home).
  path: string
  locale: string
  locales: string[]
  language: SiteLanguage
}): { canonical: string; languages: Record<string, string> } => {
  const base = baseUrl.replace(/\/+$/, "")
  const list = locales.length ? locales : [locale]
  const url = (code: string, lang: SiteLanguage) => withLanguage(`${base}/${code}${path}`, lang)

  const languages: Record<string, string> = {}
  for (const code of list)
    for (const lang of SITE_LANGUAGES) languages[`${lang}-${code.toUpperCase()}`] = url(code, lang)
  languages["x-default"] = url(resolveXDefaultLocale(list), "ar")

  return { canonical: url(locale, language), languages }
}
