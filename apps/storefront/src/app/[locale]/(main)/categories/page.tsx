import { pageMetadata, seoContext } from "@/lib/helpers/seo"
import {FnpCatalog} from '@/components/yasminat/fnp/FnpCatalog'
import {fnpCatalogProps} from '@/components/yasminat/fnp/loaders'

import type { Metadata } from "next"

export const revalidate = 60

export async function generateMetadata({params}: {params: Promise<{locale: string}>}): Promise<Metadata> {
  const ctx = await seoContext((await params).locale)
  const ar = ctx.language === "ar"
  return pageMetadata(ctx, {
    path: "/categories",
    title: ar ? "كل المنتجات" : "All products",
    description: ar ? "تصفح كل النباتات والأصص والديكور على ياسمينات، مع التوصيل في قطر." : "Browse every plant, pot and decor item on Yasminat, delivered across Qatar.",
  })
}

export default async function AllCategories({params, searchParams}: {params: Promise<{locale: string}>; searchParams: Promise<Record<string, string | string[] | undefined>>}) {
  const {locale} = await params
  const props = await fnpCatalogProps({locale, searchParams: await searchParams})
  return props ? <FnpCatalog {...props} /> : null
}
