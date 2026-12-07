"use client"
import type {HttpTypes} from '@medusajs/types';
import type {Product} from '@/types/product';
import {FnpProductCard} from '@/components/yasminat/fnp/FnpProductCard';
/** Listing entry point: renders the single shared product card. */
export const ProductCard = ({product}: {product: HttpTypes.StoreProduct | Product; className?: string}) =>
  product ? <FnpProductCard product={product as HttpTypes.StoreProduct} /> : null;
