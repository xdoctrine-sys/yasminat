import 'server-only';
import {cookies, headers} from 'next/headers';
import {LANGUAGE_HEADER} from '@/lib/helpers/language';
import type {YasLanguage} from './Provider';

/** `?lang=` (forwarded by the middleware) first, then the visitor's cookie; Arabic by default. */
export async function yasLanguage(): Promise<YasLanguage> {
  const fromUrl = (await headers()).get(LANGUAGE_HEADER);
  if (fromUrl === 'en' || fromUrl === 'ar') return fromUrl;
  return (await cookies()).get('yasminat-language')?.value === 'en' ? 'en' : 'ar';
}
