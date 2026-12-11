'use client';
// Header of the FNP template: announcement bar, logo, search, language, account/bag/favourites, category bar.
import {useRef} from 'react';
import {useParams, useRouter} from 'next/navigation';
import LocalizedClientLink from '@/components/molecules/LocalizedLink/LocalizedLink';
import {useCartContext} from '@/components/providers';
import {useYasminat} from '../Provider';
import {FnpIcon} from './Icons';
import {localName} from './model';
import {Brand, orderCategories, useActiveCategoryHandle, useSection, type FnpCategory} from './chrome-shared';

export function FnpHeader({categories}: {categories: FnpCategory[]}) {
  const {tr, language, toggleLanguage, favorites} = useYasminat();
  const {cart} = useCartContext();
  const router = useRouter(), params = useParams();
  const section = useSection();
  const notifications = useRef<HTMLDialogElement>(null);
  const activeHandle = useActiveCategoryHandle();
  const cartCount = cart?.items?.reduce((n, item) => n + item.quantity, 0) || 0;
  const favCount = favorites.length;
  const ordered = orderCategories(categories);
  const onSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const q = new FormData(event.currentTarget).get('q')?.toString().trim();
    router.push(`/${params.locale}/categories${q ? `?query=${encodeURIComponent(q)}` : ''}`);
  };
  return <>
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
            <FnpIcon name="heart" weight={section === 'favorites' ? 'fill' : 'duotone'} />{favCount > 0 && <b className="fnp-circle-badge is-fav" aria-hidden>{favCount}</b>}
          </LocalizedClientLink>
          <LocalizedClientLink href="/cart" className={`fnp-icon-circle desktop-only-action${section === 'cart' ? ' active-nav' : ''}`} aria-label={tr(`السلة (${cartCount})`, `Bag (${cartCount})`)}>
            <FnpIcon name="bag" />{cartCount > 0 && <b className="fnp-circle-badge" aria-hidden>{cartCount}</b>}
          </LocalizedClientLink>
          <LocalizedClientLink href="/account" className={`fnp-icon-circle desktop-only-action${section === 'account' ? ' active-nav' : ''}`} aria-label={tr('حسابي', 'Account')}>
            <FnpIcon name="user" />
          </LocalizedClientLink>
          <button type="button" className="fnp-icon-circle fnp-mobile-only-bell" aria-label={tr('الإشعارات', 'Notifications')} aria-haspopup="dialog" onClick={() => notifications.current?.showModal()}>
            <FnpIcon name="bell" />
          </button>
        </nav>
      </div>

      {ordered.length > 0 && <nav className="fnp-catbar" aria-label={tr('الأقسام', 'Categories')}>
        <div className="fnp-wrap fnp-catbar-inner">
          <LocalizedClientLink href="/" className={`fnp-catbar-item${section === 'home' ? ' active' : ''}`} aria-current={section === 'home' ? 'page' : undefined}><span>{tr('الرئيسية', 'Home')}</span></LocalizedClientLink>
          {ordered.map(c => <LocalizedClientLink key={c.id} href={`/categories/${c.handle}`} className={`fnp-catbar-item${activeHandle === c.handle ? ' active' : ''}`}><span>{localName(c, language)}</span></LocalizedClientLink>)}
        </div>
      </nav>}
    </header>

    <dialog ref={notifications} className="fnp-notif-dialog" aria-labelledby="fnp-notif-title" onClick={event => {if (event.target === notifications.current) notifications.current.close();}}>
      <div className="fnp-notif-head">
        <h2 id="fnp-notif-title">{tr('الإشعارات', 'Notifications')}</h2>
        <form method="dialog"><button className="fnp-icon-circle" aria-label={tr('إغلاق', 'Close')}><FnpIcon name="close" size={16} /></button></form>
      </div>
      <p className="fnp-notif-empty">{tr('ما عندك إشعارات جديدة حاليًا.', 'You have no new notifications.')}</p>
      <LocalizedClientLink href="/user/orders" className="fnp-notif-link" onClick={() => notifications.current?.close()}><FnpIcon name="bag" size={16} />{tr('تابع طلباتي', 'Track my orders')}</LocalizedClientLink>
      <button type="button" className="fnp-notif-link" onClick={() => {notifications.current?.close(); toggleLanguage();}} lang={language === 'ar' ? 'en' : 'ar'}><FnpIcon name="globe" size={16} />{language === 'ar' ? 'English' : 'العربية'}</button>
    </dialog>
  </>;
}
