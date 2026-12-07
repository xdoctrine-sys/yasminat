'use client';
// Shared empty state (favourites, bag, orders…) in the template's card style.
import LocalizedClientLink from '@/components/molecules/LocalizedLink/LocalizedLink';
import {FnpIcon, type FnpIconName} from './Icons';

export function FnpEmpty({icon, title, copy, cta}: {icon: FnpIconName; title: string; copy: string; cta?: {href: string; label: string}}) {
  return <div className="fnp-form-card fnp-empty-card">
    <div className="fnp-empty-icon"><FnpIcon name={icon} size={26} /></div>
    <h2>{title}</h2>
    <p>{copy}</p>
    {cta && <LocalizedClientLink href={cta.href} className="fnp-promo-dark-cta">{cta.label}</LocalizedClientLink>}
  </div>;
}
