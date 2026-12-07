'use client';
// Account screen of the template ("حسابي"): member card, section menu and the real
// orders, addresses and settings of the signed-in customer.
import type {ReactNode} from 'react';
import LocalizedClientLink from '@/components/molecules/LocalizedLink/LocalizedLink';
import {useYasminat} from '../Provider';
import {Brand, WHATSAPP} from './chrome-shared';
import {FnpBreadcrumb} from './FnpBreadcrumb';
import {FnpEmpty} from './FnpEmpty';
import {FnpIntro} from './FnpIntro';
import {formatMoney} from './model';

export type FnpOrderSummary = {id: string; displayId: string | number; createdAt: string; total: number; currency: string; step: number; canceled: boolean; thumbnails: string[]};
export type AccountTab = 'orders' | 'addresses' | 'settings';

function Guilloche() {
  return <svg className="fnp-vip-guilloche" viewBox="0 0 720 300" preserveAspectRatio="xMidYMid slice" fill="none"  aria-hidden="true">
            
            <g stroke="#E6C786" strokeOpacity="0.16" strokeWidth="0.9">
              <path d="M-40 240 C 120 110, 290 310, 470 160 C 580 70, 670 120, 760 40" />
              <path d="M-40 254 C 125 124, 295 320, 475 172 C 585 82, 675 132, 760 54" />
              <path d="M-40 268 C 130 138, 300 330, 480 184 C 590 94, 680 144, 760 68" />
              <path d="M-40 282 C 135 152, 305 340, 485 196 C 595 106, 685 156, 760 82" />
              <path d="M-40 296 C 140 166, 310 350, 490 208 C 600 118, 690 168, 760 96" />
              <path d="M-40 60 C 140 190, 320 -10, 510 130 C 615 210, 690 170, 760 235" />
              <path d="M-40 44 C 145 174, 325 -22, 515 116 C 620 196, 695 156, 760 221" />
              <path d="M-40 28 C 150 158, 330 -34, 520 102 C 625 182, 700 142, 760 207" />
            </g>

            
            <g transform="translate(135, 152)" stroke="#E9CB8B" strokeOpacity="0.18" strokeWidth="1">
              <circle cx="0" cy="0" r="118" strokeDasharray="3 4" />
              <circle cx="0" cy="0" r="96" />
              <circle cx="0" cy="0" r="72" strokeOpacity="0.24" />
              <circle cx="0" cy="0" r="46" />
              <ellipse cx="0" cy="0" rx="108" ry="38" />
              <ellipse cx="0" cy="0" rx="108" ry="38" transform="rotate(30)" />
              <ellipse cx="0" cy="0" rx="108" ry="38" transform="rotate(60)" />
              <ellipse cx="0" cy="0" rx="108" ry="38" transform="rotate(90)" />
              <ellipse cx="0" cy="0" rx="108" ry="38" transform="rotate(120)" />
              <ellipse cx="0" cy="0" rx="108" ry="38" transform="rotate(150)" />
              <rect x="-52" y="-52" width="104" height="104" transform="rotate(45)" strokeOpacity="0.22" />
              <rect x="-52" y="-52" width="104" height="104" strokeOpacity="0.22" />
            </g>

            
            <g transform="translate(625, 55)" stroke="#E9CB8B" strokeOpacity="0.14" strokeWidth="0.9">
              <circle cx="0" cy="0" r="78" />
              <circle cx="0" cy="0" r="56" strokeDasharray="2 3" />
              <ellipse cx="0" cy="0" rx="74" ry="26" transform="rotate(45)" />
              <ellipse cx="0" cy="0" rx="74" ry="26" transform="rotate(-45)" />
            </g>
          </svg>;
}

const STEPS: [string, string][] = [['تم التأكيد', 'Confirmed'], ['تجهيز المتجر', 'Being prepared'], ['في الطريق', 'On the way'], ['تم التوصيل', 'Delivered']];

