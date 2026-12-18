import type { Metadata } from 'next';

import { LangToggle } from '@/components/LangToggle';
import { DEMO_ACCOUNT, REPO_URL } from '@/lib/demo';
import { getLang } from '@/lib/i18n-server';

import { LoginForm } from './LoginForm';

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getLang();
  return { title: t({ en: 'Sign in', pt: 'Entrar' }) };
}

export default async function LoginPage() {
  const { lang, t } = await getLang();
  return (
    <main className="relative flex min-h-screen items-center justify-center px-4">
      <div className="absolute right-4 top-4">
        <LangToggle lang={lang} />
      </div>
      <div className="w-full max-w-sm rounded-2xl border border-stone-200 bg-white p-8 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-stone-500">Triage Desk</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">{t({ en: 'Sign in to the support inbox', pt: 'Entre na caixa de suporte' })}</h1>
        <p className="mt-2 text-sm text-stone-500">{t({ en: 'AI drafts every reply. You approve what goes out.', pt: 'A IA redige cada resposta. Você aprova o que sai.' })}</p>
        <LoginForm demo={DEMO_ACCOUNT} lang={lang} />
      </div>
      {DEMO_ACCOUNT && (
        <p className="absolute bottom-6 text-center text-xs text-stone-500">
          {t({ en: 'Claude agents, Supabase RLS, n8n and Next.js.', pt: 'Agentes Claude, RLS no Supabase, n8n e Next.js.' })}{' '}
          <a href={REPO_URL} className="underline underline-offset-2">
            {t({ en: 'Source and design doc', pt: 'Código e documento de design' })}
          </a>
        </p>
      )}
    </main>
  );
}
