'use client';

import React, { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { Lang } from '@/lib/sim/types';
import type { MegaProjectId } from '@/lib/sim/megaProjects';
import ChunkRecovery from './ChunkRecovery';
import TitleScreen from './TitleScreen';
import { Zap } from 'lucide-react';

export type BootIntent =
  | 'campaign'
  | 'academy'
  | 'sandbox'
  | 'kingdom'
  | 'atlas'
  | 'megaprojects';

const STORAGE_KEY = 'volts_to_turing_save_v1';

const GameShell = dynamic(() => import('./GameShell'), {
  ssr: false,
  loading: () => (
    <div className="h-screen w-screen flex flex-col items-center justify-center bg-[#0e151b] text-[#f3efe6] gap-4 p-6">
      <div className="w-12 h-12 rounded-xl bg-[#182430] border border-[#e0a84b]/60 flex items-center justify-center animate-pulse">
        <Zap className="w-6 h-6 text-[#e0a84b]" />
      </div>
      <div className="text-center space-y-1">
        <div className="text-sm font-bold text-[#faf6ee]">
          正在启动物理仿真引擎与 1,000 关电力之城…
        </div>
        <div className="text-xs text-[#94a3b8]">
          Loading MNA Circuit Solver, Micro-Physics &amp; 1,000-Stage Electric City…
        </div>
      </div>
    </div>
  ),
});

const FirstPrinciplesHandbookModal = dynamic(
  () =>
    import('./FirstPrinciplesHandbookModal').then(
      (m) => m.FirstPrinciplesHandbookModal
    ),
  { ssr: false }
);

export default function AppEntry() {
  const [lang, setLang] = useState<Lang>('zh');
  const [completedCount, setCompletedCount] = useState(0);
  const [megaStarsCount, setMegaStarsCount] = useState(0);
  const [bootIntent, setBootIntent] = useState<BootIntent | null>(null);
  const [showHandbook, setShowHandbook] = useState(false);
  const [initialMegaProjectId, setInitialMegaProjectId] = useState<
    MegaProjectId | undefined
  >(undefined);

  useEffect(() => {
    // 1. Read saved progress quickly without importing heavy level catalogs
    const timer = window.setTimeout(() => {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed.lang === 'en' || parsed.lang === 'zh') {
            setLang(parsed.lang);
          }
          if (parsed.scores && typeof parsed.scores === 'object') {
            const done = Object.values(parsed.scores).filter(
              (rec) =>
                rec &&
                typeof rec === 'object' &&
                Boolean((rec as { completed?: boolean }).completed)
            ).length;
            setCompletedCount(done);
          }
          if (parsed.megaRecords && typeof parsed.megaRecords === 'object') {
            const stars = Object.values(parsed.megaRecords).reduce(
              (sum: number, rec) =>
                sum +
                (rec && typeof rec === 'object'
                  ? Number((rec as { bestStars?: number }).bestStars ?? 0)
                  : 0),
              0
            );
            setMegaStarsCount(stars);
          }
        }
      } catch {
        // Ignore corrupt localStorage
      }

      const params = new URLSearchParams(window.location.search);
      if (params.get('mode') === 'megaprojects') {
        setBootIntent('megaprojects');
      } else if (params.get('autostart') === '1') {
        setBootIntent('campaign');
      }
    }, 0);

    // 2. Silently prefetch the full simulation engine chunk in the background
    //    so clicking any title button transitions almost instantaneously
    const prefetchTimer = window.setTimeout(() => {
      void import('./GameShell');
    }, 300);

    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(prefetchTimer);
    };
  }, []);

  if (bootIntent) {
    return (
      <>
        <ChunkRecovery />
        <GameShell
          initialIntent={bootIntent}
          initialLang={lang}
          initialMegaProjectId={initialMegaProjectId}
        />
      </>
    );
  }

  return (
    <>
      <ChunkRecovery />
      <TitleScreen
        lang={lang}
        onToggleLang={() => setLang((l) => (l === 'zh' ? 'en' : 'zh'))}
        onStartCampaign={() => setBootIntent('campaign')}
        onStartAcademy={() => setBootIntent('academy')}
        onOpenSandbox={() => setBootIntent('sandbox')}
        onOpenAtlas={() => setBootIntent('atlas')}
        onOpenKingdom={() => setBootIntent('kingdom')}
        onOpenMegaProjects={() => {
          setInitialMegaProjectId(undefined);
          setBootIntent('megaprojects');
        }}
        onOpenHandbook={() => setShowHandbook(true)}
        disableShortcuts={showHandbook}
        megaStarsCount={megaStarsCount}
        completedCount={completedCount}
        totalCampaignCount={1000}
      />
      {showHandbook && (
        <FirstPrinciplesHandbookModal
          lang={lang}
          onJumpMegaProject={(megaId) => {
            setShowHandbook(false);
            setInitialMegaProjectId(megaId);
            setBootIntent('megaprojects');
          }}
          onClose={() => setShowHandbook(false)}
        />
      )}
    </>
  );
}
