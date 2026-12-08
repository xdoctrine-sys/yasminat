import { pageMetadata, seoContext } from "@/lib/helpers/seo"
import {NurseryPicker,NurseryBanner} from '@/components/yasminat/Stores'
import {listNurseries} from '@/lib/data/yasminat-sellers'
import { SellerTabs } from "@/components/organisms"
import { SellerPageHeader } from "@/components/sections"
import { retrieveCustomer } from "@/lib/data/customer"
import { getSellerByHandle } from "@/lib/data/seller"
import { SellerDTO } from "@mercurjs/types"
import type { Metadata } from "next"

export async function generateMetadata({params}: {params: Promise<{handle: string; locale: string}>}): Promise<Metadata> {
  const {handle, locale} = await params
  const seller = (await getSellerByHandle(handle)) as SellerDTO
  if (!seller) return {}
  const ctx = await seoContext(locale)
  const ar = ctx.language === "ar"
  const meta = (seller.metadata || {}) as Record<string, unknown>
  const name = (!ar && typeof meta.name_en === "string" && meta.name_en) || seller.name
  const own = ar ? seller.description : typeof meta.description_en === "string" ? meta.description_en : ""
  return pageMetadata(ctx, {
    path: `/sellers/${encodeURIComponent(handle)}`,
    title: name,
    description: own || (ar ? `منتجات ${name} على ياسمينات، مع التوصيل في قطر.` : `${name} products on Yasminat, delivered across Qatar.`),
    images: seller.logo ? [{url: seller.logo, alt: name}] : [],
  })
}

export default async function SellerPage({
  params,
  searchParams,
}: {
  params: Promise<{ handle: string; locale: string }>
  searchParams: Promise<{ page?: string }>
}) {
  const { handle, locale } = await params
  const { page } = await searchParams

  const seller = (await getSellerByHandle(handle)) as SellerDTO

  const user = await retrieveCustomer()

  const tab = "offers"
  const sellers=await listNurseries()

  if (!seller) {
    return null
  }

  return (
    <main className="screen-content container">
      <NurseryPicker sellers={sellers} current={seller.id}/><NurseryBanner seller={seller}/>
      <SellerTabs
        tab={tab}
        seller_id={seller.id}
        seller_handle={seller.handle}
        locale={locale}
        page={page ? parseInt(page, 10) : 1}
      />
    </main>
  )
}
