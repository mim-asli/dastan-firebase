import type { Metadata } from 'next';
import { Toaster } from "@/components/ui/toaster"
import { Vazirmatn } from 'next/font/google'
import './globals.css';
import { GameProvider } from '@/context/game-context';
import { SettingsProvider } from '@/context/settings-context';
import { ThemeWatcher } from '@/components/game/theme-watcher';
import { FontWatcher } from '@/components/game/font-watcher';

export const metadata: Metadata = {
  title: 'Dastan AI RPG',
  description: 'An endless AI-powered text-based RPG.',
};

const vazirmatn = Vazirmatn({
  subsets: ['latin', 'arabic'],
  variable: '--font-vazir',
  display: 'swap',
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fa" dir="rtl" className={`${vazirmatn.variable}`}>
      <body>
        <SettingsProvider>
          <GameProvider>
            <ThemeWatcher />
            <FontWatcher />
            {children}
            <Toaster />
          </GameProvider>
        </SettingsProvider>
      </body>
    </html>
  );
}
