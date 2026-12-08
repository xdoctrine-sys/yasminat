import type { MetadataRoute } from "next"

import { sdk } from "@/lib/client"
import { listRegions } from "@/lib/data/regions"
import { buildHreflangAlternates, getStorefrontLocales, SITE_LANGUAGES } from "@/lib/helpers/hreflang"

// Every public page in both languages (Arabic URL + `?lang=en`), with hreflang alternates.
export const revalidate = 3600

type Row = { handle?: string | null; updated_at?: string | Date | null }

async function all<K extends string>(key: K, load: (offset: number) => Promise<Record<K, Row[]> & { count?: number }>): Promise<Row[]> {
  const rows: Row[] = []
  for (let offset = 0; offset < 5000; offset += 100) {
    const page = await load(offset).catch(() => null)
    const list = page?.[key] || []
    rows.push(...list)
    if (list.length < 100 || (page?.count !== undefined && rows.length >= page.count)) break
  }
  return rows.filter((r) => r.handle)
}

const query = <T,>(fn: () => Promise<unknown>) => fn() as Promise<T>

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = (process.env.NEXT_PUBLIC_BASE_URL || "https://yasminat.com").replace(/\/+$/, "")
  const locales = getStorefrontLocales(await listRegions())
  const list = locales.length ? locales : [process.env.NEXT_PUBLIC_DEFAULT_REGION || "qa"]
  const fetchOptions = { next: { revalidate } }

  const [products, categories, sellers] = await Promise.all([
    all("products", (offset) => query(() => sdk.store.products.query({ limit: 100, offset, fields: "handle,updated_at", fetchOptions } as never))),
    all("product_categories", (offset) => query(() => sdk.store.productCategories.query({ limit: 100, offset, fields: "handle,updated_at", fetchOptions } as never))),
    all("sellers", (offset) => query(() => sdk.store.sellers.query({ limit: 100, offset, fields: "handle,updated_at", fetchOptions } as never))),
  ])

  const pages: { path: string; updated?: Row["updated_at"]; priority: number }[] = [
    { path: "", priority: 1 },
    { path: "/categories", priority: 0.7 },
    ...categories.map((c) => ({ path: `/categories/${encodeURIComponent(c.handle!)}`, updated: c.updated_at, priority: 0.8 })),
    ...products.map((p) => ({ path: `/products/${encodeURIComponent(p.handle!)}`, updated: p.updated_at, priority: 0.9 })),
    ...sellers.map((s) => ({ path: `/sellers/${encodeURIComponent(s.handle!)}`, updated: s.updated_at, priority: 0.5 })),
  ]

  return pages.flatMap((page) =>
    list.flatMap((locale) =>
      SITE_LANGUAGES.map((language) => {
        const { canonical, languages } = buildHreflangAlternates({ baseUrl, path: page.path, locale, locales: list, language })
        return {
          url: canonical,
          lastModified: page.updated ? new Date(page.updated) : undefined,
          priority: page.priority,
          alternates: { languages },
        }
      })
    )
  )
}
