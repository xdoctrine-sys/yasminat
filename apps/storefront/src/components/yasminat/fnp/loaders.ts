import 'server-only';
import type {HttpTypes} from '@medusajs/types';
import {listCategories} from '@/lib/data/categories';
import {listOffers} from '@/lib/data/offers';
import type {StoreOffer} from '@/lib/helpers/buybox';
import type {FnpCategory} from './chrome-shared';
import type {FnpHomeProduct} from './FnpHome';
import {winnersByProduct} from './model';

export async function fnpCategories(): Promise<FnpCategory[]> {
  const {parentCategories} = await listCategories();
  return parentCategories.map(c => ({id: c.id, handle: c.handle, name: c.name, metadata: c.metadata || null}));
}

/** Best offer per product for the whole region in one request (instead of one per card). */
export async function fnpOffers(countryCode: string) {
  const {offers} = await listOffers({countryCode, limit: 500});
  return winnersByProduct(offers as StoreOffer[]);
}

/** Only real catalogue items with a picture reach the template's cards. */
export function toCardProducts(products: HttpTypes.StoreProduct[]): FnpHomeProduct[] {
  return products.filter(p => !!p.thumbnail).map(p => ({
    id: p.id, title: p.title, handle: p.handle, thumbnail: p.thumbnail, metadata: p.metadata || null,
    variantCount: p.variants?.length || 0,
    categoryIds: (p.categories || []).map(c => c.id),
  }));
}
