'use server';

import { revalidatePath } from 'next/cache';

import { getLang } from '@/lib/i18n-server';
import { createClient } from '@/lib/supabase/server';

/** RLS lets only brand admins update policies; for anyone else the update matches no rows. */
export async function updatePolicy(id: string, body: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data, error } = await supabase.from('policies').update({ body, updated_by: user?.id }).eq('id', id).select('id');
  if (error) return { error: error.message };
  if (!data?.length) {
    const { t } = await getLang();
    return { error: t({ en: 'Only brand admins can edit policies.', pt: 'Só admins da marca podem editar as políticas.' }) };
  }
  revalidatePath('/knowledge');
  return { ok: true };
}
