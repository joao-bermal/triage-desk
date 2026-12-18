import type { Metadata } from 'next';

import { getLang } from '@/lib/i18n-server';
import { requireUser } from '@/lib/supabase/server';

import { PolicyEditor } from './PolicyEditor';

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getLang();
  return { title: t({ en: 'Knowledge', pt: 'Políticas' }) };
}

export default async function KnowledgePage() {
  const { supabase, user } = await requireUser();
  const { lang, t } = await getLang();
  const [{ data: policies }, { data: brands }, { data: roles }] = await Promise.all([
    supabase.from('policies').select('id, brand_id, slug, title, body, updated_at').order('slug'),
    supabase.from('brands').select('id, name').order('name'),
    supabase.from('brand_members').select('brand_id, role').eq('user_id', user!.id),
  ]);
  const isAdmin = new Set((roles ?? []).filter((r) => r.role === 'admin').map((r) => r.brand_id));

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight">{t({ en: 'Knowledge', pt: 'Políticas' })}</h1>
      <p className="mt-1 text-sm text-stone-500">
        {t({
          en: 'The policy specialist answers only from these texts. Admins can edit them; agents can read them. Row Level Security enforces both.',
          pt: 'O especialista em políticas responde só com base nestes textos, que ficam em inglês porque a loja vende para os EUA. Admins editam, atendentes leem, e o Row Level Security garante as duas coisas.',
        })}
      </p>
      {(brands ?? []).map((b) => (
        <section key={b.id} className="mt-8">
          <h2 className="text-lg font-semibold">{b.name}</h2>
          <div className="mt-3 flex flex-col gap-4">
            {(policies ?? [])
              .filter((p) => p.brand_id === b.id)
              .map((p) => (
                <PolicyEditor key={p.id} policy={p} canEdit={isAdmin.has(b.id)} lang={lang} />
              ))}
          </div>
        </section>
      ))}
    </div>
  );
}
