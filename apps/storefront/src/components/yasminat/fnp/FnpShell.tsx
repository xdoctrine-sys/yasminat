'use client';
// Page chrome of the Gemini "FNP" template: announcement bar, header, category bar,
// footer, mobile tab bar. Wired to the real cart, favourites, language and categories.
import type {ReactNode} from 'react';
import {useParams, usePathname, useRouter} from 'next/navigation';
import LocalizedClientLink from '@/components/molecules/LocalizedLink/LocalizedLink';
import {useCartContext} from '@/components/providers';
import {useYasminat} from '../Provider';
import {FnpIcon, type FnpIconName} from './Icons';
import {categoryKey, localName} from './model';
import art from './footer-art.json';
import './fnp.css';

export type FnpCategory = {id: string; handle: string; name: string; metadata?: Record<string, unknown> | null};
const ORDER = ['plants', 'pots', 'vases', 'decor', 'lighting', 'artificial', 'nutrition', 'care'];
export function orderCategories<T extends FnpCategory>(categories: T[]): T[] {
  const rank = (c: T) => {const i = ORDER.indexOf(categoryKey(c)); return i < 0 ? ORDER.length : i;};
  return [...categories].sort((a, b) => rank(a) - rank(b));
}

const WHATSAPP = process.env.NEXT_PUBLIC_YASMINAT_WHATSAPP?.replace(/\D/g, '') || '';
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

function Brand({dark = false}: {dark?: boolean}) {
  const {language, tr} = useYasminat();
  const src = `/yasminat/fnp/yasminat-bloom-${language}${dark ? '-footer' : ''}.png`;
  return <img src={src} alt={tr('ياسمينات', 'Yasminat')} className="fnp-bloom-img" width={language === 'ar' ? 916 : 935} height={language === 'ar' ? 354 : 428} />;
}

function useSection() {
  const pathname = usePathname(), params = useParams();
  const path = pathname.replace(new RegExp(`^/${params.locale}(?=/|$)`), '') || '/';
  if (path === '/') return 'home';
  if (path.startsWith('/cart') || path.startsWith('/checkout')) return 'cart';
  if (path.startsWith('/favorites')) return 'favorites';
  if (path.startsWith('/user') || path.startsWith('/account')) return 'account';
  return 'categories';
}

