import {headers} from 'next/headers'
import { ProductDetailsPage } from "@/components/sections"
import { listProducts } from "@/lib/data/products"
import { generateProductMetadata } from "@/lib/helpers/seo"
import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { listOffers } from "@/lib/data/offers"
import { listCategories } from "@/lib/data/categories"
import { flattenCategoryTree } from "@/lib/helpers/category-tree"
import { homeCrumb, categoryTrail, type CatalogCrumb } from "@/lib/helpers/catalog-breadcrumbs"
import type { StoreOffer } from "@/lib/helpers/buybox"
import { FNP_ENABLED } from "@/components/yasminat/fnp/routes"
import { FnpShell } from "@/components/yasminat/fnp/FnpShell"
import { FnpProduct } from "@/components/yasminat/fnp/FnpProduct"
import { fnpCategories, fnpOffers, toCardProducts } from "@/components/yasminat/fnp/loaders"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ handle: string; locale: string }>
}): Promise<Metadata> {
  const { handle, locale } = await params

  const prod = await listProducts({
    countryCode: locale,
    queryParams: { handle: [handle], limit: 1 },
  }).then(({ response }) => response.products[0])

  return generateProductMetadata(prod, locale)
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ handle: string; locale: string }>
}) {
  const { handle, locale } = await params

  const requestHeaders=await headers();
  const baseUrl=process.env.NEXT_PUBLIC_BASE_URL||`${requestHeaders.get('x-forwarded-proto')||'https'}://${requestHeaders.get('host')}`;

  if (FNP_ENABLED) {
    const [product, categories] = await Promise.all([
      listProducts({countryCode: locale, queryParams: {handle: [handle], limit: 1}}).then(({response}) => response.products[0]),
      fnpCategories(),
    ])
    if (!product) notFound()
    const [{offers}, allOffers, {parentCategories}] = await Promise.all([
      listOffers({productId: product.id, countryCode: locale}),
      fnpOffers(locale),
      listCategories(),
    ])
    const flat = flattenCategoryTree(parentCategories)
    const topIds = new Set(categories.map(c => c.id))
    const category = product.categories?.find(c => topIds.has(c.id)) || product.categories?.[0]
    const crumbs: CatalogCrumb[] = [homeCrumb, ...(category ? categoryTrail(category, flat) : []), {name: product.title, path: `/products/${encodeURIComponent(handle)}`}]
    const pool = await listProducts({countryCode: locale, queryParams: {limit: 24, fields: 'id,title,handle,thumbnail,metadata,*categories,variants.id', ...(category ? {category_id: [category.id]} : {})} as never}).then(({response}) => response.products)
    const related = toCardProducts(pool.filter(p => p.id !== product.id)).sort((a, b) => Number(!!allOffers[b.id]) - Number(!!allOffers[a.id])).slice(0, 4)
    return (
      <FnpShell categories={categories} activeCategoryId={category && topIds.has(category.id) ? category.id : undefined}>
        <FnpProduct product={product} offers={offers as StoreOffer[]} crumbs={crumbs} related={related} relatedOffers={allOffers} baseUrl={baseUrl} />
      </FnpShell>
    )
  }

  return (
    <main className="screen-content container">
      <ProductDetailsPage handle={handle} locale={locale} baseUrl={baseUrl} />
    </main>
  )
}
