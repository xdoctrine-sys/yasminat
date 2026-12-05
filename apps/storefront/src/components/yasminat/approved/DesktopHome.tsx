'use client';
// Desktop (>=1024px) home layout. The approved mobile/tablet home stays in Home.tsx;
// this view reuses the same data-driven parts and only changes the page architecture.
import {useState} from 'react';
import {useRouter,useParams} from 'next/navigation';
import LocalizedClientLink from '@/components/molecules/LocalizedLink/LocalizedLink';
import {useCartContext} from '@/components/providers';
import {useYasminat} from '../Provider';
import {YasIcon,type IconName} from '../Icon';
import {DesktopCategoryNav} from './DesktopCategoryNav';
import {ApprovedFilters,ApprovedProducts,ApprovedCategories,ApprovedPromotions,ApprovedNotifications,type ApprovedHomeProps} from './Parts';

export function DesktopHome(props:ApprovedHomeProps){
 const {tr,language}=useYasminat();
 const {cart}=useCartContext();
 const cartCount=cart?.items?.reduce((total,item)=>total+item.quantity,0)||0;
 const [activeCategory,onCategory]=useState('all');
 const runtimeProps={...props,activeCategory,onCategory};
 const router=useRouter(),params=useParams();
 const onSearch=(event:React.FormEvent<HTMLFormElement>)=>{event.preventDefault();const value=new FormData(event.currentTarget).get('search')?.toString().trim();router.push(`/${params.locale}/categories${value?`?query=${encodeURIComponent(value)}`:''}`);};
 const trust:{icon:IconName;ar:string;en:string}[]=[
  {icon:'truck',ar:'توصيل إلى جميع أنحاء قطر',en:'Delivery across Qatar'},
  {icon:'store',ar:'متاجر ومشاتل متعددة في مكان واحد',en:'Many shops and nurseries in one place'},
  {icon:'leaf',ar:'نباتات ومستلزمات البيت والحديقة',en:'Plants, home & garden essentials'},
  {icon:'heart',ar:'احفظ منتجاتك المفضلة',en:'Save your favourites'},
 ];
 const tiles=[
  {href:'/categories',src:'/yasminat/first-design/category-flowers.jpg',ar:'زهور ونباتات مزهرة',en:'Flowers & blooms'},
  {href:'/categories',src:'/yasminat/first-design/category-gifts.jpg',ar:'هدايا خضراء',en:'Green gifts'},
 ];
 return <div className="yd" dir={language==='ar'?'rtl':'ltr'}>
  <div className="yd-topbar"><YasIcon name="truck" className="sm"/><span>{tr('نباتات ومستلزمات البيت والحديقة إلى جميع أنحاء قطر','Plants and home & garden essentials across Qatar')}</span></div>
  <header className="yd-header">
   <div className="yd-wrap yd-header-row">
    <LocalizedClientLink href="/" className="yd-brand"><img src="/yasminat/mark.svg" alt="" width="36" height="36"/><span>{tr('ياسمينات','Yasminat')}</span></LocalizedClientLink>
    <form className="yd-search" role="search" onSubmit={onSearch}><YasIcon name="search" className="sm"/><input name="search" type="search" placeholder={tr('ابحث عن نباتات وأحواض ومستلزماتها','Search plants, pots and essentials')} aria-label={tr('البحث في ياسمينات','Search Yasminat')}/><button type="submit">{tr('بحث','Search')}</button></form>
    <nav className="yd-actions" aria-label={tr('حسابي','Account')}>
     <LocalizedClientLink href="/account"><YasIcon name="user"/><span>{tr('حسابي','Account')}</span></LocalizedClientLink>
     <LocalizedClientLink href="/favorites"><YasIcon name="heart"/><span>{tr('المفضلة','Favourites')}</span></LocalizedClientLink>
     <ApprovedNotifications/>
     <LocalizedClientLink href="/cart" className="yd-cart"><YasIcon name="bag"/><span>{tr('السلة','Bag')}</span>{cartCount>0&&<b>{cartCount}</b>}</LocalizedClientLink>
    </nav>
   </div>
   <div className="yd-catnav"><div className="yd-wrap"><DesktopCategoryNav categories={props.categories}/></div></div>
  </header>

  <main className="yd-wrap yd-main">
   <section className="yd-hero">
    <div className="yd-hero-main"><ApprovedPromotions {...runtimeProps}/></div>
    <div className="yd-hero-side">{tiles.map(t=><LocalizedClientLink key={t.src} href={t.href} className="yd-tile"><img src={t.src} alt="" width="600" height="400"/><span>{tr(t.ar,t.en)}<YasIcon name="arrow" className="sm directional-icon"/></span></LocalizedClientLink>)}</div>
   </section>

   <ul className="yd-trust">{trust.map(t=><li key={t.icon}><YasIcon name={t.icon}/><span>{tr(t.ar,t.en)}</span></li>)}</ul>

   <section className="yd-section">
    <div className="yd-heading"><h2>{tr('تسوق حسب القسم','Shop by category')}</h2><LocalizedClientLink href="/departments">{tr('جميع الأقسام','All categories')}<YasIcon name="arrow" className="sm directional-icon"/></LocalizedClientLink></div>
    <div className="yd-categories"><ApprovedCategories {...runtimeProps}/></div>
   </section>

   <section className="yd-section">
    <div className="yd-heading"><div><h2>{tr('مختارات ياسمينات','Yasminat selection')}</h2><p>{tr('منتجات تستحق الاهتمام','Products worth exploring')}</p></div><LocalizedClientLink href="/categories">{tr('عرض الكل','View all')}<YasIcon name="arrow" className="sm directional-icon"/></LocalizedClientLink></div>
    <div className="yd-filters"><ApprovedFilters {...runtimeProps}/></div>
    <div className="yd-products source-product-grid"><ApprovedProducts {...runtimeProps}/></div>
   </section>

   <section className="yd-editorial">
    <img src="/yasminat/first-design/decor-banner.jpg" alt="" width="1200" height="800"/>
    <div><h2>{tr('لمسات تكمّل جمال بيتك','Details that complete your home')}</h2><p>{tr('اكتشف أحواض النباتات والمزهريات وأضواء وديكور الحدائق.','Discover planters, vases, garden lights and decor.')}</p><LocalizedClientLink href="/categories" className="yd-cta">{tr('اكتشف المجموعة','Explore the collection')}<YasIcon name="arrow" className="sm directional-icon"/></LocalizedClientLink></div>
   </section>
  </main>

  <footer className="yd-footer">
   <div className="yd-wrap yd-footer-grid">
    <div><strong className="yd-footer-brand">{tr('ياسمينات','Yasminat')}</strong><p>{tr('عالم النباتات والبيت الجميل والحدائق','Plants, beautiful homes and gardens')}</p></div>
    <div><h3>{tr('تسوق','Shop')}</h3><LocalizedClientLink href="/departments">{tr('الأقسام','Categories')}</LocalizedClientLink><LocalizedClientLink href="/categories">{tr('كل المنتجات','All products')}</LocalizedClientLink><LocalizedClientLink href="/offers">{tr('العروض','Offers')}</LocalizedClientLink></div>
    <div><h3>{tr('حسابي','My account')}</h3><LocalizedClientLink href="/account">{tr('حسابي','Account')}</LocalizedClientLink><LocalizedClientLink href="/user/orders">{tr('طلباتي','Orders')}</LocalizedClientLink><LocalizedClientLink href="/favorites">{tr('المفضلة','Favourites')}</LocalizedClientLink><LocalizedClientLink href="/cart">{tr('السلة','Bag')}</LocalizedClientLink></div>
    <div><h3>{tr('تواصل معنا','Contact')}</h3><p>{tr('قطر','Qatar')}</p><p>{tr('واتساب: قريبًا','WhatsApp: coming soon')}</p></div>
   </div>
   <div className="yd-wrap yd-footer-bottom">© {new Date().getFullYear()} {tr('ياسمينات','Yasminat')}</div>
  </footer>
 </div>;
}
