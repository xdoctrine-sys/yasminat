'use client';
// Favourites screen of the template, on the favourites saved in this browser.
import {useEffect, useState} from 'react';
import {useParams} from 'next/navigation';
import {useCartContext} from '@/components/providers';
import {useYasminat} from '../Provider';
import {favoriteCards} from './actions';
import {FnpBreadcrumb} from './FnpBreadcrumb';
import {FnpEmpty} from './FnpEmpty';
import {FnpIntro} from './FnpIntro';
import {FnpProductCard, type FnpCardProduct} from './FnpProductCard';
import type {FnpOffer} from './model';

export function FnpFavorites() {
  const {tr, favorites} = useYasminat();
  const {addToCart} = useCartContext();
  const locale = String(useParams().locale || 'qa');
  const [data, setData] = useState<{products: FnpCardProduct[]; offers: Record<string, FnpOffer>} | null>(null);
  const [failed, setFailed] = useState(false);
  const [adding, setAdding] = useState(false);
  const [note, setNote] = useState('');
  const key = favorites.join(',');
  useEffect(() => {
    let live = true;
    setFailed(false);
    favoriteCards(favorites, locale).then(d => {if (live) setData(d);}).catch(() => {if (live) setFailed(true);});
    return () => {live = false;};
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, locale]);
  const products = (data?.products || []).filter(p => favorites.includes(p.id));
  // "Add all" only takes items that need no option choice and are in stock.
  const ready = products.filter(p => (p.variantCount ?? 0) <= 1 && (data?.offers[p.id]?.stock || 0) > 0);
  const addAll = async () => {
    setAdding(true); setNote('');
    let added = 0;
    for (const p of ready) {
      try {await addToCart({offerId: data!.offers[p.id].id, quantity: 1, countryCode: locale}); added++;} catch { /* keep going */ }
    }
    setAdding(false);
    setNote(tr(`أضفنا ${added} من ${products.length} منتجات للسلة.`, `Added ${added} of ${products.length} items to your bag.`));
  };

  return <div className="fnp-wrap fnp-screen-body">
    <FnpBreadcrumb crumbs={[{name: 'الرئيسية', nameEn: 'Home', path: '/'}, {name: 'المفضلة', nameEn: 'Favourites', path: '/favorites'}]} />
    <FnpIntro
      eyebrow="YOUR GREEN WISHLIST"
      title={`${tr('المفضلة', 'Your favourites')} (${favorites.length})`}
      copy={tr('نباتات وتفاصيل حفظتها عشان ترجع لها.', 'Plants and details you have saved for later.')}
      action={products.length > 0 ? <button type="button" className="fnp-promo-dark-cta" disabled={!ready.length || adding} title={!ready.length ? tr('ما فيه منتجات متوفرة بدون اختيار مقاس', 'No in-stock items without options') : undefined} onClick={addAll}>
        + {adding ? tr('جارٍ الإضافة…', 'Adding…') : tr('أضف الكل إلى السلة', 'Add all to bag')}
      </button> : undefined}
    />
    {note && <p role="status" className="fnp-status-note">{note}</p>}
    {failed ? <p role="alert" className="fnp-empty">{tr('تعذر تحميل المفضلة. حاول مرة ثانية.', 'Could not load your favourites. Please try again.')}</p>
      : !favorites.length ? <FnpEmpty icon="heart" title={tr('قائمة المفضلة فارغة حالياً', 'No saved favourites yet')} copy={tr('اضغط على القلب ♡ على أي نبتة أو مزهرية لحفظها هنا.', 'Tap the heart ♡ on any plant, planter or bouquet to save it here.')} cta={{href: '/departments', label: tr('اكتشف المختارات', 'Discover the collection')}} />
      : <div className="fnp-product-grid" aria-busy={!data}>
          {products.map(p => <FnpProductCard key={p.id} product={p} offer={data?.offers[p.id] ?? null} />)}
          {!data && <p className="fnp-empty" role="status">{tr('جارٍ تحميل اختياراتك…', 'Loading your favourites…')}</p>}
        </div>}
  </div>;
}
