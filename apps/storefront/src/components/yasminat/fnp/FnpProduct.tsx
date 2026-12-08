'use client';
// Product detail page of the Gemini "FNP" template, driven by the real product,
// its variants/options and the sellers' offers (buybox).
import {useEffect, useMemo, useRef, useState} from 'react';
import {useParams, useRouter, useSearchParams} from 'next/navigation';
import type {HttpTypes} from '@medusajs/types';
import LocalizedClientLink from '@/components/molecules/LocalizedLink/LocalizedLink';
import {useCartContext} from '@/components/providers';
import {CompareOffersModal} from '@/components/organisms/CompareOffersModal/CompareOffersModal';
import type {CatalogCrumb} from '@/lib/helpers/catalog-breadcrumbs';
import {FnpBreadcrumb} from './FnpBreadcrumb';
import {getBuyboxWinner, getVariantOffers, isPurchasable, rankOffers, type StoreOffer} from '@/lib/helpers/buybox';
import {useYasminat} from '../Provider';
import {FnpIcon} from './Icons';
import {FnpStepper} from './FnpStepper';
import {FnpProductCard, type FnpCardProduct} from './FnpProductCard';
import {ProductGuide} from './ProductGuide';
import {deliveryEstimate, formatMoney, localDescription, localName, optionLabels, optionMedia, toFnpOffer, type FnpOffer, sellerName} from './model';

type Attribute = {id: string; value: string; attribute?: {name: string} | null};
export type FnpPdpProduct = HttpTypes.StoreProduct & {attribute_values?: Attribute[]};

// Display colours for option values; values without a known colour fall back to text pills.
const SWATCHES: Record<string, string> = {
  'أبيض': '#F5F3EE', 'white': '#F5F3EE', 'رملي': '#D4C5AF', 'sand': '#D4C5AF', 'فحمي': '#45484a', 'charcoal': '#45484a',
  'أسود': '#222', 'black': '#222', 'أخضر': '#789680', 'green': '#789680', 'تيراكوتا': '#BC7052', 'terracotta': '#BC7052',
  'بيج': '#E4D8C4', 'beige': '#E4D8C4', 'رمادي': '#9a9d99', 'grey': '#9a9d99', 'gray': '#9a9d99', 'وردي': '#E8B4B8', 'pink': '#E8B4B8',
};
const isColor = (title: string) => /لون|color|colour/i.test(title);
const isSize = (title: string) => /مقاس|حجم|size/i.test(title);
const SIZE_ORDER = ['صغير', 'xs', 's', 'small', 'متوسط', 'm', 'medium', 'كبير', 'l', 'large', 'xl'];
const sizeRank = (v: string) => {const i = SIZE_ORDER.indexOf(v.trim().toLowerCase()); return i < 0 ? SIZE_ORDER.length : i;};
const optionTitle = (o: {option?: {title?: string} | null; option_id?: string | null}, options: HttpTypes.StoreProductOption[]) =>
  o.option?.title || options.find(x => x.id === o.option_id)?.title || '';

