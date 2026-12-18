'use client';

import { useState, useTransition } from 'react';

import { DEMO_MODE } from '@/lib/demo';
import type { L, Lang } from '@/lib/i18n';
import type { TicketStatus } from '@/lib/tickets';

import { approveReply, retriage, saveDraft, setStatus } from '../../actions';

export function ReviewPanel({ ticketId, initialReply, editable, status, lang }: { ticketId: string; initialReply: string; editable: boolean; status: TicketStatus; lang: Lang }) {
  const t = (v: L) => v[lang];
  const [reply, setReply] = useState(initialReply);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const run = (fn: () => Promise<{ error?: string; ok?: boolean }>, done: string) =>
    start(async () => {
      const res = await fn();
      setMessage(res.error ?? done);
    });

  return (
    <div className="rounded-xl border border-stone-200 bg-white p-5">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold">{t({ en: 'Reply', pt: 'Resposta' })}</h2>
        <span className="text-xs text-stone-500">{editable
            ? t({ en: 'Drafted by the agent. Edit before approving.', pt: 'Redigida pelo agente, no idioma do cliente. Edite antes de aprovar.' })
            : t({ en: 'Locked after approval.', pt: 'Bloqueada depois da aprovação.' })}</span>
      </div>
      <textarea
        value={reply}
        onChange={(e) => setReply(e.target.value)}
        disabled={!editable || pending}
        rows={12}
        className="mt-3 w-full rounded-lg border border-stone-300 p-3 text-sm leading-relaxed outline-none focus:border-stone-900 disabled:bg-stone-50"
      />
      {editable && (
        <div className="mt-3 flex flex-wrap gap-2 text-sm">
          <button
            disabled={pending || !reply.trim()}
            onClick={() => run(() => approveReply(ticketId, reply), DEMO_MODE
                    ? t({ en: 'Approved. Sending is off in the public demo.', pt: 'Aprovada. O envio fica desligado na demo pública.' })
                    : t({ en: 'Approved. n8n is sending the reply.', pt: 'Aprovada. O n8n está enviando a resposta.' }))}
            className="rounded-lg bg-stone-900 px-4 py-2 font-semibold text-white disabled:opacity-50"
          >
            {t({ en: 'Approve and send', pt: 'Aprovar e enviar' })}
          </button>
          <button disabled={pending} onClick={() => run(() => saveDraft(ticketId, reply), t({ en: 'Draft saved.', pt: 'Rascunho salvo.' }))} className="rounded-lg border border-stone-300 px-4 py-2 hover:bg-stone-50">
            {t({ en: 'Save draft', pt: 'Salvar rascunho' })}
          </button>
          {status !== 'needs_human' && (
            <button disabled={pending} onClick={() => run(() => setStatus(ticketId, 'needs_human'), t({ en: 'Flagged for a human.', pt: 'Marcada para uma pessoa.' }))} className="rounded-lg border border-stone-300 px-4 py-2 hover:bg-stone-50">
              {t({ en: 'Flag for a human', pt: 'Passar para uma pessoa' })}
            </button>
          )}
          <button disabled={pending} onClick={() => run(() => setStatus(ticketId, 'closed'), t({ en: 'Closed without a reply.', pt: 'Fechada sem resposta.' }))} className="rounded-lg border border-stone-300 px-4 py-2 hover:bg-stone-50">
            {t({ en: 'Close', pt: 'Fechar' })}
          </button>
          <button disabled={pending} onClick={() => run(() => retriage(ticketId), t({ en: 'Triage re-run.', pt: 'Triagem refeita.' }))} className="ml-auto rounded-lg px-3 py-2 text-stone-500 hover:text-stone-900">
            {t({ en: 'Re-run AI triage', pt: 'Refazer a triagem' })}
          </button>
        </div>
      )}
      {/* The page refreshes live, so once n8n marks the ticket sent the approval note is stale. */}
      {status === 'sent' ? (
        <p className="mt-3 text-sm text-stone-600">{t({ en: 'Sent to the customer.', pt: 'Enviada ao cliente.' })}</p>
      ) : (
        message && <p className="mt-3 text-sm text-stone-600">{message}</p>
      )}
    </div>
  );
}
