'use client';
// Home page of the Gemini "FNP" template, rebuilt as React on real Medusa/Mercur data.
import {useEffect, useRef, useState} from 'react';
import LocalizedClientLink from '@/components/molecules/LocalizedLink/LocalizedLink';
import type {PublicBanner} from '@/lib/data/hero-banners';
import {useYasminat} from '../Provider';
import narration from '../approved/mascotNarration.json';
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

// Production introduction media (ElevenLabs Arabic / neural English narration, concept videos).
const NARRATION = {ar: '/assets/mascot/audio/yasminat-intro-ar-elevenlabs-v4.mp3', en: '/assets/mascot/audio/yasminat-intro-en-neural-v3.mp3'};
const videoFor = (language: 'ar' | 'en', phone: boolean) => `/assets/presentation/decor-presentation-${language}-${phone ? 'phone' : 'desktop'}-v2.mp4`;

function WelcomeCard() {
  const {tr, language} = useYasminat();
  const [transcript, setTranscript] = useState(false), [video, setVideo] = useState(false);
  const [audioState, setAudioState] = useState<'idle' | 'playing' | 'paused' | 'error'>('idle');
  const audio = useRef<HTMLAudioElement>(null), player = useRef<HTMLDialogElement>(null);
  const [phone, setPhone] = useState(false);
  useEffect(() => {setPhone(matchMedia('(max-width: 649px)').matches);}, []);
  useEffect(() => {setAudioState('idle');}, [language]);
  const toggleAudio = async () => {
    const el = audio.current; if (!el) return;
    if (audioState === 'playing') {el.pause(); setAudioState('paused'); return;}
    setTranscript(true);
    try {await el.play(); setAudioState('playing');} catch {setAudioState('error');}
  };
  const openVideo = () => {audio.current?.pause(); if (audioState === 'playing') setAudioState('paused'); setVideo(true); player.current?.showModal();};
  return <div className="fnp-welcome-ai-card">
    <div className="fnp-welcome-row">
      <div className="fnp-welcome-main">
        <div className="fnp-mascot-wrap"><img src="/assets/mascot/yasminat-logo-64.png" alt="" width={58} height={58} /></div>
        <div className="fnp-welcome-copy">
          <h2>{tr('حيّاك في ياسمينات', 'Welcome to Yasminat')}</h2>
          <p className="fnp-welcome-sub">{tr('تعرف على مساعد ياسمينات · معاينة', 'Meet the Yasminat assistant · Preview')}</p>
          <div className="fnp-welcome-links">
            <button type="button" className="fnp-transcript-toggle" aria-expanded={transcript} aria-controls="fnp-transcript" onClick={() => setTranscript(v => !v)}>
              <FnpIcon name="caretDown" size={11} weight="bold" className={transcript ? undefined : 'fnp-caret-closed'} /><span>{tr('نص المقدمة الصوتية', 'Audio intro transcript')}</span>
            </button>
            <button type="button" className="fnp-video-trigger" aria-haspopup="dialog" onClick={openVideo}>
              <FnpIcon name="play" size={13} weight="fill" /><span>{tr('شوف الفكرة بالفيديو', 'Watch the concept video')}</span>
            </button>
          </div>
        </div>
      </div>
      <button type="button" className={`fnp-audio-play-btn${audioState === 'playing' ? ' playing' : ''}`} aria-pressed={audioState === 'playing'}
        aria-label={audioState === 'playing' ? tr('إيقاف الصوت مؤقتًا', 'Pause audio introduction') : audioState === 'paused' ? tr('إكمال التعريف الصوتي', 'Resume audio introduction') : tr('تشغيل التعريف الصوتي', 'Play audio introduction')} onClick={toggleAudio}>
        <FnpIcon name={audioState === 'playing' ? 'pause' : 'play'} size={16} />
      </button>
    </div>
    <audio ref={audio} key={language} src={NARRATION[language]} preload="none" onEnded={() => setAudioState('idle')} />
    {audioState === 'error' && <p role="status" className="fnp-pcard-error">{tr('تعذّر تشغيل الصوت. اضغط لإعادة المحاولة.', 'Audio could not play. Press play to try again.')}</p>}
    {transcript && <div className="fnp-transcript-box" id="fnp-transcript">{narration[language]}</div>}
    <dialog ref={player} className="fnp-notif-dialog fnp-video-dialog" aria-labelledby="fnp-video-title" onClose={() => setVideo(false)} onClick={e => {if (e.target === player.current) player.current.close();}}>
      <div className="fnp-notif-head">
        <h2 id="fnp-video-title">{tr('خلّنا نشوف الفكرة', 'See the idea in action')}</h2>
        <form method="dialog"><button className="fnp-icon-circle" aria-label={tr('إغلاق الفيديو', 'Close video')}><FnpIcon name="close" size={16} /></button></form>
      </div>
      {video && <video className="fnp-video" controls playsInline autoPlay src={videoFor(language, phone)} aria-label={tr('عرض توضيحي لفكرة تنسيق البيت', 'Home styling concept presentation')} />}
      <p className="fnp-video-note">{tr('عرض توضيحي · الخدمة قيد التطوير', 'Concept preview · Service in development')}</p>
    </dialog>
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

/** Cards per page in the home selection; "Show more" reveals the next page. */
const PAGE_SIZE = 12;

export function FnpHome({products, offers, categories, banners}: {products: FnpHomeProduct[]; offers: Record<string, FnpOffer>; categories: FnpCategory[]; banners: PublicBanner[]}) {
  const {tr, language} = useYasminat();
  const [active, setActive] = useState('all');
  const [visible, setVisible] = useState(PAGE_SIZE);
  const pick = (id: string) => {setActive(id); setVisible(PAGE_SIZE);};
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
  // Products with an offer first, then real vendor products before the demo
  // "yasminat-preview-*" items. Every tab (All included) uses the same page size
  // and "Show more", so a product visible under a category is never missing from All.
  const isDemo = (p: FnpHomeProduct) => (p.handle || '').startsWith('yasminat-preview-');
  const sorted = [...products].sort((a, b) => (Number(!!offers[b.id]) - Number(!!offers[a.id])) || (Number(isDemo(a)) - Number(isDemo(b))));
  const filtered = active === 'all' ? sorted : sorted.filter(p => p.categoryIds.includes(active));
  const shown = filtered.slice(0, visible);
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
          <button type="button" className={`fnp-filter-chip${active === 'all' ? ' active' : ''}`} aria-pressed={active === 'all'} onClick={() => pick('all')}>{tr('الكل', 'All')}</button>
          {chips.map(c => <button type="button" key={c.id} className={`fnp-filter-chip${active === c.id ? ' active' : ''}`} aria-pressed={active === c.id} onClick={() => pick(c.id)}>{localName(c, language)}</button>)}
        </div>}
        <div className="fnp-product-grid">
          {shown.map((p, i) => <FnpProductCardWithPromo key={p.id} product={p} offer={offers[p.id] || null} promo={i + 1 === splitAt ? slides : null} />)}
          {!shown.length && <p className="fnp-empty">{tr('لا توجد منتجات معروضة حاليًا.', 'No products to show yet.')}</p>}
        </div>
        {filtered.length > shown.length && <div className="fnp-show-more">
          <button type="button" className="fnp-view-all-pill" onClick={() => setVisible(v => v + PAGE_SIZE)}>
            <span>{tr(`عرض المزيد (${filtered.length - shown.length})`, `Show more (${filtered.length - shown.length})`)}</span>
          </button>
        </div>}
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
