'use client';
// Home page of the Gemini "FNP" template, rebuilt as React on real Medusa/Mercur data.
import {useEffect, useRef, useState} from 'react';
import LocalizedClientLink from '@/components/molecules/LocalizedLink/LocalizedLink';
import type {PublicBanner} from '@/lib/data/hero-banners';
import {useYasminat} from '../Provider';
import {FnpIcon, type FnpIconName} from './Icons';
import {FnpProductCard, type FnpCardProduct} from './FnpProductCard';
import {orderCategories, type FnpCategory} from './chrome-shared';
import {categoryImage, categoryKey, localName, type FnpOffer} from './model';

export type FnpHomeProduct = FnpCardProduct & {categoryIds: string[]};
type Slide = {title: [string, string]; copy: [string, string]; cta: [string, string]; href: string; image: string};

// Marketing copy from the template; each slide only shows when its category exists.
const TEMPLATE_SLIDES: (Omit<Slide, 'href'> & {category: string})[] = [
  {category: 'lighting', title: ['إضاءة ولمسات للحديقة', 'Light up your garden'], copy: ['أضواء وقطع ديكور للجلسة والبيت والحديقة.', 'Lighting and decorative details for home and garden.'], cta: ['تسوق الإضاءة والديكور', 'Shop lighting & décor'], image: '/yasminat/studio/garden-light.jpg'},
  {category: 'plants', title: ['جمال البيت يبدأ بنبتة', 'A beautiful home begins with a plant'], copy: ['نباتات داخلية وخارجية ومزهرة لركنك الأخضر.', 'Indoor, outdoor and flowering plants for your green corner.'], cta: ['تسوق النباتات', 'Shop plants'], image: '/yasminat/first-design/product-plant.jpg'},
  {category: 'pots', title: ['أحواض تكمّل تنسيقك', 'Planters that complete your space'], copy: ['أحواض وأصص تناسب نباتاتك ومساحتك.', 'Pots and planters for your plants and your space.'], cta: ['تسوق الأحواض', 'Shop planters'], image: '/yasminat/studio/ceramic-pot.jpg'},
  {category: 'artificial', title: ['خضرة تدوم لركنك', 'Lasting greenery for your corner'], copy: ['نباتات وتنسيقات للبيت والمكتب.', 'Greenery and arrangements for home and office.'], cta: ['تسوق النباتات الصناعية', 'Shop artificial plants'], image: '/yasminat/first-design/category-flowers.jpg'},
  {category: 'care', title: ['عناية ترافق كل نبتة', 'Care for every plant'], copy: ['مغذيات وأسمدة وأدوات ري وعناية بالنبات.', 'Plant nutrients, fertilizer, watering and care tools.'], cta: ['تسوق العناية', 'Shop plant care'], image: '/yasminat/studio/care-kit.jpg'},
];

const TRANSCRIPT: [string, string] = [
  'يا هلا وحيّاك في ياسمينات! هنا تلقى نباتات وأحواض ومستلزمات البيت والحديقة من متاجر ومشاتل في قطر، في مكان واحد.',
  'Welcome to Yasminat! Plants, planters and home & garden essentials from shops and nurseries across Qatar, all in one place.',
];

function Mascot() {
  return <svg width="58" height="58" viewBox="0 0 64 64" fill="none" aria-hidden="true">
    <path d="M32 21V13" stroke="#1E3F2F" strokeWidth="2.2" strokeLinecap="round" />
    <path d="M32 15C32 9.5 37.5 6 43 7.2C43.2 12.8 38.5 16.5 32 15Z" fill="#467A5B" stroke="#1E3F2F" strokeWidth="2" strokeLinejoin="round" />
    <path d="M32 17C27.5 13 23.5 13.2 21 16C23.5 19.8 27.8 20.2 32 17Z" fill="#6CA180" stroke="#1E3F2F" strokeWidth="2" strokeLinejoin="round" />
    <path d="M24 22C24 19.8 27.6 18 32 18C36.4 18 40 19.8 40 22" fill="#2D5942" stroke="#1E3F2F" strokeWidth="2" />
    <rect x="7" y="30" width="6" height="14" rx="3" fill="#9BB9A1" stroke="#1E3F2F" strokeWidth="2" />
    <rect x="51" y="30" width="6" height="14" rx="3" fill="#9BB9A1" stroke="#1E3F2F" strokeWidth="2" />
    <rect x="12" y="22" width="40" height="30" rx="14" fill="#F7FAF6" stroke="#1E3F2F" strokeWidth="2.2" />
    <rect x="16.5" y="26.5" width="31" height="21" rx="10" fill="#B9D2BE" />
    <rect x="18" y="28" width="28" height="18" rx="8.5" fill="#1D4030" />
    <path d="M23.5 38.5C24.8 35.2 28.2 35.2 29.5 38.5" stroke="#EFF7F1" strokeWidth="2.5" strokeLinecap="round" />
    <path d="M34.5 38.5C35.8 35.2 39.2 35.2 40.5 38.5" stroke="#EFF7F1" strokeWidth="2.5" strokeLinecap="round" />
  </svg>;
}

