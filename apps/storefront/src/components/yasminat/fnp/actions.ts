'use server';
// Server actions shared by the FNP components.
import {listOffers} from '@/lib/data/offers';
import {listProducts} from '@/lib/data/products';
import {getBuyboxWinner, rankOffers, type StoreOffer} from '@/lib/helpers/buybox';
import {toFnpOffer, winnersByProduct, type FnpOffer} from './model';
import type {FnpCardProduct} from './FnpProductCard';

/** Buybox offer for one product, for cards rendered without server-side offers. */
export async function fnpOfferFor(productId: string, countryCode: string): Promise<FnpOffer | null> {
  const {offers} = await listOffers({productId, countryCode});
  return toFnpOffer(getBuyboxWinner(rankOffers(offers as StoreOffer[])));
}

/** Favourites (ids from local storage) as card products, with their buybox offers. */
export async function favoriteCards(ids: string[], countryCode: string): Promise<{products: FnpCardProduct[]; offers: Record<string, FnpOffer>}> {
  const safe = ids.filter(id => typeof id === 'string' && id.length < 160).slice(0, 100);
  if (!safe.length) return {products: [], offers: {}};
  const [{response}, {offers}] = await Promise.all([
    listProducts({countryCode, queryParams: {limit: 100, fields: 'id,title,handle,thumbnail,metadata,variants.id', ...({id: safe} as object)}}),
    listOffers({countryCode, limit: 500}),
  ]);
  const order = new Map(safe.map((id, i) => [id, i]));
  const products = response.products
    .map(p => ({id: p.id, title: p.title, handle: p.handle, thumbnail: p.thumbnail, metadata: p.metadata || null, variantCount: p.variants?.length || 0}))
    .sort((a, b) => (order.get(b.id) ?? 0) - (order.get(a.id) ?? 0));
  const wanted = new Set(products.map(p => p.id));
  return {products, offers: winnersByProduct((offers as StoreOffer[]).filter(o => wanted.has(o.product_id)))};
}
