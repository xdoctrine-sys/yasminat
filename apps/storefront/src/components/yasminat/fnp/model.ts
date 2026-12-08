// Plain data shapes shared by the FNP server loaders and client components.
import type {HttpTypes} from '@medusajs/types';
import {getBuyboxWinner, getOfferAmount, getOfferStock, rankOffers, type StoreOffer} from '@/lib/helpers/buybox';

export type FnpOffer = {
  id: string;
  variantId: string;
  amount: number;
  original: number | null;
  currency: string;
  stock: number;
  seller: {name: string; nameEn: string; handle: string} | null;
  metadata: Record<string, unknown> | null;
};

const metaString = (meta: unknown, key: string) => {const v = (meta as Record<string, unknown> | null | undefined)?.[key]; return typeof v === 'string' ? v : '';};

/** Store name in the current language (metadata.name_en in English, else the stored name). */
export function sellerName(seller: {name?: string | null; nameEn?: string; metadata?: unknown} | null | undefined, language: 'ar' | 'en') {
  if (!seller) return '';
  const en = seller.nameEn || metaString(seller.metadata, 'name_en');
  return language === 'en' && en ? en : seller.name || '';
}
/** A free-text field (description…) in English only when an English version exists. */
export function localText(value: string | null | undefined, metadata: unknown, key: string, language: 'ar' | 'en') {
  const en = metaString(metadata, key);
  return language === 'en' ? en : value || '';
}

export function toFnpOffer(offer: StoreOffer | undefined): FnpOffer | null {
  if (!offer) return null;
  const amount = getOfferAmount(offer);
  if (amount === null) return null;
  const meta = offer.metadata || null;
  // Same rule as the approved design: the preview batch carries its "was" price in metadata.
  const original = typeof meta?.yasminat_old_price === 'number' && meta?.yasminat_preview_batch
    ? meta.yasminat_old_price
    : offer.calculated_price?.original_amount ?? null;
  return {
    id: offer.id,
    variantId: offer.variant_id,
    amount,
    original: typeof original === 'number' && original > amount ? original : null,
    currency: offer.calculated_price?.currency_code || 'qar',
    stock: getOfferStock(offer),
    seller: offer.seller ? {name: offer.seller.name, nameEn: metaString(offer.seller.metadata, 'name_en'), handle: offer.seller.handle} : null,
    metadata: meta,
  };
}

/** Best purchasable offer per product (buybox order). */
export function winnersByProduct(offers: StoreOffer[]): Record<string, FnpOffer> {
  const groups: Record<string, StoreOffer[]> = {};
  for (const offer of offers) (groups[offer.product_id] ||= []).push(offer);
  const result: Record<string, FnpOffer> = {};
  for (const [productId, list] of Object.entries(groups)) {
    const winner = toFnpOffer(getBuyboxWinner(rankOffers(list)));
    if (winner) result[productId] = winner;
  }
  return result;
}

type Localizable = {title?: string | null; name?: string; metadata?: Record<string, unknown> | null};
export function localName(item: Localizable, language: 'ar' | 'en') {
  const en = item.metadata?.name_en;
  return language === 'en' && typeof en === 'string' && en ? en : (item.title ?? item.name ?? '');
}
export function localDescription(product: Pick<HttpTypes.StoreProduct, 'description' | 'metadata'>, language: 'ar' | 'en') {
  const en = product.metadata?.description_en;
  return language === 'en' && typeof en === 'string' && en ? en : product.description || '';
}
/** Option titles/values in the current language: product.metadata.options_en = {titles: {ar: en}, values: {ar: en}}. Display only. */
export function optionLabels(metadata: unknown, language: 'ar' | 'en') {
  const en = (metadata as {options_en?: {titles?: Record<string, string>; values?: Record<string, string>}} | null | undefined)?.options_en;
  return {
    title: (t: string) => (language === 'en' && en?.titles?.[t]) || t,
    value: (v: string) => (language === 'en' && en?.values?.[v]) || v,
  };
}
/** Per-value photos/swatches for an option, from product.metadata.option_media[optionTitle][value]. */
export function optionMedia(metadata: unknown, title: string): Record<string, {image?: string; swatch?: string}> {
  const all = (metadata as {option_media?: Record<string, Record<string, {image?: string; swatch?: string}>>} | null | undefined)?.option_media;
  return all?.[title] || {};
}
export function deliveryEstimate(metadata: Record<string, unknown> | null | undefined, language: 'ar' | 'en') {
  const value = metadata?.[language === 'ar' ? 'delivery_estimate_ar' : 'delivery_estimate_en'];
  return typeof value === 'string' && value ? value : '';
}

export function formatMoney(amount: number, currency: string, language: 'ar' | 'en') {
  const value = amount.toLocaleString('en-US', {maximumFractionDigits: 2});
  if (currency.toLowerCase() === 'qar') return language === 'ar' ? `${value} ر.ق` : `QAR ${value}`;
  return `${currency.toUpperCase()} ${value}`;
}

/** Category key used by the approved design (metadata.yasminat_category, else handle). */
export const categoryKey = (category: {handle: string; metadata?: Record<string, unknown> | null}) =>
  String(category.metadata?.yasminat_category || category.handle);

/** Fallback visuals for category medallions until categories get thumbnails in the admin. */
export const categoryArt: Record<string, string> = {
  plants: '/yasminat/first-design/product-plant.jpg',
  pots: '/yasminat/studio/ceramic-pot.jpg',
  vases: '/yasminat/first-design/product-vase.jpg',
  decor: '/yasminat/first-design/category-decor.jpg',
  lighting: '/yasminat/studio/garden-light.jpg',
  artificial: '/yasminat/first-design/category-flowers.jpg',
  nutrition: '/yasminat/studio/plant-nutrition.jpg',
  care: '/yasminat/studio/care-kit.jpg',
};
export function categoryImage(category: {handle: string; metadata?: Record<string, unknown> | null}) {
  const thumb = category.metadata?.thumbnail;
  return typeof thumb === 'string' && thumb ? thumb : categoryArt[categoryKey(category)] || '/yasminat/mark.svg';
}

export type FnpCategory = {id: string; handle: string; name: string; metadata?: Record<string, unknown> | null};
const CATEGORY_ORDER = ['plants', 'pots', 'vases', 'decor', 'home-fragrance', 'lighting', 'artificial', 'nutrition', 'care'];
export function orderCategories<T extends FnpCategory>(categories: T[]): T[] {
  const rank = (c: T) => {const i = CATEGORY_ORDER.indexOf(categoryKey(c)); return i < 0 ? CATEGORY_ORDER.length : i;};
  return [...categories].sort((a, b) => rank(a) - rank(b));
}

