import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'CreatorOps — Multi-Agent Marketing Operations Platform',
  description: 'Design, research, plan, write, and review content strategies with specialized collaborating AI agents powered by Featherless AI.',
  keywords: ['AI agents', 'marketing operations', 'content strategist', 'creator economy', 'Band of Agents', 'Featherless AI'],
  authors: [{ name: 'Two Brain Cells' }],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} dark`}>
      <body className="antialiased min-h-screen text-slate-100 bg-background selection:bg-purple-500/30">
        {children}
      </body>
    </html>
  );
}
