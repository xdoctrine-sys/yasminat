'use client';
// The storefront's ONE product card (FNP "borderless" design), used on every page that
// lists products: home, product page, categories, search, offers, favourites, sellers.
// Pass `offer` when the page already loaded it (null = no offer); leave it undefined and
// the card fetches the buybox offer itself.
import {useEffect, useRef, useState} from 'react';
import {useParams} from 'next/navigation';
import type {HttpTypes} from '@medusajs/types';
import LocalizedClientLink from '@/components/molecules/LocalizedLink/LocalizedLink';
import {useCartContext} from '@/components/providers';
import {useYasminat} from '../Provider';
import {FnpIcon} from './Icons';
import {deliveryEstimate, formatMoney, localName, type FnpOffer} from './model';
import {fnpOfferFor} from './actions';

export type FnpCardProduct = Pick<HttpTypes.StoreProduct, 'id' | 'title' | 'handle' | 'thumbnail'> & {
  metadata?: Record<string, unknown> | null; variantCount?: number; variants?: unknown[] | null;
};

// Cards for the same product share one request.
const pending = new Map<string, Promise<FnpOffer | null>>();
function useOffer(productId: string, countryCode: string, given: FnpOffer | null | undefined) {
  const [offer, setOffer] = useState<FnpOffer | null | undefined>(given);
  useEffect(() => {
    if (given !== undefined) {setOffer(given); return;}
    let live = true;
    const key = `${countryCode}:${productId}`;
    if (!pending.has(key)) pending.set(key, fnpOfferFor(productId, countryCode).catch(() => {pending.delete(key); return null;}));
    pending.get(key)!.then(value => {if (live) setOffer(value);});
    return () => {live = false;};
  }, [productId, countryCode, given]);
  return offer;
}

export function FnpProductCard({product, offer: givenOffer}: {product: FnpCardProduct; offer?: FnpOffer | null}) {
  const {tr, language, favorites, toggleFavorite} = useYasminat();
  const {addToCart, cart, updateCartItem, removeCartItem} = useCartContext();
  const params = useParams();
  const offer = useOffer(product.id, String(params.locale || 'qa'), givenOffer);
  const loading = offer === undefined;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const locked = useRef(false);
  const name = localName(product, language);
  const href = `/products/${product.handle}`;
  const fav = favorites.includes(product.id);
  const line = offer ? cart?.items?.find(item => item.metadata?.offer_id === offer.id) : undefined;
  const qty = line?.quantity || 0;
  const needsOptions = (product.variantCount ?? product.variants?.length ?? 0) > 1;
  const eta = deliveryEstimate(offer?.metadata || product.metadata, language);
  const badge = product.metadata?.[language === 'ar' ? 'badge_ar' : 'badge_en'];

  const add = async () => {
    if (!offer || locked.current || offer.stock <= qty) return;
    locked.current = true; setBusy(true); setError('');
    try { await addToCart({offerId: offer.id, quantity: 1, countryCode: String(params.locale || 'qa')}); }
    catch { setError(tr('تعذرت الإضافة؛ حاول مرة ثانية.', 'Could not add this item. Try again.')); }
    finally { locked.current = false; setBusy(false); }
  };

  return <article className="fnp-pcard" data-testid="product-card" data-product-id={product.id}>
    <div className="fnp-pcard-frame">
      {typeof badge === 'string' && badge && <span className="fnp-pcard-climate-tag">{badge}</span>}
      <button type="button" className={`fnp-pcard-heart${fav ? ' active' : ''}`} aria-pressed={fav} aria-label={`${fav ? tr('إزالة من المفضلة', 'Remove from favourites') : tr('أضف إلى المفضلة', 'Add to favourites')}: ${name}`} onClick={() => toggleFavorite(product.id)}>
        <FnpIcon name="heart" size={17} weight={fav ? 'fill' : 'regular'} />
      </button>
      <LocalizedClientLink href={href} className="fnp-pcard-media" tabIndex={-1} aria-hidden="true">
        <img src={product.thumbnail || '/images/placeholder.svg'} alt="" loading="lazy" width={480} height={480} />
      </LocalizedClientLink>
      {qty === 0 && <span className="fnp-pcard-dots" aria-hidden="true"><i /><i /><i /></span>}
      {needsOptions
        ? <LocalizedClientLink href={href} className="fnp-pcard-plus" aria-label={`${tr('اختر المقاس واللون', 'Choose options')}: ${name}`}><FnpIcon name="plus" size={16} weight="bold" /></LocalizedClientLink>
        : qty === 0
          ? <button type="button" className="fnp-pcard-plus" disabled={!offer || busy || offer.stock < 1} aria-label={`${offer && offer.stock > 0 ? tr('أضف إلى السلة', 'Add to bag') : tr('غير متوفر', 'Unavailable')}: ${name}`} onClick={add}><FnpIcon name="plus" size={16} weight="bold" /></button>
          : <div className="fnp-pcard-stepper" role="group" aria-label={`${tr('الكمية', 'Quantity')}: ${name}`}>
              <button type="button" disabled={!line?.id} aria-label={tr('إنقاص', 'Decrease')} onClick={() => line?.id && (qty === 1 ? removeCartItem(line.id) : updateCartItem(line.id, qty - 1))}><FnpIcon name="minus" size={13} weight="bold" /></button>
              <output aria-live="polite">{qty}</output>
              <button type="button" disabled={!line?.id || qty >= (offer?.stock || 0)} aria-label={tr('زيادة', 'Increase')} onClick={() => line?.id && updateCartItem(line.id, qty + 1)}><FnpIcon name="plus" size={13} weight="bold" /></button>
            </div>}
    </div>

    <div className="fnp-pcard-info">
      {offer?.seller?.handle
        ? <LocalizedClientLink href={`/sellers/${offer.seller.handle}`} className="fnp-pcard-seller"><span>{offer.seller.name}</span><span aria-hidden style={{fontSize: 10, opacity: .7}}>{language === 'ar' ? '‹' : '›'}</span></LocalizedClientLink>
        : <span className="fnp-pcard-seller">{tr('ياسمينات', 'Yasminat')}</span>}
      <h3 className="fnp-pcard-title"><LocalizedClientLink href={href}>{name}</LocalizedClientLink></h3>
      <div className="fnp-pcard-bottom">
        <div className="fnp-pcard-price" data-testid="product-card-price">
          {offer
            ? <><strong>{formatMoney(offer.amount, offer.currency, language)}</strong>{offer.original && <del aria-label={tr('السعر السابق', 'Was')}>{offer.original.toLocaleString('en-US')}</del>}</>
            : <span className="fnp-pcard-unavailable">{loading ? tr('جارٍ تحميل السعر…', 'Loading price…') : tr('غير متوفر حاليًا', 'Currently unavailable')}</span>}
        </div>
        {offer && offer.stock < 1 && !needsOptions
          ? <span className="fnp-pcard-eta fnp-pcard-soldout">{tr('نفد مؤقتًا', 'Out of stock')}</span>
          : eta && <span className="fnp-pcard-eta"><FnpIcon name="clock" size={13} /><span>{eta}</span></span>}
      </div>
      {error && <p role="alert" className="fnp-pcard-error">{error}</p>}
    </div>
  </article>;
}
