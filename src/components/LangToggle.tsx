'use client';

import { useTransition } from 'react';

import { setLang } from '@/app/lang-actions';
import { LANGS, type Lang } from '@/lib/i18n';

export function LangToggle({ lang }: { lang: Lang }) {
  const [pending, start] = useTransition();
  return (
    <div className="inline-flex rounded-md border border-stone-300 bg-white p-0.5 text-xs font-semibold" role="group" aria-label="Language / Idioma">
      {LANGS.map((l) => (
        <button
          key={l}
          type="button"
          disabled={pending}
          aria-pressed={lang === l}
          onClick={() => start(() => setLang(l))}
          className={`rounded px-2 py-0.5 ${lang === l ? 'bg-stone-900 text-white' : 'text-stone-500 hover:text-stone-900'}`}
        >
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
