import { pageMetadata, seoContext } from "@/lib/helpers/seo"
import {fetchHeroSlides} from '@/lib/data/hero-banners';
import {listProducts} from '@/lib/data/products';
import {FnpHome} from '@/components/yasminat/fnp/FnpHome';
import {fnpCategories,fnpOffers,toCardProducts} from '@/components/yasminat/fnp/loaders';

import type { Metadata } from "next"

export async function generateMetadata({params}: {params: Promise<{locale: string}>}): Promise<Metadata> {
  const ctx = await seoContext((await params).locale)
  const ar = ctx.language === "ar"
  return pageMetadata(ctx, {
    path: "",
    title: ar ? "ياسمينات | نباتات وأصص وديكور في قطر" : "Yasminat | Plants, pots & decor in Qatar",
    description: ar
      ? "ياسمينات، سوق النباتات والديكور في قطر: نباتات داخلية وخارجية، أصص، ديكور ومعطرات من مشاتل ومتاجر محلية، مع دليل عناية لكل نبتة."
      : "Yasminat, Qatar's plant & decor marketplace: indoor and outdoor plants, pots, decor and home fragrance from local nurseries and shops, with a care guide for every plant.",
  })
}

export default async function Home({params}:{params:Promise<{locale:string}>}) {
 const {locale}=await params;
  const [categories,{response},offers,slots]=await Promise.all([
   fnpCategories(),
   listProducts({countryCode:locale,queryParams:{limit:100,fields:'id,title,handle,thumbnail,metadata,*categories,variants.id'}}),
   fnpOffers(locale),
   fetchHeroSlides(),
  ]);
  return <FnpHome products={toCardProducts(response.products)} offers={offers} categories={categories} banners={slots}/>;
}