export function FnpShell({categories, children, activeCategoryId}: {categories: FnpCategory[]; children: ReactNode; activeCategoryId?: string}) {
  const {tr, language, toggleLanguage, favorites} = useYasminat();
  const {cart} = useCartContext();
  const router = useRouter(), params = useParams();
  const section = useSection();
  const cartCount = cart?.items?.reduce((n, item) => n + item.quantity, 0) || 0;
  const favCount = favorites.length;
  const ordered = orderCategories(categories);
  const onSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const q = new FormData(event.currentTarget).get('q')?.toString().trim();
    router.push(`/${params.locale}/categories${q ? `?query=${encodeURIComponent(q)}` : ''}`);
  };
  const tabs: {key: string; href: string; icon: FnpIconName; ar: string; en: string; count?: number}[] = [
    {key: 'home', href: '/', icon: 'home', ar: 'الرئيسية', en: 'Home'},
    {key: 'categories', href: '/departments', icon: 'grid', ar: 'الأقسام', en: 'Categories'},
    {key: 'cart', href: '/cart', icon: 'bag', ar: 'السلة', en: 'Bag', count: cartCount},
    {key: 'favorites', href: '/favorites', icon: 'heart', ar: 'المفضلة', en: 'Favourites', count: favCount},
    {key: 'account', href: '/account', icon: 'user', ar: 'حسابي', en: 'Account'},
  ];

  return <div className="fnp-store" dir={language === 'ar' ? 'rtl' : 'ltr'} lang={language}>
    <a className="fnp-sr-only" href="#fnp-main">{tr('انتقل إلى المحتوى', 'Skip to content')}</a>
    <div className="fnp-announce"><FnpIcon name="truck" size={16} /><span>{tr('نباتات ومستلزمات البيت والحديقة إلى جميع أنحاء قطر', 'Plants and home & garden essentials across Qatar')}</span></div>

    <header className="fnp-header">
      <div className="fnp-wrap fnp-header-row">
        <div className="fnp-brand-cluster">
          <LocalizedClientLink href="/" className="fnp-brand" aria-label={tr('ياسمينات — الرئيسية', 'Yasminat — Home')}><Brand /></LocalizedClientLink>
          <span className="fnp-loc-pill" title={tr('التوصيل داخل قطر', 'Delivering within Qatar')}>
            <svg className="qatar-flag" viewBox="0 0 28 20" aria-hidden="true"><rect width="28" height="20" fill="#8A1538" /><polygon points="0,0 8.5,0 10.5,1.1 8.5,2.2 10.5,3.3 8.5,4.4 10.5,5.5 8.5,6.6 10.5,7.7 8.5,8.8 10.5,9.9 8.5,11 10.5,12.1 8.5,13.2 10.5,14.3 8.5,15.4 10.5,16.5 8.5,17.6 10.5,18.7 8.5,20 0,20" fill="#fff" /></svg>
            <span className="fnp-loc-select">{tr('قطر', 'Qatar')}</span>
          </span>
        </div>

        <form className="fnp-search" role="search" onSubmit={onSearch}>
          <button type="submit" className="fnp-search-btn-circle" aria-label={tr('بحث', 'Search')}><FnpIcon name="search" size={16} weight="bold" /></button>
          <input type="search" name="q" aria-label={tr('البحث في ياسمينات', 'Search Yasminat')} placeholder={tr('ابحث عن نباتات وأحواض ومستلزماتها', 'Search plants, pots and essentials')} />
        </form>

        <nav className="fnp-header-actions" aria-label={tr('حسابي والسلة', 'Account and bag')}>
          <button type="button" className="fnp-pill-outline desktop-only-action" onClick={toggleLanguage} lang={language === 'ar' ? 'en' : 'ar'}>
            <FnpIcon name="globe" size={16} /><span>{language === 'ar' ? 'English' : 'العربية'}</span>
          </button>
          <LocalizedClientLink href="/favorites" className={`fnp-icon-circle desktop-only-action${section === 'favorites' ? ' active-nav' : ''}`} aria-label={tr(`المفضلة (${favCount})`, `Favourites (${favCount})`)}>
            <FnpIcon name="heart" weight={section === 'favorites' ? 'fill' : 'duotone'} />{favCount > 0 && <b className="fnp-circle-badge" aria-hidden>{favCount}</b>}
          </LocalizedClientLink>
          <LocalizedClientLink href="/cart" className={`fnp-icon-circle desktop-only-action${section === 'cart' ? ' active-nav' : ''}`} aria-label={tr(`السلة (${cartCount})`, `Bag (${cartCount})`)}>
            <FnpIcon name="bag" />{cartCount > 0 && <b className="fnp-circle-badge" aria-hidden>{cartCount}</b>}
          </LocalizedClientLink>
          <LocalizedClientLink href="/account" className={`fnp-icon-circle desktop-only-action${section === 'account' ? ' active-nav' : ''}`} aria-label={tr('حسابي', 'Account')}>
            <FnpIcon name="user" />
          </LocalizedClientLink>
          <button type="button" className="fnp-icon-circle fnp-mobile-only-bell" onClick={toggleLanguage} aria-label={language === 'ar' ? 'English' : 'العربية'}>
            <FnpIcon name="globe" />
          </button>
        </nav>
      </div>

      {ordered.length > 0 && <nav className="fnp-catbar" aria-label={tr('الأقسام', 'Categories')}>
        <div className="fnp-wrap fnp-catbar-inner">
          <LocalizedClientLink href="/" className={`fnp-catbar-item${section === 'home' ? ' active' : ''}`} aria-current={section === 'home' ? 'page' : undefined}><span>{tr('الرئيسية', 'Home')}</span></LocalizedClientLink>
          {ordered.map(c => <LocalizedClientLink key={c.id} href={`/categories/${c.handle}`} className={`fnp-catbar-item${activeCategoryId === c.id ? ' active' : ''}`}><span>{localName(c, language)}</span></LocalizedClientLink>)}
        </div>
      </nav>}
    </header>

    <div id="fnp-main">{children}</div>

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

    {WHATSAPP && <a className="fnp-wa-fab" href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noopener noreferrer" aria-label={tr('تواصل عبر واتساب', 'Contact us on WhatsApp')}><FnpIcon name="whatsapp" size={24} weight="fill" /></a>}

    <nav className="fnp-mobile-tabs" aria-label={tr('التنقل الرئيسي', 'Main navigation')}>
      {tabs.map(tab => {
        const active = section === tab.key;
        return <LocalizedClientLink key={tab.key} href={tab.href} className={`fnp-tab-btn${active ? ' active' : ''}`} aria-current={active ? 'page' : undefined}>
          <span className="fnp-tab-icon-pill"><FnpIcon name={tab.icon} size={19} weight={active ? 'fill' : 'duotone'} />{!!tab.count && <b className="fnp-tab-count" aria-hidden>{tab.count}</b>}</span>
          <span>{tr(tab.ar, tab.en)}{!!tab.count && <span className="fnp-sr-only"> ({tab.count})</span>}</span>
        </LocalizedClientLink>;
      })}
    </nav>
  </div>;
}
