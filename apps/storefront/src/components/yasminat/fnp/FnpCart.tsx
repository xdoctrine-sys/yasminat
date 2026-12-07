'use client';
// Bag screen of the template, on the real Medusa cart. Lines stay grouped by store
// because each Mercur seller prepares and delivers its own items.
import {useState, useTransition} from 'react';
import type {HttpTypes} from '@medusajs/types';
import LocalizedClientLink from '@/components/molecules/LocalizedLink/LocalizedLink';
import {useCartContext} from '@/components/providers';
import {applyPromotions, deletePromotionCode} from '@/lib/data/cart';
import {cartSellerGroups} from '@/lib/helpers/cart-seller-groups';
import {filterValidCartItems} from '@/lib/helpers/filter-valid-cart-items';
import {useYasminat} from '../Provider';
import {FnpIcon} from './Icons';
import {FnpBreadcrumb} from './FnpBreadcrumb';
import {FnpEmpty} from './FnpEmpty';
import {FnpIntro} from './FnpIntro';
import {FnpStepper} from './FnpStepper';
import {formatMoney} from './model';

type Line = HttpTypes.StoreCartLineItem & {offer?: {seller?: {name?: string; handle?: string}}};

export function FnpCart() {
  const {tr, language} = useYasminat();
  const {cart, updateCartItem, removeCartItem, refreshCart} = useCartContext();
  const [code, setCode] = useState('');
  const [promoError, setPromoError] = useState('');
  const [pending, startTransition] = useTransition();
  const items = filterValidCartItems(cart?.items || []) as Line[];
  const count = items.reduce((n, item) => n + item.quantity, 0);
  const currency = cart?.currency_code || 'qar';
  const money = (n: number) => formatMoney(n, currency, language);
  const groups = cartSellerGroups(items);
  const promotions = (cart as HttpTypes.StoreCart & {promotions?: {id: string; code?: string}[]} | null)?.promotions || [];
  const deliveryPending = !cart?.shipping_methods?.length;

  const apply = () => {
    if (!code.trim()) return;
    setPromoError('');
    startTransition(async () => {
      const result = await applyPromotions([code.trim()]);
      if (!result.success || !result.applied) {setPromoError(tr('الكود غير صالح أو غير متاح لهذه السلة.', 'This code is not valid for this bag.')); return;}
      setCode(''); await refreshCart();
    });
  };
  const removeCode = (value: string) => startTransition(async () => {await deletePromotionCode(value); await refreshCart();});

  return <div className="fnp-wrap fnp-screen-body">
    <FnpBreadcrumb crumbs={[{name: 'الرئيسية', nameEn: 'Home', path: '/'}, {name: 'السلة', nameEn: 'Shopping bag', path: '/cart'}]} />
    <FnpIntro eyebrow="YOUR LITTLE COLLECTION" title={`${tr('سلة اختياراتك', 'Your shopping bag')} (${count})`} copy={tr('راجع المنتجات والكميات قبل إتمام الطلب.', 'Review your selection and quantities before checkout.')} />

    {!items.length
      ? <FnpEmpty icon="bag" title={tr('سلتك فارغة حالياً', 'Your bag is currently empty')} copy={tr('استكشف النباتات والأحواض ومستلزمات البيت والحديقة من متاجر قطر.', 'Explore plants, planters and home & garden essentials from shops across Qatar.')} cta={{href: '/departments', label: tr('تصفح الأقسام والمنتجات', 'Explore categories')}} />
      : <div className="fnp-cart-layout" data-testid="cart">
          <div>
            {groups.map(group => <section key={group.id} className="fnp-cart-group" aria-label={group.name || tr('ياسمينات', 'Yasminat')}>
              {groups.length > 1 && <header className="fnp-cart-group-head"><FnpIcon name="store" size={16} /><strong>{group.name || tr('ياسمينات', 'Yasminat')}</strong><small>{tr('توصيل مستقل من هذا المتجر', 'Delivered separately by this store')}</small></header>}
              {(group.items as Line[]).map(item => {
                const options = Object.entries(item.variant_option_values || {}).filter(([k]) => k !== '__default__');
                const href = `/products/${item.product_handle}`;
                return <article className="fnp-cart-card" key={item.id} data-testid={`cart-item-${item.id}`}>
                  <LocalizedClientLink href={href} tabIndex={-1} aria-hidden="true"><img src={item.thumbnail || '/images/placeholder.svg'} alt="" width={84} height={84} /></LocalizedClientLink>
                  <div className="fnp-cart-info">
                    {item.offer?.seller?.name && <span className="fnp-cart-seller">{item.offer.seller.name}</span>}
                    <LocalizedClientLink href={href} className="fnp-cart-title" data-testid="cart-item-title">{item.product_title}</LocalizedClientLink>
                    {options.length > 0 && <span className="fnp-cart-options">{options.map(([, v]) => String(v)).join(' · ')}</span>}
                    <div className="fnp-cart-price"><strong data-testid="cart-item-price">{money((item.unit_price ?? 0) * item.quantity)}</strong>{item.quantity > 1 && <span>({money(item.unit_price ?? 0)} {tr('للقطعة', 'each')})</span>}</div>
                  </div>
                  <div className="fnp-cart-card-actions">
                    <FnpStepper variant="line" value={item.quantity} label={`${tr('الكمية', 'Quantity')}: ${item.product_title}`} canDecrease={item.quantity > 1} onDecrease={() => updateCartItem(item.id, item.quantity - 1)} onIncrease={() => updateCartItem(item.id, item.quantity + 1)} />
                    <button type="button" className="fnp-close-circle fnp-cart-remove" aria-label={`${tr('حذف', 'Remove')}: ${item.product_title}`} onClick={() => removeCartItem(item.id)}><FnpIcon name="close" size={14} /></button>
                  </div>
                </article>;
              })}
            </section>)}
          </div>

          <aside className="fnp-summary-box" data-testid="cart-summary" aria-labelledby="fnp-summary-title">
            <h2 id="fnp-summary-title" className="fnp-summary-title">{tr('ملخص الطلب', 'Order summary')}</h2>
            {promotions.length
              ? promotions.map(p => <div className="fnp-promo-applied" key={p.id}><span><FnpIcon name="tag" size={14} /> {p.code}</span><button type="button" className="fnp-btn-outline-green" disabled={pending} onClick={() => p.code && removeCode(p.code)}>{tr('إزالة', 'Remove')}</button></div>)
              : <form className="fnp-promo-form" onSubmit={e => {e.preventDefault(); apply();}}>
                  <input value={code} onChange={e => {setCode(e.target.value); setPromoError('');}} aria-label={tr('كود الخصم', 'Promo code')} placeholder={tr('كود الخصم', 'Promo code')} aria-invalid={!!promoError} />
                  <button type="submit" className="fnp-btn-outline-green" disabled={pending || !code.trim()}>{tr('تطبيق', 'Apply')}</button>
                </form>}
            {promoError && <p role="alert" className="fnp-pcard-error">{promoError}</p>}
            <div className="fnp-summary-line"><span>{tr('المجموع الفرعي', 'Subtotal')}</span><strong>{money(cart?.item_subtotal || 0)}</strong></div>
            {!!cart?.discount_total && <div className="fnp-summary-line is-discount"><span>{tr('الخصم', 'Discount')}</span><span>− {money(cart.discount_total)}</span></div>}
            <div className="fnp-summary-line"><span>{tr('التوصيل', 'Delivery')}</span><strong>{deliveryPending ? tr('يتحدد عند إتمام الطلب', 'Calculated at checkout') : money(cart?.shipping_subtotal || 0)}</strong></div>
            {!!cart?.tax_total && <div className="fnp-summary-line"><span>{tr('الضريبة', 'Tax')}</span><strong>{money(cart.tax_total)}</strong></div>}
            <div className="fnp-summary-total" data-testid="cart-summary-total"><span>{deliveryPending ? tr('الإجمالي قبل التوصيل', 'Total before delivery') : tr('الإجمالي الشامل', 'Total')}</span><span>{money(cart?.total || 0)}</span></div>
            <LocalizedClientLink href="/checkout?step=address" className="fnp-promo-dark-cta fnp-summary-cta"><span>{tr('متابعة إتمام الطلب', 'Proceed to checkout')}</span><FnpIcon name="arrow" size={16} directional /></LocalizedClientLink>
            <LocalizedClientLink href="/departments" className="fnp-summary-continue">{tr('مواصلة التسوق', 'Keep shopping')}</LocalizedClientLink>
          </aside>
        </div>}
  </div>;
}