function WelcomeCard() {
  const {tr, language} = useYasminat();
  const [transcript, setTranscript] = useState(false), [video, setVideo] = useState(false), [speaking, setSpeaking] = useState(false);
  const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window;
  useEffect(() => () => { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); }, []);
  const toggleAudio = () => {
    if (!canSpeak) { setTranscript(true); return; }
    if (speaking) { window.speechSynthesis.cancel(); setSpeaking(false); return; }
    setTranscript(true);
    const utter = new SpeechSynthesisUtterance(tr(...TRANSCRIPT));
    utter.lang = language === 'ar' ? 'ar-QA' : 'en-US';
    utter.rate = .98;
    utter.onend = utter.onerror = () => setSpeaking(false);
    window.speechSynthesis.cancel(); window.speechSynthesis.speak(utter); setSpeaking(true);
  };
  return <div className="fnp-welcome-ai-card">
    <div className="fnp-welcome-row">
      <div className="fnp-welcome-main">
        <div className="fnp-mascot-wrap"><Mascot /></div>
        <div className="fnp-welcome-copy">
          <h2>{tr('حيّاك في ياسمينات', 'Welcome to Yasminat')}</h2>
          <p className="fnp-welcome-sub">{tr('تعرف على ياسمينات في دقيقة', 'Meet Yasminat in a minute')}</p>
          <div className="fnp-welcome-links">
            <button type="button" className="fnp-transcript-toggle" aria-expanded={transcript} aria-controls="fnp-transcript" onClick={() => setTranscript(v => !v)}>
              <FnpIcon name="caretDown" size={11} weight="bold" className={transcript ? undefined : 'fnp-caret-closed'} /><span>{tr('نص المقدمة الصوتية', 'Audio intro transcript')}</span>
            </button>
            <button type="button" className="fnp-video-trigger" aria-expanded={video} aria-controls="fnp-video" onClick={() => setVideo(v => !v)}>
              <FnpIcon name="play" size={13} weight="fill" /><span>{tr('شوف الفكرة بالفيديو', 'Watch the video')}</span>
            </button>
          </div>
        </div>
      </div>
      <button type="button" className={`fnp-audio-play-btn${speaking ? ' playing' : ''}`} aria-pressed={speaking} aria-label={speaking ? tr('إيقاف المقدمة الصوتية', 'Stop audio introduction') : tr('تشغيل المقدمة الصوتية', 'Play audio introduction')} onClick={toggleAudio}>
        <FnpIcon name={speaking ? 'pause' : 'play'} size={16} />
      </button>
    </div>
    {transcript && <div className="fnp-transcript-box" id="fnp-transcript">{tr(...TRANSCRIPT)}</div>}
    {video && <div className="fnp-inline-video-drawer fnp-inline-video-solo" id="fnp-video">
      <div className="fnp-inline-video-frame">
        <video controls playsInline preload="metadata" poster="/yasminat/first-design/category-plants.jpg">
          <source src="/yasminat/decor-method.mp4" type="video/mp4" />
          <track src="/yasminat/decor-method-ar.vtt" kind="captions" srcLang="ar" label="العربية" default={language === 'ar'} />
        </video>
      </div>
    </div>}
  </div>;
}

