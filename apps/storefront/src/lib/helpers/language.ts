// Request header set by the middleware when the URL carries `?lang=en|ar`.
export const LANGUAGE_HEADER = 'x-yasminat-language';

/** URL of a page in a given language: Arabic is the plain URL, English adds `?lang=en`. */
export const withLanguage = (url: string, language: 'ar' | 'en') => language === 'en' ? `${url}${url.includes('?') ? '&' : '?'}lang=en` : url;
