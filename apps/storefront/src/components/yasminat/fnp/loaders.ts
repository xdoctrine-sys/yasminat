import 'server-only';
import {headers} from 'next/headers';
import {collectCategorySubtreeIds} from '@/lib/data/categories';
import {listProducts, searchProducts} from '@/lib/data/products';
import {listNurseries} from '@/lib/data/yasminat-sellers';
import {flattenCategoryTree} from '@/lib/helpers/category-tree';
import {categoryTrail, homeCrumb, productsCrumb, type CatalogCrumb} from '@/lib/helpers/catalog-breadcrumbs';
import {PRODUCT_LIMIT} from '@/const';
import type {SortOptions} from '@/types/product';
import {categoryImage} from './model';
import type {HttpTypes} from '@medusajs/types';
import {listCategories} from '@/lib/data/categories';
import {listOffers} from '@/lib/data/offers';
import type {StoreOffer} from '@/lib/helpers/buybox';
import {orderCategories, type FnpCategory} from './model';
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

// ---- Catalogue screen (FnpCatalog) ----
type SearchParams = Record<string, string | string[] | undefined>;
const RESERVED = new Set(['query', 'page', 'sortBy', 'seller', 'min_price', 'max_price']);

export async function requestBaseUrl() {
  const h = await headers();
  return process.env.NEXT_PUBLIC_BASE_URL || `${h.get('x-forwarded-proto') || 'https'}://${h.get('host')}`;
}

export async function fnpCatalogProps({locale, searchParams, categoryHandle, collection}: {
  locale: string; searchParams: SearchParams; categoryHandle?: string; collection?: {id: string; title: string; handle: string};
}) {
  const one = (k: string) => {const v = searchParams[k]; return Array.isArray(v) ? v[0] : v;};
  const {parentCategories} = await listCategories();
  const flat = flattenCategoryTree(parentCategories);
  const active = categoryHandle ? flat.find(c => c.handle === categoryHandle) : undefined;
  if (categoryHandle && !active) return null;
  const attributes: Record<string, string[]> = {};
  for (const [k, v] of Object.entries(searchParams)) if (!RESERVED.has(k) && v) attributes[k] = String(Array.isArray(v) ? v.join(',') : v).split(',').filter(Boolean);
  const scopeIds = active ? collectCategorySubtreeIds(active) : parentCategories.flatMap(collectCategorySubtreeIds);
  const [departments, nurseries, initial] = await Promise.all([
    Promise.all(orderCategories(parentCategories).map(async c => ({
      id: c.id, handle: c.handle, name: c.name, metadata: c.metadata || null, image: categoryImage(c),
      count: (await listProducts({countryCode: locale, category_id: collectCategorySubtreeIds(c), queryParams: {limit: 1, fields: 'id'}})).response.count,
    }))),
    listNurseries(),
    searchProducts({
      query: one('query') || undefined, countryCode: locale, category_id: collection ? undefined : scopeIds, collection_id: collection?.id,
      seller_id: one('seller') || undefined, attributes, page: Number(one('page') || 1), limit: PRODUCT_LIMIT, sortBy: one('sortBy') as SortOptions | undefined,
    }),
  ]);
  const crumbs: CatalogCrumb[] = active ? [homeCrumb, ...categoryTrail(active, flat)]
    : collection ? [homeCrumb, {name: collection.title, path: `/collections/${collection.handle}`}]
    : [homeCrumb, productsCrumb];
  return {
    departments,
    active: active ? {id: active.id, name: active.name, metadata: active.metadata || null, description: active.description}
      : collection ? {id: collection.id, name: collection.title, metadata: null} : null,
    subcategories: (active?.category_children || []).map(c => ({id: c.id, handle: c.handle, name: c.name, metadata: c.metadata || null})),
    nurseries: nurseries.map(n => ({id: n.id, handle: n.handle, name: n.name, logo: n.logo || null, description: n.description || null, metadata: n.metadata || null})),
    crumbs,
    baseUrl: await requestBaseUrl(),
    initial: {products: initial.products, count: initial.count},
  };
}
