// Interface language. English is the default; Portuguese is opt-in through the EN/PT toggle,
// which stores the choice in the `lang` cookie so server components render in it.
// Ticket content (customer messages, AI summaries, drafted replies) is data and stays in the
// language it was written in.

export const LANGS = ['en', 'pt'] as const;
export type Lang = (typeof LANGS)[number];
export type L = Record<Lang, string>;

export const LANG_COOKIE = 'lang';
export const LOCALE: Record<Lang, string> = { en: 'en-US', pt: 'pt-BR' };
export const isLang = (v: unknown): v is Lang => v === 'en' || v === 'pt';
