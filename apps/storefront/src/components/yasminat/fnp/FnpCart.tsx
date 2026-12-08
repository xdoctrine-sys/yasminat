'use client';
// Bag screen of the template, on the real Medusa cart. Lines stay grouped by store
// because each Mercur seller prepares and delivers its own items.
import type {HttpTypes} from '@medusajs/types';
import LocalizedClientLink from '@/components/molecules/LocalizedLink/LocalizedLink';
import {useCartContext} from '@/components/providers';
import {cartSellerGroups} from '@/lib/helpers/cart-seller-groups';
import {filterValidCartItems} from '@/lib/helpers/filter-valid-cart-items';
import {useYasminat} from '../Provider';
import {FnpIcon} from './Icons';
import {FnpBreadcrumb} from './FnpBreadcrumb';
import {FnpEmpty} from './FnpEmpty';
import {FnpIntro} from './FnpIntro';
import {FnpStepper} from './FnpStepper';
import {FnpSummary} from './FnpSummary';
import {formatMoney, sellerName, optionLabels, localName} from './model';

type Line = HttpTypes.StoreCartLineItem & {offer?: {seller?: {name?: string; handle?: string; metadata?: Record<string, unknown> | null}}};

export function FnpCart() {
  const {tr, language} = useYasminat();
  const {cart, updateCartItem, removeCartItem} = useCartContext();
  const items = filterValidCartItems(cart?.items || []) as Line[];
  const count = items.reduce((n, item) => n + item.quantity, 0);
  const currency = cart?.currency_code || 'qar';
  const money = (n: number) => formatMoney(n, currency, language);
  const groups = cartSellerGroups(items);

  return <div className="fnp-wrap fnp-screen-body">
    <FnpBreadcrumb crumbs={[{name: 'الرئيسية', nameEn: 'Home', path: '/'}, {name: 'السلة', nameEn: 'Shopping bag', path: '/cart'}]} />
    <FnpIntro eyebrow="YOUR LITTLE COLLECTION" title={`${tr('سلة اختياراتك', 'Your shopping bag')} (${count})`} copy={tr('راجع المنتجات والكميات قبل إتمام الطلب.', 'Review your selection and quantities before checkout.')} />

    {!items.length
      ? <FnpEmpty icon="bag" title={tr('سلتك فارغة حالياً', 'Your bag is currently empty')} copy={tr('استكشف النباتات والأحواض ومستلزمات البيت والحديقة من متاجر قطر.', 'Explore plants, planters and home & garden essentials from shops across Qatar.')} cta={{href: '/departments', label: tr('تصفح الأقسام والمنتجات', 'Explore categories')}} />
      : <div className="fnp-cart-layout" data-testid="cart">
          <div>
            {groups.map(group => <section key={group.id} className="fnp-cart-group" aria-label={sellerName((group.items[0] as Line).offer?.seller, language) || tr('ياسمينات', 'Yasminat')}>
              {groups.length > 1 && <header className="fnp-cart-group-head"><FnpIcon name="store" size={16} /><strong>{sellerName((group.items[0] as Line).offer?.seller, language) || tr('ياسمينات', 'Yasminat')}</strong><small>{tr('توصيل مستقل من هذا المتجر', 'Delivered separately by this store')}</small></header>}
              {(group.items as Line[]).map(item => {
                const fromVariant = (item.variant?.options || []).map(o => [o.option?.title || o.option_id || '', o.value] as [string, unknown]);
                const options = (fromVariant.length ? fromVariant : Object.entries(item.variant_option_values || {})).filter(([k, v]) => k !== '__default__' && v !== '__default__');
                const href = `/products/${item.product_handle}`;
                const title = item.product ? localName({...item.product, title: item.product.title || item.product_title}, language) : item.product_title || '';
                return <article className="fnp-cart-card" key={item.id} data-testid={`cart-item-${item.id}`}>
                  <LocalizedClientLink href={href} tabIndex={-1} aria-hidden="true"><img src={item.thumbnail || '/images/placeholder.svg'} alt="" width={84} height={84} /></LocalizedClientLink>
                  <div className="fnp-cart-info">
                    {item.offer?.seller?.name && <span className="fnp-cart-seller">{sellerName(item.offer.seller, language)}</span>}
                    <LocalizedClientLink href={href} className="fnp-cart-title" data-testid="cart-item-title">{title}</LocalizedClientLink>
                    {options.length > 0 && <span className="fnp-cart-options">{options.map(([, v]) => optionLabels(item.product?.metadata, language).value(String(v))).join(' · ')} · <LocalizedClientLink href={href}>{tr('اختر خيارًا آخر', 'Choose another option')}</LocalizedClientLink></span>}
                    <div className="fnp-cart-price"><strong data-testid="cart-item-price">{money((item.unit_price ?? 0) * item.quantity)}</strong>{item.quantity > 1 && <span>({money(item.unit_price ?? 0)} {tr('للقطعة', 'each')})</span>}</div>
                  </div>
                  <div className="fnp-cart-card-actions">
                    <FnpStepper variant="line" value={item.quantity} label={`${tr('الكمية', 'Quantity')}: ${title}`} canDecrease={item.quantity > 1} onDecrease={() => updateCartItem(item.id, item.quantity - 1)} onIncrease={() => updateCartItem(item.id, item.quantity + 1)} />
                    <button type="button" className="fnp-close-circle fnp-cart-remove" aria-label={`${tr('حذف', 'Remove')}: ${title}`} onClick={() => removeCartItem(item.id)}><FnpIcon name="close" size={14} /></button>
                  </div>
                </article>;
              })}
            </section>)}
          </div>

          <FnpSummary cart={cart} title={tr('ملخص الطلب', 'Order summary')}>
            <LocalizedClientLink href="/checkout?step=address" className="fnp-promo-dark-cta fnp-summary-cta"><span>{tr('متابعة إتمام الطلب', 'Proceed to checkout')}</span><FnpIcon name="arrow" size={16} directional /></LocalizedClientLink>
            <LocalizedClientLink href="/departments" className="fnp-summary-continue">{tr('مواصلة التسوق', 'Keep shopping')}</LocalizedClientLink>
          </FnpSummary>
        </div>}
  </div>;
}
