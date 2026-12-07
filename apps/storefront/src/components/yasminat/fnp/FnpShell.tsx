'use client';
// The one site chrome: every storefront page renders inside it (see organisms/SiteChrome).
// Screens not yet ported to the FNP template keep their content styling through the
// approved-design wrapper below, but share this header, footer and tab bar.
import type {ReactNode} from 'react';
import {useParams, usePathname} from 'next/navigation';
import {useYasminat} from '../Provider';
import {yasminatScreen} from '../navigation';
import {FnpHeader} from './FnpHeader';
import {FnpFooter} from './FnpFooter';
import {FnpTabBar} from './FnpTabBar';
import {MascotDock} from '../approved/MascotDock';
import {isFnpRoute} from './routes';
import type {FnpCategory} from './chrome-shared';
import './fnp.css';

export function FnpShell({categories, children}: {categories: FnpCategory[]; children: ReactNode}) {
  const {language} = useYasminat();
  const pathname = usePathname(), params = useParams();
  const locale = String(params.locale);
  const ported = isFnpRoute(pathname, locale);
  const screen = yasminatScreen(pathname, locale);
  return <div className="fnp-store" dir={language === 'ar' ? 'rtl' : 'ltr'} lang={language}>
    <FnpHeader categories={categories} />
    <div id="fnp-main">
      {ported ? children : <div className="yas-approved fnp-legacy"><section className="screen-shell actual-site-frame"><div className="screen" data-screen={screen}>{children}</div></section></div>}
    </div>
    <FnpFooter />
    <FnpTabBar />
    <MascotDock />
  </div>;
}
