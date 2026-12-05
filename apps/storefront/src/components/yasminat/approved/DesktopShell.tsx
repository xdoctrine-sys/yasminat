'use client';
// Shared desktop (>=1024px) chrome: top bar, header with search/account, category menu and footer.
// Hidden below 1024px by approved-desktop-home.css, where the approved phone chrome stays in charge.
import {useRouter,useParams} from 'next/navigation';
import type {HttpTypes} from '@medusajs/types';
import LocalizedClientLink from '@/components/molecules/LocalizedLink/LocalizedLink';
import {useCartContext} from '@/components/providers';
import {useYasminat} from '../Provider';
import {YasIcon} from '../Icon';
import {DesktopCategoryNav} from './DesktopCategoryNav';
import {ApprovedNotifications} from './Parts';

export function DesktopHeader({categories=[],minimal=false}:{categories?:HttpTypes.StoreProductCategory[];minimal?:boolean}){
 const {tr,language}=useYasminat();
 const {cart}=useCartContext();
 const cartCount=cart?.items?.reduce((total,item)=>total+item.quantity,0)||0;
 const router=useRouter(),params=useParams();
 const onSearch=(event:React.FormEvent<HTMLFormElement>)=>{event.preventDefault();const value=new FormData(event.currentTarget).get('search')?.toString().trim();router.push(`/${params.locale}/categories${value?`?query=${encodeURIComponent(value)}`:''}`);};
 const brand=<LocalizedClientLink href="/" className="yd-brand"><img src="/yasminat/mark.svg" alt="" width="36" height="36"/><span>{tr('ياسمينات','Yasminat')}</span></LocalizedClientLink>;
 if(minimal)return <div className="yd-chrome" dir={language==='ar'?'rtl':'ltr'}><header className="yd-header yd-header-minimal"><div className="yd-wrap yd-header-row">{brand}<span className="yd-secure"><YasIcon name="check" className="sm"/>{tr('إتمام الطلب','Checkout')}</span><LocalizedClientLink href="/cart" className="yd-back-cart">{tr('الرجوع إلى السلة','Back to bag')}</LocalizedClientLink></div></header></div>;
 return <div className="yd-chrome" dir={language==='ar'?'rtl':'ltr'}>
  <div className="yd-topbar"><YasIcon name="truck" className="sm"/><span>{tr('نباتات ومستلزمات البيت والحديقة إلى جميع أنحاء قطر','Plants and home & garden essentials across Qatar')}</span></div>
  <header className="yd-header">
   <div className="yd-wrap yd-header-row">
    {brand}
    <form className="yd-search" role="search" onSubmit={onSearch}><YasIcon name="search" className="sm"/><input name="search" type="search" placeholder={tr('ابحث عن نباتات وأحواض ومستلزماتها','Search plants, pots and essentials')} aria-label={tr('البحث في ياسمينات','Search Yasminat')}/><button type="submit">{tr('بحث','Search')}</button></form>
    <nav className="yd-actions" aria-label={tr('حسابي','Account')}>
     <LocalizedClientLink href="/account"><YasIcon name="user"/><span>{tr('حسابي','Account')}</span></LocalizedClientLink>
     <LocalizedClientLink href="/favorites"><YasIcon name="heart"/><span>{tr('المفضلة','Favourites')}</span></LocalizedClientLink>
     <ApprovedNotifications/>
     <LocalizedClientLink href="/cart" className="yd-cart"><YasIcon name="bag"/><span>{tr('السلة','Bag')}</span>{cartCount>0&&<b>{cartCount}</b>}</LocalizedClientLink>
    </nav>
   </div>
   {categories.length>0&&<div className="yd-catnav"><div className="yd-wrap"><DesktopCategoryNav categories={categories}/></div></div>}
  </header>
 </div>;
}

export function DesktopFooter(){
 const {tr,language}=useYasminat();
 return <footer className="yd-chrome yd-footer" dir={language==='ar'?'rtl':'ltr'}>
  <div className="yd-wrap yd-footer-grid">
   <div><strong className="yd-footer-brand">{tr('ياسمينات','Yasminat')}</strong><p>{tr('عالم النباتات والبيت الجميل والحدائق','Plants, beautiful homes and gardens')}</p></div>
   <div><h3>{tr('تسوق','Shop')}</h3><LocalizedClientLink href="/departments">{tr('الأقسام','Categories')}</LocalizedClientLink><LocalizedClientLink href="/categories">{tr('كل المنتجات','All products')}</LocalizedClientLink><LocalizedClientLink href="/offers">{tr('العروض','Offers')}</LocalizedClientLink><LocalizedClientLink href="/sellers">{tr('المتاجر والمشاتل','Stores & nurseries')}</LocalizedClientLink></div>
   <div><h3>{tr('حسابي','My account')}</h3><LocalizedClientLink href="/account">{tr('حسابي','Account')}</LocalizedClientLink><LocalizedClientLink href="/user/orders">{tr('طلباتي','Orders')}</LocalizedClientLink><LocalizedClientLink href="/favorites">{tr('المفضلة','Favourites')}</LocalizedClientLink><LocalizedClientLink href="/cart">{tr('السلة','Bag')}</LocalizedClientLink></div>
   <div><h3>{tr('تواصل معنا','Contact')}</h3><p>{tr('قطر','Qatar')}</p><p>{tr('واتساب: قريبًا','WhatsApp: coming soon')}</p></div>
  </div>
  <div className="yd-wrap yd-footer-bottom">© {new Date().getFullYear()} {tr('ياسمينات','Yasminat')}</div>
 </footer>;
}
