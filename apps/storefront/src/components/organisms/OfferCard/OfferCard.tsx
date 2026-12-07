"use client"
import type {StoreOffer} from '@/lib/helpers/buybox';
import {FnpProductCard} from '@/components/yasminat/fnp/FnpProductCard';
import {toFnpOffer} from '@/components/yasminat/fnp/model';
/** Offer entry point (offers page, seller pages): the same shared product card, with this offer. */
export const OfferCard = ({offer}: {offer: StoreOffer; locale?: string; className?: string}) =>
  offer.product ? <FnpProductCard product={{id: offer.product.id, title: offer.product.title || '', handle: offer.product.handle || '', thumbnail: offer.product.thumbnail || null}} offer={toFnpOffer(offer)} /> : null;
