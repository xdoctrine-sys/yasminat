'use client';
// Footer of the FNP template, identical on every page.
import type {ReactNode} from 'react';
import LocalizedClientLink from '@/components/molecules/LocalizedLink/LocalizedLink';
import {useYasminat} from '../Provider';
import {Brand, WHATSAPP} from './chrome-shared';
import art from './footer-art.json';

const env = (value: string | undefined) => (value && /^https:\/\//.test(value) ? value : '');
// Store and social links light up once their URLs are configured; until then the
// template's badges are shown as-is but are not clickable.
const STORES = [
  {key: 'ios', icon: 'appleStore', small: 'Download on the', name: 'App Store', href: env(process.env.NEXT_PUBLIC_YASMINAT_APP_IOS)},
  {key: 'android', icon: 'playStore', small: 'Download on the', name: 'Play Store', href: env(process.env.NEXT_PUBLIC_YASMINAT_APP_ANDROID)},
  {key: 'huawei', icon: 'huaweiStore', small: 'Explore it on', name: 'AppGallery', href: env(process.env.NEXT_PUBLIC_YASMINAT_APP_HUAWEI)},
] as const;
const APP_LIVE = STORES.some(store => store.href);
const SOCIALS = [
  {key: 'yt', icon: 'socialYoutube', cls: 'is-yt', name: 'YouTube', href: env(process.env.NEXT_PUBLIC_YASMINAT_YOUTUBE)},
  {key: 'fb', icon: 'socialFacebook', cls: 'is-fb', name: 'Facebook', href: env(process.env.NEXT_PUBLIC_YASMINAT_FACEBOOK)},
  {key: 'ig', icon: 'socialInstagram', cls: 'is-ig', name: 'Instagram', href: env(process.env.NEXT_PUBLIC_YASMINAT_INSTAGRAM)},
  {key: 'in', icon: 'socialLinkedin', cls: 'is-in', name: 'LinkedIn', href: env(process.env.NEXT_PUBLIC_YASMINAT_LINKEDIN)},
  {key: 'pin', icon: 'socialPinterest', cls: 'is-pin', name: 'Pinterest', href: env(process.env.NEXT_PUBLIC_YASMINAT_PINTEREST)},
] as const;

/** A real external link when a URL is configured, otherwise the same visual without a dead link. */
function MaybeLink({href, className, label, children}: {href: string; className?: string; label: string; children: ReactNode}) {
  return href
    ? <a href={href} className={className} target="_blank" rel="noopener noreferrer" aria-label={label}>{children}</a>
    : <span className={[className, 'fnp-inert'].filter(Boolean).join(' ')} aria-label={label} title={label}>{children}</span>;
}

export function FnpFooter() {
  const {tr} = useYasminat();
  return <>
    <footer className="fnp-footer">
      <div className="fnp-wrap">
        <div className="fnp-footer-main">
          <div className="fnp-footer-app-showcase">
            <div className="fnp-footer-brand"><Brand dark /></div>
            <p className="fnp-footer-tagline">{tr('عالم النباتات والبيت الجميل والحدائق في قطر', 'Plants, beautiful homes and gardens across Qatar')}</p>
            <div className="fnp-app-download-box">
              <h3 className="fnp-app-heading">{tr('حمّل تطبيق ياسمينات', 'Download our app')}</h3>
              <p className="fnp-app-sub">{tr('لتجربة تسوق أسرع وأكثر سلاسة', 'For a faster & smoother experience')}{!APP_LIVE && <> · <span className="fnp-soon">{tr('قريبًا', 'Coming soon')}</span></>}</p>
              <div className="fnp-store-badges" dir="ltr">
                {STORES.map(store => <MaybeLink key={store.key} href={store.href} className="fnp-store-badge" label={`${store.small} ${store.name}`}>
                  <span className="fnp-store-icon" dangerouslySetInnerHTML={{__html: art[store.icon]}} />
                  <span className="fnp-store-txt"><small>{store.small}</small><strong>{store.name}</strong></span>
                </MaybeLink>)}
              </div>
              <div className="fnp-app-qr-section">
                <span className="fnp-qr-caption">{tr('امسح رمز QR لتحميل التطبيق', 'Scan this QR to download app')}</span>
                <span className="fnp-qr-card" role="img" aria-label={tr('رمز QR لتطبيق ياسمينات', 'Yasminat app QR code')} dangerouslySetInnerHTML={{__html: art.qrYasminat}} />
              </div>
            </div>
          </div>

          <div className="fnp-footer-links-grid">
            <div className="fnp-footer-col">
              <h3>{tr('تسوق', 'Shop')}</h3>
              <LocalizedClientLink href="/departments">{tr('الأقسام', 'Categories')}</LocalizedClientLink>
              <LocalizedClientLink href="/categories">{tr('كل المنتجات', 'All products')}</LocalizedClientLink>
              <LocalizedClientLink href="/offers">{tr('العروض', 'Offers')}</LocalizedClientLink>
              <LocalizedClientLink href="/sellers">{tr('المتاجر والمشاتل', 'Stores & nurseries')}</LocalizedClientLink>
            </div>
            <div className="fnp-footer-col">
              <h3>{tr('حسابي', 'My account')}</h3>
              <LocalizedClientLink href="/account">{tr('حسابي', 'Account')}</LocalizedClientLink>
              <LocalizedClientLink href="/user/orders">{tr('طلباتي', 'Orders')}</LocalizedClientLink>
              <LocalizedClientLink href="/favorites">{tr('المفضلة', 'Favourites')}</LocalizedClientLink>
              <LocalizedClientLink href="/cart">{tr('السلة', 'Bag')}</LocalizedClientLink>
            </div>
            <div className="fnp-footer-col">
              <h3>{tr('خدمة العملاء', 'Customer care')}</h3>
              {[['التوصيل في نفس اليوم', 'Same-day delivery'], ['انضم كمشتل شريك', 'Partner nurseries'], ['سياسة الاستبدال', 'Return policy'], ['الأسئلة الشائعة', 'FAQs']].map(([ar, en]) =>
                <MaybeLink key={en} href={WHATSAPP ? `https://wa.me/${WHATSAPP}` : ''} label={tr(ar, en)}>{tr(ar, en)}</MaybeLink>)}
            </div>
            <div className="fnp-footer-col">
              <h3>{tr('تواصل معنا', 'Contact')}</h3>
              <span>{tr('قطر • الدوحة', 'Doha, Qatar')}</span>
              <span>{tr('يومياً 8 ص – 11 م', 'Daily 8 AM – 11 PM')}</span>
              <MaybeLink href={WHATSAPP ? `https://wa.me/${WHATSAPP}` : ''} className="fnp-footer-wa-link" label={tr('واتساب ياسمينات المباشر', 'WhatsApp Concierge')}>{tr('واتساب ياسمينات المباشر', 'WhatsApp Concierge')}</MaybeLink>
            </div>
          </div>
        </div>

        <div className="fnp-footer-social">
          <span className="fnp-social-heading">{tr('تابعنا على', 'FOLLOW US ON')}</span>
          <div className="fnp-social-row" dir="ltr">
            {SOCIALS.map(social => <MaybeLink key={social.key} href={social.href} className={`fnp-social-circle ${social.cls}`} label={social.name}>
              <span dangerouslySetInnerHTML={{__html: art[social.icon]}} />
            </MaybeLink>)}
          </div>
        </div>

        <div className="fnp-footer-bottom">
          <span>© {new Date().getFullYear()} {tr('ياسمينات', 'Yasminat')}</span>
          <span>QAR • Qatar</span>
        </div>
      </div>
    </footer>
  </>;
}
