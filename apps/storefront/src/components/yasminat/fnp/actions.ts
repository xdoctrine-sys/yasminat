'use server';
// Server actions shared by the FNP components.
import {listOffers} from '@/lib/data/offers';
import {listProducts} from '@/lib/data/products';
import {getBuyboxWinner, rankOffers, type StoreOffer} from '@/lib/helpers/buybox';
import {toFnpOffer, type FnpOffer} from './model';

/** Buybox offer for one product, for cards rendered without server-side offers. */
export async function fnpOfferFor(productId: string, countryCode: string): Promise<FnpOffer | null> {
  const {offers} = await listOffers({productId, countryCode});
  return toFnpOffer(getBuyboxWinner(rankOffers(offers as StoreOffer[])));
}

/** Products saved as favourites (ids from local storage). */
export async function favoriteProducts(ids: string[], countryCode: string) {
  const safe = ids.filter(id => typeof id === 'string' && id.length < 160).slice(0, 100);
  if (!safe.length) return [];
  const {response} = await listProducts({countryCode, queryParams: {limit: 100, ...({id: safe} as object)}});
  return response.products;
}
