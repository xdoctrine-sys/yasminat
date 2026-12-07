import type {Metadata} from 'next';
import {FnpCart} from '@/components/yasminat/fnp/FnpCart';

export const metadata: Metadata = {title: 'السلة | Bag', robots: {index: false, follow: false}};

export default function CartPage() {return <FnpCart />;}
