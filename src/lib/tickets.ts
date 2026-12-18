import type { L, Lang } from './i18n';

export type TicketStatus = 'new' | 'triaged' | 'needs_human' | 'approved' | 'sent' | 'closed';
export type TicketPriority = 'low' | 'normal' | 'high' | 'urgent';

export type Ticket = {
  id: string;
  brand_id: string;
  customer_email: string;
  customer_name: string | null;
  subject: string;
  body: string;
  received_at: string;
  status: TicketStatus;
  category: string | null;
  priority: TicketPriority | null;
  sentiment: string | null;
  language: string | null;
  summary: string | null;
  draft_reply: string | null;
  final_reply: string | null;
  confidence: number | null;
  needs_human_reason: string | null;
  order_number: string | null;
  triage_model: string | null;
  triage_ms: number | null;
  triage_input_tokens: number | null;
  triage_output_tokens: number | null;
  triaged_at: string | null;
  approved_at: string | null;
  sent_at: string | null;
};

export const STATUS_LABEL: Record<TicketStatus, L> = {
  new: { en: 'New', pt: 'Nova' },
  triaged: { en: 'Ready to review', pt: 'Pronta para revisar' },
  needs_human: { en: 'Needs a human', pt: 'Precisa de uma pessoa' },
  approved: { en: 'Approved', pt: 'Aprovada' },
  sent: { en: 'Sent', pt: 'Enviada' },
  closed: { en: 'Closed', pt: 'Fechada' },
};

export const PRIORITY_LABEL: Record<TicketPriority, L> = {
  low: { en: 'Low', pt: 'Baixa' },
  normal: { en: 'Normal', pt: 'Normal' },
  high: { en: 'High', pt: 'Alta' },
  urgent: { en: 'Urgent', pt: 'Urgente' },
};

const SENTIMENT_LABEL: Record<string, L> = {
  positive: { en: 'Positive', pt: 'Positivo' },
  neutral: { en: 'Neutral', pt: 'Neutro' },
  negative: { en: 'Negative', pt: 'Negativo' },
  angry: { en: 'Angry', pt: 'Irritado' },
};

const EVENT_LABEL: Record<string, L> = {
  received: { en: 'Received', pt: 'Recebida' },
  triaged: { en: 'Triaged', pt: 'Triada' },
  triage_failed: { en: 'Triage failed', pt: 'Falha na triagem' },
  needs_human: { en: 'Needs a human', pt: 'Precisa de uma pessoa' },
  approved: { en: 'Approved', pt: 'Aprovada' },
  sent: { en: 'Sent', pt: 'Enviada' },
  closed: { en: 'Closed', pt: 'Fechada' },
  edited: { en: 'Edited', pt: 'Editada' },
  new: { en: 'New', pt: 'Nova' },
};

export const STATUS_STYLE: Record<TicketStatus, string> = {
  new: 'bg-zinc-100 text-zinc-700',
  triaged: 'bg-emerald-50 text-emerald-700',
  needs_human: 'bg-amber-50 text-amber-800',
  approved: 'bg-sky-50 text-sky-700',
  sent: 'bg-indigo-50 text-indigo-700',
  closed: 'bg-zinc-100 text-zinc-500',
};

export const PRIORITY_STYLE: Record<TicketPriority, string> = {
  low: 'text-zinc-400',
  normal: 'text-zinc-600',
  high: 'text-orange-600',
  urgent: 'text-red-600 font-semibold',
};

const CATEGORY_LABEL: Record<string, L> = {
  order_status: { en: 'Order status', pt: 'Status do pedido' },
  shipping: { en: 'Shipping', pt: 'Envio' },
  returns_refunds: { en: 'Returns and refunds', pt: 'Devoluções e reembolsos' },
  damaged_or_wrong_item: { en: 'Damaged or wrong item', pt: 'Item danificado ou errado' },
  product_question: { en: 'Product question', pt: 'Dúvida sobre produto' },
  sizing_fit: { en: 'Size and fit', pt: 'Tamanho e caimento' },
  pre_sales: { en: 'Before purchase', pt: 'Antes da compra' },
  billing: { en: 'Billing', pt: 'Cobrança' },
  feedback: { en: 'Feedback', pt: 'Feedback' },
  spam: { en: 'Spam', pt: 'Spam' },
  other: { en: 'Other', pt: 'Outro' },
};

const raw = (v: string) => v.replaceAll('_', ' ');

export const categoryLabel = (c: string | null, lang: Lang) =>
  c ? (CATEGORY_LABEL[c]?.[lang] ?? raw(c)) : lang === 'pt' ? 'Não triada' : 'Not triaged';
export const sentimentLabel = (s: string | null, lang: Lang) => (s ? (SENTIMENT_LABEL[s]?.[lang] ?? raw(s)) : '');
export const eventLabel = (e: string, lang: Lang) => EVENT_LABEL[e]?.[lang] ?? raw(e);

export const TICKET_COLUMNS =
  'id, brand_id, customer_email, customer_name, subject, body, received_at, status, category, priority, sentiment, language, summary, draft_reply, final_reply, confidence, needs_human_reason, order_number, triage_model, triage_ms, triage_input_tokens, triage_output_tokens, triaged_at, approved_at, sent_at';

/** Opus 5.5 list prices (USD per million tokens), for the cost estimate on the metrics page. */
export const PRICE_PER_MTOK = { input: 4, output: 20 };

export function timeAgo(iso: string, lang: Lang) {
  const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  const pt = lang === 'pt';
  if (s < 60) return pt ? 'agora' : 'just now';
  if (s < 3600) return pt ? `há ${Math.floor(s / 60)} min` : `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return pt ? `há ${Math.floor(s / 3600)} h` : `${Math.floor(s / 3600)} h ago`;
  return pt ? `há ${Math.floor(s / 86400)} d` : `${Math.floor(s / 86400)} d ago`;
}
