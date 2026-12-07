import {Suspense} from 'react';
import type {Metadata} from 'next';

import PaymentWrapper from '@/components/organisms/PaymentContainer/PaymentWrapper';
import {CartAddressSection} from '@/components/sections/CartAddressSection/CartAddressSection';
import CartPaymentSection from '@/components/sections/CartPaymentSection/CartPaymentSection';
import PaymentButton from '@/components/sections/CartReview/PaymentButton';
import CartShippingMethodsSection from '@/components/sections/CartShippingMethodsSection/CartShippingMethodsSection';
import {FnpCart} from '@/components/yasminat/fnp/FnpCart';
import {FnpCheckout} from '@/components/yasminat/fnp/FnpCheckout';
import {retrieveCart} from '@/lib/data/cart';
import {retrieveCustomer} from '@/lib/data/customer';
import {listCartShippingMethods} from '@/lib/data/fulfillment';
import {listCartPaymentMethods} from '@/lib/data/payment';

export const metadata: Metadata = {title: 'إتمام الطلب | Checkout', robots: {index: false, follow: false}};

export default function CheckoutPage() {
  return <Suspense fallback={<div className="fnp-wrap fnp-screen-body" data-testid="checkout-page-loading" />}><CheckoutPageContent /></Suspense>;
}

async function CheckoutPageContent() {
  const cart = await retrieveCart();
  // No cart (or an empty one): the bag screen shows its empty state.
  if (!cart?.items?.length) return <FnpCart />;

  const [shippingMethods, paymentMethods, customer] = await Promise.all([
    listCartShippingMethods(cart.id, false),
    listCartPaymentMethods(cart.region?.id ?? ''),
    retrieveCustomer(),
  ]);

  // Every seller in the cart needs a shipping method (one per seller), then a payment.
  const sellers = new Set((cart.items as {offer?: {seller_id?: string}}[]).map(i => i.offer?.seller_id).filter(Boolean)).size;
  const shipped = (cart.shipping_methods?.length ?? 0) > 0 && (cart.shipping_methods?.length ?? 0) >= sellers;
  const paidByGiftCard = !!(cart as {gift_cards?: unknown[]}).gift_cards?.length && cart.total === 0;
  const ready = !!cart.shipping_address && shipped && (!!cart.payment_collection || paidByGiftCard);

  return <PaymentWrapper cart={cart}>
    <FnpCheckout
      cart={cart}
      forms={<>
        <div className="fnp-form-card"><CartAddressSection cart={cart} customer={customer} /></div>
        <div className="fnp-form-card"><CartShippingMethodsSection cart={cart} availableShippingMethods={shippingMethods as never} /></div>
        <div className="fnp-form-card"><CartPaymentSection cart={cart} availablePaymentMethods={paymentMethods} /></div>
      </>}
      placeOrder={ready ? <PaymentButton cart={cart} data-testid="submit-order-button" /> : null}
    />
  </PaymentWrapper>;
}
