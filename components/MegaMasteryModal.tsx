'use client';

import React from 'react';
import { Lang } from '@/lib/sim/types';
import {
  MEGA_PROJECTS,
  MEGA_PROJECT_DOMAINS,
  MegaCampaignMastery,
  MegaProjectId,
  MegaProjectRecord,
} from '@/lib/sim/megaProjects';
import {
  Award,
  BookCheck,
  CheckCircle2,
  Cpu,
  HeartPulse,
  Rocket,
  ShieldAlert,
  Star,
  TrainFront,
  X,
  Zap,
} from 'lucide-react';

interface MegaMasteryModalProps {
  lang: Lang;
  currentProjectId: MegaProjectId;
  records: Record<string, MegaProjectRecord>;
  mastery: MegaCampaignMastery;
  onSelectProject: (id: MegaProjectId) => void;
  onClose: () => void;
}

function ProjectIcon({ id }: { id: MegaProjectId }) {
  if (id === 'mega-lighthouse') return <Zap className="w-4 h-4 text-[#fbbf24]" />;
  if (id === 'mega-railway') return <TrainFront className="w-4 h-4 text-[#38bdf8]" />;
  if (id === 'mega-hospital') return <HeartPulse className="w-4 h-4 text-[#f87171]" />;
  if (id === 'mega-reactor') return <ShieldAlert className="w-4 h-4 text-[#c084fc]" />;
  if (id === 'mega-datagrid') return <Cpu className="w-4 h-4 text-[#4ade80]" />;
  return <Rocket className="w-4 h-4 text-[#fb923c]" />;
}