export function FnpAccount({customer, orders, addressCount, tab, addresses, settings}: {
  customer: {firstName: string; lastName: string; email: string; since: string} | null;
  orders: FnpOrderSummary[]; addressCount: number; tab: AccountTab; addresses?: ReactNode; settings?: ReactNode;
}) {
  const {tr, language, toggleLanguage, favorites} = useYasminat();
  const crumbs = [{name: 'الرئيسية', nameEn: 'Home', path: '/'}, {name: 'حسابي', nameEn: 'My account', path: '/account'}];

  if (!customer) return <div className="fnp-wrap fnp-screen-body">
    <FnpBreadcrumb crumbs={crumbs} />
    <FnpIntro eyebrow="YOUR YASMINAT CORNER" title={tr('حسابي', 'My account')} copy={tr('سجّل الدخول لتتابع طلباتك وعناوينك.', 'Sign in to follow your orders and saved addresses.')} />
    <div className="fnp-form-card fnp-empty-card">
      <h2>{tr('حيّاك في ياسمينات', 'Welcome to Yasminat')}</h2>
      <p>{tr('حسابك يحفظ طلباتك وعناوين التوصيل في قطر.', 'Your account keeps your orders and Qatar delivery addresses.')}</p>
      <div className="fnp-account-cta">
        <LocalizedClientLink href="/login" className="fnp-promo-dark-cta">{tr('تسجيل الدخول', 'Sign in')}</LocalizedClientLink>
        <LocalizedClientLink href="/register" className="fnp-btn-outline-green">{tr('إنشاء حساب جديد', 'Create account')}</LocalizedClientLink>
      </div>
    </div>
  </div>;

  const name = [customer.firstName, customer.lastName].filter(Boolean).join(' ') || customer.email;
  const menu: {key: AccountTab | 'whatsapp'; label: string; badge: string; href: string}[] = [
    {key: 'orders', label: tr('طلباتي وتتبع التوصيل', 'My orders & tracking'), badge: String(orders.length), href: '/account?tab=orders'},
    {key: 'addresses', label: tr('عناويني في قطر', 'Saved addresses'), badge: String(addressCount), href: '/account?tab=addresses'},
    {key: 'settings', label: tr('الحساب واللغة', 'Account & language'), badge: language === 'ar' ? '‹' : '›', href: '/account?tab=settings'},
  ];

  return <div className="fnp-wrap fnp-screen-body">
    <FnpBreadcrumb crumbs={crumbs} />
    <section className="fnp-vip-bank-card" aria-label={tr('بطاقة العضوية', 'Membership card')}>
      <Guilloche />
      <div className="fnp-vip-top">
        <div className="fnp-vip-brand-wrap"><Brand dark /></div>
        <span className="fnp-vip-tier-badge">✦ {tr('عضو ياسمينات', 'YASMINAT MEMBER')}</span>
      </div>
      <div className="fnp-vip-mid">
        <div className="fnp-vip-holder">
          <div className="fnp-account-avatar" aria-hidden="true">{name.trim().charAt(0).toUpperCase()}</div>
          <div>
            <span className="fnp-vip-eyebrow" lang="en">YOUR YASMINAT CORNER</span>
            <h1 className="fnp-vip-name">{tr(`أهلاً، ${name}`, name)}</h1>
            <span className="fnp-vip-serial" dir="ltr">{customer.email}</span>
          </div>
        </div>
      </div>
      <div className="fnp-vip-bottom">
        <div className="fnp-vip-points-block">
          <small>{tr('طلباتي · المفضلة', 'Orders · Favourites')}</small>
          <strong>{orders.length} · {favorites.length}</strong>
        </div>
        <div className="fnp-vip-perks-pill">
          <span>{tr('توصيل داخل قطر', 'Delivery within Qatar')}</span>
          <small>{tr(`قطر • عضو منذ ${customer.since}`, `QATAR • MEMBER SINCE ${customer.since}`)}</small>
        </div>
      </div>
    </section>

    <div className="fnp-account-layout">
      <nav className="fnp-account-menu" aria-label={tr('أقسام الحساب', 'Account sections')}>
        {menu.map(m => <LocalizedClientLink key={m.key} href={m.href} className={tab === m.key ? 'active' : undefined} aria-current={tab === m.key ? 'page' : undefined}><span>{m.label}</span><span>{m.badge}</span></LocalizedClientLink>)}
        {WHATSAPP && <a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noopener noreferrer"><span>{tr('مساعدة واتساب المباشر', 'WhatsApp help')}</span><span>{language === 'ar' ? '‹' : '›'}</span></a>}
      </nav>
      <div>
        {tab === 'orders' && (orders.length
          ? orders.map(o => <article className="fnp-order-card" key={o.id}>
              <div className="fnp-order-head">
                <div><strong>#{o.displayId}</strong><span>{new Date(o.createdAt).toLocaleDateString(language === 'ar' ? 'ar-QA-u-nu-latn' : 'en-GB', {day: 'numeric', month: 'long', year: 'numeric'})}</span></div>
                <span className={`fnp-save-pill${o.step === 3 ? ' is-done' : ''}`}>{o.canceled ? tr('ملغي', 'Canceled') : tr(...STEPS[o.step])}</span>
              </div>
              {!o.canceled && <ol className="fnp-tracker-steps" aria-label={tr('حالة التوصيل', 'Delivery status')}>
                {STEPS.map((s, i) => <li key={i} className={`fnp-tracker-node${i < o.step ? ' done' : i === o.step ? ' current' : ''}`} aria-current={i === o.step ? 'step' : undefined}><div className="fnp-tracker-bar" /><span>{tr(...s)}</span></li>)}
              </ol>}
              <div className="fnp-order-foot">
                <div className="fnp-order-thumbs">{o.thumbnails.slice(0, 4).map((src, i) => <img key={i} src={src} alt="" width={42} height={42} />)}</div>
                <div className="fnp-order-total"><strong>{formatMoney(o.total, o.currency, language)}</strong><LocalizedClientLink href={`/user/orders/${o.id}`} className="fnp-view-all-pill">{tr('تفاصيل الطلب', 'Order details')}</LocalizedClientLink></div>
              </div>
            </article>)
          : <FnpEmpty icon="bag" title={tr('ما عندك طلبات بعد', 'No orders yet')} copy={tr('طلباتك وتتبع توصيلها بتظهر هنا.', 'Your orders and their delivery tracking will appear here.')} cta={{href: '/departments', label: tr('ابدأ التسوق', 'Start shopping')}} />)}
        {tab === 'addresses' && <div className="fnp-order-card">{addresses}</div>}
        {tab === 'settings' && <>
          <div className="fnp-order-card">
            <strong className="fnp-order-card-title">{tr('لغة تصفح ياسمينات', 'Storefront language')}</strong>
            <div className="fnp-setting-row"><span>{language === 'ar' ? 'العربية' : 'English'}</span><button type="button" className="fnp-pill-outline" onClick={toggleLanguage} lang={language === 'ar' ? 'en' : 'ar'}>{language === 'ar' ? 'Switch to English' : 'التبديل إلى العربية'}</button></div>
          </div>
          <div className="fnp-order-card">{settings}</div>
        </>}
      </div>
    </div>
  </div>;
}
