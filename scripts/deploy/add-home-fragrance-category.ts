import type {ExecArgs} from '@medusajs/framework/types';

// Home fragrance department: one root category in the storefront navigation + its subcategories.
// Dry-run by default (prints the plan). Apply with YASMINAT_FRAGRANCE_APPLY=1 (run-remote-script.py --apply).
// Idempotent: existing categories (matched by handle) are updated, never duplicated. Products are not touched.
const CHANGE='yasminat-home-fragrance-2026-12';
const GUIDE='fragrance';
type Def={id:string;ar:string;en:string;dar:string;den:string};
const ROOT:Def={id:'home-fragrance',ar:'عطور المنزل',en:'Home fragrance',
 dar:'أجهزة تعطير وناشرات روائح وزيوت وبخور لبيتك ومكتبك.',den:'Diffusers, scent machines, oils and bakhoor for your home and office.'};
const CHILDREN:Def[]=[
 {id:'fragrance-diffusers',ar:'أجهزة نشر الروائح',en:'Aroma diffusers',dar:'أجهزة تعطير بالموجات فوق الصوتية والنيبولايزر للغرف.',den:'Ultrasonic and nebulizing diffusers for rooms.'},
 {id:'fragrance-scent-machines',ar:'أجهزة التعطير المركزية',en:'Scent machines',dar:'أجهزة تعطير للمساحات الكبيرة وأنظمة التكييف المركزي.',den:'Scent systems for large spaces and central AC (HVAC).'},
 {id:'fragrance-oils',ar:'زيوت التعطير',en:'Fragrance oils',dar:'زيوت عطرية وزيوت أساسية لأجهزة التعطير.',den:'Fragrance and essential oils for diffusers.'},
 {id:'fragrance-reed-diffusers',ar:'معطرات الأعواد',en:'Reed diffusers',dar:'معطرات بالأعواد تعطر المكان بدون كهرباء.',den:'Reed diffusers that scent a room without power.'},
 {id:'fragrance-bakhoor',ar:'بخور ومباخر',en:'Bakhoor & burners',dar:'بخور ودخون ومباخر تقليدية وكهربائية.',den:'Bakhoor, oud chips and traditional or electric burners.'},
 {id:'fragrance-sprays-candles',ar:'معطرات الجو والشموع',en:'Room sprays & candles',dar:'معطرات جو ومفارش وشموع معطرة.',den:'Room and linen sprays and scented candles.'},
];
// The Nov 2026 draft created a single "home-fragrance-diffusers" under décor; it becomes the diffusers subcategory.
const LEGACY:Record<string,string>={'home-fragrance-diffusers':'fragrance-diffusers'};
const handleOf=(id:string)=>'yasminat-preview-'+id;
const short=(c:any)=>c&&({id:c.id,handle:c.handle,name:c.name,parent:c.parent_category_id,rank:c.rank,products:c.products?.length??0});

export default async function fragrance({container}:ExecArgs){
 const apply=process.env.YASMINAT_FRAGRANCE_APPLY==='1';
 const query=container.resolve('query');
 const load=(name:string)=>require(require.resolve(name,{paths:[process.cwd()]}));
 const flows=load('@medusajs/medusa/core-flows');
 const all=async()=>(await query.graph({entity:'product_category',fields:['id','handle','name','parent_category_id','rank','metadata','is_active','is_internal','products.id'],pagination:{take:10000,skip:0}})).data as any[];
 let categories=await all();
 const byHandle=(h:string)=>categories.find(c=>c.handle===h);
 const find=(d:Def)=>byHandle(handleOf(d.id))||categories.find(c=>LEGACY[c.handle]===d.id);
 const roots=categories.filter(c=>!c.parent_category_id&&c.metadata?.yasminat_preview_batch);
 const related=categories.filter(c=>/fragrance|diffuser|scent|bakhoor|incense|تعطير|عطور|بخور|معطر/i.test(`${c.name} ${c.handle} ${c.metadata?.name_en||''}`)).map(short);
 const meta=(d:Def,extra:Record<string,unknown>,old?:any)=>({...(old?.metadata||{}),name_en:d.en,description_en:d.den,yasminat_category:d.id,guide_type:GUIDE,yasminat_catalogue_change:CHANGE,...extra});
 const rootRank=Math.max(-1,...roots.filter(c=>c.handle!==handleOf(ROOT.id)).map(c=>c.rank??-1))+1;
 const plan={mode:apply?'apply':'dry-run',change:CHANGE,root:{handle:handleOf(ROOT.id),exists:short(find(ROOT)),rank:rootRank},
  children:CHILDREN.map((d,i)=>({handle:handleOf(d.id),rank:i,exists:short(find(d))})),related};
 console.log('YASMINAT_FRAGRANCE_PLAN '+JSON.stringify(plan));
 for(const d of [ROOT,...CHILDREN]){const h=handleOf(d.id);if(byHandle(h)&&categories.some(c=>LEGACY[c.handle]===d.id))throw Error('Both '+h+' and its legacy category exist; refusing to merge automatically');}
 if(!apply)return;

 const upsert=async(d:Def,parent:string|null,rank:number,extra:Record<string,unknown>)=>{
  const old=find(d);
  const fields={name:d.ar,handle:handleOf(d.id),description:d.dar,parent_category_id:parent,rank,is_active:true,is_internal:false,metadata:meta(d,extra,old)};
  if(old){await flows.updateProductCategoriesWorkflow(container).run({input:{selector:{id:old.id},update:fields}});return old.id as string;}
  const {result}=await flows.createProductCategoriesWorkflow(container).run({input:{product_categories:[fields]}});
  return result[0].id as string;
 };
 // yasminat_nav marks a real (non-preview) root that the storefront shows in its category bar.
 const rootId=await upsert(ROOT,null,rootRank,{yasminat_nav:true});
 for(const [i,d] of CHILDREN.entries())await upsert(d,rootId,i,{});

 categories=await all();
 const root=categories.find(c=>c.id===rootId);
 const kids=categories.filter(c=>c.parent_category_id===rootId).sort((a,b)=>a.rank-b.rank);
 const ok=root?.metadata?.yasminat_nav===true&&kids.length===CHILDREN.length&&kids.every(k=>k.metadata?.guide_type===GUIDE);
 console.log('YASMINAT_FRAGRANCE_RESULT '+JSON.stringify({ok,root:short(root),children:kids.map(k=>`${k.handle} | ${k.name} | ${k.metadata?.name_en}`)}));
 if(!ok)throw Error('Verification failed');
}