export function MegaMasteryModal({
  lang,
  currentProjectId,
  records,
  mastery,
  onSelectProject,
  onClose,
}: MegaMasteryModalProps) {
  const starPct = Math.round((mastery.totalStars / mastery.maxStars) * 100);

  return (
    <div
      data-testid="mega-mastery-modal"
      role="dialog"
      aria-modal="true"
      aria-label={
        lang === 'zh'
          ? '伏特到图灵 · 总工程师战役勋章档案'
          : 'Volts to Turing Chief Engineer Campaign Dossier'
      }
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 overflow-y-auto"
    >
      <div className="w-full max-w-3xl bg-[#101923] border border-[#2d4054] rounded-xl shadow-2xl overflow-hidden my-auto">
        {/* Top Banner */}
        <div
          className={`px-6 py-5 border-b flex items-start justify-between gap-4 ${
            mastery.isGraduated
              ? 'bg-gradient-to-r from-[#1c1a0e] via-[#17212b] to-[#11241a] border-[#e0a84b]/50'
              : 'bg-[#14202c] border-[#243546]'
          }`}
        >
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#e0a84b]">
              <Award className="w-4 h-4" />
              <span>
                {mastery.isPerfect
                  ? lang === 'zh'
                    ? '完美总师毕业证书 · PERFECT GRADUATION'
                    : 'PERFECT CHIEF ENGINEER GRADUATION'
                  : mastery.isGraduated
                    ? lang === 'zh'
                      ? '全战役通关结业 · VOLTS TO TURING'
                      : 'FULL CAMPAIGN GRADUATE · VOLTS TO TURING'
                    : lang === 'zh'
                      ? '伏特到图灵 · 首席工程师战役档案'
                      : 'VOLTS TO TURING · ENGINEER DOSSIER'}
              </span>
            </div>
            <h2
              data-testid="mega-mastery-rank"
              className="text-2xl font-bold text-[#faf6ee]"
            >
              {mastery.rankTitle[lang]}
            </h2>
            <p className="text-xs text-[#94a3b8]">
              {mastery.nextMilestone[lang]}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            data-testid="mega-mastery-close"
            aria-label={lang === 'zh' ? '关闭工程师档案' : 'Close Engineer Dossier'}
            className="p-2 rounded-lg text-[#94a3b8] hover:text-white hover:bg-[#1e2d3b] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Summary KPI Strip + Progress Bar */}
        <div className="px-6 py-4 bg-[#0d151e] border-b border-[#1f2f3f] space-y-3">
          <div className="grid grid-cols-3 gap-3 font-mono tabular-nums">
            <div className="p-3 rounded-lg bg-[#121e2b] border border-[#223446]">
              <div className="text-[11px] text-[#94a3b8]">
                {lang === 'zh' ? '战役总星级' : 'Campaign Stars'}
              </div>
              <div className="text-lg font-bold text-[#fbbf24] mt-0.5">
                {mastery.totalStars} / {mastery.maxStars} ★
              </div>
            </div>
            <div className="p-3 rounded-lg bg-[#121e2b] border border-[#223446]">
              <div className="text-[11px] text-[#94a3b8]">
                {lang === 'zh' ? '已验收工程' : 'Cleared Projects'}
              </div>
              <div className="text-lg font-bold text-[#4ade80] mt-0.5">
                {mastery.completedCount} / {mastery.totalProjects}
              </div>
            </div>
            <div className="p-3 rounded-lg bg-[#121e2b] border border-[#223446]">
              <div className="text-[11px] text-[#94a3b8]">
                {lang === 'zh' ? '费曼原理验真' : 'Feynman Proofs'}
              </div>
              <div className="text-lg font-bold text-[#38bdf8] mt-0.5">
                {mastery.feynmanCount} / {mastery.totalProjects}
              </div>
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between text-[11px] font-mono text-[#94a3b8]">
              <span>
                {lang === 'zh'
                  ? '从模拟电子 → 组合逻辑 → 硬件记忆 → 二进制算力 → 图灵计算'
                  : 'Volts → Logic Gates → Hardware Memory → Binary ALU → Turing CPU'}
              </span>
              <span className="text-[#e0a84b] font-bold">{starPct}%</span>
            </div>
            <div className="h-2 rounded-full bg-[#1a2735] overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#e0a84b] via-[#38bdf8] to-[#22c55e] transition-all duration-300"
                style={{ width: `${starPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* 2x3 Campaign Blueprint Roster */}
        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-3">
          {MEGA_PROJECTS.map((mp) => {
            const rec = records[mp.id];
            const stars = rec?.bestStars ?? 0;
            const completed = Boolean(rec?.completed || stars > 0);
            const isCurrent = mp.id === currentProjectId;
            const domain = MEGA_PROJECT_DOMAINS[mp.id];

            const bestMetric =
              rec && completed
                ? mp.engine === 'analog'
                  ? lang === 'zh'
                    ? `最佳造价 ¥${rec.bestCost}`
                    : `Best ¥${rec.bestCost}`
                  : mp.engine === 'cpu'
                    ? lang === 'zh'
                      ? `最佳 ${rec.bestCost} 指令`
                      : `Best ${rec.bestCost} instr`
                    : lang === 'zh'
                      ? `最佳 ${rec.bestCost} 元件`
                      : `Best ${rec.bestCost} gates`
                : lang === 'zh'
                  ? '待验收'
                  : 'Not cleared';

            return (
              <div
                key={mp.id}
                data-testid={`mastery-card-${mp.id.replace('mega-', '')}`}
                className={`p-3.5 rounded-lg border flex flex-col justify-between gap-2.5 transition-colors ${
                  isCurrent
                    ? 'bg-[#152434] border-[#e0a84b]/70'
                    : completed
                      ? 'bg-[#0e1d19] border-[#22c55e]/35'
                      : 'bg-[#0d151e] border-[#213142]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-[11px] font-mono text-[#94a3b8]">
                      <ProjectIcon id={mp.id} />
                      <span className="font-bold text-[#e2e8f0]">{mp.code}</span>
                      <span>·</span>
                      <span className="truncate">{domain[lang]}</span>
                    </div>
                    <h3 className="text-sm font-bold text-[#faf6ee] mt-1 truncate">
                      {mp.title[lang]}
                    </h3>
                  </div>

                  <div className="flex items-center gap-0.5 shrink-0">
                    {[1, 2, 3].map((s) => (
                      <Star
                        key={s}
                        className={`w-4 h-4 ${
                          s <= stars
                            ? 'fill-[#fbbf24] text-[#fbbf24]'
                            : 'text-[#334155]'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1 border-t border-[#1e2d3b]">
                  <div className="flex items-center gap-2 text-[11px] font-mono text-[#94a3b8]">
                    <span className={completed ? 'text-[#86efac]' : 'text-[#64748b]'}>
                      {bestMetric}
                    </span>
                    {rec?.feynmanPassed && (
                      <span className="inline-flex items-center gap-1 text-[#38bdf8]">
                        <BookCheck className="w-3.5 h-3.5" />
                        <span>{lang === 'zh' ? '费曼已验' : 'Feynman'}</span>
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    data-testid={`mastery-jump-${mp.id.replace('mega-', '')}`}
                    onClick={() => {
                      onSelectProject(mp.id);
                      onClose();
                    }}
                    className={`px-3 py-1 text-xs font-semibold rounded cursor-pointer whitespace-nowrap ${
                      isCurrent
                        ? 'bg-[#e0a84b] text-[#0e151b]'
                        : completed
                          ? 'bg-[#1a2c3c] hover:bg-[#233b50] text-[#e2e8f0]'
                          : 'bg-[#22c55e] hover:bg-[#16a34a] text-[#051a0d]'
                    }`}
                  >
                    {isCurrent
                      ? lang === 'zh'
                        ? '当前工程'
                        : 'Current'
                      : completed
                        ? lang === 'zh'
                          ? '复盘优化'
                          : 'Optimize'
                        : lang === 'zh'
                          ? '进入挑战'
                          : 'Launch'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer Graduation Ribbon */}
        <div className="px-6 py-3.5 bg-[#0c141c] border-t border-[#213142] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-[#cbd5e1]">
            <CheckCircle2
              className={`w-4 h-4 shrink-0 ${
                mastery.isGraduated ? 'text-[#4ade80]' : 'text-[#64748b]'
              }`}
            />
            <span>
              {mastery.isGraduated
                ? lang === 'zh'
                  ? '你已完整贯通从物理电压、逻辑门、硬件记忆到图灵汇编的第一性工程栈！'
                  : 'You have mastered the entire Volts-to-Turing first-principles stack!'
                : lang === 'zh'
                  ? `已完成 ${mastery.completedCount}/6 项核心战役 · 按 Esc 可随时关闭档案`
                  : `${mastery.completedCount}/6 campaigns cleared · Press Esc to close`}
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-semibold bg-[#1a2633] hover:bg-[#243445] text-[#f3efe6] border border-[#2d4054] rounded-md cursor-pointer shrink-0"
          >
            {lang === 'zh' ? '返回工作台' : 'Return to Workbench'}
          </button>
        </div>
      </div>
    </div>
  );
}
