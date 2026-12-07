import type {ReactNode} from 'react';
import {listCategories} from '@/lib/data/categories';
import {FnpShell} from '@/components/yasminat/fnp/FnpShell';
import {FNP_ENABLED} from '@/components/yasminat/fnp/routes';
import {YasHeader} from '@/components/yasminat/Shell';
import {DesktopHeader, DesktopFooter} from '@/components/yasminat/approved/DesktopShell';

/** The single header + footer + tab bar used by every storefront layout. */
export async function SiteChrome({children}: {children: ReactNode}) {
  const {parentCategories} = await listCategories();
  if (!FNP_ENABLED) return <><DesktopHeader categories={parentCategories}/><YasHeader categories={parentCategories}/>{children}<DesktopFooter/></>;
  const categories = parentCategories.map(c => ({id: c.id, handle: c.handle, name: c.name, metadata: c.metadata || null}));
  return <FnpShell categories={categories}>{children}</FnpShell>;
}
