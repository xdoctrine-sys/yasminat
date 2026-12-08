'use client';
// The one place a product's guide is shown (plant care, pot specs, usage manual…).
// Everything comes from data: the guide type's schema + product.metadata.guide
// (see lib/helpers/product-guide.ts), plus the product's catalogue attributes.
import {resolveGuide, type GuideIcon} from '@/lib/helpers/product-guide';
import type {FnpPdpProduct} from './FnpProduct';
import {useYasminat} from '../Provider';
import {FnpIcon} from './Icons';

export function ProductGuide({product, attributes}: {product: FnpPdpProduct; attributes: {id: string; name: string; value: string}[]}) {
  const {tr, language} = useYasminat();
  const guide = resolveGuide(product, language);
  const facts: {key: string; icon: GuideIcon; label: string; value: string}[] = [
    ...(guide?.facts || []),
    ...attributes.map(a => ({key: a.id, icon: 'leaf' as const, label: a.name, value: a.value})),
  ];
  if (!facts.length && !guide?.sections.length && !guide?.faq.length) return null;

  return <section className="fnp-guide" aria-labelledby="fnp-guide-title">
    <h2 id="fnp-guide-title">{guide?.title || tr('المواصفات', 'Details')}</h2>
    {facts.length > 0 && <dl className="fnp-guide-facts">
      {facts.map(f => <div className="fnp-guide-fact" key={f.key}>
        <FnpIcon name={f.icon} size={20} />
        <dt>{f.label}</dt>
        <dd>{f.value}</dd>
      </div>)}
    </dl>}
    {guide?.sections.map((s, i) => <details className="fnp-guide-block" key={s.title} open={i === 0}>
      <summary>{s.title}</summary>
      {/* One step or paragraph per line. */}
      <div className="fnp-guide-body">{s.body.split('\n').filter(Boolean).map((line, j) => <p key={j}>{line}</p>)}</div>
    </details>)}
    {guide && guide.faq.length > 0 && <div className="fnp-guide-faq">
      <h3>{tr('أسئلة شائعة', 'Frequently asked questions')}</h3>
      {guide.faq.map(f => <details className="fnp-guide-block" key={f.q}>
        <summary>{f.q}</summary>
        <div className="fnp-guide-body"><p>{f.a}</p></div>
      </details>)}
    </div>}
  </section>;
}
