import type {ReactNode} from 'react';
import {FnpShell} from '@/components/yasminat/fnp/FnpShell';
import {fnpCategories} from '@/components/yasminat/fnp/loaders';

/** The single header + footer + tab bar used by every storefront layout. */
export async function SiteChrome({children}: {children: ReactNode}) {
  return <FnpShell categories={await fnpCategories()}>{children}</FnpShell>;
}
