import { cookies } from 'next/headers';

import { isLang, LOCALE, LANG_COOKIE, type L, type Lang } from './i18n';

export async function getLang(): Promise<{ lang: Lang; t: (v: L) => string; locale: string }> {
  const value = (await cookies()).get(LANG_COOKIE)?.value;
  const lang: Lang = isLang(value) ? value : 'en';
  return { lang, t: (v) => v[lang], locale: LOCALE[lang] };
}
