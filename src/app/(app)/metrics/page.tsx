import type { Metadata } from 'next';

import { getLang } from '@/lib/i18n-server';
import { createClient } from '@/lib/supabase/server';
import { categoryLabel, PRICE_PER_MTOK, type Ticket } from '@/lib/tickets';

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getLang();
  return { title: t({ en: 'Metrics', pt: 'Métricas' }) };
}

export default async function MetricsPage() {
  const supabase = await createClient();
  const { lang, t, locale } = await getLang();
  const na = t({ en: 'n/a', pt: 'n/d' });
  const pct = (v: number) => `${Math.round(v * 100)}%`;
  const { data } = await supabase
    .from('tickets')
    .select('status, category, confidence, triage_ms, triage_input_tokens, triage_output_tokens, triaged_at, approved_at, received_at, draft_reply, final_reply')
    .limit(2000);
  const rows = (data ?? []) as Pick<Ticket, 'status' | 'category' | 'confidence' | 'triage_ms' | 'triage_input_tokens' | 'triage_output_tokens' | 'triaged_at' | 'approved_at' | 'received_at' | 'draft_reply' | 'final_reply'>[];

  const triaged = rows.filter((r) => r.triaged_at);
  const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
  const needsHuman = triaged.filter((r) => r.status === 'needs_human').length;
  const approved = rows.filter((r) => r.approved_at);
  const unedited = approved.filter((r) => r.draft_reply && r.final_reply?.trim() === r.draft_reply.trim()).length;
  const tokensIn = triaged.reduce((a, r) => a + (r.triage_input_tokens ?? 0), 0);
  const tokensOut = triaged.reduce((a, r) => a + (r.triage_output_tokens ?? 0), 0);
  const cost = (tokensIn * PRICE_PER_MTOK.input + tokensOut * PRICE_PER_MTOK.output) / 1_000_000;

  const byCategory = new Map<string, number>();
  for (const r of triaged) byCategory.set(r.category ?? 'other', (byCategory.get(r.category ?? 'other') ?? 0) + 1);
  const categories = [...byCategory.entries()].sort((a, b) => b[1] - a[1]);
  const max = Math.max(1, ...categories.map(([, n]) => n));

  const stats = [
    { label: t({ en: 'Tickets', pt: 'Mensagens' }), value: rows.length.toString() },
    { label: t({ en: 'Triaged by the agent', pt: 'Triadas pelo agente' }), value: triaged.length.toString() },
    {
      label: t({ en: 'Average triage time', pt: 'Tempo médio de triagem' }),
      value: `${(avg(triaged.map((r) => r.triage_ms ?? 0)) / 1000).toLocaleString(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 })} s`,
    },
    { label: t({ en: 'Average confidence', pt: 'Confiança média' }), value: pct(avg(triaged.map((r) => r.confidence ?? 0))) },
    { label: t({ en: 'Handed to a human', pt: 'Passadas para uma pessoa' }), value: triaged.length ? pct(needsHuman / triaged.length) : na },
    { label: t({ en: 'Approved without edits', pt: 'Aprovadas sem edição' }), value: approved.length ? pct(unedited / approved.length) : na },
    { label: t({ en: 'AI cost so far', pt: 'Custo de IA até agora' }), value: `US$ ${cost.toLocaleString(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` },
    {
      label: t({ en: 'Cost per ticket', pt: 'Custo por mensagem' }),
      value: triaged.length ? `US$ ${(cost / triaged.length).toLocaleString(locale, { minimumFractionDigits: 3, maximumFractionDigits: 3 })}` : na,
    },
  ];

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight">{t({ en: 'Metrics', pt: 'Métricas' })}</h1>
      <p className="mt-1 text-sm text-stone-500">{t({ en: 'For the brands you can see. Cost uses Claude Opus 5.5 list prices.', pt: 'Das marcas que você enxerga. O custo usa o preço de tabela do Claude Opus 5.5.' })}</p>
      <dl className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-xl border border-stone-200 bg-white p-4">
            <dt className="text-xs text-stone-500">{s.label}</dt>
            <dd className="mt-1 text-2xl font-semibold tracking-tight">{s.value}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-8 rounded-xl border border-stone-200 bg-white p-5">
        <h2 className="text-sm font-semibold">{t({ en: 'Tickets by category', pt: 'Mensagens por categoria' })}</h2>
        <ul className="mt-4 flex flex-col gap-2">
          {categories.map(([c, n]) => (
            <li key={c} className="grid grid-cols-[10rem_1fr_2rem] items-center gap-3 text-sm">
              <span className="text-stone-600">{categoryLabel(c, lang)}</span>
              <span className="h-2 rounded-full bg-stone-900" style={{ width: `${(n / max) * 100}%` }} />
              <span className="text-right tabular-nums">{n}</span>
            </li>
          ))}
          {categories.length === 0 && <li className="text-sm text-stone-500">{t({ en: 'No triaged tickets yet.', pt: 'Nenhuma mensagem triada ainda.' })}</li>}
        </ul>
      </div>
    </div>
  );
}
