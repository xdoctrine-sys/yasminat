'use client';
// Mobile tab bar (maquette model 03 "Floating Orb": the active icon rises into an
// emerald orb that slides between tabs, gold dot under the label) and WhatsApp button.
import type {CSSProperties} from 'react';
import LocalizedClientLink from '@/components/molecules/LocalizedLink/LocalizedLink';
import {useCartContext} from '@/components/providers';
import {useYasminat} from '../Provider';
import {FnpIcon, type FnpIconName} from './Icons';
import {useSection, WHATSAPP} from './chrome-shared';

export function FnpTabBar() {
  const {tr, favorites} = useYasminat();
  const {cart} = useCartContext();
  const section = useSection();
  const cartCount = cart?.items?.reduce((n, item) => n + item.quantity, 0) || 0;
  const favCount = favorites.length;
  const tabs: {key: string; href: string; icon: FnpIconName; ar: string; en: string; count?: number}[] = [
    {key: 'home', href: '/', icon: 'home', ar: 'الرئيسية', en: 'Home'},
    {key: 'categories', href: '/departments', icon: 'grid', ar: 'الأقسام', en: 'Categories'},
    {key: 'cart', href: '/cart', icon: 'bag', ar: 'السلة', en: 'Bag', count: cartCount},
    {key: 'favorites', href: '/favorites', icon: 'heart', ar: 'المفضلة', en: 'Favourites', count: favCount},
    {key: 'account', href: '/account', icon: 'user', ar: 'حسابي', en: 'Account'},
  ];
  return <>
    {WHATSAPP && <a className="fnp-wa-fab" href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noopener noreferrer" aria-label={tr('تواصل عبر واتساب', 'Contact us on WhatsApp')}><FnpIcon name="whatsapp" size={24} weight="fill" /></a>}
    <nav className="fnp-mobile-tabs" aria-label={tr('التنقل الرئيسي', 'Main navigation')}>
      <span className="fnp-tab-orb" style={{'--active-idx': Math.max(0, tabs.findIndex(tab => tab.key === section))} as CSSProperties} aria-hidden />
      {tabs.map(tab => {
        const active = section === tab.key;
        return <LocalizedClientLink key={tab.key} href={tab.href} className={`fnp-tab-btn${active ? ' active' : ''}`} aria-current={active ? 'page' : undefined}>
          <span className="fnp-tab-icon-pill"><FnpIcon name={tab.icon} size={19} weight={active ? 'fill' : 'duotone'} />{!!tab.count && <b className={`fnp-tab-count${tab.key === 'favorites' ? ' is-fav' : ''}`} aria-hidden>{tab.count}</b>}</span>
          <span>{tr(tab.ar, tab.en)}{!!tab.count && <span className="fnp-sr-only"> ({tab.count})</span>}</span>
          <i className="fnp-tab-gold-dot" aria-hidden />
        </LocalizedClientLink>;
      })}
    </nav>
  </>;
}
