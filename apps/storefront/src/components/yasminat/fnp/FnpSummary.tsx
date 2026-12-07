'use client';
// Shared order summary box (bag and checkout): promo code, totals, then the caller's actions.
import {useState, useTransition, type ReactNode} from 'react';
import type {HttpTypes} from '@medusajs/types';
import {useCartContext} from '@/components/providers';
import {applyPromotions, deletePromotionCode} from '@/lib/data/cart';
import {useYasminat} from '../Provider';
import {FnpIcon} from './Icons';
import {formatMoney} from './model';

export function FnpSummary({cart, title, showCount = false, children}: {cart: HttpTypes.StoreCart | null; title: string; showCount?: boolean; children?: ReactNode}) {
  const {tr, language} = useYasminat();
  const {refreshCart} = useCartContext();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [pending, startTransition] = useTransition();
  const money = (n: number) => formatMoney(n, cart?.currency_code || 'qar', language);
  const promotions = (cart as HttpTypes.StoreCart & {promotions?: {id: string; code?: string}[]} | null)?.promotions || [];
  const deliveryPending = !cart?.shipping_methods?.length;
  const count = (cart?.items || []).reduce((n, i) => n + i.quantity, 0);
  const apply = () => {
    if (!code.trim()) return;
    setError('');
    startTransition(async () => {
      const result = await applyPromotions([code.trim()]);
      if (!result.success || !result.applied) {setError(tr('الكود غير صالح أو غير متاح لهذه السلة.', 'This code is not valid for this bag.')); return;}
      setCode(''); await refreshCart();
    });
  };
  const remove = (value: string) => startTransition(async () => {await deletePromotionCode(value); await refreshCart();});

  return <aside className="fnp-summary-box" data-testid="cart-summary" aria-labelledby="fnp-summary-title">
    <h2 id="fnp-summary-title" className="fnp-summary-title">{title}</h2>
    {promotions.length
      ? promotions.map(p => <div className="fnp-promo-applied" key={p.id}><span><FnpIcon name="tag" size={14} /> {p.code}</span><button type="button" className="fnp-btn-outline-green" disabled={pending} onClick={() => p.code && remove(p.code)}>{tr('إزالة', 'Remove')}</button></div>)
      : <form className="fnp-promo-form" onSubmit={e => {e.preventDefault(); apply();}}>
          <input value={code} onChange={e => {setCode(e.target.value); setError('');}} aria-label={tr('كود الخصم', 'Promo code')} placeholder={tr('كود الخصم', 'Promo code')} aria-invalid={!!error} />
          <button type="submit" className="fnp-btn-outline-green" disabled={pending || !code.trim()}>{tr('تطبيق', 'Apply')}</button>
        </form>}
    {error && <p role="alert" className="fnp-pcard-error">{error}</p>}
    {showCount && <div className="fnp-summary-line"><span>{tr('عدد القطع', 'Items')}</span><strong>{count}</strong></div>}
    <div className="fnp-summary-line"><span>{tr('المجموع الفرعي', 'Subtotal')}</span><strong>{money(cart?.item_subtotal || 0)}</strong></div>
    {!!cart?.discount_total && <div className="fnp-summary-line is-discount"><span>{tr('الخصم', 'Discount')}</span><span>− {money(cart.discount_total)}</span></div>}
    <div className="fnp-summary-line"><span>{tr('التوصيل', 'Delivery')}</span><strong>{deliveryPending ? tr('يتحدد عند اختيار التوصيل', 'Set when you choose delivery') : money(cart?.shipping_subtotal || 0)}</strong></div>
    {!!cart?.tax_total && <div className="fnp-summary-line"><span>{tr('الضريبة', 'Tax')}</span><strong>{money(cart.tax_total)}</strong></div>}
    <div className="fnp-summary-total" data-testid="cart-summary-total"><span>{deliveryPending ? tr('الإجمالي قبل التوصيل', 'Total before delivery') : tr('الإجمالي النهائي', 'Total to pay')}</span><span>{money(cart?.total || 0)}</span></div>
    {children}
  </aside>;
}
