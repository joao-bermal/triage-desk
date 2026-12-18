import type { Metadata } from 'next';
import { Inter } from 'next/font/google';

import { getLang } from '@/lib/i18n-server';

import './globals.css';

const inter = Inter({ variable: '--font-inter', subsets: ['latin'] });

export const metadata: Metadata = {
  title: { default: 'Triage Desk', template: '%s | Triage Desk' },
  description: 'AI support triage for multi-brand D2C stores: Claude agents, Supabase and n8n.',
};

export default async function RootLayout({ children }: LayoutProps<'/'>) {
  const { locale } = await getLang();
  return (
    <html lang={locale} className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full">{children}</body>
    </html>
  );
}
