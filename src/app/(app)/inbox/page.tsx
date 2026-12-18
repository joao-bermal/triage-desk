import type { Metadata } from 'next';
import Link from 'next/link';

import { LiveRefresh } from '@/components/LiveRefresh';
import type { L } from '@/lib/i18n';
import { getLang } from '@/lib/i18n-server';
import { createClient } from '@/lib/supabase/server';
import { categoryLabel, PRIORITY_LABEL, PRIORITY_STYLE, STATUS_LABEL, STATUS_STYLE, TICKET_COLUMNS, timeAgo, type Ticket, type TicketStatus } from '@/lib/tickets';

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getLang();
  return { title: t({ en: 'Inbox', pt: 'Caixa de entrada' }) };
}

const FILTERS: { key: string; label: L; statuses: TicketStatus[] }[] = [
  { key: 'open', label: { en: 'Open', pt: 'Abertas' }, statuses: ['new', 'triaged', 'needs_human'] },
  { key: 'needs_human', label: { en: 'Needs a human', pt: 'Precisam de uma pessoa' }, statuses: ['needs_human'] },
  { key: 'triaged', label: { en: 'Ready to review', pt: 'Prontas para revisar' }, statuses: ['triaged'] },
  { key: 'done', label: { en: 'Done', pt: 'Concluídas' }, statuses: ['approved', 'sent', 'closed'] },
];

export default async function InboxPage({ searchParams }: PageProps<'/inbox'>) {
  const params = await searchParams;
  const active = FILTERS.find((f) => f.key === params.view) ?? FILTERS[0];
  const supabase = await createClient();
  const { lang, t } = await getLang();

  const [{ data: tickets }, { data: brands }] = await Promise.all([
    supabase.from('tickets').select(TICKET_COLUMNS).in('status', active.statuses).order('received_at', { ascending: false }).limit(100),
    supabase.from('brands').select('id, name'),
  ]);
  const brandName = new Map((brands ?? []).map((b) => [b.id, b.name]));
  const rows = (tickets ?? []) as Ticket[];

  return (
    <div>
      <LiveRefresh />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{t({ en: 'Inbox', pt: 'Caixa de entrada' })}</h1>
          <p className="mt-1 text-sm text-stone-500">{t({ en: 'Every message is triaged by the agent before it reaches you. Updates live.', pt: 'Toda mensagem passa pela triagem do agente antes de chegar até você. Atualiza ao vivo.' })}</p>
        </div>
        <div className="flex gap-1 rounded-lg border border-stone-200 bg-white p-1 text-sm">
          {FILTERS.map((f) => (
            <Link
              key={f.key}
              href={`/inbox?view=${f.key}`}
              className={`rounded-md px-3 py-1.5 ${f.key === active.key ? 'bg-stone-900 text-white' : 'text-stone-600 hover:bg-stone-100'}`}
            >
              {t(f.label)}
            </Link>
          ))}
        </div>
      </div>

      <div className="mt-6 overflow-hidden rounded-xl border border-stone-200 bg-white">
        {rows.length === 0 && <p className="p-8 text-center text-sm text-stone-500">{t({ en: 'Nothing here.', pt: 'Nada por aqui.' })}</p>}
        <ul className="divide-y divide-stone-100">
          {rows.map((x) => (
            <li key={x.id}>
              <Link href={`/tickets/${x.id}`} className="grid gap-2 px-5 py-4 hover:bg-stone-50 md:grid-cols-[1fr_auto] md:items-center">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className={`rounded-full px-2 py-0.5 font-medium ${STATUS_STYLE[x.status]}`}>{STATUS_LABEL[x.status][lang]}</span>
                    <span className="text-stone-500">{brandName.get(x.brand_id)}</span>
                    <span className="text-stone-500">{categoryLabel(x.category, lang)}</span>
                    {x.priority && <span className={PRIORITY_STYLE[x.priority]}>{PRIORITY_LABEL[x.priority][lang]}</span>}
                  </div>
                  <p className="mt-1.5 truncate font-medium">{x.subject || t({ en: '(no subject)', pt: '(sem assunto)' })}</p>
                  <p className="mt-0.5 truncate text-sm text-stone-500">{x.summary ?? x.body}</p>
                </div>
                <div className="text-right text-xs text-stone-500">
                  <p>{x.customer_name ?? x.customer_email}</p>
                  <p className="mt-0.5">{timeAgo(x.received_at, lang)}</p>
                  {x.confidence !== null && <p className="mt-0.5">{t({ en: 'AI confidence', pt: 'Confiança da IA' })} {Math.round(x.confidence * 100)}%</p>}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
