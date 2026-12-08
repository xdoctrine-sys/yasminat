import "server-only"
import { HttpTypes } from "@medusajs/types"
import { Metadata } from "next"
import { headers } from "next/headers"

import { yasLanguage } from "@/components/yasminat/server"
import { localDescription, localName, sellerName, toFnpOffer } from "@/components/yasminat/fnp/model"
import { listRegions } from "@/lib/data/regions"
import { getBuyboxWinner, getVariantOffers, rankOffers, type StoreOffer } from "@/lib/helpers/buybox"
import { buildHreflangAlternates, getStorefrontLocales, type SiteLanguage } from "@/lib/helpers/hreflang"
import { guideSummary, resolveGuide } from "@/lib/helpers/product-guide"

const SITE = { ar: "ياسمينات", en: "Yasminat" }

/** What every page's metadata needs: absolute base URL, current language, storefront countries. */
export type SeoContext = { baseUrl: string; locale: string; language: SiteLanguage; locales: string[] }

export async function seoContext(locale: string): Promise<SeoContext> {
  const h = await headers()
  const baseUrl = (process.env.NEXT_PUBLIC_BASE_URL || `${h.get("x-forwarded-proto") || "https"}://${h.get("host")}`).replace(/\/+$/, "")
  let locales: string[] = []
  try {
    locales = getStorefrontLocales(await listRegions())
  } catch {
    /* fall back to the current locale */
  }
  return { baseUrl, locale, language: await yasLanguage(), locales: locales.length ? locales : [locale] }
}

/** Fits a meta description in ~160 characters, on a word boundary. */
export const clip = (text: string, max = 160) => {
  const t = text.replace(/\s+/g, " ").trim()
  if (t.length <= max) return t
  const cut = t.slice(0, max - 1)
  return `${cut.slice(0, Math.max(cut.lastIndexOf(" "), max * 0.6))}…`
}

/** One metadata builder for every page: title, description, canonical + hreflang ar/en, OpenGraph, Twitter. */
export function pageMetadata(
  ctx: SeoContext,
  { path, title, description, images = [], noindex = false }: { path: string; title: string; description: string; images?: { url: string; alt?: string }[]; noindex?: boolean }
): Metadata {
  const { canonical, languages } = buildHreflangAlternates({ ...ctx, path })
  const country = ctx.locale.toUpperCase()
  const desc = clip(description)
  const ogImages = (images.length ? images : [{ url: "/yasminat/first-design/hero.jpg", alt: SITE[ctx.language] }]).map((i) => ({
    url: i.url.startsWith("http") ? i.url : `${ctx.baseUrl}${i.url}`,
    alt: i.alt || title,
  }))
  return {
    title,
    description: desc,
    metadataBase: new URL(ctx.baseUrl),
    robots: noindex ? { index: false, follow: true } : { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
    alternates: { canonical, languages },
    openGraph: {
      title,
      description: desc,
      url: canonical,
      siteName: SITE[ctx.language],
      locale: `${ctx.language}_${country}`,
      alternateLocale: [`${ctx.language === "ar" ? "en" : "ar"}_${country}`],
      type: "website",
      images: ogImages,
    },
    twitter: { card: "summary_large_image", title, description: desc, images: ogImages.map((i) => i.url) },
  }
}

type SeoCategory = { name: string; metadata?: Record<string, unknown> | null }
const categoryName = (c: SeoCategory | undefined, language: SiteLanguage) =>
  c ? (language === "en" && typeof c.metadata?.name_en === "string" && c.metadata.name_en) || c.name : ""

/** The product's most specific category (the one with a parent), else the first. */
const mainCategory = (product: HttpTypes.StoreProduct) =>
  (product.categories?.find((c) => c.parent_category_id) || product.categories?.[0]) as SeoCategory | undefined

export async function generateProductMetadata(product: HttpTypes.StoreProduct | undefined, locale: string): Promise<Metadata> {
  if (!product) return {}
  const ctx = await seoContext(locale)
  const { language } = ctx
  const name = localName(product, language)
  const category = categoryName(mainCategory(product), language)
  const guide = resolveGuide(product, language)
  const lead = localDescription(product, language)
  const tail = language === "ar" ? "اطلبه الآن من ياسمينات في قطر." : "Order now from Yasminat in Qatar."
  const description = [lead, guideSummary(guide), tail].filter(Boolean).join(" ")
  const images = (product.images?.length ? product.images.map((i) => i.url) : [product.thumbnail]).filter(Boolean) as string[]
  return pageMetadata(ctx, {
    path: `/products/${encodeURIComponent(product.handle || "")}`,
    title: category ? `${name} | ${category}` : name,
    description,
    images: images.slice(0, 4).map((url) => ({ url, alt: name })),
  })
}

const SCHEMA_STOCK = { in: "https://schema.org/InStock", out: "https://schema.org/OutOfStock" }

/** schema.org Product (+ FAQPage when the guide has questions) for the product page. */
export function productJsonLd(product: HttpTypes.StoreProduct, offers: StoreOffer[], ctx: SeoContext): object[] {
  const { language } = ctx
  const name = localName(product, language)
  const url = buildHreflangAlternates({ ...ctx, path: `/products/${encodeURIComponent(product.handle || "")}` }).canonical
  const guide = resolveGuide(product, language)
  const variantOffers = (product.variants || [])
    .map((v) => ({ v, offer: toFnpOffer(getBuyboxWinner(getVariantOffers(offers, v.id))) }))
    .filter((x): x is { v: HttpTypes.StoreProductVariant; offer: NonNullable<ReturnType<typeof toFnpOffer>> } => !!x.offer)
  const toOffer = ({ v, offer }: (typeof variantOffers)[number]) => ({
    "@type": "Offer",
    url,
    ...(v.sku ? { sku: v.sku } : {}),
    ...(variantOffers.length > 1 ? { name: v.title } : {}),
    price: offer.amount.toFixed(2),
    priceCurrency: offer.currency.toUpperCase(),
    availability: offer.stock > 0 ? SCHEMA_STOCK.in : SCHEMA_STOCK.out,
    itemCondition: "https://schema.org/NewCondition",
    ...(offer.seller ? { seller: { "@type": "Organization", name: sellerName(offer.seller, language) } } : {}),
  })
  const prices = variantOffers.map((x) => x.offer.amount)
  const best = getBuyboxWinner(rankOffers(offers))
  const result: object[] = [{
    "@context": "https://schema.org",
    "@type": "Product",
    name,
    description: localDescription(product, language) || undefined,
    image: (product.images?.length ? product.images.map((i) => i.url) : [product.thumbnail]).filter(Boolean),
    url,
    sku: product.variants?.[0]?.sku || undefined,
    category: categoryName(mainCategory(product), language) || undefined,
    inLanguage: language,
    ...(guide?.facts.length ? { additionalProperty: guide.facts.map((f) => ({ "@type": "PropertyValue", name: f.label, value: f.value })) } : {}),
    ...(variantOffers.length === 1
      ? { offers: toOffer(variantOffers[0]) }
      : variantOffers.length > 1
        ? {
            offers: {
              "@type": "AggregateOffer",
              lowPrice: Math.min(...prices).toFixed(2),
              highPrice: Math.max(...prices).toFixed(2),
              priceCurrency: (toFnpOffer(best)?.currency || "qar").toUpperCase(),
              offerCount: variantOffers.length,
              offers: variantOffers.map(toOffer),
            },
          }
        : {}),
  }]
  if (guide?.faq.length)
    result.push({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: guide.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    })
  return result
}

/** Safe to inline in a <script type="application/ld+json">. */
export const jsonLd = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c")
