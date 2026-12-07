import {FnpCatalog} from '@/components/yasminat/fnp/FnpCatalog'
import {fnpCatalogProps} from '@/components/yasminat/fnp/loaders'
import { notFound } from "next/navigation"
import { getCollectionByHandle } from "@/lib/data/collections"
import { listRegions } from "@/lib/data/regions"
import {
  buildHreflangAlternates,
  getStorefrontLocales,
} from "@/lib/helpers/hreflang"
import type { Metadata } from "next"
import { headers } from "next/headers"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ handle: string; locale: string }>
}): Promise<Metadata> {
  const { handle, locale } = await params

  const collection = await getCollectionByHandle(handle)
  if (!collection) {
    return {}
  }

  const headersList = await headers()
  const host = headersList.get("host")
  const protocol = headersList.get("x-forwarded-proto") || "https"
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || `${protocol}://${host}`

  let locales: string[] = []
  try {
    locales = getStorefrontLocales(await listRegions())
  } catch {
    locales = [locale]
  }

  const { canonical, languages } = buildHreflangAlternates({
    baseUrl,
    path: `/collections/${handle}`,
    locale,
    locales,
  })

  const title = collection.title
  const description = `${collection.title} - ${
    process.env.NEXT_PUBLIC_SITE_NAME || "Storefront"
  }`

  return {
    title,
    description,
    robots: { index: true, follow: true },
    alternates: {
      canonical,
      languages,
    },
    openGraph: {
      title: `${title} | ${process.env.NEXT_PUBLIC_SITE_NAME || "Storefront"}`,
      description,
      url: canonical,
      siteName: process.env.NEXT_PUBLIC_SITE_NAME || "Storefront",
      type: "website",
    },
  }
}

export default async function SingleCollectionsPage({params, searchParams}: {params: Promise<{handle: string; locale: string}>; searchParams: Promise<Record<string, string | string[] | undefined>>}) {
  const {handle, locale} = await params
  const collection = await getCollectionByHandle(handle)
  if (!collection) notFound()
  const props = await fnpCatalogProps({locale, searchParams: await searchParams, collection: {id: collection.id, title: collection.title, handle}})
  return props ? <FnpCatalog {...props} /> : null
}
