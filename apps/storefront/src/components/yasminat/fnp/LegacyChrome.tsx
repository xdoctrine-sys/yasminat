'use client';
import type {ReactNode} from 'react';
import {useParams, usePathname} from 'next/navigation';
import {isFnpRoute} from './routes';

/** Renders the approved-design chrome only on screens not yet ported to the FNP template. */
export function LegacyChrome({children}: {children: ReactNode}) {
  const pathname = usePathname(), params = useParams();
  return isFnpRoute(pathname, String(params.locale)) ? null : <>{children}</>;
}
