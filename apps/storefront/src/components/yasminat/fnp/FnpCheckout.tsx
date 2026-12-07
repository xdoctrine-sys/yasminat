'use client';
// Checkout screen of the template. The address, delivery and payment forms are the
// storefront's working Medusa/Mercur sections, placed in the template's cards; the
// summary is the shared FnpSummary with the real "place order" button.
import type {ReactNode} from 'react';
import {useSearchParams} from 'next/navigation';
import type {HttpTypes} from '@medusajs/types';
import LocalizedClientLink from '@/components/molecules/LocalizedLink/LocalizedLink';
import {useYasminat} from '../Provider';
import {FnpIcon} from './Icons';
import {FnpIntro} from './FnpIntro';
import {FnpSummary} from './FnpSummary';

export function FnpCheckoutSteps() {
  const {tr} = useYasminat();
  const step = useSearchParams().get('step');
  const second = step === 'payment' || step === 'review';
  const item = (n: string, label: string, active: boolean) => <span className={`fnp-checkout-step${active ? ' active' : ''}`} aria-current={active ? 'step' : undefined}><b>{n}</b><span>{label}</span></span>;
  return <nav className="fnp-checkout-steps" aria-label={tr('مراحل إتمام الطلب', 'Checkout progress')}>
    {item('01', tr('بيانات التوصيل', 'Delivery'), !second)}
    <span className="fnp-checkout-line" aria-hidden="true" />
    {item('02', tr('المراجعة والتأكيد', 'Review & confirm'), second)}
  </nav>;
}

export function FnpCheckout({cart, forms, placeOrder}: {cart: HttpTypes.StoreCart | null; forms: ReactNode; placeOrder: ReactNode}) {
  const {tr} = useYasminat();
  return <div className="fnp-wrap fnp-screen-body fnp-checkout" data-testid="checkout-page">
    <nav className="fnp-breadcrumb" aria-label={tr('مسار التصفح', 'Breadcrumb')}>
      <LocalizedClientLink href="/cart" className="fnp-back-link"><FnpIcon name="arrow" size={14} directional className="fnp-back-icon" />{tr('الرجوع إلى السلة', 'Back to bag')}</LocalizedClientLink>
    </nav>
    <FnpIntro eyebrow="A GREENER HOME AWAITS" title={tr('خلّ الخضرة توصل', 'Let a little green arrive')} copy={tr('بيانات التوصيل وملاحظاتك، وكل التفاصيل قبل التأكيد.', 'Your delivery details, notes and order, all in one place.')} />
    <FnpCheckoutSteps />
    <div className="fnp-cart-layout">
      <div className="fnp-checkout-forms" data-testid="checkout-steps-container">{forms}</div>
      <FnpSummary cart={cart} title={tr('ملخص طلبيتك', 'Your order')} showCount>
        {placeOrder}
        <p className="fnp-summary-secure"><FnpIcon name="check" size={13} />{tr('طرق الدفع المتاحة تظهر في خطوة الدفع.', 'Available payment methods appear at the payment step.')}</p>
      </FnpSummary>
    </div>
  </div>;
}