function PromoCarousel({slides}: {slides: Slide[]}) {
  const {tr} = useYasminat();
  const [index, setIndex] = useState(0), [paused, setPaused] = useState(false), [visible, setVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = ref.current; if (!node) return;
    const observer = new IntersectionObserver(entries => setVisible(entries[0].isIntersecting), {threshold: .3});
    observer.observe(node); return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (paused || !visible || slides.length < 2 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = setInterval(() => setIndex(i => (i + 1) % slides.length), 7000);
    return () => clearInterval(id);
  }, [paused, visible, slides.length]);
  if (!slides.length) return null;
  const slide = slides[Math.min(index, slides.length - 1)];
  return <section className="fnp-promo-mint-card" ref={ref} aria-roledescription="carousel" aria-label={tr('عروض ياسمينات', 'Yasminat highlights')} onFocusCapture={() => setPaused(true)}>
    <div className="fnp-promo-mint-top" role="group" aria-roledescription="slide" aria-label={`${index + 1} / ${slides.length}`} aria-live={paused ? 'polite' : 'off'}>
      <div className="fnp-promo-mint-copy">
        <h2 className="fnp-promo-title">{tr(...slide.title)}</h2>
        <p>{tr(...slide.copy)}</p>
        {/^https:\/\//.test(slide.href)
          ? <a className="fnp-promo-dark-cta" href={slide.href}><span>{tr(...slide.cta)}</span><FnpIcon name="arrow" size={16} directional /></a>
          : <LocalizedClientLink className="fnp-promo-dark-cta" href={slide.href}><span>{tr(...slide.cta)}</span><FnpIcon name="arrow" size={16} directional /></LocalizedClientLink>}
      </div>
      <div className="fnp-promo-mint-art"><img src={slide.image} alt="" width={360} height={360} /></div>
    </div>
    <div className="fnp-promo-mint-controls">
      <LocalizedClientLink href="/offers" className="fnp-offers-terracotta-pill"><FnpIcon name="tag" size={14} /><span>{tr('العروض', 'Offers')}</span></LocalizedClientLink>
      {slides.length > 1 && <div className="fnp-mint-dots" role="group" aria-label={tr('اختر الشريحة', 'Choose slide')}>
        {slides.map((s, i) => <button type="button" key={i} className={`fnp-mint-dot${i === index ? ' active' : ''}`} aria-label={tr(...s.cta)} aria-current={i === index ? 'true' : undefined} onClick={() => {setIndex(i); setPaused(true);}} />)}
      </div>}
      {slides.length > 1 && <button type="button" className="fnp-mint-pause" aria-label={paused ? tr('تشغيل', 'Play') : tr('إيقاف', 'Pause')} onClick={() => setPaused(p => !p)}>
        <FnpIcon name={paused ? 'play' : 'pause'} size={15} />
      </button>}
    </div>
  </section>;
}

