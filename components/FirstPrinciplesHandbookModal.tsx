'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Lang } from '@/lib/sim/types';
import type { MegaProjectId } from '@/lib/sim/megaProjects';
import {
  FP_FIVE_QUESTIONS,
  FP_HANDBOOK_CARDS,
  FP_WORKSHEET_PRESETS,
  WorksheetBeliefItem,
  evaluateOnePageWorksheet,
} from '@/lib/data/firstPrinciplesHandbook';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  CheckSquare,
  Compass,
  FlaskConical,
  Lightbulb,
  Plus,
  RotateCcw,
  ShieldAlert,
  Square,
  X,
} from 'lucide-react';

interface FirstPrinciplesHandbookModalProps {
  lang: Lang;
  onJumpMegaProject?: (megaId: MegaProjectId) => void;
  onClose: () => void;
}

export function FirstPrinciplesHandbookModal({
  lang,
  onJumpMegaProject,
  onClose,
}: FirstPrinciplesHandbookModalProps) {
  const [tab, setTab] = useState<'cards' | 'worksheet'>('cards');
  const [cardIdx, setCardIdx] = useState(0);

  // Interactive One-Page Deconstructor state
  const [presetId, setPresetId] = useState<string>(FP_WORKSHEET_PRESETS[0].id);
  const preset = useMemo(
    () => FP_WORKSHEET_PRESETS.find((p) => p.id === presetId) ?? FP_WORKSHEET_PRESETS[0],
    [presetId]
  );
  const [beliefs, setBeliefs] = useState<WorksheetBeliefItem[]>(() =>
    FP_WORKSHEET_PRESETS[0].beliefs.map((b) => ({ ...b }))
  );
  const [checkedQs, setCheckedQs] = useState<Record<string, boolean>>({});
  const [customBeliefText, setCustomBeliefText] = useState('');
  const [customIsFact, setCustomIsFact] = useState(false);

  const selectPreset = (nextId: string) => {
    const found = FP_WORKSHEET_PRESETS.find((p) => p.id === nextId) ?? FP_WORKSHEET_PRESETS[0];
    setPresetId(found.id);
    setBeliefs(found.beliefs.map((b) => ({ ...b })));
    setCheckedQs({});
    setCustomBeliefText('');
  };

  const audit = useMemo(
    () => evaluateOnePageWorksheet(beliefs, checkedQs),
    [beliefs, checkedQs]
  );

  const activeCard = FP_HANDBOOK_CARDS[cardIdx] ?? FP_HANDBOOK_CARDS[0];

  // Keyboard navigation: Left/Right to flip cards, Escape to close
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
        return;
      }
      if (tab !== 'cards') return;
      if (e.key === 'ArrowRight') {
        setCardIdx((i) => Math.min(FP_HANDBOOK_CARDS.length - 1, i + 1));
      } else if (e.key === 'ArrowLeft') {
        setCardIdx((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [tab, onClose]);

  const handleAddCustomBelief = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customBeliefText.trim();
    if (!trimmed) return;
    setBeliefs((prev) => [
      ...prev,
      {
        id: `custom_${Date.now()}`,
        text: { zh: trimmed, en: trimmed },
        isVerifiedFact: customIsFact,
        struckOut: false,
      },
    ]);
    setCustomBeliefText('');
  };

  return (
    <div
      data-testid="fp-handbook-modal"
      role="dialog"
      aria-modal="true"
      aria-label={
        lang === 'zh'
          ? '第一性原理实战手册与一页纸拆题器'
          : 'First Principles Field Manual & One-Page Deconstructor'
      }
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-3 sm:p-4 overflow-y-auto"
    >
      <div className="w-full max-w-5xl max-h-[92vh] flex flex-col bg-[#0f1720] border border-[#2c4054] rounded-xl shadow-2xl overflow-hidden text-[#f3efe6]">
        {/* Header */}
        <div className="shrink-0 px-5 py-3.5 bg-[#14202c] border-b border-[#243647] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-[#1d2c3c] border border-[#e0a84b]/60 flex items-center justify-center shrink-0">
              <Compass className="w-4 h-4 text-[#e0a84b]" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-bold text-[#faf6ee] truncate">
                {lang === 'zh'
                  ? '第一性原理实战手册 · 为什么你总在抄作业'
                  : 'First Principles Field Manual · Stop Blind Copying'}
              </h2>
              <p className="text-[11px] text-[#94a3b8] truncate">
                {lang === 'zh'
                  ? '9 张图解核心卡 × 四层拆题骨架 × 交互式一页纸拆题与破假设五问'
                  : '9 Visual Manual Cards · 4-Layer Framework · Interactive One-Page Deconstructor'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center p-0.5 rounded-lg bg-[#0b1218] border border-[#213142]">
              <button
                type="button"
                data-testid="fp-tab-cards"
                onClick={() => setTab('cards')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer transition-colors whitespace-nowrap ${
                  tab === 'cards'
                    ? 'bg-[#e0a84b] text-[#0e151b]'
                    : 'text-[#94a3b8] hover:text-white'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>{lang === 'zh' ? '9 张图解手册' : '9 Manual Cards'}</span>
              </button>
              <button
                type="button"
                data-testid="fp-tab-worksheet"
                onClick={() => setTab('worksheet')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer transition-colors whitespace-nowrap ${
                  tab === 'worksheet'
                    ? 'bg-[#38bdf8] text-[#07131c]'
                    : 'text-[#94a3b8] hover:text-white'
                }`}
              >
                <FlaskConical className="w-3.5 h-3.5" />
                <span>{lang === 'zh' ? '一页纸拆题器' : 'One-Page Lab'}</span>
              </button>
            </div>

            <button
              type="button"
              data-testid="fp-handbook-close"
              onClick={onClose}
              aria-label={lang === 'zh' ? '关闭第一性原理手册' : 'Close First Principles Manual'}
              className="p-2 rounded-lg text-[#94a3b8] hover:text-white hover:bg-[#1e2d3b] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        {tab === 'cards' ? (
          <div className="flex-1 min-h-0 overflow-y-auto p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Left: Visual Editorial Card Viewer */}
            <div className="lg:col-span-6 flex flex-col items-center gap-3">
              <div className="w-full rounded-xl bg-[#0a1016] border border-[#253749] p-3 flex items-center justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  data-testid="fp-card-image"
                  src={activeCard.imagePath}
                  alt={activeCard.title[lang]}
                  className="max-h-[58vh] w-auto object-contain rounded-lg shadow-lg"
                />
              </div>

              {/* Card Navigation Controls */}
              <div className="w-full flex items-center justify-between gap-2">
                <button
                  type="button"
                  data-testid="fp-card-prev"
                  disabled={cardIdx === 0}
                  onClick={() => setCardIdx((i) => Math.max(0, i - 1))}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-md bg-[#182430] hover:bg-[#223344] text-[#e2e8f0] border border-[#2a3b4c] cursor-pointer disabled:opacity-40"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>{lang === 'zh' ? '上一张' : 'Prev'}</span>
                </button>

                <div className="flex items-center gap-1 flex-wrap justify-center">
                  {FP_HANDBOOK_CARDS.map((card, i) => (
                    <button
                      key={card.code}
                      type="button"
                      data-testid={`fp-card-dot-${card.index}`}
                      onClick={() => setCardIdx(i)}
                      className={`w-7 h-7 text-[11px] font-mono font-bold rounded cursor-pointer transition-colors ${
                        i === cardIdx
                          ? 'bg-[#e0a84b] text-[#0e151b]'
                          : 'bg-[#15202b] text-[#94a3b8] hover:text-white border border-[#233444]'
                      }`}
                    >
                      {String(card.index).padStart(2, '0')}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  data-testid="fp-card-next"
                  disabled={cardIdx === FP_HANDBOOK_CARDS.length - 1}
                  onClick={() =>
                    setCardIdx((i) => Math.min(FP_HANDBOOK_CARDS.length - 1, i + 1))
                  }
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-md bg-[#182430] hover:bg-[#223344] text-[#e2e8f0] border border-[#2a3b4c] cursor-pointer disabled:opacity-40"
                >
                  <span>{lang === 'zh' ? '下一张' : 'Next'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Right: Synthesis + Playable Lab Bridge */}
            <div className="lg:col-span-6 space-y-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-mono text-[#e0a84b]">
                  <span className="font-bold">{activeCard.code}</span>
                  <span>·</span>
                  <span>{activeCard.layerTag[lang]}</span>
                </div>
                <h3
                  data-testid="fp-card-title"
                  className="text-xl font-bold text-[#faf6ee]"
                >
                  {activeCard.title[lang]}
                </h3>
              </div>

              <div className="p-4 rounded-xl bg-[#131e29] border border-[#253749] space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#38bdf8]">
                  <Lightbulb className="w-4 h-4" />
                  <span>{lang === 'zh' ? '本卡核心行动法则' : 'Core Actionable Rule'}</span>
                </div>
                <p className="text-sm text-[#e2e8f0] leading-relaxed">
                  {activeCard.coreTakeaway[lang]}
                </p>
              </div>

              {/* Direct Bridge into Playable Engineering Campaign */}
              <div className="p-4 rounded-xl bg-[#0e1e18] border border-[#22c55e]/45 space-y-3">
                <div className="text-xs font-bold text-[#4ade80]">
                  {activeCard.engineeringLink.label[lang]}
                </div>
                <p className="text-xs text-[#dcfce7]/90 leading-relaxed">
                  {activeCard.engineeringLink.whyItMatches[lang]}
                </p>
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {onJumpMegaProject && (
                    <button
                      type="button"
                      data-testid="fp-jump-mega"
                      onClick={() => {
                        onJumpMegaProject(activeCard.engineeringLink.megaId);
                        onClose();
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold bg-[#22c55e] hover:bg-[#16a34a] text-[#051a0d] rounded-md cursor-pointer"
                    >
                      <span>{lang === 'zh' ? '立刻进实验台实战检验 →' : 'Test This in Live Lab →'}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setTab('worksheet')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#162738] hover:bg-[#1e354d] text-[#7dd3fc] border border-[#38bdf8]/45 rounded-md cursor-pointer"
                  >
                    <FlaskConical className="w-3.5 h-3.5" />
                    <span>{lang === 'zh' ? '用一页纸亲自拆题' : 'Try One-Page Lab'}</span>
                  </button>
                </div>
              </div>

              {/* 4-Layer Quick Roadmap */}
              <div className="p-3.5 rounded-xl bg-[#0c141d] border border-[#1f2f3f] space-y-2 text-xs">
                <div className="font-mono text-[11px] font-bold text-[#94a3b8]">
                  {lang === 'zh' ? '四层实操框架速览（点击跳转对应卡）' : '4-Layer Quick Jump'}
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {[
                    { idx: 2, label: lang === 'zh' ? '① 破假定 · 卡 03' : '1. Assumptions · #03' },
                    { idx: 3, label: lang === 'zh' ? '② 找真底 · 卡 04–05' : '2. Root Facts · #04–05' },
                    { idx: 5, label: lang === 'zh' ? '③ 零重搭 · 卡 06–07' : '3. Rebuild · #06–07' },
                    { idx: 7, label: lang === 'zh' ? '④ 看边界 · 卡 08–09' : '4. Boundaries · #08–09' },
                  ].map((item) => (
                    <button
                      key={item.idx}
                      type="button"
                      onClick={() => setCardIdx(item.idx)}
                      className="text-left px-2.5 py-1.5 rounded bg-[#141f2a] hover:bg-[#1c2b3a] border border-[#243647] text-[#cbd5e1] cursor-pointer"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* ==================== INTERACTIVE ONE-PAGE DECONSTRUCTOR ==================== */
          <div className="flex-1 min-h-0 overflow-y-auto p-5 space-y-4">
            {/* Case Preset Selector + Reset */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                {FP_WORKSHEET_PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    data-testid={`fp-preset-${p.id}`}
                    onClick={() => selectPreset(p.id)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md border cursor-pointer transition-colors ${
                      presetId === p.id
                        ? 'bg-[#e0a84b] text-[#0e151b] border-[#e0a84b]'
                        : 'bg-[#141f2b] text-[#cbd5e1] border-[#26384a] hover:text-white'
                    }`}
                  >
                    {p.title[lang]}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => selectPreset(presetId)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs text-[#94a3b8] hover:text-white bg-[#15202b] border border-[#26384a] rounded-md cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{lang === 'zh' ? '重置本页' : 'Reset Sheet'}</span>
              </button>
            </div>

            {/* Step 01: True Goal without solution words */}
            <div className="p-3.5 rounded-lg bg-[#0c1622] border border-[#38bdf8]/45">
              <div className="text-[11px] font-mono font-bold text-[#38bdf8]">
                {lang === 'zh'
                  ? 'STEP 01 · 一句话写清真目标（墙上的孔，禁止夹带方案词）'
                  : 'STEP 01 · STATE THE TRUE GOAL (NO SOLUTION WORDS)'}
              </div>
              <div className="text-sm font-semibold text-[#faf6ee] mt-1">
                {preset.trueGoalPrompt[lang]}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              {/* Steps 02–04: Strike out unverified assumptions, circle verified facts */}
              <div className="lg:col-span-7 space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#faf6ee]">
                    {lang === 'zh'
                      ? 'STEP 02–04 · 点击划掉“没自查的假定”，圈留“实测事实”'
                      : 'STEP 02–04 · CLICK TO CROSS OUT ASSUMPTIONS, KEEP FACTS'}
                  </span>
                  <span
                    data-testid="fp-worksheet-score"
                    className="font-mono font-bold text-[#fbbf24]"
                  >
                    {lang === 'zh' ? '拆题纯度' : 'Clarity'} {audit.readinessScore}%
                  </span>
                </div>

                <div className="space-y-2">
                  {beliefs.map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      data-testid={`fp-belief-${b.id}`}
                      onClick={() =>
                        setBeliefs((prev) =>
                          prev.map((item) =>
                            item.id === b.id
                              ? { ...item, struckOut: !item.struckOut }
                              : item
                          )
                        )
                      }
                      className={`w-full text-left p-3 rounded-lg border text-xs flex items-start justify-between gap-3 cursor-pointer transition-colors ${
                        b.struckOut
                          ? b.isVerifiedFact
                            ? 'bg-[#2a1215] border-[#ef4444]/70 text-[#fca5a5]'
                            : 'bg-[#121a22] border-[#263646] text-[#64748b]'
                          : b.isVerifiedFact
                            ? 'bg-[#0c2117] border-[#22c55e]/50 text-[#dcfce7]'
                            : 'bg-[#1e180c] border-[#eab308]/45 text-[#fde68a]'
                      }`}
                    >
                      <span className={b.struckOut ? 'line-through' : ''}>
                        {b.text[lang]}
                      </span>
                      <span className="shrink-0 font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-black/30">
                        {b.struckOut
                          ? b.isVerifiedFact
                            ? lang === 'zh'
                              ? '误划事实!'
                              : 'FACT CUT!'
                            : lang === 'zh'
                              ? '已划假定 ✓'
                              : 'CUT ✓'
                          : b.isVerifiedFact
                            ? lang === 'zh'
                              ? '实测事实'
                              : 'FACT'
                            : lang === 'zh'
                              ? '待审假定'
                              : 'ASSUME?'}
                      </span>
                    </button>
                  ))}
                </div>

                {/* Add own belief item */}
                <form onSubmit={handleAddCustomBelief} className="flex items-center gap-2 pt-1">
                  <input
                    type="text"
                    value={customBeliefText}
                    onChange={(e) => setCustomBeliefText(e.target.value)}
                    placeholder={
                      lang === 'zh'
                        ? '追加你自己的信念条目（例如：默认每周跑健身房 6 小时）'
                        : 'Add your own belief to audit...'
                    }
                    className="flex-1 px-3 py-1.5 text-xs rounded-md bg-[#0b1219] border border-[#26384a] text-[#f3efe6] placeholder:text-[#64748b] focus:border-[#38bdf8] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setCustomIsFact((v) => !v)}
                    className={`px-2.5 py-1.5 text-[11px] font-mono rounded-md border cursor-pointer whitespace-nowrap ${
                      customIsFact
                        ? 'bg-[#0f291c] border-[#22c55e]/60 text-[#86efac]'
                        : 'bg-[#241c0d] border-[#eab308]/50 text-[#fde68a]'
                    }`}
                  >
                    {customIsFact
                      ? lang === 'zh'
                        ? '标为事实'
                        : 'Fact'
                      : lang === 'zh'
                        ? '标为假设'
                        : 'Assume'}
                  </button>
                  <button
                    type="submit"
                    aria-label={lang === 'zh' ? '添加条目' : 'Add item'}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-[#1c2d3e] hover:bg-[#263d54] text-[#faf6ee] rounded-md cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{lang === 'zh' ? '添加' : 'Add'}</span>
                  </button>
                </form>
              </div>

              {/* SEC 17: 5-Question Assumption Breaker */}
              <div className="lg:col-span-5 space-y-2.5">
                <div className="text-xs font-bold text-[#e0a84b]">
                  {lang === 'zh'
                    ? `SEC 17 · 破假设五问（已核对 ${audit.answeredQuestions}/5）`
                    : `SEC 17 · 5 ASSUMPTION QUESTIONS (${audit.answeredQuestions}/5)`}
                </div>
                <div className="space-y-1.5">
                  {FP_FIVE_QUESTIONS.map((q) => {
                    const checked = Boolean(checkedQs[q.id]);
                    return (
                      <button
                        key={q.id}
                        type="button"
                        data-testid={`fp-question-${q.id}`}
                        onClick={() =>
                          setCheckedQs((prev) => ({ ...prev, [q.id]: !prev[q.id] }))
                        }
                        className={`w-full text-left p-2.5 rounded-lg border text-xs flex items-start gap-2 cursor-pointer transition-colors ${
                          checked
                            ? 'bg-[#0d2219] border-[#22c55e]/55 text-[#dcfce7]'
                            : 'bg-[#121c26] border-[#223344] text-[#cbd5e1] hover:border-[#38bdf8]'
                        }`}
                      >
                        {checked ? (
                          <CheckSquare className="w-4 h-4 text-[#4ade80] shrink-0 mt-0.5" />
                        ) : (
                          <Square className="w-4 h-4 text-[#64748b] shrink-0 mt-0.5" />
                        )}
                        <span>
                          <strong className="font-mono text-[#e0a84b] mr-1.5">
                            {q.code}
                          </strong>
                          {q.text[lang]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Live Audit Verdict + Step 05 3 Rebuilt Solutions */}
            <div
              data-testid="fp-worksheet-verdict"
              className={`p-4 rounded-xl border space-y-3 ${
                audit.mistakenlyStruckFacts > 0
                  ? 'bg-[#2a1215] border-[#ef4444]/60'
                  : audit.isCleanFoundation
                    ? 'bg-[#0b2117] border-[#22c55e]/55'
                    : 'bg-[#131d28] border-[#293d50]'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-bold">
                  {audit.mistakenlyStruckFacts > 0 ? (
                    <ShieldAlert className="w-4 h-4 text-[#f87171]" />
                  ) : (
                    <CheckCircle2
                      className={`w-4 h-4 ${
                        audit.isCleanFoundation ? 'text-[#4ade80]' : 'text-[#e0a84b]'
                      }`}
                    />
                  )}
                  <span className="text-[#faf6ee]">
                    {lang === 'zh' ? audit.verdictZh : audit.verdictEn}
                  </span>
                </div>

                {onJumpMegaProject && (
                  <button
                    type="button"
                    data-testid="fp-worksheet-jump"
                    onClick={() => {
                      onJumpMegaProject(preset.linkedMegaId);
                      onClose();
                    }}
                    className="px-3.5 py-1.5 text-xs font-bold bg-[#22c55e] hover:bg-[#16a34a] text-[#051a0d] rounded-md cursor-pointer shrink-0"
                  >
                    {lang === 'zh' ? '去仿真实验台亲自验证 →' : 'Verify in Live Simulation →'}
                  </button>
                )}
              </div>

              {audit.isCleanFoundation && (
                <div className="pt-2 border-t border-[#22c55e]/25 space-y-1.5">
                  <div className="text-[11px] font-mono font-bold text-[#86efac]">
                    {lang === 'zh'
                      ? 'STEP 05 · 只用圈出的真事实，重搭出的 3 种可行解法：'
                      : 'STEP 05 · 3 REBUILT SOLUTIONS USING ONLY VERIFIED FACTS:'}
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                    {preset.sampleSolutions.map((sol, idx) => (
                      <div
                        key={idx}
                        className="p-2.5 rounded-lg bg-[#091711] border border-[#22c55e]/30 text-xs text-[#dcfce7] leading-relaxed"
                      >
                        {sol[lang]}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
