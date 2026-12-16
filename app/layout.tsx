import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, Noto_Sans_SC, IBM_Plex_Mono } from 'next/font/google';
import './globals.css';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-display',
  display: 'swap',
});

const notoSansSC = Noto_Sans_SC({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-cjk',
  display: 'swap',
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-mono',
  display: 'swap',
});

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
    <html
      lang="zh-CN"
      className={`${plusJakarta.variable} ${notoSansSC.variable} ${ibmPlexMono.variable}`}
    >
      <body
        suppressHydrationWarning
        className="font-sans antialiased bg-[#11161b] text-[#f3efe6] overflow-hidden select-none"
        style={{
          fontFamily:
            'var(--font-display), var(--font-cjk), system-ui, -apple-system, sans-serif',
        }}
      >
        {children}
      </body>
    </html>
  );
}
