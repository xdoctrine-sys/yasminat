import { pageMetadata, seoContext } from "@/lib/helpers/seo"
import {FnpCatalog} from '@/components/yasminat/fnp/FnpCatalog'
import {fnpCatalogProps} from '@/components/yasminat/fnp/loaders'
import { notFound } from "next/navigation"
import { getCollectionByHandle } from "@/lib/data/collections"
import type { Metadata } from "next"

export async function generateMetadata({params}: {params: Promise<{handle: string; locale: string}>}): Promise<Metadata> {
  const {handle, locale} = await params
  const collection = await getCollectionByHandle(handle)
  if (!collection) return {}
  const ctx = await seoContext(locale)
  const ar = ctx.language === "ar"
  const title = (!ar && typeof collection.metadata?.name_en === "string" && collection.metadata.name_en) || collection.title
  return pageMetadata(ctx, {
    path: `/collections/${encodeURIComponent(handle)}`,
    title,
    description: ar ? `مجموعة ${title} على ياسمينات، مع التوصيل في قطر.` : `The ${title} collection on Yasminat, delivered across Qatar.`,
  })
}

export default async function SingleCollectionsPage({params, searchParams}: {params: Promise<{handle: string; locale: string}>; searchParams: Promise<Record<string, string | string[] | undefined>>}) {
  const {handle, locale} = await params
  const collection = await getCollectionByHandle(handle)
  if (!collection) notFound()
  const props = await fnpCatalogProps({locale, searchParams: await searchParams, collection: {id: collection.id, title: collection.title, handle}})
  return props ? <FnpCatalog {...props} /> : null
}
