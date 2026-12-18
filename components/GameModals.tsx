'use client';

import React, { useMemo, useState } from 'react';
import { CHAPTERS, LEVELS } from '@/lib/data/levels';
import { TIER_META } from '@/lib/data/electricKingdomCatalog';
import { getLevelMasteryTakeaway } from '@/lib/data/masteryCurriculum';
import {
  computeInertiaTaxAudit,
  getFeynmanQuizForLevel,
} from '@/lib/data/firstPrinciples';
import { CODEX_ENTRIES } from '@/lib/data/codex';
import { STORY_SPEAKERS } from '@/lib/data/story';
import { solveAnalogCircuit } from '@/lib/sim/mnaSolver';
import {
  GameLevel,
  Lang,
  LevelScoreRecord,
  MasteryGrade,
  StoryScene,
} from '@/lib/sim/types';
import {
  X,
  CheckCircle2,
  Lock,
  GraduationCap,
  Cpu,
  BookOpen,
  ArrowRight,
  RotateCcw,
  Home,
  Play,
  Sparkles,
  Wrench,
  Eye,
  MessageSquareText,
  Trophy,
  Compass,
  Radio,
  Zap,
  Search,
  Download,
  Upload,
  Network,
  Award,
  Lightbulb,
  Scale,
  HelpCircle,
} from 'lucide-react';

/* ===================== 1. TECH TREE / CHAPTER MAP MODAL ===================== */
interface TechTreeModalProps {
  lang: Lang;
  currentLevelId: string;
  academyMode: boolean;
  onToggleAcademy: () => void;
  scores: Record<string, LevelScoreRecord>;
  onSelectLevel: (levelId: string) => void;
  onPlayStory?: (sceneId: string) => void;
  onOpenAtlas?: () => void;
  onClose: () => void;
}

