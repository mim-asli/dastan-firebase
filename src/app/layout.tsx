import type { Metadata } from 'next';
import { Toaster } from "@/components/ui/toaster"
import { Vazirmatn, Space_Grotesk, Lalezar } from 'next/font/google'
import './globals.css';
import { GameProvider } from '@/context/game-context';
import { SettingsProvider } from '@/context/settings-context';
import { ThemeWatcher } from '@/components/game/theme-watcher';

export const metadata: Metadata = {
  title: 'Dastan AI RPG',
  description: 'An endless AI-powered text-based RPG.',
};

const vazirmatn = Vazirmatn({
  subsets: ['latin', 'arabic'],
  variable: '--font-vazir',
});

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-space-grotesk',
});

const lalezar = Lalezar({
  subsets: ['arabic', 'latin'],
  weight: '400',
  variable: '--font-lalezar',
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fa" dir="rtl" className={`${vazirmatn.variable} ${spaceGrotesk.variable} ${lalezar.variable}`}>
      <body className="font-body antialiased">
        <SettingsProvider>
          <GameProvider>
            <ThemeWatcher />
            {children}
            <Toaster />
          </GameProvider>
        </SettingsProvider>
      </body>
    </html>
  );
}
