import type { Metadata } from 'next';
import {
  Bricolage_Grotesque,
  Plus_Jakarta_Sans,
  JetBrains_Mono,
} from 'next/font/google';
import './globals.css';
import { UserProvider } from '@/lib/store/user-context';
import { WebsiteOpening } from '@/components/brand/WebsiteOpening';

const bricolage = Bricolage_Grotesque({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
  weight: ['500', '600', '700', '800'],
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
  weight: ['400', '500', '600', '700'],
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
  weight: ['400', '500', '600', '700'],
});

export const metadata: Metadata = {
  title: 'Placify — Precision Career Atelier & Placement Intelligence',
  description:
    'Explainable placement probability estimation, skill gap analysis, live interview simulations, and personalized engineering roadmaps.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${bricolage.variable} ${jakarta.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen bg-[#FAF8F5] text-[#11221E] antialiased font-sans selection:bg-[#0F5243] selection:text-[#FAF8F5]">
        <WebsiteOpening />
        <UserProvider>{children}</UserProvider>
      </body>
    </html>
  );
}
