import type { Metadata } from 'next';
import ChunkRecovery from '@/components/ChunkRecovery';
import './globals.css';

export const metadata: Metadata = {
  title: '伏特到图灵 · Volts to Turing',
  description:
    'From a single battery to a programmable 8-bit computer: an interactive analog circuit, CMOS semiconductor, digital logic, and ARC-8 assembly simulation game.',
  openGraph: {
    title: '伏特到图灵 · Volts to Turing',
    description:
      'From a single battery to a programmable 8-bit computer: an interactive analog circuit, CMOS semiconductor, digital logic, and ARC-8 assembly simulation game.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: '伏特到图灵 · Volts to Turing',
    description:
      'From a single battery to a programmable 8-bit computer: an interactive analog circuit, CMOS semiconductor, digital logic, and ARC-8 assembly simulation game.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <body
        suppressHydrationWarning
        className="font-sans antialiased bg-[#11161b] text-[#f3efe6] overflow-hidden select-none"
      >
        <ChunkRecovery />
        {children}
      </body>
    </html>
  );
}