export function FnpHome({products, offers, categories, banners}: {products: FnpHomeProduct[]; offers: Record<string, FnpOffer>; categories: FnpCategory[]; banners: PublicBanner[]}) {
  const {tr, language} = useYasminat();
  const [active, setActive] = useState('all');
  const ordered = orderCategories(categories);
  const byKey = new Map(ordered.map(c => [categoryKey(c), c]));
  const slides: Slide[] = banners.length
    ? banners.map(b => ({title: [b.title_ar || '', b.title_en || b.title_ar || ''], copy: [b.subtitle_ar || '', b.subtitle_en || b.subtitle_ar || ''], cta: [b.cta_label_ar || 'تسوق الآن', b.cta_label_en || 'Shop now'], href: b.cta_link || '/categories', image: b.image_mobile || b.image_desktop}))
    : TEMPLATE_SLIDES.flatMap(s => {const c = byKey.get(s.category); return c ? [{...s, href: `/categories/${c.handle}`}] : [];});
  const trust: {icon: FnpIconName; ar: string; en: string}[] = [
    {icon: 'truck', ar: 'توصيل إلى جميع أنحاء قطر', en: 'Delivery across Qatar'},
    {icon: 'store', ar: 'متاجر ومشاتل متعددة في مكان واحد', en: 'Many shops & nurseries in one place'},
    {icon: 'leaf', ar: 'نباتات ومستلزمات البيت والحديقة', en: 'Plants, home & garden essentials'},
    {icon: 'heart', ar: 'احفظ منتجاتك المفضلة', en: 'Save your favourites'},
  ];
  // Products with an offer first; the "All" tab shows a selection of 8.
  const sorted = [...products].sort((a, b) => Number(!!offers[b.id]) - Number(!!offers[a.id]));
  const shown = active === 'all' ? sorted.slice(0, 8) : sorted.filter(p => p.categoryIds.includes(active)).slice(0, 12);
  const splitAt = Math.min(4, shown.length);
  const decor = byKey.get('decor');
  const chips = ordered.filter(c => products.some(p => p.categoryIds.includes(c.id)));

  return <main>
    <h1 className="fnp-sr-only">{tr('ياسمينات — نباتات ومستلزمات البيت والحديقة في قطر', 'Yasminat — plants, home & garden essentials in Qatar')}</h1>
    <section className="fnp-wrap fnp-signature-stack">
      <WelcomeCard />
      <div className="fnp-desktop-only-promo"><PromoCarousel slides={slides} /></div>
      <ul className="fnp-trust-row">
        {trust.map(t => <li className="fnp-trust-cell" key={t.icon}><FnpIcon name={t.icon} size={17} /><span>{tr(t.ar, t.en)}</span></li>)}
      </ul>
    </section>

    {ordered.length > 0 && <section className="fnp-section" aria-labelledby="fnp-shop-by-category">
      <div className="fnp-wrap">
        <div className="fnp-heading-row">
          <h2 id="fnp-shop-by-category">{tr('تسوق حسب القسم', 'Shop by category')}</h2>
          <LocalizedClientLink href="/departments" className="fnp-view-all-pill"><span>{tr('جميع الأقسام', 'All categories')}</span><FnpIcon name="next" size={15} weight="bold" directional /></LocalizedClientLink>
        </div>
        <div className="fnp-cat-medallions">
          {ordered.slice(0, 8).map(c => <LocalizedClientLink key={c.id} href={`/categories/${c.handle}`} className="fnp-medallion">
            <div className="fnp-medallion-ring"><img src={categoryImage(c)} alt="" width={240} height={240} loading="lazy" /></div>
            <span className="fnp-medallion-label">{localName(c, language)}</span>
          </LocalizedClientLink>)}
        </div>
      </div>
    </section>}

    <section className="fnp-section white-surface" aria-labelledby="fnp-selection">
      <div className="fnp-wrap">
        <div className="fnp-heading-row">
          <div>
            <h2 id="fnp-selection">{tr('مختارات ياسمينات', 'Yasminat selection')}</h2>
            <p>{tr('منتجات تستحق الاهتمام', 'Products worth exploring')}</p>
          </div>
          <LocalizedClientLink href="/categories" className="fnp-view-all-pill"><span>{tr('عرض الكل', 'View all')}</span><FnpIcon name="next" size={15} weight="bold" directional /></LocalizedClientLink>
        </div>
        {chips.length > 0 && <div className="fnp-filter-bar" role="group" aria-label={tr('تصفية حسب القسم', 'Filter by category')}>
          <button type="button" className={`fnp-filter-chip${active === 'all' ? ' active' : ''}`} aria-pressed={active === 'all'} onClick={() => setActive('all')}>{tr('الكل', 'All')}</button>
          {chips.map(c => <button type="button" key={c.id} className={`fnp-filter-chip${active === c.id ? ' active' : ''}`} aria-pressed={active === c.id} onClick={() => setActive(c.id)}>{localName(c, language)}</button>)}
        </div>}
        <div className="fnp-product-grid">
          {shown.map((p, i) => <FnpProductCardWithPromo key={p.id} product={p} offer={offers[p.id] || null} promo={i + 1 === splitAt ? slides : null} />)}
          {!shown.length && <p className="fnp-empty">{tr('لا توجد منتجات معروضة حاليًا.', 'No products to show yet.')}</p>}
        </div>
      </div>
    </section>

    <section className="fnp-section">
      <div className="fnp-wrap">
        <div className="fnp-editorial-banner">
          <div className="fnp-editorial-photo"><img src="/yasminat/first-design/decor-banner.jpg" alt="" width={1200} height={800} loading="lazy" /></div>
          <div className="fnp-editorial-text">
            <h2>{tr('لمسات تكمّل جمال بيتك', 'Details that complete your home')}</h2>
            <p>{tr('اكتشف أحواض النباتات والمزهريات وأضواء وديكور الحدائق.', 'Discover planters, vases, garden lights and decor.')}</p>
            <LocalizedClientLink href={decor ? `/categories/${decor.handle}` : '/categories'} className="fnp-promo-dark-cta"><span>{tr('اكتشف المجموعة', 'Explore the collection')}</span><FnpIcon name="arrow" size={16} directional /></LocalizedClientLink>
          </div>
        </div>
      </div>
    </section>
  </main>;
}

/** On phones the template moves the promo carousel into the product feed after the 4th card. */
function FnpProductCardWithPromo({product, offer, promo}: {product: FnpCardProduct; offer: FnpOffer | null; promo: Slide[] | null}) {
  return <>
    <FnpProductCard product={product} offer={offer} />
    {promo && <div className="fnp-mobile-infeed-stack"><PromoCarousel slides={promo} /></div>}
  </>;
}
