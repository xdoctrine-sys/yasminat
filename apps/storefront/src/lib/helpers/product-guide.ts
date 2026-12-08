// Product guides (plant care, usage manuals…) are data, not page copy.
//
// - A category picks the guide type in its metadata: `category.metadata.guide_type = "plant"`.
//   A product can override it with `product.metadata.guide.type`.
// - Each product stores its own values in `product.metadata.guide`:
//     { type?, facts: {light: "bright_indirect", water: "weekly", height_cm: 90, …},
//       sections?: [{title: {ar, en}, body: {ar, en}}],   // manual / care steps, one step per line
//       faq?: [{q: {ar, en}, a: {ar, en}}] }
// - This file only holds the schema of each type: which facts exist, their bilingual labels
//   and the allowed coded values. Facts a product does not have are simply not shown.
// Shared by the product page (ProductGuide) and the SEO helpers (meta description, JSON-LD).

export type GuideLanguage = 'ar' | 'en';
export type Bilingual = {ar: string; en: string};
export type GuideIcon = 'sun' | 'water' | 'temperature' | 'humidity' | 'pet' | 'level' | 'size' | 'material' | 'place' | 'leaf' | 'warning' | 'manual';

type FieldBase = {key: string; icon: GuideIcon; label: Bilingual};
export type GuideField =
  | (FieldBase & {kind: 'enum'; options: Record<string, Bilingual>})
  | (FieldBase & {kind: 'number'; unit: Bilingual})
  | (FieldBase & {kind: 'bool'; yes: Bilingual; no: Bilingual})
  | (FieldBase & {kind: 'text'});
export type GuideTypeDef = {title: Bilingual; fields: GuideField[]};

const b = (ar: string, en: string): Bilingual => ({ar, en});
const CM = b('سم', 'cm');
const height: GuideField = {key: 'height_cm', kind: 'number', icon: 'size', label: b('الارتفاع', 'Height'), unit: CM};
const diameter: GuideField = {key: 'diameter_cm', kind: 'number', icon: 'size', label: b('القطر', 'Diameter'), unit: CM};
const width: GuideField = {key: 'width_cm', kind: 'number', icon: 'size', label: b('العرض', 'Width'), unit: CM};
const material: GuideField = {key: 'material', kind: 'text', icon: 'material', label: b('الخامة', 'Material')};
const placement: GuideField = {key: 'placement', kind: 'enum', icon: 'place', label: b('مكان الاستخدام', 'Placement'), options: {
  indoor: b('داخلي', 'Indoor'), outdoor: b('خارجي', 'Outdoor'), both: b('داخلي وخارجي', 'Indoor & outdoor'),
}};
const caution: GuideField = {key: 'caution', kind: 'text', icon: 'warning', label: b('تنبيه', 'Caution')};

export const GUIDE_TYPES: Record<string, GuideTypeDef> = {
  plant: {title: b('دليل العناية بالنبتة', 'Plant care guide'), fields: [
    {key: 'light', kind: 'enum', icon: 'sun', label: b('الإضاءة', 'Light'), options: {
      low: b('إضاءة منخفضة', 'Low light'),
      medium_indirect: b('إضاءة متوسطة غير مباشرة', 'Medium indirect light'),
      bright_indirect: b('إضاءة ساطعة غير مباشرة', 'Bright indirect light'),
      direct: b('شمس مباشرة', 'Direct sun'),
    }},
    {key: 'water', kind: 'enum', icon: 'water', label: b('الري', 'Watering'), options: {
      keep_moist: b('تربة رطبة باستمرار', 'Keep soil evenly moist'),
      top_dry: b('عند جفاف السطح (2–3 سم)', 'When the top 2–3 cm is dry'),
      half_dry: b('عند جفاف نصف التربة', 'When half the soil is dry'),
      fully_dry: b('بعد جفاف التربة تمامًا', 'Only when the soil is fully dry'),
    }},
    {key: 'humidity', kind: 'enum', icon: 'humidity', label: b('الرطوبة', 'Humidity'), options: {
      low: b('يتحمل الجو الجاف', 'Tolerates dry air'), medium: b('متوسطة', 'Average'), high: b('عالية، رشّ الأوراق', 'High, mist the leaves'),
    }},
    {key: 'temperature', kind: 'text', icon: 'temperature', label: b('الحرارة المناسبة', 'Temperature')},
    {key: 'pet_safe', kind: 'bool', icon: 'pet', label: b('الحيوانات الأليفة', 'Pets'), yes: b('آمن للقطط والكلاب', 'Safe for cats & dogs'), no: b('سام إذا أُكل، أبعده عن الحيوانات والأطفال', 'Toxic if eaten, keep away from pets & children')},
    {key: 'difficulty', kind: 'enum', icon: 'level', label: b('مستوى العناية', 'Care level'), options: {
      easy: b('سهل، مناسب للمبتدئين', 'Easy, great for beginners'), medium: b('متوسط', 'Moderate'), expert: b('يحتاج خبرة', 'Needs experience'),
    }},
    {key: 'growth', kind: 'enum', icon: 'leaf', label: b('سرعة النمو', 'Growth'), options: {
      slow: b('بطيء', 'Slow'), medium: b('متوسط', 'Moderate'), fast: b('سريع', 'Fast'),
    }},
    placement,
    height,
  ]},
  pot: {title: b('مواصفات الأصيص وطريقة الاستخدام', 'Pot details & how to use'), fields: [
    material, diameter, height, placement,
    {key: 'drainage', kind: 'bool', icon: 'water', label: b('فتحة تصريف', 'Drainage hole'), yes: b('نعم', 'Yes'), no: b('لا، استخدم طبقة حصى أو أصيصًا داخليًا', 'No, use a gravel layer or an inner nursery pot')},
    {key: 'fits', kind: 'text', icon: 'leaf', label: b('يناسب', 'Fits')},
    {key: 'cleaning', kind: 'text', icon: 'manual', label: b('التنظيف', 'Cleaning')},
  ]},
  decor: {title: b('المواصفات وطريقة الاستخدام', 'Details & how to use'), fields: [
    material, height, width, placement,
    {key: 'cleaning', kind: 'text', icon: 'manual', label: b('التنظيف', 'Cleaning')},
    caution,
  ]},
  fragrance: {title: b('طريقة الاستخدام والسلامة', 'How to use & safety'), fields: [
    {key: 'scent', kind: 'text', icon: 'leaf', label: b('الرائحة', 'Scent')},
    {key: 'volume', kind: 'text', icon: 'size', label: b('الحجم', 'Size')},
    {key: 'duration', kind: 'text', icon: 'temperature', label: b('مدة الاستخدام', 'Lasts')},
    caution,
  ]},
  care: {title: b('طريقة الاستخدام', 'How to use'), fields: [
    {key: 'use_for', kind: 'text', icon: 'leaf', label: b('مناسب لـ', 'Use for')},
    {key: 'dose', kind: 'text', icon: 'water', label: b('الجرعة', 'Dose')},
    {key: 'frequency', kind: 'text', icon: 'temperature', label: b('التكرار', 'How often')},
    {key: 'volume', kind: 'text', icon: 'size', label: b('الحجم', 'Size')},
    caution,
  ]},
  tool: {title: b('المواصفات وطريقة الاستخدام', 'Details & how to use'), fields: [
    material, {key: 'volume', kind: 'text', icon: 'size', label: b('الحجم', 'Size')},
    {key: 'cleaning', kind: 'text', icon: 'manual', label: b('العناية', 'Care')},
    caution,
  ]},
};

