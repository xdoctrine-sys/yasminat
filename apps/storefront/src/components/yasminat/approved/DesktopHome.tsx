'use client';
// Desktop (>=1024px) home layout. The approved mobile/tablet home stays in Home.tsx;
// this view reuses the same data-driven parts and only changes the page architecture.
import {useState} from 'react';
import LocalizedClientLink from '@/components/molecules/LocalizedLink/LocalizedLink';
import {useYasminat} from '../Provider';
import {YasIcon,type IconName} from '../Icon';
import {ApprovedFilters,ApprovedProducts,ApprovedCategories,ApprovedPromotions,type ApprovedHomeProps} from './Parts';

export function DesktopHome(props:ApprovedHomeProps){
 const {tr,language}=useYasminat();
 const [activeCategory,onCategory]=useState('all');
 const runtimeProps={...props,activeCategory,onCategory};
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

 </div>;
}