export function FnpProduct({product, offers, crumbs, related, relatedOffers, baseUrl}: {
  product: FnpPdpProduct; offers: StoreOffer[]; crumbs: CatalogCrumb[]; related: FnpCardProduct[]; relatedOffers: Record<string, FnpOffer>; baseUrl: string;
}) {
  const {tr, language, favorites, toggleFavorite} = useYasminat();
  const {addToCart, cart, isAddingItem} = useCartContext();
  const router = useRouter(), params = useParams(), search = useSearchParams();
  const locale = String(params.locale || 'qa');
  const options = product.options || [];
  const variants = product.variants || [];
  const name = localName(product, language);
  const label = optionLabels(product.metadata, language);

  // ---- variant selection (kept in the URL so the page stays shareable) ----
  const preferred = getBuyboxWinner(rankOffers(offers));
  const initialVariant = variants.find(v => v.id === preferred?.variant_id) || variants[0];
  const keyOf = (v: HttpTypes.StoreProductVariant | undefined) => Object.fromEntries((v?.options || []).map(o => [optionTitle(o, options).toLowerCase(), o.value]));
  const [selection, setSelection] = useState<Record<string, string>>(() => {
    const base = keyOf(initialVariant);
    for (const o of options) {const fromUrl = search.get(o.title.toLowerCase()); if (fromUrl && o.values?.some(v => v.value === fromUrl)) base[o.title.toLowerCase()] = fromUrl;}
    return base;
  });
  const matches = (v: HttpTypes.StoreProductVariant, sel: Record<string, string>) => options.every(o => (v.options || []).some(x => optionTitle(x, options).toLowerCase() === o.title.toLowerCase() && x.value === sel[o.title.toLowerCase()]));
  const variant = variants.find(v => matches(v, selection));
  const choose = (title: string, value: string) => {
    const next = {...selection, [title.toLowerCase()]: value};
    setSelection(next);
    const query = new URLSearchParams(search.toString()); query.set(title.toLowerCase(), value);
    router.replace(`?${query.toString()}`, {scroll: false});
  };

  // ---- price, stock and offers for the chosen variant ----
  const variantOffers = variant ? getVariantOffers(offers, variant.id) : [];
  const winnerRaw = getBuyboxWinner(variantOffers);
  const winner = toFnpOffer(winnerRaw);
  const priceFor = (v?: HttpTypes.StoreProductVariant) => v ? toFnpOffer(getBuyboxWinner(getVariantOffers(offers, v.id)))?.amount ?? null : null;
  const inBag = winner ? cart?.items?.find(i => i.metadata?.offer_id === winner.id)?.quantity || 0 : 0;
  const available = winner ? Math.max(0, winner.stock - inBag) : 0;
  const purchasable = !!winnerRaw && isPurchasable(winnerRaw) && available > 0;
  const [qty, setQty] = useState(1);
  const [status, setStatus] = useState<'' | 'added' | 'error'>('');
  const [compare, setCompare] = useState(false);
  useEffect(() => {setQty(1); setStatus('');}, [variant?.id]);
  const money = (n: number) => formatMoney(n, winner?.currency || 'qar', language);
  const add = async (thenGo?: string) => {
    if (!winner || !purchasable || qty > available) return;
    try {
      await addToCart({offerId: winner.id, quantity: qty, countryCode: locale});
      setStatus('added');
      if (thenGo) router.push(`/${locale}${thenGo}`);
    } catch {setStatus('error');}
  };

  // ---- gallery ----
  const images = useMemo(() => {
    const list = (product.images || []).map(i => i.url);
    if (variant?.thumbnail && !list.includes(variant.thumbnail)) list.unshift(variant.thumbnail);
    if (!list.length && product.thumbnail) list.push(product.thumbnail);
    return list;
  }, [product.images, product.thumbnail, variant?.thumbnail]);
  const [slide, setSlide] = useState(0);
  useEffect(() => setSlide(0), [images.length, variant?.id]);
  const go = (i: number) => setSlide((i + images.length) % images.length);
  const touch = useRef<number | null>(null);
  const fav = favorites.includes(product.id);
  const eta = deliveryEstimate(winner?.metadata || product.metadata, language);
  // Variant-axis attributes (e.g. the pot choice) are already shown as option pickers.
  const attributes = (product.attribute_values || []).filter(a => a.value && a.attribute?.name && !options.some(o => o.title === a.attribute!.name));

  return <div className="fnp-wrap fnp-screen-body">
    <FnpBreadcrumb crumbs={language === 'en' ? [...crumbs.slice(0, -1), {...crumbs[crumbs.length - 1], nameEn: name}] : crumbs} baseUrl={baseUrl} />

    <div className="fnp-pdp-layout" data-testid="product-details-page">
      <div className="fnp-pdp-media-col">
        <div className="fnp-pdp-carousel" role="region" aria-roledescription="carousel" aria-label={tr('صور المنتج', 'Product photos')}
          onTouchStart={e => {touch.current = e.touches[0].clientX;}}
          onTouchEnd={e => {if (touch.current === null) return; const dx = e.changedTouches[0].clientX - touch.current; touch.current = null; if (Math.abs(dx) > 40) go(slide + (dx < 0 ? 1 : -1));}}
          onKeyDown={e => {if (e.key === 'ArrowLeft') go(slide - 1); if (e.key === 'ArrowRight') go(slide + 1);}}>
          <button type="button" className={`fnp-pcard-heart fnp-pdp-heart${fav ? ' active' : ''}`} aria-pressed={fav} aria-label={fav ? tr('إزالة من المفضلة', 'Remove from favourites') : tr('أضف إلى المفضلة', 'Add to favourites')} onClick={() => toggleFavorite(product.id)}>
            <FnpIcon name="heart" size={18} weight={fav ? 'fill' : 'regular'} />
          </button>
          {images.length > 1 && <>
            <button type="button" className="fnp-pdp-nav-arrow is-prev" aria-label={tr('الصورة السابقة', 'Previous photo')} onClick={() => go(slide - 1)}><FnpIcon name="prev" size={16} weight="bold" /></button>
            <button type="button" className="fnp-pdp-nav-arrow is-next" aria-label={tr('الصورة التالية', 'Next photo')} onClick={() => go(slide + 1)}><FnpIcon name="next" size={16} weight="bold" /></button>
          </>}
          <div className="fnp-pdp-track" style={{transform: `translateX(-${slide * 100}%)`}}>
            {images.map((src, i) => <div className="fnp-pdp-slide" key={src} aria-hidden={i !== slide} role="group" aria-roledescription="slide" aria-label={`${i + 1} / ${images.length}`}>
              <img src={src} alt={`${name} — ${i + 1}`} width={800} height={800} loading={i === 0 ? 'eager' : 'lazy'} fetchPriority={i === 0 ? 'high' : 'auto'} draggable={false} />
            </div>)}
          </div>
          {images.length > 1 && <div className="fnp-liquid-dots" role="group" aria-label={tr('اختر الصورة', 'Choose photo')}>
            {images.map((_, i) => <button type="button" key={i} className={`fnp-liquid-dot${i === slide ? ' active' : ''}`} aria-label={tr(`صورة ${i + 1}`, `Photo ${i + 1}`)} aria-current={i === slide ? 'true' : undefined} onClick={() => go(i)} />)}
          </div>}
          {images.length > 1 && <span className="fnp-pdp-counter-pill" aria-hidden="true">{slide + 1} / {images.length}</span>}
        </div>
        {images.length > 1 && <div className="fnp-pdp-thumbs">
          {images.map((src, i) => <button type="button" key={src} className={`fnp-pdp-thumb${i === slide ? ' active' : ''}`} aria-label={tr(`عرض الصورة ${i + 1}`, `Show photo ${i + 1}`)} aria-pressed={i === slide} onClick={() => go(i)}>
            <img src={src} alt="" width={64} height={64} />
          </button>)}
        </div>}
      </div>

      <div className="fnp-pdp-details" data-testid="product-details-container">
        <div className="fnp-pdp-meta-row">
          {winner?.seller?.handle && <LocalizedClientLink href={`/sellers/${winner.seller.handle}`} className="fnp-seller-active-banner fnp-pdp-seller">
            <FnpIcon name="store" size={16} /><span>{sellerName(winner.seller, language)}</span><span aria-hidden>{language === 'ar' ? '‹' : '›'}</span>
          </LocalizedClientLink>}
          {eta && <span className="fnp-pcard-eta fnp-pdp-eta"><FnpIcon name="clock" size={13} /><span>{eta}</span></span>}
        </div>

        <h1 className="fnp-pdp-title" data-testid="product-title">{name}</h1>

        <div className="fnp-pdp-price-row" aria-live="polite">
          {winner
            ? <>
                <strong data-testid="product-price-current">{money(winner.amount)}</strong>
                {winner.original && <del>{money(winner.original)}</del>}
                {winner.original && <span className="fnp-save-pill">{tr(`وفّر ${formatMoney(winner.original - winner.amount, winner.currency, 'ar')}`, `Save ${formatMoney(winner.original - winner.amount, winner.currency, 'en')}`)}</span>}
                <span className={`fnp-stock-note${winner.stock > 0 ? '' : ' is-out'}`}>• {winner.stock > 0 ? tr('✓ متوفر', '✓ In stock') : tr('نفد مؤقتًا', 'Out of stock')}</span>
              </>
            : <span className="fnp-stock-note is-out">{variant ? tr('غير متوفر حاليًا', 'Currently unavailable') : tr('هذا الاختيار غير متوفر', 'This combination is not available')}</span>}
        </div>

        {localDescription(product, language) && <p className="fnp-pdp-description">{localDescription(product, language)}</p>}

        {options.filter(o => (o.values?.length || 0) > 1).map(o => {
          const key = o.title.toLowerCase();
          const current = selection[key];
          const values = isSize(o.title) ? [...(o.values || [])].sort((a, b) => sizeRank(a.value) - sizeRank(b.value)) : o.values || [];
          const valueInfo = values.map(v => {
            const candidate = variants.find(x => matches(x, {...selection, [key]: v.value}));
            return {value: v.value, variant: candidate, price: priceFor(candidate)};
          });
          const media = optionMedia(product.metadata, o.title);
          const swatchOf = (v: string) => media[v]?.swatch || SWATCHES[v.toLowerCase()];
          const imageOf = (v: {value: string; variant?: HttpTypes.StoreProductVariant}) => media[v.value]?.image || (isColor(o.title) ? v.variant?.thumbnail : undefined);
          const hasSwatches = isColor(o.title) && valueInfo.every(v => swatchOf(v.value));
          const thumbs = valueInfo.every(v => imageOf(v));
          // Prices read against the cheapest choice (e.g. "without pot"): it shows its price, the others "+X".
          const known = valueInfo.map(v => v.price).filter((p): p is number => p !== null);
          const base = known.length ? Math.min(...known) : null;
          const delta = (price: number | null) => price === null ? tr('غير متاح', 'Unavailable') : winner && base !== null && price > base ? `+${formatMoney(price - base, winner.currency, language)}` : '';
          return <fieldset className="fnp-option-group" key={o.id}>
            <legend className="fnp-variant-head"><span className="fnp-option-label">{label.title(o.title)}</span><span className="fnp-variant-selected-val">{current && label.value(current)}</span></legend>
            {hasSwatches && !thumbs && <div className="fnp-color-swatches-bar">
              {valueInfo.map(v => <button type="button" key={v.value} className={`fnp-color-dot-btn${v.value === current ? ' active' : ''}`} style={{background: swatchOf(v.value)}} aria-label={label.value(v.value)} aria-pressed={v.value === current} disabled={!v.variant} onClick={() => choose(o.title, v.value)} />)}
            </div>}
            {thumbs ? <div className="fnp-color-img-grid">
              {valueInfo.map(v => <button type="button" key={v.value} className={`fnp-color-img-card${v.value === current ? ' active' : ''}`} aria-pressed={v.value === current} disabled={!v.variant} onClick={() => choose(o.title, v.value)}>
                <div className="fnp-color-img-thumb"><img src={imageOf(v)!} alt="" width={160} height={160} loading="lazy" />{swatchOf(v.value) && <span className="fnp-color-swatch-badge" style={{background: swatchOf(v.value)}} />}{v.value === current && <span className="fnp-color-check" aria-hidden>✓</span>}</div>
                <strong>{label.value(v.value)}</strong><small>{delta(v.price) || (v.price !== null && winner ? formatMoney(v.price, winner.currency, language) : tr('مشمول', 'Included'))}</small>
              </button>)}
            </div>
            : isSize(o.title) || !hasSwatches ? <div className={isSize(o.title) ? 'fnp-size-pills' : 'fnp-finish-pills'}>
              {valueInfo.map(v => isSize(o.title)
                ? <button type="button" key={v.value} className={`fnp-size-pill${v.value === current ? ' active' : ''}`} aria-pressed={v.value === current} disabled={!v.variant} onClick={() => choose(o.title, v.value)}>
                    <strong>{label.value(v.value)}</strong>{v.price !== null && <small>{formatMoney(v.price, winner?.currency || 'qar', language)}</small>}
                  </button>
                : <button type="button" key={v.value} className={`fnp-finish-pill${v.value === current ? ' active' : ''}`} aria-pressed={v.value === current} disabled={!v.variant} onClick={() => choose(o.title, v.value)}>
                    <span aria-hidden>{v.value === current ? '●' : '○'}</span><span>{label.value(v.value)}{delta(v.price) && ` (${delta(v.price)})`}</span>
                  </button>)}
            </div> : null}
          </fieldset>;
        })}

        <div className="fnp-pdp-buy-bar">
          <FnpStepper variant="pdp" value={qty} label={tr('الكمية', 'Quantity')} canDecrease={qty > 1} canIncrease={qty < available} onDecrease={() => setQty(q => q - 1)} onIncrease={() => setQty(q => q + 1)} />
          <button type="button" className="fnp-promo-dark-cta fnp-pdp-add" data-testid="product-add-to-cart-button" disabled={!purchasable || isAddingItem} onClick={() => add()}>
            {status === 'added' ? <><FnpIcon name="check" size={16} weight="bold" />{tr('تمت الإضافة', 'Added')}</>
              : isAddingItem ? tr('جارٍ الإضافة…', 'Adding…')
              : purchasable && winner ? <><FnpIcon name="plus" size={15} weight="bold" />{tr(`أضف للسلة • ${money(winner.amount * qty)}`, `Add to bag • ${money(winner.amount * qty)}`)}</>
              : tr('غير متوفر حاليًا', 'Currently unavailable')}
          </button>
          <button type="button" className="fnp-btn-outline-green fnp-pdp-buy-now" disabled={!purchasable || isAddingItem} onClick={() => add('/cart')}>
            <span>{tr('اشترِ الآن', 'Buy now')}</span><FnpIcon name="arrow" size={16} directional />
          </button>
        </div>
        {status === 'error' && <p role="alert" className="fnp-pcard-error">{tr('تعذرت الإضافة. راجع توفر المنتج وحاول مرة ثانية.', 'Could not add this item. Check availability and try again.')}</p>}
        {variantOffers.length > 1 && <button type="button" className="fnp-view-all-pill fnp-compare-btn" onClick={() => setCompare(true)}>{tr('قارن عروض البائعين', 'Compare seller offers')} ({variantOffers.length})</button>}
        {compare && <CompareOffersModal offers={variantOffers} locale={locale} variantLabel={variant?.title || undefined} onClose={() => setCompare(false)} />}
      </div>
    </div>

    <ProductGuide product={product} attributes={attributes.map(a => ({id: a.id, name: a.attribute!.name, value: a.value}))} />

    {related.length > 0 && <section className="fnp-related" aria-labelledby="fnp-related">
      <div className="fnp-heading-row">
        <div><h2 id="fnp-related">{tr('منتجات تكمّل اختيارك', 'Pairs beautifully with')}</h2><p>{tr('تنسيقات متناغمة مع اختيارك', 'Companions for your corner')}</p></div>
      </div>
      <div className="fnp-product-grid">{related.map(p => <FnpProductCard key={p.id} product={p} offer={relatedOffers[p.id] || null} />)}</div>
    </section>}
  </div>;
}