export type ResolvedFact = {key: string; icon: GuideIcon; label: string; value: string};
export type ResolvedGuide = {type: string; title: string; facts: ResolvedFact[]; sections: {title: string; body: string}[]; faq: {q: string; a: string}[]};

type Meta = Record<string, unknown> | null | undefined;
type GuideSource = {metadata?: Meta; categories?: {metadata?: Meta}[] | null};

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
/** A bilingual value in one language; falls back to Arabic (the catalogue's main language). Plain strings are accepted as-is. */
const pick = (v: unknown, language: GuideLanguage) => {
  if (typeof v === 'string' || typeof v === 'number') return String(v).trim();
  if (!isObj(v)) return '';
  const own = v[language], ar = v.ar;
  return (typeof own === 'string' && own.trim()) || (typeof ar === 'string' && ar.trim()) || '';
};

export function guideTypeOf(product: GuideSource): string | null {
  const own = isObj(product.metadata?.guide) ? product.metadata!.guide as Record<string, unknown> : null;
  if (typeof own?.type === 'string' && GUIDE_TYPES[own.type]) return own.type;
  for (const c of product.categories || []) {
    const t = c.metadata?.guide_type;
    if (typeof t === 'string' && GUIDE_TYPES[t]) return t;
  }
  return null;
}

function factValue(field: GuideField, raw: unknown, language: GuideLanguage): string {
  if (raw === undefined || raw === null || raw === '') return '';
  switch (field.kind) {
    case 'enum': return typeof raw === 'string' && field.options[raw] ? field.options[raw][language] : '';
    case 'bool': return typeof raw === 'boolean' ? (raw ? field.yes : field.no)[language] : '';
    case 'number': return typeof raw === 'number' && raw > 0 ? `${raw} ${field.unit[language]}` : '';
    case 'text': return pick(raw, language);
  }
}

/** The product's guide in one language, or null when it has nothing to show. */
export function resolveGuide(product: GuideSource, language: GuideLanguage): ResolvedGuide | null {
  const type = guideTypeOf(product);
  const data = isObj(product.metadata?.guide) ? product.metadata!.guide as Record<string, unknown> : null;
  if (!type || !data) return null;
  const def = GUIDE_TYPES[type];
  const facts = isObj(data.facts) ? data.facts : {};
  const resolvedFacts = def.fields
    .map(f => ({key: f.key, icon: f.icon, label: f.label[language], value: factValue(f, facts[f.key], language)}))
    .filter(f => f.value);
  const sections = (Array.isArray(data.sections) ? data.sections : [])
    .filter(isObj).map(s => ({title: pick(s.title, language), body: pick(s.body, language)})).filter(s => s.title && s.body);
  const faq = (Array.isArray(data.faq) ? data.faq : [])
    .filter(isObj).map(f => ({q: pick(f.q, language), a: pick(f.a, language)})).filter(f => f.q && f.a);
  if (!resolvedFacts.length && !sections.length && !faq.length) return null;
  return {type, title: def.title[language], facts: resolvedFacts, sections, faq};
}

/** Short "Light: … · Watering: …" line for meta descriptions. */
export const guideSummary = (guide: ResolvedGuide | null, max = 3) =>
  guide ? guide.facts.slice(0, max).map(f => `${f.label}: ${f.value}`).join(' · ') : '';