export function TechTreeModal({
  lang,
  currentLevelId,
  academyMode,
  onToggleAcademy,
  scores,
  onSelectLevel,
  onPlayStory,
  onOpenAtlas,
  onClose,
}: TechTreeModalProps) {
  const campaignLevels = LEVELS.filter((l) => l.objective.kind !== 'sandbox');
  const completedCount = campaignLevels.filter((l) => scores[l.id]?.completed).length;
  const progressPct = campaignLevels.length
    ? Math.round((completedCount / campaignLevels.length) * 100)
    : 0;
  const [chapterFilter, setChapterFilter] = useState<'all' | 'books' | number | 'sandbox'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const matchesSearch = (lvl: GameLevel): boolean => {
    if (!normalizedQuery) return true;
    const haystack = [
      lvl.code,
      lvl.title.zh,
      lvl.title.en,
      lvl.subtitle.zh,
      lvl.subtitle.en,
      lvl.conceptTag.zh,
      lvl.conceptTag.en,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(normalizedQuery);
  };

  const isUnlocked = (lvl: GameLevel): boolean => {
    if (academyMode || lvl.objective.kind === 'sandbox') return true;
    const idx = campaignLevels.findIndex((x) => x.id === lvl.id);
    if (idx <= 0) return true;
    const prev = campaignLevels[idx - 1];
    return Boolean(scores[prev.id]?.completed || scores[lvl.id]?.completed);
  };

  const visibleChapters =
    chapterFilter === 'all'
      ? CHAPTERS
      : chapterFilter === 'books'
        ? CHAPTERS.filter((ch) => Boolean(ch.bookSource))
        : typeof chapterFilter === 'number'
          ? CHAPTERS.filter((ch) => ch.id === chapterFilter)
          : [];
  const bookLevelsCount = campaignLevels.filter(
    (l) => l.chapterId >= 10 && l.chapterId <= 13
  ).length;
  const visibleSandboxes =
    chapterFilter === 'all' || chapterFilter === 'sandbox'
      ? LEVELS.filter((l) => l.objective.kind === 'sandbox' && matchesSearch(l))
      : [];
  const totalMatchedCampaign = visibleChapters.reduce(
    (sum, ch) =>
      sum +
      campaignLevels.filter((l) => l.chapterId === ch.id && matchesSearch(l)).length,
    0
  );
  const hasAnySearchMatch = totalMatchedCampaign > 0 || visibleSandboxes.length > 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'zh' ? '文明火种科技树' : 'Civilization Tech Tree'}
    >
      <div className="w-full max-w-4xl max-h-[88vh] flex flex-col bg-[#121a21] border border-[#2a3947] rounded-xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-4 bg-[#162029] border-b border-[#263544]">
          <div>
            <h2 className="text-lg font-bold text-[#faf6ee]">
              {lang === 'zh'
                ? '文明火种科技树 · 伏特到图灵'
                : 'Civilization Spark Tech Tree'}
            </h2>
            <p className="text-xs text-[#94a3b8] mt-0.5">
              {lang === 'zh'
                ? '打通电学模电 → CMOS → 数字逻辑 → ARC-8 汇编，并囊括《编码》《Nand2Tetris》《But How Do It Know?》《石头上的图案》四大经典专篇'
                : 'Electricity → CMOS → Digital → ARC-8 CPU + Dedicated Tracks for CODE, Nand2Tetris, But How Do It Know? & The Pattern on the Stone'}
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            {onOpenAtlas && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenAtlas();
                }}
                data-testid="techtree-open-atlas"
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border bg-[#132230] border-[#38bdf8]/45 text-[#7dd3fc] hover:border-[#38bdf8] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Network className="w-3.5 h-3.5" />
                <span>{lang === 'zh' ? '关于电的一切 · 图谱' : 'Electricity Atlas'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onToggleAcademy}
              className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                academyMode
                  ? 'bg-[#14532d] border-[#22c55e] text-[#dcfce7]'
                  : 'bg-[#1b2630] border-[#334155] text-[#cbd5e1] hover:border-[#64748b]'
              }`}
            >
              <GraduationCap className="w-4 h-4" />
              <span>
                {lang === 'zh'
                  ? academyMode
                    ? '教学跳关：已解锁全章'
                    : '开启教学跳关模式'
                  : academyMode
                    ? 'Academy Mode: All Unlocked'
                    : 'Enable Academy Mode'}
              </span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label={lang === 'zh' ? '关闭科技树' : 'Close Tech Tree'}
              className="p-2 text-[#94a3b8] hover:text-white bg-[#1b2630] rounded-lg cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Overall Progress Bar + Chapter Quick Filter */}
        <div className="px-6 py-3 bg-[#0f161d] border-b border-[#22303d] space-y-2.5">
          <div className="flex items-center justify-between gap-3 text-xs">
            <span className="font-semibold text-[#cbd5e1]">
              {lang === 'zh' ? '文明重建总进度' : 'Civilization Rebuild Progress'}
            </span>
            <span className="font-mono tabular-nums text-[#e0a84b]" data-testid="techtree-progress">
              {completedCount} / {campaignLevels.length}{' '}
              {lang === 'zh' ? `关已通关 (${progressPct}%)` : `Cleared (${progressPct}%)`}
            </span>
          </div>
          <div className="w-full h-1.5 bg-[#1c2833] rounded-sm overflow-hidden">
            <div
              className="h-full bg-[#e0a84b] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          {/* Civilization Milestone Badges */}
          <div
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-1.5 pt-1"
            data-testid="milestone-badges"
          >
            {[
              {
                id: 'elec_master',
                icon: Zap,
                label: lang === 'zh' ? '电学大师' : 'Ohm Master',
                sub: lang === 'zh' ? '第一篇全通' : 'Ch.1 12/12',
                unlocked: campaignLevels
                  .filter((l) => l.chapterId === 1)
                  .every((l) => Boolean(scores[l.id]?.completed)),
              },
              {
                id: 'silicon_pioneer',
                icon: Cpu,
                label: lang === 'zh' ? '硅基先驱' : 'Silicon Leap',
                sub: lang === 'zh' ? 'CMOS 与非门' : 'Stage 2-16',
                unlocked: Boolean(scores['2-16']?.completed),
              },
              {
                id: 'boolean_master',
                icon: CheckCircle2,
                label: lang === 'zh' ? '布尔大师' : 'Boolean Master',
                sub: lang === 'zh' ? '第三篇全通' : 'Ch.3 12/12',
                unlocked: campaignLevels
                  .filter((l) => l.chapterId === 3)
                  .every((l) => Boolean(scores[l.id]?.completed)),
              },
              {
                id: 'cpu_architect',
                icon: Compass,
                label: lang === 'zh' ? '芯片架构师' : 'CPU Architect',
                sub: lang === 'zh' ? '第六篇全通' : 'Ch.6 Complete',
                unlocked: campaignLevels
                  .filter((l) => l.chapterId === 6)
                  .every((l) => Boolean(scores[l.id]?.completed)),
              },
              {
                id: 'turing_complete',
                icon: Trophy,
                label: lang === 'zh' ? '图灵完备' : 'Turing Complete',
                sub: lang === 'zh' ? '迷宫突围通关' : 'Stage 9-12',
                unlocked: Boolean(scores['7-06']?.completed),
              },
              {
                id: 'classics_master',
                icon: BookOpen,
                label: lang === 'zh' ? '典籍大师' : 'CS Classics',
                sub: lang === 'zh' ? '四大名著通关' : '4 Books Boss',
                unlocked: ['10-08', '11-08', '12-07', '13-07'].every((id) =>
                  Boolean(scores[id]?.completed)
                ),
              },
            ].map((badge) => {
              const Icon = badge.icon;
              return (
                <div
                  key={badge.id}
                  className={`flex items-center gap-2 px-2.5 py-1.5 rounded border text-left transition-colors ${
                    badge.unlocked
                      ? 'bg-[#132a1e] border-[#22c55e]/60 text-[#dcfce7]'
                      : 'bg-[#141d25] border-[#22303d] text-[#64748b]'
                  }`}
                >
                  <Icon
                    className={`w-3.5 h-3.5 shrink-0 ${
                      badge.unlocked ? 'text-[#4ade80]' : 'text-[#475569]'
                    }`}
                  />
                  <div className="min-w-0 leading-tight">
                    <div
                      className={`text-[11px] font-semibold truncate ${
                        badge.unlocked ? 'text-[#f0fdf4]' : 'text-[#94a3b8]'
                      }`}
                    >
                      {badge.label}
                    </div>
                    <div className="text-[10px] truncate opacity-80">{badge.sub}</div>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
            <div className="relative flex-1 min-w-[180px] max-w-xs mr-1">
              <Search className="w-3.5 h-3.5 text-[#64748b] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  lang === 'zh'
                    ? '搜索关卡/书名/知识点 (如 编码、Nand2Tetris、Stepper、图灵机)'
                    : 'Search stage, book or topic (e.g. CODE, Hack ALU, Stepper, Turing)'
                }
                aria-label={lang === 'zh' ? '搜索关卡或知识点' : 'Search stages or topics'}
                data-testid="techtree-search"
                className="w-full pl-8 pr-2.5 py-1 text-xs bg-[#141d25] border border-[#263544] focus:border-[#e0a84b] rounded text-[#f3efe6] placeholder:text-[#64748b] focus:outline-none"
              />
            </div>
            <button
              type="button"
              onClick={() => setChapterFilter('all')}
              className={`px-2.5 py-1 text-xs font-semibold rounded border transition-colors cursor-pointer ${
                chapterFilter === 'all'
                  ? 'bg-[#e0a84b] border-[#e0a84b] text-[#111820]'
                  : 'bg-[#162029] border-[#263544] text-[#cbd5e1] hover:border-[#64748b]'
              }`}
            >
              {lang === 'zh' ? `全部 (${campaignLevels.length})` : `All (${campaignLevels.length})`}
            </button>
            <button
              type="button"
              onClick={() => setChapterFilter('books')}
              data-testid="techtree-books-filter"
              className={`px-2.5 py-1 text-xs font-semibold rounded border transition-colors cursor-pointer ${
                chapterFilter === 'books'
                  ? 'bg-[#38bdf8] border-[#38bdf8] text-[#09131c]'
                  : 'bg-[#132230] border-[#38bdf8]/40 text-[#7dd3fc] hover:border-[#38bdf8]'
              }`}
            >
              {lang === 'zh' ? `四大经典专篇 (${bookLevelsCount})` : `4 CS Classics (${bookLevelsCount})`}
            </button>
            {CHAPTERS.map((ch) => {
              const shortLabel =
                ch.id === 0
                  ? lang === 'zh'
                    ? '第0篇 · 原子与电子'
                    : 'Ch 0 · Atoms'
                  : ch.id === 14
                    ? lang === 'zh'
                      ? '电与电磁全景'
                      : 'All Electricity'
                    : ch.bookSource === 'code'
                      ? lang === 'zh'
                        ? '《编码》'
                        : 'CODE'
                      : ch.bookSource === 'nand2tetris'
                        ? 'Nand2Tetris'
                        : ch.bookSource === 'bhdi'
                          ? 'How Do It Know'
                          : ch.bookSource === 'pattern'
                            ? lang === 'zh'
                              ? '石头上的图案'
                              : 'Pattern/Stone'
                            : lang === 'zh'
                              ? `第${ch.id}篇`
                              : `Ch ${ch.id}`;
              return (
                <button
                  key={ch.id}
                  type="button"
                  data-testid={ch.id === 0 ? 'techtree-ch0-filter' : undefined}
                  onClick={() => setChapterFilter(ch.id)}
                  className={`px-2.5 py-1 text-xs font-medium rounded border transition-colors cursor-pointer ${
                    chapterFilter === ch.id
                      ? ch.id === 0
                        ? 'bg-[#22c55e] border-[#22c55e] text-[#051a0d] font-semibold'
                        : ch.id === 14
                          ? 'bg-[#a855f7] border-[#a855f7] text-white font-semibold'
                          : ch.bookSource
                            ? 'bg-[#38bdf8] border-[#38bdf8] text-[#09131c] font-semibold'
                            : 'bg-[#e0a84b] border-[#e0a84b] text-[#111820] font-semibold'
                      : ch.id === 0
                        ? 'bg-[#0b2618] border-[#22c55e]/50 text-[#86efac] hover:border-[#22c55e]'
                        : ch.id === 14
                          ? 'bg-[#211533] border-[#7e22ce]/60 text-[#d8b4fe] hover:border-[#a855f7]'
                          : ch.bookSource
                            ? 'bg-[#132230] border-[#264159] text-[#bae6fd] hover:border-[#38bdf8]'
                            : 'bg-[#162029] border-[#263544] text-[#94a3b8] hover:text-[#f8fafc] hover:border-[#64748b]'
                  }`}
                >
                  {shortLabel}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setChapterFilter('sandbox')}
              className={`px-2.5 py-1 text-xs font-medium rounded border transition-colors cursor-pointer ${
                chapterFilter === 'sandbox'
                  ? 'bg-[#22c55e] border-[#22c55e] text-[#09120d] font-semibold'
                  : 'bg-[#162029] border-[#263544] text-[#94a3b8] hover:text-[#f8fafc] hover:border-[#64748b]'
              }`}
            >
              {lang === 'zh' ? '双沙盒' : 'Sandboxes'}
            </button>
          </div>
        </div>

        {/* Chapters & Levels */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {visibleChapters.map((ch) => {
            const chLevels = campaignLevels.filter((l) => l.chapterId === ch.id);
            const filteredLevels = chLevels.filter(matchesSearch);
            if (normalizedQuery && filteredLevels.length === 0) return null;
            return (
              <section key={ch.id} className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-1.5 border-b border-[#23313f]">
                  <div className="flex items-center gap-2.5">
                    <h3 className="text-sm font-bold text-[#faf6ee]">
                      {ch.title[lang]}
                    </h3>
                    {ch.storySceneId && onPlayStory && (
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onPlayStory(ch.storySceneId!);
                        }}
                        className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium text-[#e0a84b] bg-[#1a2530] hover:bg-[#243444] border border-[#2f4254] rounded cursor-pointer whitespace-nowrap"
                      >
                        <MessageSquareText className="w-3 h-3" />
                        <span>{lang === 'zh' ? '章节剧情' : 'Story'}</span>
                      </button>
                    )}
                  </div>
                  <div className="text-xs text-[#94a3b8]">
                    <span>{ch.schoolStage[lang]}</span>
                    <span className="mx-2" aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {chLevels.filter((l) => scores[l.id]?.completed).length}/
                      {chLevels.length} {lang === 'zh' ? '实操关' : 'Playable'}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {filteredLevels.map((lvl) => {
                    const unlocked = isUnlocked(lvl);
                    const rec = scores[lvl.id];
                    const done = Boolean(rec?.completed);
                    const active = lvl.id === currentLevelId;
                    return (
                      <button
                        key={lvl.id}
                        type="button"
                        disabled={!unlocked}
                        onClick={() => {
                          onSelectLevel(lvl.id);
                          onClose();
                        }}
                        className={`text-left p-3.5 rounded-lg border transition-all flex flex-col justify-between gap-2 ${
                          active
                            ? 'bg-[#1e2d3b] border-[#e0a84b] ring-1 ring-[#e0a84b]/40'
                            : unlocked
                              ? 'bg-[#162029] border-[#263544] hover:border-[#64748b] cursor-pointer'
                              : 'bg-[#10171d] border-[#1c2630] opacity-50 cursor-not-allowed'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-mono font-semibold text-[#e0a84b]">
                            {lvl.code}
                            {lvl.isBoss
                              ? lang === 'zh'
                                ? ' · 里程碑'
                                : ' · BOSS'
                              : ''}
                          </span>
                          {done ? (
                            <span className="inline-flex items-center gap-1 text-[10px] font-mono tabular-nums text-[#4ade80]">
                              {rec && (
                                <span>
                                  {rec.bestCost}/{rec.bestMetric}
                                </span>
                              )}
                              <CheckCircle2 className="w-4 h-4 text-[#22c55e] shrink-0" />
                            </span>
                          ) : !unlocked ? (
                            <Lock className="w-3.5 h-3.5 text-[#64748b] shrink-0" />
                          ) : null}
                        </div>
                        <div>
                          <div className="text-sm font-semibold text-[#f3efe6] leading-snug">
                            {lvl.title[lang]}
                          </div>
                          <div className="text-[11px] text-[#94a3b8] mt-0.5 line-clamp-1">
                            {lvl.conceptTag[lang]}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          })}

          {/* Dual Sandboxes */}
          {visibleSandboxes.length > 0 && (
            <section className="space-y-3 pt-2">
              <div className="flex items-baseline justify-between pb-1.5 border-b border-[#23313f]">
                <h3 className="text-sm font-bold text-[#faf6ee]">
                  {lang === 'zh' ? '终篇：物理与数字双沙盒' : 'Freeform Dual Sandboxes'}
                </h3>
                <span className="text-xs text-[#94a3b8]">
                  {lang === 'zh' ? '全元件开放实验台' : 'All Parts Unlocked'}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {visibleSandboxes.map((sb) => (
                  <button
                    key={sb.id}
                    type="button"
                    onClick={() => {
                      onSelectLevel(sb.id);
                      onClose();
                    }}
                    className="text-left p-4 rounded-lg bg-[#162029] border border-[#2c3f50] hover:border-[#e0a84b] transition-colors cursor-pointer flex items-start gap-3"
                  >
                    <Wrench className="w-5 h-5 text-[#e0a84b] shrink-0 mt-0.5" />
                    <div>
                      <div className="text-sm font-semibold text-[#faf6ee]">
                        {sb.title[lang]}
                      </div>
                      <div className="text-xs text-[#94a3b8] mt-1">
                        {sb.subtitle[lang]}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          )}

          {normalizedQuery && !hasAnySearchMatch && (
            <div
              className="py-12 text-center space-y-3 bg-[#0f161d] border border-[#22303d] rounded-xl"
              data-testid="techtree-empty-search"
            >
              <p className="text-sm text-[#cbd5e1]">
                {lang === 'zh'
                  ? `未找到与「${searchQuery}」匹配的关卡或知识点`
                  : `No stages matched "${searchQuery}"`}
              </p>
              <button
                type="button"
                data-testid="techtree-clear-search"
                onClick={() => {
                  setSearchQuery('');
                  setChapterFilter('all');
                }}
                className="px-3.5 py-1.5 text-xs font-semibold bg-[#e0a84b] hover:bg-[#ebb75d] text-[#11161b] rounded-md cursor-pointer"
              >
                {lang === 'zh' ? '清空搜索' : 'Clear Search'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ===================== 2. DIGITAL ABSTRACTION LEAP CEREMONY ===================== */
interface AbstractionLeapModalProps {
  lang: Lang;
  onEnterDigitalEra: () => void;
}

export function AbstractionLeapModal({
  lang,
  onEnterDigitalEra,
}: AbstractionLeapModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
      role="dialog"
      aria-modal="true"
      data-testid="abstraction-leap-modal"
    >
      <div className="w-full max-w-xl bg-[#0f1820] border border-[#22c55e]/60 rounded-xl shadow-2xl overflow-hidden">
        <div className="p-7 text-center space-y-5">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-[#14532d] border border-[#22c55e] text-[#86efac]">
            <Sparkles className="w-7 h-7" />
          </div>

          <div className="space-y-1.5">
            <div className="text-xs font-mono tracking-widest text-[#22c55e]">
              {lang === 'zh'
                ? '里程碑达成 · 抽象层跃迁'
                : 'MILESTONE · ABSTRACTION LEAP'}
            </div>
            <h2 className="text-2xl font-bold text-[#faf6ee]">
              {lang === 'zh'
                ? '完成数字抽象封装！'
                : 'Digital Abstraction Unlocked!'}
            </h2>
          </div>

          {/* Visual schematic transition: 4 MOSFETs (0V/5V) -> Digital NAND (0/1) */}
          <div className="grid grid-cols-11 items-center gap-2 py-4 px-4 bg-[#0a1116] border border-[#1e2f3d] rounded-lg font-mono text-xs">
            <div className="col-span-5 text-left space-y-1">
              <div className="text-[#f59e0b] font-semibold">
                {lang === 'zh' ? '物理模拟世界' : 'Analog Physics'}
              </div>
              <div className="text-[#94a3b8]">2×PMOS + 2×NMOS</div>
              <div className="text-[#94a3b8]">0.00V ↔ 5.00V · 0.0mW</div>
            </div>
            <div className="col-span-1 flex justify-center text-[#22c55e]">
              <ArrowRight className="w-5 h-5" />
            </div>
            <div className="col-span-5 text-right space-y-1">
              <div className="text-[#22c55e] font-semibold">
                {lang === 'zh' ? '数字芯片封装' : 'Digital Silicon Gate'}
              </div>
              <div className="text-[#f8fafc] font-bold">NAND(A, B)</div>
              <div className="text-[#94a3b8]">LOGIC 0 / LOGIC 1</div>
            </div>
          </div>

          <p className="text-sm text-[#cbd5e1] leading-relaxed">
            {lang === 'zh'
              ? '你已亲手用 4 颗硅基晶体管铸造出万能与非门！从此 0V 被抽象为 0，5V 被抽象为 1。引擎即将切换至高频数字求解器，迈向算术单元、内存与 ARC-8 计算机！'
              : 'You built a real 4-MOSFET CMOS NAND gate from scratch! 0V is now 0, 5V is now 1. Switching to the high-speed digital engine to build ALUs, memory, and the ARC-8 CPU!'}
          </p>

          <button
            type="button"
            data-start="true"
            onClick={onEnterDigitalEra}
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-bold text-[#0b130e] bg-[#22c55e] hover:bg-[#4ade80] rounded-lg transition-colors cursor-pointer"
          >
            <Cpu className="w-4 h-4" />
            <span>
              {lang === 'zh'
                ? '进入第三篇：基础逻辑门与数字纪元'
                : 'Enter Chapter 3: Digital Logic Era'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}

/* ===================== 3. MICROSCOPIC CMOS X-RAY PEEK MODAL ===================== */
interface CmosXRayModalProps {
  lang: Lang;
  onClose: () => void;
}

export function CmosXRayModal({ lang, onClose }: CmosXRayModalProps) {
  const [inA, setInA] = useState<0 | 1>(1);
  const [inB, setInB] = useState<0 | 1>(1);

  const liveSim = useMemo(() => {
    const boss = LEVELS.find((l) => l.id === '2-16')!;
    const comps = boss.solutionAnalog!.components.map((c) => {
      if (c.id === 'inA') return { ...c, voltage: inA === 1 ? 5 : 0 };
      if (c.id === 'inB') return { ...c, voltage: inB === 1 ? 5 : 0 };
      return c;
    });
    return solveAnalogCircuit(comps, boss.solutionAnalog!.wires);
  }, [inA, inB]);

  const outV = liveSim.components.out1?.measuredValue ?? 0;
  const outBit = outV >= 3.5 ? 1 : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
      role="dialog"
      aria-modal="true"
      data-testid="cmos-xray-modal"
    >
      <div className="w-full max-w-lg bg-[#111921] border border-[#e0a84b]/60 rounded-xl shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 bg-[#17222c] border-b border-[#253545]">
          <div className="flex items-center gap-2">
            <Eye className="w-4 h-4 text-[#e0a84b]" />
            <h2 className="text-sm font-bold text-[#faf6ee]">
              {lang === 'zh'
                ? '微观透视：数字 NAND 门内部 4 管 CMOS 物理电路'
                : 'Microscopic X-Ray: 4-MOSFET Circuit Inside Digital NAND'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={lang === 'zh' ? '关闭微观透视' : 'Close X-Ray'}
            className="p-1.5 text-[#94a3b8] hover:text-white rounded cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* Interactive input voltage toggles */}
          <div className="flex items-center justify-between gap-3 bg-[#0c1319] border border-[#1f2e3b] rounded-lg p-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setInA((v) => (v === 1 ? 0 : 1))}
                className={`px-3 py-1.5 text-xs font-mono font-bold rounded cursor-pointer ${
                  inA === 1
                    ? 'bg-[#15803d] text-white'
                    : 'bg-[#1e293b] text-[#cbd5e1]'
                }`}
              >
                A = {inA} ({inA === 1 ? '5V' : '0V'})
              </button>
              <button
                type="button"
                onClick={() => setInB((v) => (v === 1 ? 0 : 1))}
                className={`px-3 py-1.5 text-xs font-mono font-bold rounded cursor-pointer ${
                  inB === 1
                    ? 'bg-[#15803d] text-white'
                    : 'bg-[#1e293b] text-[#cbd5e1]'
                }`}
              >
                B = {inB} ({inB === 1 ? '5V' : '0V'})
              </button>
            </div>
            <div className="text-right font-mono tabular-nums">
              <div className="text-xs text-[#94a3b8]">OUT</div>
              <div
                className={`text-sm font-bold ${
                  outBit === 1 ? 'text-[#22c55e]' : 'text-[#38bdf8]'
                }`}
              >
                {outBit} ({outV.toFixed(2)}V)
              </div>
            </div>
          </div>

          {/* Live 4-transistor state table from real MNA Engine A */}
          <div className="grid grid-cols-2 gap-2.5 font-mono text-xs">
            {[
              { id: 'pA', label: 'PMOS-A (Pull-Up)', gate: inA },
              { id: 'pB', label: 'PMOS-B (Pull-Up)', gate: inB },
              { id: 'nA', label: 'NMOS-A (Pull-Down)', gate: inA },
              { id: 'nB', label: 'NMOS-B (Pull-Down)', gate: inB },
            ].map((t) => {
              const on = Boolean(liveSim.components[t.id]?.conducting);
              return (
                <div
                  key={t.id}
                  className={`p-3 rounded-lg border ${
                    on
                      ? 'bg-[#112a1e] border-[#22c55e]/60 text-[#dcfce7]'
                      : 'bg-[#141d26] border-[#253545] text-[#94a3b8]'
                  }`}
                >
                  <div className="font-semibold">{t.label}</div>
                  <div className="mt-1 flex items-center justify-between">
                    <span>Gate: {t.gate ? '5V' : '0V'}</span>
                    <span
                      className={on ? 'text-[#4ade80] font-bold' : 'text-[#64748b]'}
                    >
                      {on ? 'ON (2Ω)' : 'OFF (10MΩ)'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="text-xs text-[#94a3b8] leading-relaxed">
            {lang === 'zh'
              ? `当前实测静态功耗：${(liveSim.totalPower * 1000).toFixed(3)} mW。无论你搭建多庞大的 CPU，每一个逻辑门底层都依然遵循你在第二篇亲手验证的物理定律！`
              : `Measured static power: ${(liveSim.totalPower * 1000).toFixed(3)} mW. Every digital gate in your CPU still obeys the real MNA physics you mastered in Chapter 2!`}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ===================== 4. VICTORY + STEAM HISTOGRAM MODAL ===================== */
interface VictoryModalProps {
  lang: Lang;
  level: GameLevel;
  cost: number;
  metric: number;
  summary: string;
  masteryGrade?: MasteryGrade;
  hasNextLevel: boolean;
  onFeynmanVerified?: (firstTryPassed: boolean) => void;
  onNextLevel: () => void;
  onReplay: () => void;
  onOpenTechTree: () => void;
}

function HistogramBars({
  title,
  userVal,
  benchmark,
  unit,
  accent,
}: {
  title: string;
  userVal: number;
  benchmark: number;
  unit: string;
  accent: string;
}) {
  const base = Math.max(1, benchmark);
  const buckets = [
    { label: `≤${Math.max(1, Math.round(base * 0.8))}`, pct: 18, max: base * 0.85 },
    { label: `${Math.round(base)}`, pct: 46, max: base * 1.15 },
    { label: `${Math.round(base * 1.35)}`, pct: 24, max: base * 1.5 },
    { label: `${Math.round(base * 1.8)}+`, pct: 12, max: Infinity },
  ];
  const userBucket = buckets.findIndex((b) => userVal <= b.max);

  return (
    <div className="bg-[#0c1319] border border-[#22313f] rounded-lg p-3.5 space-y-2.5">
      <div className="flex items-baseline justify-between">
        <span className="text-xs font-medium text-[#cbd5e1]">{title}</span>
        <span className="text-base font-mono font-bold tabular-nums text-[#faf6ee]">
          {userVal}
          <span className="text-[11px] font-normal text-[#94a3b8] ml-1">
            {unit}
          </span>
        </span>
      </div>
      <div className="flex items-end gap-2 h-16 pt-2">
        {buckets.map((b, i) => {
          const isMine = i === (userBucket === -1 ? 3 : userBucket);
          return (
            <div key={i} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
              <div
                className="w-full rounded-t transition-all"
                style={{
                  height: `${Math.max(18, b.pct * 1.8)}%`,
                  backgroundColor: isMine ? accent : '#263544',
                }}
              />
              <span
                className={`text-[10px] font-mono tabular-nums ${
                  isMine ? 'text-[#faf6ee] font-bold' : 'text-[#64748b]'
                }`}
              >
                {b.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function VictoryModal({
  lang,
  level,
  cost,
  metric,
  summary,
  masteryGrade = 'engineer',
  hasNextLevel,
  onFeynmanVerified,
  onNextLevel,
  onReplay,
  onOpenTechTree,
}: VictoryModalProps) {
  const [feynmanPick, setFeynmanPick] = useState<number | null>(null);
  const [feynmanHadWrong, setFeynmanHadWrong] = useState(false);
  const [feynmanReported, setFeynmanReported] = useState(false);
  const costLabel =
    level.engine === 'parametric'
      ? lang === 'zh'
        ? '调参维度'
        : 'Parameters'
      : level.engine === 'micro'
        ? lang === 'zh'
          ? '物理参数步数'
          : 'Lab Controls'
        : level.engine === 'assembly'
          ? lang === 'zh'
            ? '指令字节数'
            : 'Instructions'
          : level.engine === 'digital'
            ? lang === 'zh'
              ? '逻辑门成本'
              : 'Gate Cost'
            : lang === 'zh'
              ? '元件数量'
              : 'Components';

  const metricLabel =
    level.engine === 'parametric'
      ? lang === 'zh'
        ? '物理量读数指标'
        : 'SI Telemetry'
      : level.engine === 'micro'
        ? lang === 'zh'
          ? '微观物理指标'
          : 'Physics Metric'
        : level.engine === 'assembly'
          ? lang === 'zh'
            ? '执行周期'
            : 'CPU Ticks'
          : level.engine === 'digital'
            ? lang === 'zh'
              ? '门传播延迟'
              : 'Gate Delay'
            : lang === 'zh'
              ? '电路功耗指标'
              : 'Power Index';

  const metricUnit =
    level.engine === 'micro' || level.engine === 'parametric'
      ? 'SI'
      : level.engine === 'assembly'
        ? 'ticks'
        : level.engine === 'digital'
          ? 'ns'
          : 'idx';

  const tierInfo = level.tier ? TIER_META[level.tier] : null;
  const takeaway = useMemo(() => getLevelMasteryTakeaway(level), [level]);
  const feynmanQuiz = useMemo(() => getFeynmanQuizForLevel(level), [level]);
  const inertiaAudit = useMemo(
    () => computeInertiaTaxAudit(level, cost),
    [level, cost]
  );
  const feynmanSolved = feynmanPick === feynmanQuiz.correctIndex;
  const isMaster = masteryGrade === 'master' && (!feynmanReported || !feynmanHadWrong);

  const handlePickFeynman = (idx: number) => {
    setFeynmanPick(idx);
    if (idx === feynmanQuiz.correctIndex) {
      if (!feynmanReported) {
        setFeynmanReported(true);
        onFeynmanVerified?.(!feynmanHadWrong);
      }
    } else {
      setFeynmanHadWrong(true);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      data-testid="victory-modal"
    >
      <div className="w-full max-w-2xl bg-[#121a21] border border-[#22c55e]/50 rounded-xl shadow-2xl p-5 sm:p-6 space-y-3.5 my-auto max-h-[94vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#22c55e]">
              <span>
                {level.code} · {lang === 'zh' ? '实验验证通过' : 'STAGE VERIFIED'}
              </span>
              {tierInfo && (
                <span
                  className={`px-1.5 py-0.5 text-[10px] font-sans font-bold rounded border ${tierInfo.badgeBg} ${tierInfo.badgeText} ${tierInfo.border}`}
                >
                  {lang === 'zh'
                    ? `${tierInfo.schoolZh}${tierInfo.zh}星 ★`
                    : `${tierInfo.schoolEn} T${tierInfo.id} ★`}
                </span>
              )}
              <span
                data-testid="mastery-grade-badge"
                className={`inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-sans font-bold rounded border ${
                  isMaster
                    ? 'bg-[#3b2908] text-[#fde047] border-[#eab308]/80'
                    : 'bg-[#0f293a] text-[#7dd3fc] border-[#38bdf8]/60'
                }`}
              >
                <Award className="w-3 h-3" />
                <span>
                  {isMaster
                    ? lang === 'zh'
                      ? '原理大师'
                      : 'Master'
                    : lang === 'zh'
                      ? '实战工程师'
                      : 'Field Engineer'}
                </span>
              </span>
            </div>
            <h2 className="text-xl font-bold text-[#faf6ee] mt-1">
              {level.title[lang]}
            </h2>
            <p className="text-xs text-[#cbd5e1] mt-1">{summary}</p>
          </div>
          <CheckCircle2 className="w-8 h-8 text-[#22c55e] shrink-0" />
        </div>

        {/* Real-World Knowledge Mastery Takeaway Card */}
        <div
          data-testid="mastery-takeaway-card"
          className="rounded-lg bg-[#0d1721] border border-[#e0a84b]/45 p-3 space-y-2"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#fbbf24]">
              <Lightbulb className="w-4 h-4 text-[#e0a84b]" />
              <span>
                {lang === 'zh'
                  ? '本关知识掌握卡 · 知其然更知其所以然'
                  : 'Stage Mastery Takeaway · Core Law & Real-World Use'}
              </span>
            </span>
          </div>
          <div className="space-y-1 text-xs leading-relaxed">
            <div className="text-[#faf6ee]">
              <span className="font-bold text-[#38bdf8] mr-1.5">
                {lang === 'zh' ? '核心规律：' : 'Core Law:'}
              </span>
              <span>{takeaway.coreRule[lang]}</span>
            </div>
            <div className="text-[#cbd5e1]">
              <span className="font-bold text-[#4ade80] mr-1.5">
                {lang === 'zh' ? '现实用在哪：' : 'Real-World App:'}
              </span>
              <span>{takeaway.realWorldApp[lang]}</span>
            </div>
          </div>
        </div>

        {/* Interactive 10-Second Feynman Plain-Language Verification */}
        <div
          data-testid="feynman-quiz-card"
          className="rounded-lg bg-[#0b141e] border border-[#38bdf8]/45 p-3.5 space-y-2.5"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#7dd3fc]">
              <HelpCircle className="w-4 h-4 text-[#38bdf8]" />
              <span>
                {lang === 'zh'
                  ? '费曼白话验真 · 识破黑话与误区'
                  : 'Feynman Plain-Language Check · Spot Jargon & Myths'}
              </span>
            </span>
            {feynmanSolved && (
              <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-[#0b2a19] text-[#4ade80] border border-[#22c55e]/60">
                {lang === 'zh' ? '✓ 已真懂' : '✓ Verified'}
              </span>
            )}
          </div>
          <p className="text-xs text-[#e2e8f0] leading-snug">
            {feynmanQuiz.prompt[lang]}
          </p>
          <div className="space-y-1.5">
            {feynmanQuiz.options.map((opt, idx) => {
              const isPicked = feynmanPick === idx;
              const isTruth = opt.kind === 'truth';
              let cls =
                'bg-[#121e2b] hover:bg-[#19293a] border-[#26384a] text-[#cbd5e1]';
              if (feynmanPick !== null && isTruth && (isPicked || feynmanSolved)) {
                cls =
                  'bg-[#0b2a19] border-[#22c55e] text-[#dcfce7] ring-1 ring-[#4ade80]/40';
              } else if (isPicked && opt.kind === 'jargon') {
                cls = 'bg-[#2a1d08] border-[#f59e0b] text-[#fef3c7]';
              } else if (isPicked && opt.kind === 'myth') {
                cls = 'bg-[#361418] border-[#ef4444] text-[#fecaca]';
              }
              return (
                <button
                  key={idx}
                  type="button"
                  data-testid={`feynman-option-${idx}`}
                  data-kind={opt.kind}
                  disabled={feynmanSolved}
                  onClick={() => handlePickFeynman(idx)}
                  className={`w-full text-left px-3 py-2 rounded-lg border text-xs leading-snug transition-colors cursor-pointer disabled:cursor-default ${cls}`}
                >
                  <span className="font-mono font-bold mr-1.5 opacity-75">
                    {String.fromCharCode(65 + idx)}.
                  </span>
                  <span>{opt.text[lang]}</span>
                </button>
              );
            })}
          </div>
          {feynmanPick !== null && (
            <div
              data-testid="feynman-feedback"
              className={`px-3 py-2 rounded-md border text-xs leading-relaxed ${
                feynmanQuiz.options[feynmanPick].kind === 'truth'
                  ? 'bg-[#0b2417] border-[#22c55e]/60 text-[#86efac]'
                  : feynmanQuiz.options[feynmanPick].kind === 'jargon'
                    ? 'bg-[#291a08] border-[#f59e0b]/60 text-[#fde68a]'
                    : 'bg-[#2d1316] border-[#ef4444]/60 text-[#fecaca]'
              }`}
            >
              {feynmanQuiz.options[feynmanPick].feedback[lang]}
            </div>
          )}
        </div>

        {/* First Principles Inertia Tax / Idiot Index Audit Bar */}
        <div
          data-testid="inertia-tax-audit"
          className={`rounded-lg border px-3.5 py-2.5 flex items-start gap-2.5 text-xs ${
            inertiaAudit.verdict === 'minimal'
              ? 'bg-[#0b2417] border-[#22c55e]/50 text-[#bbf7d0]'
              : inertiaAudit.verdict === 'lean'
                ? 'bg-[#192116] border-[#eab308]/45 text-[#fef08a]'
                : 'bg-[#2a150e] border-[#f97316]/55 text-[#fed7aa]'
          }`}
        >
          <Scale className="w-4 h-4 shrink-0 mt-0.5" />
          <div className="min-w-0 space-y-0.5">
            <div className="flex flex-wrap items-center gap-2 font-bold">
              <span>
                {lang === 'zh'
                  ? '第一性极简审计（惯性税）'
                  : 'First Principles Inertia Tax Audit'}
              </span>
              <span className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-black/30">
                {inertiaAudit.userCost} / {inertiaAudit.minCost} ({inertiaAudit.idiotIndex}×)
              </span>
            </div>
            <div className="opacity-95 leading-snug">
              {lang === 'zh' ? inertiaAudit.summaryZh : inertiaAudit.summaryEn}
            </div>
          </div>
        </div>

        {/* Steam-style dual-dimension score distribution histogram */}
        <div className="space-y-2">
          <div className="text-[11px] text-[#94a3b8]">
            {lang === 'zh'
              ? '工程指标分布直方图（高亮柱为你当前方案）'
              : 'Engineering Distribution Histogram (highlighted bar = your build)'}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <HistogramBars
              title={costLabel}
              userVal={cost}
              benchmark={level.benchmarkCost}
              unit=""
              accent="#e0a84b"
            />
            <HistogramBars
              title={metricLabel}
              userVal={metric}
              benchmark={level.benchmarkMetric}
              unit={metricUnit}
              accent="#22c55e"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          {hasNextLevel && (
            <button
              type="button"
              data-start="true"
              onClick={onNextLevel}
              className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-bold bg-[#22c55e] hover:bg-[#4ade80] text-[#0b130e] rounded-lg cursor-pointer whitespace-nowrap"
            >
              <span>{lang === 'zh' ? '下一关' : 'Next Stage'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={onReplay}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-3 text-sm font-medium bg-[#1b2630] hover:bg-[#243340] text-[#e2e8f0] border border-[#334155] rounded-lg cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            <span>{lang === 'zh' ? '继续优化' : 'Optimize'}</span>
          </button>
          <button
            type="button"
            onClick={onOpenTechTree}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-3 text-sm font-medium bg-[#162029] hover:bg-[#1e2c38] text-[#cbd5e1] border border-[#2a3947] rounded-lg cursor-pointer whitespace-nowrap"
          >
            <span>{lang === 'zh' ? '科技树' : 'Tech Tree'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

/* ===================== 5. CODEX ENCYCLOPEDIA MODAL ===================== */
export function CodexModal({
  lang,
  onOpenFirstPrinciples,
  onClose,
}: {
  lang: Lang;
  onOpenFirstPrinciples?: () => void;
  onClose: () => void;
}) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'all' | 'analog' | 'digital' | 'books' | 'electricity'>('all');

  const filteredEntries = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CODEX_ENTRIES.filter((item) => {
      const isBook = item.id.startsWith('book_');
      const isElec = item.id.startsWith('elec_');
      const isAnalog = !isBook && !isElec && (item.era === 'workbench' || item.era === 'breadboard');
      const isDigital = !isBook && !isElec && item.era === 'pcb';
      if (category === 'books' && !isBook) return false;
      if (category === 'electricity' && !isElec) return false;
      if (category === 'analog' && !isAnalog) return false;
      if (category === 'digital' && !isDigital) return false;
      if (!q) return true;
      const hay = [
        item.title.zh,
        item.title.en,
        item.chapterTag.zh,
        item.chapterTag.en,
        item.formula,
        item.summary.zh,
        item.summary.en,
        item.realWorldNote.zh,
        item.realWorldNote.en,
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [query, category]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'zh' ? '物理与计算机百科' : 'Physics & CS Codex'}
    >
      <div className="w-full max-w-4xl max-h-[86vh] flex flex-col bg-[#121a21] border border-[#2a3947] rounded-xl shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 bg-[#162029] border-b border-[#263544]">
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-5 h-5 text-[#e0a84b]" />
            <div>
              <h2 className="text-base font-bold text-[#faf6ee]">
                {lang === 'zh'
                  ? '物理与计算机原理百科 (Codex)'
                  : 'Physics & Computer Science Codex'}
              </h2>
              <p className="text-[11px] text-[#94a3b8]">
                {lang === 'zh'
                  ? `当前显示 ${filteredEntries.length} / ${CODEX_ENTRIES.length} 条核心原理与经典导读`
                  : `Showing ${filteredEntries.length} / ${CODEX_ENTRIES.length} core principles & book guides`}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {onOpenFirstPrinciples && (
              <button
                type="button"
                data-testid="codex-open-fp-handbook"
                onClick={() => {
                  onClose();
                  onOpenFirstPrinciples();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border bg-[#132230] border-[#38bdf8]/50 text-[#7dd3fc] hover:border-[#38bdf8] hover:text-white cursor-pointer whitespace-nowrap"
              >
                <Compass className="w-3.5 h-3.5" />
                <span>
                  {lang === 'zh' ? '第一性原理 9 卡手册' : 'First Principles Manual'}
                </span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label={lang === 'zh' ? '关闭百科' : 'Close Codex'}
              className="p-2 text-[#94a3b8] hover:text-white bg-[#1b2630] rounded-lg cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Codex Search & Category Filter Bar */}
        <div className="px-6 py-3 bg-[#0f161d] border-b border-[#22303d] flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-3.5 h-3.5 text-[#64748b] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              data-testid="codex-search"
              placeholder={
                lang === 'zh'
                  ? '搜索公式、原理或名著 (如 欧姆、HVDC、BLDC、SiC、图灵)'
                  : 'Search formula, topic, or book (e.g. Ohm, HVDC, BLDC, SiC, Turing)'
              }
              aria-label={lang === 'zh' ? '搜索原理百科' : 'Search Codex'}
              className="w-full pl-8 pr-2.5 py-1.5 text-xs bg-[#141d25] border border-[#263544] focus:border-[#e0a84b] rounded text-[#f3efe6] placeholder:text-[#64748b] focus:outline-none"
            />
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'all', zh: '全部', en: 'All' },
                { id: 'electricity', zh: '关于电的一切', en: 'All Electricity' },
                { id: 'analog', zh: '电学与模电', en: 'Analog & Physics' },
                { id: 'digital', zh: '数字与架构', en: 'Digital & CPU' },
                { id: 'books', zh: '四大经典名著', en: '4 CS Classics' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                data-testid={`codex-tab-${tab.id}`}
                onClick={() => setCategory(tab.id)}
                className={`px-2.5 py-1 text-xs font-medium rounded border transition-colors cursor-pointer ${
                  category === tab.id
                    ? tab.id === 'electricity'
                      ? 'bg-[#a855f7] border-[#a855f7] text-white font-semibold'
                      : tab.id === 'books'
                        ? 'bg-[#38bdf8] border-[#38bdf8] text-[#09131c] font-semibold'
                        : 'bg-[#e0a84b] border-[#e0a84b] text-[#11161b] font-semibold'
                    : 'bg-[#162029] border-[#263544] text-[#cbd5e1] hover:border-[#64748b]'
                }`}
              >
                {lang === 'zh' ? tab.zh : tab.en}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {filteredEntries.length === 0 ? (
            <div className="py-12 text-center space-y-3 bg-[#0f161d] border border-[#22303d] rounded-xl">
              <p className="text-sm text-[#cbd5e1]">
                {lang === 'zh'
                  ? `未找到与「${query}」匹配的百科词条`
                  : `No codex entries matched "${query}"`}
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setCategory('all');
                }}
                className="px-3.5 py-1.5 text-xs font-semibold bg-[#e0a84b] hover:bg-[#ebb75d] text-[#11161b] rounded-md cursor-pointer"
              >
                {lang === 'zh' ? '重置筛选' : 'Reset Filters'}
              </button>
            </div>
          ) : (
            <div
              className="grid grid-cols-1 md:grid-cols-2 gap-4"
              data-testid="codex-entries-grid"
            >
              {filteredEntries.map((item) => (
                <article
                  key={item.id}
                  className={`p-4 rounded-lg border space-y-2.5 ${
                    item.id.startsWith('book_')
                      ? 'bg-[#111e29] border-[#294963]'
                      : 'bg-[#162029] border-[#263544]'
                  }`}
                >
                  <div className="text-[11px] text-[#94a3b8]">
                    {item.chapterTag[lang]}
                  </div>
                  <h3 className="text-sm font-bold text-[#faf6ee]">
                    {item.title[lang]}
                  </h3>
                  <div className="px-3 py-1.5 rounded bg-[#0c1319] border border-[#22313f] font-mono text-xs text-[#e0a84b]">
                    {item.formula}
                  </div>
                  <p className="text-xs text-[#cbd5e1] leading-relaxed">
                    {item.summary[lang]}
                  </p>
                  <p className="text-[11px] text-[#94a3b8] pt-1 border-t border-[#22313f]">
                    {item.realWorldNote[lang]}
                  </p>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ===================== 6. PAUSE MODAL ===================== */
export function PauseModal({
  lang,
  onResume,
  onRestart,
  onOpenTechTree,
  onExportSave,
  onImportSave,
  onReturnTitle,
}: {
  lang: Lang;
  onResume: () => void;
  onRestart: () => void;
  onOpenTechTree: () => void;
  onExportSave: () => void;
  onImportSave: (jsonText: string) => boolean;
  onReturnTitle: () => void;
}) {
  const [importStatus, setImportStatus] = useState<'idle' | 'ok' | 'err'>('idle');
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const ok = onImportSave(String(reader.result ?? ''));
      setImportStatus(ok ? 'ok' : 'err');
    };
    reader.onerror = () => setImportStatus('err');
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      data-testid="pause-modal"
    >
      <div className="w-full max-w-sm bg-[#121a21] border border-[#2a3947] rounded-xl shadow-2xl p-6 space-y-4 text-center">
        <h2 className="text-lg font-bold text-[#faf6ee]">
          {lang === 'zh' ? '实验暂停' : 'Simulation Paused'}
        </h2>
        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onResume}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold bg-[#e0a84b] hover:bg-[#ebb75d] text-[#11161b] rounded-lg cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>{lang === 'zh' ? '继续实验' : 'Resume'}</span>
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium bg-[#1b2630] hover:bg-[#243340] text-[#e2e8f0] border border-[#334155] rounded-lg cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>{lang === 'zh' ? '重置本关' : 'Reset Stage'}</span>
          </button>
          <button
            type="button"
            onClick={onOpenTechTree}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium bg-[#162029] hover:bg-[#1e2c38] text-[#cbd5e1] border border-[#2a3947] rounded-lg cursor-pointer"
          >
            <span>{lang === 'zh' ? '打开科技树' : 'Open Tech Tree'}</span>
          </button>

          {/* Local Save Backup & Restore */}
          <div className="grid grid-cols-2 gap-2 pt-1 border-t border-[#22303d]">
            <button
              type="button"
              onClick={onExportSave}
              data-testid="export-save-btn"
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium bg-[#162029] hover:bg-[#1e2c38] text-[#cbd5e1] border border-[#2a3947] rounded-lg cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5 text-[#e0a84b]" />
              <span>{lang === 'zh' ? '导出存档' : 'Export Save'}</span>
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              data-testid="import-save-btn"
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium bg-[#162029] hover:bg-[#1e2c38] text-[#cbd5e1] border border-[#2a3947] rounded-lg cursor-pointer whitespace-nowrap"
            >
              <Upload className="w-3.5 h-3.5 text-[#22c55e]" />
              <span>{lang === 'zh' ? '导入存档' : 'Import Save'}</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleFileChange}
              className="hidden"
              aria-label={lang === 'zh' ? '选择存档 JSON 文件' : 'Select save JSON file'}
            />
          </div>
          {importStatus !== 'idle' && (
            <div
              className={`text-xs font-medium ${
                importStatus === 'ok' ? 'text-[#4ade80]' : 'text-[#f87171]'
              }`}
            >
              {importStatus === 'ok'
                ? lang === 'zh'
                  ? '存档导入成功！进度已恢复。'
                  : 'Save restored successfully!'
                : lang === 'zh'
                  ? '存档文件格式无效，请选择导出的 JSON 文件。'
                  : 'Invalid save file format.'}
            </div>
          )}

          <button
            type="button"
            onClick={onReturnTitle}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-[#94a3b8] hover:text-white rounded-lg cursor-pointer"
          >
            <Home className="w-4 h-4" />
            <span>{lang === 'zh' ? '返回主界面' : 'Title Screen'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

/* ===================== 7. STORY CUTSCENE DIALOGUE MODAL ===================== */
export function StoryCutsceneModal({
  lang,
  scene,
  onClose,
}: {
  lang: Lang;
  scene: StoryScene;
  onClose: () => void;
}) {
  const [lineIdx, setLineIdx] = useState(0);
  const currentLine = scene.lines[Math.min(lineIdx, scene.lines.length - 1)];
  const speaker = STORY_SPEAKERS[currentLine.speaker];
  const isLast = lineIdx >= scene.lines.length - 1;

  const SpeakerIcon =
    currentLine.speaker === 'chief_lin'
      ? Wrench
      : currentLine.speaker === 'nav_xia'
        ? Compass
        : Radio;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={scene.title[lang]}
      data-testid="story-cutscene-modal"
    >
      <div className="w-full max-w-xl bg-[#111921] border border-[#2c3f52] rounded-xl shadow-2xl overflow-hidden">
        {/* Top chapter header */}
        <div className="px-6 py-4 bg-[#16212b] border-b border-[#253646] flex items-center justify-between gap-3">
          <div>
            <div className="text-[11px] font-mono tracking-wider text-[#e0a84b]">
              {scene.chapterBadge[lang]}
            </div>
            <h2 className="text-base font-bold text-[#faf6ee] mt-0.5">
              {scene.title[lang]}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 text-xs font-medium text-[#94a3b8] hover:text-white bg-[#1c2834] border border-[#2c3c4c] rounded-md cursor-pointer whitespace-nowrap"
          >
            {lang === 'zh' ? '跳过剧情' : 'Skip'}
          </button>
        </div>

        {/* Speaker & Dialogue body */}
        <div className="p-6 space-y-5">
          <div className="flex items-start gap-4">
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0 border"
              style={{
                backgroundColor: `${speaker.accent}1a`,
                borderColor: `${speaker.accent}66`,
                color: speaker.accent,
              }}
            >
              <SpeakerIcon className="w-6 h-6" />
            </div>
            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="flex flex-wrap items-baseline gap-2">
                <span
                  className="text-sm font-bold"
                  style={{ color: speaker.accent }}
                >
                  {speaker.name[lang]}
                </span>
                <span className="text-[11px] text-[#94a3b8]">
                  {speaker.role[lang]}
                </span>
              </div>
              <p className="text-sm text-[#e2e8f0] leading-relaxed min-h-[4.5rem]">
                {currentLine.text[lang]}
              </p>
            </div>
          </div>

          {/* Progress dots + Next/Begin button */}
          <div className="flex items-center justify-between pt-2 border-t border-[#1e2c39]">
            <div className="flex items-center gap-1.5">
              {scene.lines.map((_, idx) => (
                <span
                  key={idx}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === lineIdx
                      ? 'w-6 bg-[#e0a84b]'
                      : idx < lineIdx
                        ? 'w-2 bg-[#22c55e]'
                        : 'w-2 bg-[#2c3c4c]'
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                if (isLast) onClose();
                else setLineIdx((i) => i + 1);
              }}
              data-testid="story-next-button"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold bg-[#e0a84b] hover:bg-[#ebb75d] text-[#11161b] rounded-lg cursor-pointer whitespace-nowrap"
            >
              <span>
                {isLast
                  ? lang === 'zh'
                    ? '进入实验台'
                    : 'Enter Workbench'
                  : lang === 'zh'
                    ? '继续对话'
                    : 'Next'}
              </span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ===================== 8. GRAND FINALE EPILOGUE MODAL ===================== */
export function GrandFinaleModal({
  lang,
  completedCount,
  totalCount,
  ticks,
  onPlayEpilogueStory,
  onOpenSandbox,
  onOpenTechTree,
  onClose,
}: {
  lang: Lang;
  completedCount: number;
  totalCount: number;
  ticks: number;
  onPlayEpilogueStory: () => void;
  onOpenSandbox: () => void;
  onOpenTechTree: () => void;
  onClose: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
      role="dialog"
      aria-modal="true"
      data-testid="grand-finale-modal"
    >
      <div className="w-full max-w-xl bg-[#0f1820] border border-[#e0a84b]/70 rounded-xl shadow-2xl overflow-hidden">
        <div className="p-7 text-center space-y-5">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[#2e2311] border border-[#e0a84b] text-[#fbbf24]">
            <Trophy className="w-8 h-8" />
          </div>

          <div className="space-y-1.5">
            <div className="text-xs font-mono tracking-widest text-[#e0a84b]">
              {lang === 'zh'
                ? '终极里程碑达成 · 文明火种重燃'
                : 'FINAL MILESTONE · CIVILIZATION REKINDLED'}
            </div>
            <h2 className="text-2xl font-bold text-[#faf6ee]">
              {lang === 'zh'
                ? '方舟星际导航系统重启成功！'
                : 'Ark Interstellar Navigation Restored!'}
            </h2>
          </div>

          <div className="grid grid-cols-3 gap-2.5 bg-[#0a1116] border border-[#1e2f3d] rounded-lg p-3.5 font-mono text-xs">
            <div>
              <div className="text-[#94a3b8]">
                {lang === 'zh' ? '文明跨越' : 'Journey'}
              </div>
              <div className="text-[#e0a84b] font-bold mt-0.5">6V → ARC-8</div>
            </div>
            <div>
              <div className="text-[#94a3b8]">
                {lang === 'zh' ? '迷宫耗时' : 'Maze Ticks'}
              </div>
              <div className="text-[#22c55e] font-bold mt-0.5 tabular-nums">
                {ticks} ticks
              </div>
            </div>
            <div>
              <div className="text-[#94a3b8]">
                {lang === 'zh' ? '已通关进度' : 'Campaign'}
              </div>
              <div className="text-[#faf6ee] font-bold mt-0.5 tabular-nums">
                {completedCount}/{totalCount}
              </div>
            </div>
          </div>

          <p className="text-sm text-[#cbd5e1] leading-relaxed">
            {lang === 'zh'
              ? '你亲手完成了从第一盏 6V 钨丝灯泡、欧姆定律与 4 管 CMOS 与非门，到自研 ARC-8 处理器与自主迷宫寻路机器人的完整人类科技史诗！'
              : 'You completed the entire arc of engineering history: from a 6V lamp, Ohm’s Law, and 4-MOSFET CMOS NAND to your own programmable ARC-8 computer and autonomous maze rover!'}
          </p>

          <div className="flex flex-col sm:flex-row items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={onPlayEpilogueStory}
              className="w-full sm:flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 text-xs font-bold bg-[#e0a84b] hover:bg-[#ebb75d] text-[#11161b] rounded-lg cursor-pointer whitespace-nowrap"
            >
              <MessageSquareText className="w-4 h-4" />
              <span>{lang === 'zh' ? '观看终章剧情' : 'Watch Epilogue'}</span>
            </button>
            <button
              type="button"
              onClick={onOpenSandbox}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-3 text-xs font-semibold bg-[#14532d] hover:bg-[#166534] text-[#dcfce7] border border-[#22c55e]/60 rounded-lg cursor-pointer whitespace-nowrap"
            >
              <Wrench className="w-4 h-4" />
              <span>{lang === 'zh' ? '自由沙盒' : 'Sandboxes'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenTechTree();
              }}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-3 text-xs font-medium bg-[#162029] hover:bg-[#1e2c38] text-[#cbd5e1] border border-[#2a3947] rounded-lg cursor-pointer whitespace-nowrap"
            >
              <span>{lang === 'zh' ? '科技树' : 'Tech Tree'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
