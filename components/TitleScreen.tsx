'use client';

import React, { useEffect } from 'react';
import Image from 'next/image';
import titleKeyArt from '@/src/assets/images/title_key_art_1797384013992.jpg';
import { Lang } from '@/lib/sim/types';
import {
  Compass,
  Flame,
  Globe,
  GraduationCap,
  Network,
  Play,
  Wrench,
  Zap,
} from 'lucide-react';

interface TitleScreenProps {
  lang: Lang;
  onToggleLang: () => void;
  onStartCampaign: () => void;
  onStartAcademy: () => void;
  onOpenSandbox: () => void;
  onOpenAtlas: () => void;
  onOpenKingdom: () => void;
  onOpenMegaProjects?: () => void;
  onOpenHandbook?: () => void;
  disableShortcuts?: boolean;
  megaStarsCount?: number;
  completedCount: number;
  totalCampaignCount: number;
}

export default function TitleScreen({
  lang,
  onToggleLang,
  onStartCampaign,
  onStartAcademy,
  onOpenSandbox,
  onOpenAtlas,
  onOpenKingdom,
  onOpenMegaProjects,
  onOpenHandbook,
  disableShortcuts = false,
  megaStarsCount = 0,
  completedCount,
  totalCampaignCount,
}: TitleScreenProps) {
  useEffect(() => {
    if (disableShortcuts) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        const tag = (document.activeElement?.tagName ?? '').toUpperCase();
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'BUTTON') return;
        e.preventDefault();
        onStartCampaign();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onStartCampaign, disableShortcuts]);

  return (
    <div
      className="relative w-screen h-screen overflow-hidden bg-[#0e1318] text-[#f3efe6]"
      data-testid="title-screen"
    >
      {/* Full-bleed illustrated key art backdrop */}
      <div className="absolute inset-0">
        <Image
          src={titleKeyArt}
          alt="Vintage brass electrical workbench transitioning into silicon microprocessor traces"
          fill
          priority
          referrerPolicy="no-referrer"
          className="object-cover object-center"
        />
        {/* Measured left-third negative space scrim for >10:1 typography contrast */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(11,15,20,0.94) 0%, rgba(11,15,20,0.82) 38%, rgba(11,15,20,0.22) 72%, rgba(11,15,20,0.35) 100%)',
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(11,15,20,0.35) 0%, rgba(11,15,20,0) 30%, rgba(11,15,20,0.82) 100%)',
          }}
        />
      </div>

      {/* Top-right First Principles Handbook, Mega-Projects, Electric City, Atlas & language toggle */}
      <div className="absolute top-6 right-6 md:right-8 z-20 flex flex-wrap justify-end items-center gap-2 max-w-[92vw]">
        {onOpenHandbook && (
          <button
            type="button"
            onClick={onOpenHandbook}
            data-testid="title-open-handbook"
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold tracking-wide text-[#7dd3fc] bg-[#122436]/95 hover:bg-[#19324b] border border-[#38bdf8]/55 rounded-md shadow-md transition-colors cursor-pointer whitespace-nowrap"
          >
            <Compass className="w-3.5 h-3.5 text-[#38bdf8]" />
            <span>{lang === 'zh' ? '第一性手册' : 'First Principles'}</span>
          </button>
        )}
        {onOpenMegaProjects && (
          <button
            type="button"
            onClick={onOpenMegaProjects}
            data-testid="title-open-megaprojects"
            className="flex items-center gap-2 px-3.5 py-2 text-xs font-semibold tracking-wide text-[#86efac] bg-[#132c22]/95 hover:bg-[#18392c] border border-[#22c55e]/60 rounded-md shadow-md transition-colors cursor-pointer whitespace-nowrap"
          >
            <Flame className="w-3.5 h-3.5 text-[#4ade80]" />
            <span>
              {lang === 'zh' ? '沉浸工程战役' : 'Mega-Projects'}
              {megaStarsCount > 0 ? ` · ${megaStarsCount}/18★` : ''}
            </span>
          </button>
        )}
        <button
          type="button"
          onClick={onOpenKingdom}
          data-testid="title-open-kingdom"
          className="flex items-center gap-2 px-3.5 py-2 text-xs font-semibold tracking-wide text-[#0e151b] bg-[#e0a84b] hover:bg-[#ebb75d] border border-[#f5c76e] rounded-md shadow-md transition-colors cursor-pointer whitespace-nowrap"
        >
          <Zap className="w-3.5 h-3.5 fill-current" />
          <span>{lang === 'zh' ? '电力之城 · 1,000 关' : 'Electric City · 1,000'}</span>
        </button>
        <button
          type="button"
          onClick={onOpenAtlas}
          data-testid="title-open-atlas"
          className="flex items-center gap-2 px-3.5 py-2 text-xs font-medium tracking-wide text-[#faf6ee] bg-[#142332]/90 border border-[#38bdf8]/45 rounded-md hover:border-[#38bdf8] hover:bg-[#192f42] transition-colors cursor-pointer whitespace-nowrap"
        >
          <Network className="w-3.5 h-3.5 text-[#38bdf8]" />
          <span>{lang === 'zh' ? '关于电的一切 · 全景图谱' : 'Electricity Atlas'}</span>
        </button>
        <button
          type="button"
          onClick={onToggleLang}
          aria-label={lang === 'zh' ? 'Switch to English' : '切换为中文'}
          className="flex items-center gap-2 px-3.5 py-2 text-xs font-medium tracking-wide text-[#e5dfd3] bg-[#161e26]/90 border border-[#d4a459]/30 rounded-md hover:border-[#d4a459] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
        >
          <Globe className="w-3.5 h-3.5 text-[#d4a459]" />
          <span>{lang === 'zh' ? '中文 / EN' : 'EN / 中文'}</span>
        </button>
      </div>

      {/* Left-third negative-space focal composition */}
      <main className="relative z-10 h-full flex flex-col justify-between px-8 md:px-16 py-10 md:py-14 max-w-2xl">
        <div />

        <div className="space-y-8">
          {/* Bespoke inline SVG Title Lockup: Copper Trace + Filament + Silicon Gate */}
          <div className="space-y-4">
            <svg
              viewBox="0 0 380 86"
              className="w-full max-w-[360px] h-auto"
              role="img"
              aria-label={lang === 'zh' ? '伏特到图灵' : 'Volts to Turing'}
            >
              {/* Brass trace + silicon node emblem */}
              <g transform="translate(2, 10)">
                <rect
                  x="0"
                  y="0"
                  width="54"
                  height="54"
                  rx="8"
                  fill="#171f27"
                  stroke="#d4a459"
                  strokeWidth="1.5"
                />
                {/* Analog coil on left half */}
                <path
                  d="M10 38 L10 27 Q14 14 22 27 Q26 34 27 27"
                  fill="none"
                  stroke="#f59e0b"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
                {/* Digital NAND silhouette on right half */}
                <path
                  d="M27 18 L34 18 A9 9 0 0 1 34 36 L27 36 Z"
                  fill="none"
                  stroke="#22c55e"
                  strokeWidth="2.2"
                />
                <circle cx="45" cy="27" r="2.6" fill="#22c55e" />
                <circle cx="10" cy="38" r="2.2" fill="#f59e0b" />
              </g>

              {/* Main Display Title */}
              <text
                x="72"
                y="42"
                fill="#faf6ee"
                fontSize="34"
                fontWeight="700"
                letterSpacing="0.04em"
              >
                {lang === 'zh' ? '伏特到图灵' : 'VOLTS TO TURING'}
              </text>
              <text
                x="74"
                y="65"
                fill="#d4a459"
                fontSize="13"
                fontWeight="500"
                letterSpacing="0.18em"
              >
                {lang === 'zh' ? 'VOLTS TO TURING · 硅基创世纪' : 'SILICON GENESIS · DUAL-ENGINE LAB'}
              </text>
              <line
                x1="72"
                y1="75"
                x2="368"
                y2="75"
                stroke="#d4a459"
                strokeOpacity="0.35"
                strokeWidth="1"
              />
            </svg>

            <p
              className="text-base md:text-lg text-[#d6d0c4] leading-relaxed max-w-lg font-normal"
              style={{ textWrap: 'balance' }}
            >
              {lang === 'zh'
                ? '关于电的一切 · 14 大电力街区 1,000 关全学段互动仿真！从一颗原子的电子出发，贯通静电、直流、电网、电机、模电、传感器与图灵机。'
                : 'Everything About Electricity — 14 Districts & 1,000 Interactive Stages! From atomic electrons through grids, motors, analog, and sensors to an 8-bit Turing CPU.'}
            </p>

            {completedCount > 0 && (
              <div className="flex items-center gap-2 text-xs text-[#a9b3be] font-mono tabular-nums">
                <span>
                  {lang === 'zh' ? '文明火种进度' : 'Campaign Progress'}
                </span>
                <span aria-hidden="true">·</span>
                <span className="text-[#22c55e] font-semibold">
                  {completedCount} / {totalCampaignCount}
                </span>
              </div>
            )}
          </div>

          {/* Primary Menu Actions (<= 3 actions) */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-2">
            <button
              type="button"
              data-start="true"
              onClick={onStartCampaign}
              className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 text-sm font-semibold text-[#11161b] bg-[#e0a84b] hover:bg-[#ebb75d] active:scale-[0.99] rounded-lg shadow-lg transition-all cursor-pointer whitespace-nowrap"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>
                {completedCount > 0
                  ? lang === 'zh'
                    ? '继续战役'
                    : 'Continue Campaign'
                  : lang === 'zh'
                    ? '开始战役'
                    : 'Start Campaign'}
              </span>
            </button>

            <button
              type="button"
              onClick={onStartAcademy}
              className="inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-medium text-[#f3efe6] bg-[#1b242e] hover:bg-[#232f3c] border border-[#3a4a5c] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              <GraduationCap className="w-4 h-4 text-[#22c55e]" />
              <span>{lang === 'zh' ? '教学跳关模式' : 'Academy Mode'}</span>
            </button>

            <button
              type="button"
              onClick={onOpenSandbox}
              className="inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-medium text-[#d6d0c4] bg-[#141b22] hover:bg-[#1e2833] border border-[#2d3a47] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              <Wrench className="w-4 h-4 text-[#d4a459]" />
              <span>{lang === 'zh' ? '自由沙盒' : 'Sandbox'}</span>
            </button>
          </div>
        </div>

        {/* Single flat borderless control hint in bottom safe margin */}
        <footer className="text-xs text-[#9aa5b1] tracking-wide">
          {lang === 'zh'
            ? 'Enter 开始战役 · 拖拽引脚连线 · 右键剪断导线 · 点击元件调参或切换开关 · Esc 暂停'
            : 'Enter Start · Drag Pins to Wire · Right-Click Wire to Cut · Click Parts to Toggle · Esc Pause'}
        </footer>
      </main>
    </div>
  );
}
