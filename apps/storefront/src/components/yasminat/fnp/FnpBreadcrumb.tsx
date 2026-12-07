'use client';
// Shared breadcrumb (template style) + its BreadcrumbList JSON-LD.
import {useParams} from 'next/navigation';
import LocalizedClientLink from '@/components/molecules/LocalizedLink/LocalizedLink';
import {breadcrumbJson, crumbName, type CatalogCrumb} from '@/lib/helpers/catalog-breadcrumbs';
import {useYasminat} from '../Provider';

export function FnpBreadcrumb({crumbs, baseUrl}: {crumbs: CatalogCrumb[]; baseUrl?: string}) {
  const {tr, language} = useYasminat();
  const locale = String(useParams().locale || 'qa');
  return <>
    {baseUrl && crumbs.length >= 2 && <script type="application/ld+json" dangerouslySetInnerHTML={{__html: breadcrumbJson(crumbs, baseUrl, locale, language)}} />}
    <nav className="fnp-breadcrumb" aria-label={tr('مسار التصفح', 'Breadcrumb')}>
      {crumbs.map((c, i) => <span key={c.path + i} className="fnp-crumb">
        {i > 0 && <span aria-hidden="true">/</span>}
        {i === crumbs.length - 1 ? <span className="current" aria-current="page">{crumbName(c, language)}</span> : <LocalizedClientLink href={c.path}>{crumbName(c, language)}</LocalizedClientLink>}
      </span>)}
    </nav>
  </>;
}
