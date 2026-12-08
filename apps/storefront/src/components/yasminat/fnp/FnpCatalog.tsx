'use client';
// Catalogue screen of the template (server-rendered: filters live in the URL and the page
// re-renders on the server with the matching products) ("الأقسام"): one component for /departments, /categories,
// /categories/[handle] and /collections/[handle]. Department cards, sub-category pills,
// partner nurseries, sort + attribute filters, the shared product card, pagination.
import {useEffect, useRef, useState, useTransition} from 'react';
import {usePathname, useRouter, useSearchParams} from 'next/navigation';
import type {HttpTypes} from '@medusajs/types';
import LocalizedClientLink from '@/components/molecules/LocalizedLink/LocalizedLink';
import {ProductSearchSidebar, ProductsPagination} from '@/components/organisms';
import {getSearchFacets, type SearchFacets} from '@/lib/data/products';
import type {CatalogCrumb} from '@/lib/helpers/catalog-breadcrumbs';
import type {SortOptions} from '@/types/product';
import {PRODUCT_LIMIT} from '@/const';
import {useYasminat} from '../Provider';
import {FnpIcon} from './Icons';
import {FnpBreadcrumb} from './FnpBreadcrumb';
import {FnpIntro} from './FnpIntro';
import {FnpProductCard} from './FnpProductCard';
import {localName, localText, sellerName} from './model';

export type FnpDept = {id: string; handle: string; name: string; metadata: Record<string, unknown> | null; image: string; count: number};
export type FnpNursery = {id: string; handle: string; name: string; logo: string | null; description: string | null; metadata: Record<string, unknown> | null};

