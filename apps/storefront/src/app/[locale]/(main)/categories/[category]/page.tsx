import { pageMetadata, seoContext } from "@/lib/helpers/seo"
import {FnpCatalog} from '@/components/yasminat/fnp/FnpCatalog'
import {fnpCatalogProps} from '@/components/yasminat/fnp/loaders'
import { getCategoryByHandle, collectCategorySubtreeIds, listCategories } from "@/lib/data/categories"

import type { Metadata } from "next"
import { notFound } from "next/navigation"

export const revalidate = 60

export async function generateMetadata({params}: {params: Promise<{category: string; locale: string}>}): Promise<Metadata> {
  const {category: categoryHandle, locale} = await params
  const cat = await getCategoryByHandle(categoryHandle)
  if (!cat) return {}
  const ctx = await seoContext(locale)
  const ar = ctx.language === "ar"
  const name = (!ar && typeof cat.metadata?.name_en === "string" && cat.metadata.name_en) || cat.name
  const own = ar ? cat.description : typeof cat.metadata?.description_en === "string" ? cat.metadata.description_en : ""
  return pageMetadata(ctx, {
    path: `/categories/${encodeURIComponent(categoryHandle)}`,
    title: name,
    description: own || (ar ? `تسوّق ${name} على ياسمينات: تشكيلة من المشاتل والمتاجر المحلية مع التوصيل في قطر.` : `Shop ${name} on Yasminat: a selection from local nurseries and shops, delivered across Qatar.`),
  })
}

export default async function Category({params, searchParams}: {params: Promise<{category: string; locale: string}>; searchParams: Promise<Record<string, string | string[] | undefined>>}) {
  const {category, locale} = await params
  const props = await fnpCatalogProps({locale, searchParams: await searchParams, categoryHandle: category})
  if (!props) notFound()
  return <FnpCatalog {...props} />
}
