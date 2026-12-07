import {FnpCatalog} from '@/components/yasminat/fnp/FnpCatalog'
import {fnpCatalogProps} from '@/components/yasminat/fnp/loaders'

export const metadata = {title: 'الأقسام | Categories'}

export default async function Departments({params, searchParams}: {params: Promise<{locale: string}>; searchParams: Promise<Record<string, string | string[] | undefined>>}) {
  const {locale} = await params
  const props = await fnpCatalogProps({locale, searchParams: await searchParams})
  return props ? <FnpCatalog {...props} /> : null
}
