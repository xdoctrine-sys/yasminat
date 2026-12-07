import {FnpCatalog} from '@/components/yasminat/fnp/FnpCatalog'
import {fnpCatalogProps} from '@/components/yasminat/fnp/loaders'
import { getCategoryByHandle, collectCategorySubtreeIds, listCategories } from "@/lib/data/categories"

import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { headers } from "next/headers"
import { listRegions } from "@/lib/data/regions"
import {
  buildHreflangAlternates,
  getStorefrontLocales,
} from "@/lib/helpers/hreflang"

export const revalidate = 60

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string; locale: string }>
}): Promise<Metadata> {
  const { category: categoryHandle, locale } = await params
  const headersList = await headers()
  const host = headersList.get("host")
  const protocol = headersList.get("x-forwarded-proto") || "https"
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || `${protocol}://${host}`

  const cat = await getCategoryByHandle(categoryHandle)
  if (!cat) {
    return {}
  }

  let locales: string[] = []
  try {
    locales = getStorefrontLocales(await listRegions())
  } catch {
    locales = [locale]
  }

  const { canonical, languages } = buildHreflangAlternates({
    baseUrl,
    path: `/categories/${categoryHandle}`,
    locale,
    locales,
  })

  const title = `${cat.name} Category`
  const description = `${cat.name} Category - ${
    process.env.NEXT_PUBLIC_SITE_NAME || "Storefront"
  }`

  return {
    title,
    description,
    alternates: {
      canonical,
      languages,
    },
    robots: { index: true, follow: true },
    openGraph: {
      title: `${title} | ${process.env.NEXT_PUBLIC_SITE_NAME || "Storefront"}`,
      description,
      url: canonical,
      siteName: process.env.NEXT_PUBLIC_SITE_NAME || "Storefront",
      type: "website",
    },
  }
}

export default async function Category({params, searchParams}: {params: Promise<{category: string; locale: string}>; searchParams: Promise<Record<string, string | string[] | undefined>>}) {
  const {category, locale} = await params
  const props = await fnpCatalogProps({locale, searchParams: await searchParams, categoryHandle: category})
  if (!props) notFound()
  return <FnpCatalog {...props} />
}