export function FnpCatalog({departments, active, subcategories, nurseries, crumbs, baseUrl, initial}: {
  departments: FnpDept[];
  active: {id: string; name: string; metadata: Record<string, unknown> | null; description?: string | null} | null;
  subcategories: {id: string; handle: string; name: string; metadata: Record<string, unknown> | null}[];
  nurseries: FnpNursery[];
  crumbs: CatalogCrumb[];
  baseUrl: string;
  initial: {products: HttpTypes.StoreProduct[]; count: number};
}) {
  const {tr, language} = useYasminat();
  const router = useRouter(), pathname = usePathname(), params = useSearchParams();
  const filters = useRef<HTMLDialogElement>(null);
  const query = params.get('query') || '';
  const sortBy = (params.get('sortBy') as SortOptions | null) || undefined;
  const seller = params.get('seller') || '';
  const filtered = Array.from(params.keys()).some(key => key !== 'page' && key !== 'sortBy');
  const [loading, startTransition] = useTransition();
  const [facets, setFacets] = useState<SearchFacets>({attributes: {}});
  const result = initial;
  useEffect(() => {getSearchFacets().then(setFacets).catch(() => {});}, []);

  const setParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value); else next.delete(key);
    next.delete('page');
    startTransition(() => router.push(`${pathname}${next.size ? `?${next}` : ''}`, {scroll: false}));
  };
  const title = query ? tr(`نتائج البحث عن «${query}»`, `Results for “${query}”`) : active ? localName(active, language) : tr('كل شيء جميل، في مكان واحد', 'A world of beautiful things');
  const activeDescription = active && localText(active.description, active.metadata, 'description_en', language);

  return <div className="fnp-wrap fnp-screen-body">
    <FnpBreadcrumb crumbs={crumbs} baseUrl={baseUrl} />
    <FnpIntro
      eyebrow={active ? undefined : 'A WORLD TO EXPLORE'}
      title={title}
      copy={activeDescription || tr('تصفّح النباتات والأحواض ومستلزمات البيت والحديقة من متاجر ومشاتل في قطر.', 'Explore plants, pots and home & garden essentials from shops and nurseries across Qatar.')}
      action={(!active && filtered) ? <LocalizedClientLink href="/departments" className="fnp-view-all-pill">{tr('عرض كل الأقسام', 'Show all categories')} <span aria-hidden>✕</span></LocalizedClientLink> : undefined}
    />

    {/* Category pages: the categories are already in the top bar, so the overview grid is only on /departments. */}
    {!active && departments.length > 0 && <nav className="fnp-dept-grid" aria-label={tr('الأقسام', 'Categories')}>
      {departments.map(d => <LocalizedClientLink key={d.id} href={`/categories/${d.handle}`} className="fnp-dept-card">
        <div className="fnp-dept-thumb"><img src={d.image} alt="" width={96} height={96} loading="lazy" /></div>
        <div className="fnp-dept-meta"><strong>{localName(d, language)}</strong><span>{tr(`${d.count} منتج`, `${d.count} items`)}</span></div>
      </LocalizedClientLink>)}
    </nav>}

    {subcategories.length > 0 && <nav className="fnp-subcat-strip" aria-label={tr('الأقسام الفرعية', 'Subcategories')}>
      <span className="fnp-subcat-pill active" aria-current="page">{tr('الكل', 'All')}</span>
      {subcategories.map(s => <LocalizedClientLink key={s.id} href={`/categories/${s.handle}`} className="fnp-subcat-pill">{localName(s, language)}</LocalizedClientLink>)}
    </nav>}

    {nurseries.length > 0 && <section aria-labelledby="fnp-nurseries">
      <div className="fnp-heading-row fnp-heading-tight">
        <div><h2 id="fnp-nurseries">{tr('المشاتل والمتاجر الشريكة', 'Partner nurseries & shops')}</h2><p>{tr('اختر مشتلك المفضل لعرض منتجاته', 'Pick a nursery to see its products')}</p></div>
      </div>
      <div className="fnp-nurseries-row" role="group" aria-label={tr('تصفية حسب المتجر', 'Filter by shop')}>
        {nurseries.map(n => <button type="button" key={n.id} className={`fnp-nursery-card${seller === n.id ? ' active' : ''}`} aria-pressed={seller === n.id} onClick={() => setParam('seller', seller === n.id ? null : n.id)}>
          <div className="fnp-nursery-avatar">{n.logo ? <img src={n.logo} alt="" width={48} height={48} loading="lazy" /> : <FnpIcon name="store" size={22} />}</div>
          <div className="fnp-nursery-info"><strong>{sellerName(n, language)}</strong>{localText(n.description, n.metadata, 'description_en', language) && <small>{localText(n.description, n.metadata, 'description_en', language)}</small>}{seller === n.id && <small>{tr('اضغط مرة ثانية لعرض كل المتاجر', 'Tap again to show all shops')}</small>}</div>
          {seller === n.id && <span className="fnp-nursery-check" aria-hidden="true"><FnpIcon name="check" size={13} weight="bold" /></span>}
        </button>)}
      </div>
    </section>}

    <section aria-labelledby="fnp-catalogue">
      <div className="fnp-heading-row fnp-catalog-head">
        <div><h2 id="fnp-catalogue">{tr('المنتجات المختارة', 'Curated catalogue')} <span aria-live="polite">({result.count})</span></h2></div>
        <div className="fnp-catalog-tools">
          <button type="button" className="fnp-view-all-pill" aria-haspopup="dialog" onClick={() => filters.current?.showModal()}>{tr('تصفية', 'Filter')}</button>
          <label className="fnp-sr-only" htmlFor="fnp-sort">{tr('الترتيب', 'Sort')}</label>
          <select id="fnp-sort" className="fnp-sort-select" value={sortBy || 'created_at'} onChange={e => setParam('sortBy', e.target.value === 'created_at' ? null : e.target.value)}>
            <option value="created_at">{tr('الأحدث', 'Newest')}</option>
            <option value="price_asc">{tr('السعر: من الأقل', 'Price: low to high')}</option>
            <option value="price_desc">{tr('السعر: من الأعلى', 'Price: high to low')}</option>
          </select>
          {filtered && <button type="button" className="fnp-view-all-pill" onClick={() => startTransition(() => router.push(pathname, {scroll: false}))}>{tr('مسح الفلاتر', 'Clear filters')}</button>}
        </div>
      </div>
      <div className={`fnp-product-grid${loading ? ' is-loading' : ''}`} aria-busy={loading}>
        {result.products.map(p => <FnpProductCard key={p.id} product={p} />)}
        {!loading && !result.products.length && <p className="fnp-empty">{tr('ما فيه منتجات تطابق اختيارك حاليًا.', 'No products match your selection yet.')}</p>}
      </div>
      {result.count > PRODUCT_LIMIT && <ProductsPagination pages={Math.ceil(result.count / PRODUCT_LIMIT)} />}
    </section>

    <dialog ref={filters} className="fnp-notif-dialog fnp-filter-dialog" aria-labelledby="fnp-filter-title" onClick={e => {if (e.target === filters.current) filters.current.close();}}>
      <div className="fnp-notif-head">
        <h2 id="fnp-filter-title">{tr('تصفية المنتجات', 'Filter products')}</h2>
        <form method="dialog"><button className="fnp-icon-circle" aria-label={tr('إغلاق', 'Close')}><FnpIcon name="close" size={16} /></button></form>
      </div>
      <form className="fnp-filter-search" role="search" onSubmit={e => {e.preventDefault(); setParam('query', String(new FormData(e.currentTarget).get('query') || '') || null);}}>
        <input name="query" type="search" defaultValue={query} aria-label={tr('ابحث في المنتجات', 'Search products')} placeholder={tr('ابحث في المنتجات', 'Search products')} />
      </form>
      <ProductSearchSidebar facets={facets} inline />
      <form method="dialog"><button className="fnp-promo-dark-cta fnp-filter-apply">{tr('عرض المنتجات', 'Show products')}</button></form>
    </dialog>
  </div>;
}
