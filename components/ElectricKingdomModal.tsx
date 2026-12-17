'use client';

import React, { useMemo, useState } from 'react';
import {
  ELECTRIC_DISTRICTS,
  ELECTRIC_KINGDOM_CONCEPTS,
  PLAY_MODE_META,
  TIER_META,
} from '@/lib/data/electricKingdomCatalog';
import {
  ALL_1000_CAMPAIGN_LEVELS,
  getDistrictHandcraftedIds,
  getLevelById,
} from '@/lib/data/levels';
import {
  CHESTERTON_FENCE_LEVELS,
  getDistrictFirstPrinciplesDossier,
} from '@/lib/data/firstPrinciples';
import {
  AcademicTier,
  DistrictId,
  Lang,
  LevelScoreRecord,
  ParametricPlayMode,
} from '@/lib/sim/types';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Cpu,
  FileText,
  Search,
  ShieldAlert,
  Sparkles,
  Star,
  X,
  Zap,
} from 'lucide-react';

interface ElectricKingdomModalProps {
  lang: Lang;
  currentLevelId: string;
  scores: Record<string, LevelScoreRecord>;
  onSelectLevel: (levelId: string) => void;
  onClose: () => void;
}

export function ElectricKingdomModal({
  lang,
  currentLevelId,
  scores,
  onSelectLevel,
  onClose,
}: ElectricKingdomModalProps) {
  const currentLvl = getLevelById(currentLevelId);
  const [activeDistrictId, setActiveDistrictId] = useState<DistrictId>(
    currentLvl.districtId ?? 'p00_what_is_electricity'
  );
  const [activeView, setActiveView] = useState<'district' | 'chesterton'>(
    currentLvl.id.startsWith('fp-') ? 'chesterton' : 'district'
  );
  const [showDossier, setShowDossier] = useState(true);
  const [tierFilter, setTierFilter] = useState<'all' | AcademicTier>('all');
  const [modeFilter, setModeFilter] = useState<'all' | ParametricPlayMode>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandAllHandcrafted, setExpandAllHandcrafted] = useState(false);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const chestertonDone = useMemo(
    () =>
      CHESTERTON_FENCE_LEVELS.filter((l) => Boolean(scores[l.id]?.completed))
        .length,
    [scores]
  );

  // Grand 1,000-stage completion counter
  const totalStages = ALL_1000_CAMPAIGN_LEVELS.length;
  const completedTotal = useMemo(
    () =>
      ALL_1000_CAMPAIGN_LEVELS.filter((l) => Boolean(scores[l.id]?.completed))
        .length,
    [scores]
  );
  const masterTotal = useMemo(
    () =>
      ALL_1000_CAMPAIGN_LEVELS.filter(
        (l) => scores[l.id]?.masteryGrade === 'master'
      ).length,
    [scores]
  );
  const totalPct = totalStages
    ? Math.round((completedTotal / totalStages) * 100)
    : 0;

  // Per-district stats (60 parametric + N handcrafted)
  const districtStats = useMemo(() => {
    const map = new Map<
      DistrictId,
      {
        done: number;
        total: number;
        handcraftedIds: string[];
        handcraftedDone: number;
        parametricDone: number;
      }
    >();

    for (const d of ELECTRIC_DISTRICTS) {
      const hIds = getDistrictHandcraftedIds(d.id);
      const hDone = hIds.filter((id) => Boolean(scores[id]?.completed)).length;
      const concepts = ELECTRIC_KINGDOM_CONCEPTS.filter(
        (c) => c.districtId === d.id
      );
      let pDone = 0;
      for (const c of concepts) {
        for (const t of [1, 2, 3, 4] as AcademicTier[]) {
          if (scores[c.tierLevelIds[t]]?.completed) pDone++;
        }
      }
      map.set(d.id, {
        done: hDone + pDone,
        total: hIds.length + concepts.length * 4,
        handcraftedIds: hIds,
        handcraftedDone: hDone,
        parametricDone: pDone,
      });
    }
    return map;
  }, [scores]);

  const activeDistrict =
    ELECTRIC_DISTRICTS.find((d) => d.id === activeDistrictId) ??
    ELECTRIC_DISTRICTS[0];
  const activeStats = districtStats.get(activeDistrict.id)!;

  // Filtered concepts (either inside active district, or global search when query non-empty)
  const visibleConcepts = useMemo(() => {
    const pool = normalizedQuery
      ? ELECTRIC_KINGDOM_CONCEPTS
      : ELECTRIC_KINGDOM_CONCEPTS.filter(
          (c) => c.districtId === activeDistrict.id
        );
    if (!normalizedQuery) return pool;
    return pool.filter((c) => {
      const hay = `${c.id} ${c.name.zh} ${c.name.en} ${c.phenomenon.zh} ${c.phenomenon.en}`.toLowerCase();
      return hay.includes(normalizedQuery);
    });
  }, [activeDistrict.id, normalizedQuery]);

  const visibleHandcrafted = useMemo(() => {
    const ids = normalizedQuery
      ? ELECTRIC_DISTRICTS.flatMap((d) => getDistrictHandcraftedIds(d.id))
      : activeStats.handcraftedIds;
    const levels = ids.map((id) => getLevelById(id));
    if (!normalizedQuery) return levels;
    return levels.filter((l) => {
      const hay = `${l.code} ${l.title.zh} ${l.title.en} ${l.conceptTag.zh} ${l.conceptTag.en}`.toLowerCase();
      return hay.includes(normalizedQuery);
    });
  }, [activeStats.handcraftedIds, normalizedQuery]);

  const displayedHandcrafted = expandAllHandcrafted
    ? visibleHandcrafted
    : visibleHandcrafted.slice(0, 12);

  const visibleTiers: AcademicTier[] =
    tierFilter === 'all' ? [1, 2, 3, 4] : [tierFilter];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label={
        lang === 'zh'
          ? '电力之城 · 1,000 关世界地图'
          : 'Electric City · 1,000-Stage World Map'
      }
      data-testid="electric-kingdom-modal"
    >
      <div className="w-full max-w-6xl h-[90vh] flex flex-col bg-[#0e161f] border border-[#2a3b4c] rounded-xl shadow-2xl overflow-hidden text-[#f3efe6]">
        {/* ==================== HEADER BAR ==================== */}
        <div className="shrink-0 px-5 py-3.5 bg-[#131f2b] border-b border-[#253646] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-[#1c2b3a] border border-[#e0a84b]/50 flex items-center justify-center shrink-0">
              <Zap className="w-5 h-5 text-[#e0a84b]" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-bold text-[#faf6ee] truncate">
                {lang === 'zh'
                  ? '电力之城 · 关于电的一切（1,000 关全景战役）'
                  : 'Electric City · Everything About Electricity (1,000 Stages)'}
              </h2>
              <p className="text-xs text-[#94a3b8] truncate">
                {lang === 'zh'
                  ? '160 关手绘硬核主线（电路/逻辑/CPU/名著）+ 840 关四模式互动实验站（直操 / 排障 / 盲测 / 双约束）'
                  : '160 Handcrafted Campaign Stages + 840 4-Mode Interactive Labs (Direct / Fault / Blind / Dual)'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div
              className="hidden sm:flex px-3 py-1.5 rounded-lg bg-[#1d1607] border border-[#eab308]/45 items-center gap-2"
              data-testid="kingdom-master-count"
            >
              <Award className="w-4 h-4 text-[#fde047]" />
              <div className="text-right">
                <div className="text-[10px] text-[#fde68a] leading-none">
                  {lang === 'zh' ? '原理大师印章' : 'Master Seals'}
                </div>
                <div className="font-mono text-xs font-bold tabular-nums text-[#fef9c3] mt-0.5">
                  {masterTotal}
                </div>
              </div>
            </div>

            <div
              className="px-3 py-1.5 rounded-lg bg-[#0b131b] border border-[#243647] flex items-center gap-2.5"
              data-testid="kingdom-total-progress"
            >
              <Sparkles className="w-4 h-4 text-[#fbbf24]" />
              <div className="text-right">
                <div className="text-[10px] text-[#94a3b8] leading-none">
                  {lang === 'zh' ? '城市点亮进度' : 'City Illumination'}
                </div>
                <div className="font-mono text-xs font-bold tabular-nums text-[#faf6ee] mt-0.5">
                  {completedTotal} / {totalStages}{' '}
                  <span className="text-[#4ade80]">({totalPct}%)</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label={lang === 'zh' ? '关闭电力之城地图' : 'Close Electric City Map'}
              className="p-2 text-[#94a3b8] hover:text-white bg-[#1a2633] border border-[#2d3e50] rounded-lg cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* ==================== TIER FILTER & SEARCH BAR ==================== */}
        <div className="shrink-0 px-5 py-2.5 bg-[#0c141c] border-b border-[#1e2d3b] flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setTierFilter('all')}
              className={`px-2.5 py-1 text-xs font-semibold rounded border cursor-pointer transition-colors ${
                tierFilter === 'all'
                  ? 'bg-[#e0a84b] text-[#0e151b] border-[#e0a84b]'
                  : 'bg-[#15202b] text-[#cbd5e1] border-[#263747] hover:border-[#64748b]'
              }`}
            >
              {lang === 'zh' ? '全部 4 学段' : 'All 4 Tiers'}
            </button>
            {([1, 2, 3, 4] as AcademicTier[]).map((t) => {
              const info = TIER_META[t];
              const active = tierFilter === t;
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTierFilter(t)}
                  data-testid={`kingdom-tier-filter-${t}`}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded border cursor-pointer transition-colors ${
                    active
                      ? `${info.badgeBg} ${info.badgeText} ${info.border} ring-1 ring-white/20`
                      : 'bg-[#15202b] text-[#94a3b8] border-[#263747] hover:text-white'
                  }`}
                >
                  <Star className="w-3 h-3" />
                  <span>
                    {lang === 'zh'
                      ? `${info.schoolZh} · ${info.zh}`
                      : `${info.schoolEn} · T${t}`}
                  </span>
                </button>
              );
            })}

            <div className="w-px h-4 bg-[#263747] mx-1 hidden md:block" />

            {(
              [
                'all',
                'direct_explore',
                'fault_diagnosis',
                'blind_probe',
                'dual_constraint',
              ] as const
            ).map((m) => {
              const active = modeFilter === m;
              const label =
                m === 'all'
                  ? lang === 'zh'
                    ? '全部玩法'
                    : 'All Modes'
                  : lang === 'zh'
                    ? PLAY_MODE_META[m].shortZh
                    : PLAY_MODE_META[m].shortEn;
              return (
                <button
                  key={m}
                  type="button"
                  data-testid={`kingdom-mode-filter-${m}`}
                  onClick={() => setModeFilter(m)}
                  className={`px-2 py-1 text-[11px] font-semibold rounded border cursor-pointer transition-colors ${
                    active
                      ? m === 'all'
                        ? 'bg-[#38bdf8] text-[#091118] border-[#38bdf8]'
                        : `${PLAY_MODE_META[m].badgeCls} ring-1 ring-white/25`
                      : 'bg-[#121c26] text-[#94a3b8] border-[#223242] hover:text-white'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-[#64748b] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                lang === 'zh'
                  ? '搜索 1,000 关（如 欧姆 / 谐振 / 光伏 / 图灵）'
                  : 'Search 1,000 stages (Ohm, RLC, Solar...)'
              }
              data-testid="kingdom-search-input"
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-[#131e29] border border-[#263848] focus:border-[#38bdf8] rounded-md text-[#faf6ee] placeholder-[#64748b] outline-none"
            />
          </div>
        </div>

        {/* ==================== MAIN 2-COLUMN WORLD MAP ==================== */}
        <div className="flex-1 flex min-h-0 overflow-hidden">
          {/* LEFT: CHESTERTON WING + 14 DISTRICTS RAIL */}
          <aside
            className="w-56 sm:w-68 shrink-0 bg-[#0b1219] border-r border-[#1e2d3b] overflow-y-auto p-2.5 space-y-1.5"
            data-testid="kingdom-districts-list"
          >
            {/* First Principles Deconstruction Wing Entry */}
            <button
              type="button"
              data-testid="kingdom-chesterton-tab"
              onClick={() => {
                setSearchQuery('');
                setActiveView('chesterton');
              }}
              className={`w-full text-left px-2.5 py-2.5 rounded-lg border transition-colors cursor-pointer mb-2 ${
                !normalizedQuery && activeView === 'chesterton'
                  ? 'bg-[#2a1d0b] border-[#f59e0b] ring-1 ring-[#f59e0b]/40'
                  : 'bg-[#1a150c] border-[#523912] hover:border-[#f59e0b]'
              }`}
            >
              <div className="flex items-center justify-between gap-1.5">
                <div className="flex items-center gap-1.5 min-w-0">
                  <ShieldAlert className="w-3.5 h-3.5 text-[#fbbf24] shrink-0" />
                  <span className="text-xs font-bold text-[#fef3c7] truncate">
                    {lang === 'zh'
                      ? '切斯特顿栅栏 · 拆解专项'
                      : "Chesterton's Fence Wing"}
                  </span>
                </div>
                <span className="font-mono text-[10px] font-bold tabular-nums text-[#fbbf24] shrink-0">
                  {chestertonDone}/{CHESTERTON_FENCE_LEVELS.length}
                </span>
              </div>
              <div className="text-[10px] text-[#fcd34d]/80 mt-1 leading-snug">
                {lang === 'zh'
                  ? '第一性原理特训 · 删祖母小烤盘、留安全护栏'
                  : 'First Principles · Cut Inertia Tax, Keep Guards'}
              </div>
            </button>

            {ELECTRIC_DISTRICTS.map((d) => {
              const st = districtStats.get(d.id)!;
              const isSelected =
                !normalizedQuery &&
                activeView === 'district' &&
                activeDistrict.id === d.id;
              const pct = st.total ? Math.round((st.done / st.total) * 100) : 0;
              return (
                <button
                  key={d.id}
                  type="button"
                  data-testid={`kingdom-district-${d.id}`}
                  onClick={() => {
                    setSearchQuery('');
                    setActiveView('district');
                    setActiveDistrictId(d.id);
                    setExpandAllHandcrafted(false);
                  }}
                  className={`w-full text-left px-2.5 py-2 rounded-lg border transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#172534] border-[#e0a84b]/70'
                      : 'bg-[#101922] border-[#1c2a37] hover:border-[#32475c]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span
                        className="px-1.5 py-0.5 text-[10px] font-mono font-bold rounded text-[#091118] shrink-0"
                        style={{ backgroundColor: d.accentHex }}
                      >
                        {d.code}
                      </span>
                      <span className="text-xs font-bold text-[#faf6ee] truncate">
                        {d.name[lang]}
                      </span>
                    </div>
                    <span className="font-mono text-[10px] tabular-nums text-[#94a3b8] shrink-0">
                      {st.done}/{st.total}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-[#7c8ea3] mt-1">
                    <span className="truncate">
                      {d.street[lang]} · {d.guideName[lang]}
                    </span>
                    <span className="font-mono text-[#4ade80]">{pct}%</span>
                  </div>
                  <div className="mt-1.5 h-1 rounded-full bg-[#1b2936] overflow-hidden">
                    <div
                      className="h-full transition-all duration-300"
                      style={{
                        width: `${Math.max(pct, st.done > 0 ? 4 : 0)}%`,
                        backgroundColor: d.accentHex,
                      }}
                    />
                  </div>
                </button>
              );
            })}
          </aside>

          {/* RIGHT: CHESTERTON WING OR DISTRICT CONCEPTS + ONE-PAGE DOSSIER */}
          <main className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5">
            {!normalizedQuery && activeView === 'chesterton' ? (
              <section
                data-testid="chesterton-wing-panel"
                className="space-y-4"
              >
                <div className="p-4 rounded-xl bg-[#1b160c] border border-[#f59e0b]/50 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <ShieldAlert className="w-5 h-5 text-[#fbbf24]" />
                      <h3 className="text-base sm:text-lg font-bold text-[#fef3c7]">
                        {lang === 'zh'
                          ? '切斯特顿栅栏 vs 祖母小烤盘 · 第一性原理拆解专项'
                          : "Chesterton's Fence vs. Grandma's Roasting Pan Labs"}
                      </h3>
                    </div>
                    <span className="font-mono text-xs font-bold text-[#fbbf24]">
                      {chestertonDone} / {CHESTERTON_FENCE_LEVELS.length}
                    </span>
                  </div>
                  <p className="text-xs text-[#fde68a]/90 leading-relaxed">
                    {lang === 'zh'
                      ? '拆旧电路前先查清每个元件的初衷：删掉毫无意义的「祖母小烤盘」（历史冗余、惯性税、空转功耗），但绝不能误删「切斯特顿栅栏」（防浪涌限流、防反接保护、不可省的核心逻辑）！以下 6 关全部运行真实 SPICE 故障压力测试与布尔真值表校验。'
                      : "Before dismantling a legacy circuit, verify why each part exists: strip out pointless 'Grandma's Roasting Pans' (inertia tax & dummy loads) while preserving true 'Chesterton's Fences' (surge limiters, reverse-polarity guards, minimal logic). All 6 labs run live fault stress tests."}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {CHESTERTON_FENCE_LEVELS.map((lvl) => {
                    const rec = scores[lvl.id];
                    const done = Boolean(rec?.completed);
                    const isCurrent = lvl.id === currentLevelId;
                    return (
                      <button
                        key={lvl.id}
                        type="button"
                        data-testid={`chesterton-stage-${lvl.id}`}
                        onClick={() => {
                          onSelectLevel(lvl.id);
                          onClose();
                        }}
                        className={`text-left p-4 rounded-xl border transition-all cursor-pointer flex flex-col justify-between gap-3 ${
                          isCurrent
                            ? 'bg-[#251d0e] border-[#fbbf24] ring-1 ring-[#fbbf24]/50'
                            : done
                              ? 'bg-[#0d2418] border-[#22c55e]/55 hover:border-[#22c55e]'
                              : 'bg-[#121c27] border-[#283a4d] hover:border-[#f59e0b]'
                        }`}
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="px-2 py-0.5 text-[10px] font-mono font-bold rounded bg-[#3b2908] text-[#fde047] border border-[#eab308]/45">
                              {lvl.code} ·{' '}
                              {lvl.engine === 'analog'
                                ? lang === 'zh'
                                  ? 'MNA 压力仿真'
                                  : 'MNA Stress Sim'
                                : lang === 'zh'
                                  ? '数字真值表'
                                  : 'Truth Table Sim'}
                            </span>
                            <div className="flex items-center gap-1.5">
                              {rec?.feynmanPassed && (
                                <span className="px-1.5 py-0.5 text-[10px] font-bold rounded bg-[#0c2e1c] text-[#4ade80] border border-[#22c55e]/50">
                                  {lang === 'zh' ? '费曼已验真' : 'Feynman ✓'}
                                </span>
                              )}
                              {done && (
                                <CheckCircle2 className="w-4 h-4 text-[#4ade80] shrink-0" />
                              )}
                            </div>
                          </div>
                          <h4 className="text-sm font-bold text-[#faf6ee]">
                            {lvl.title[lang]}
                          </h4>
                          <p className="text-xs text-[#94a3b8] leading-relaxed">
                            {lvl.subtitle[lang]}
                          </p>
                        </div>

                        <div className="flex items-center justify-between text-[11px] pt-2 border-t border-[#1e2d3b]">
                          <span className="text-[#fbbf24] font-medium truncate">
                            {lvl.conceptTag[lang]}
                          </span>
                          <span className="font-mono text-[#7dd3fc] shrink-0 ml-2">
                            {lang === 'zh' ? '进入拆解 →' : 'Inspect →'}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            ) : (
              <>
            {/* Active District Hero Header (when not searching globally) */}
            {!normalizedQuery ? (
              <>
              <div
                className="p-4 rounded-xl bg-[#131f2b] border border-[#253647] flex flex-wrap items-center justify-between gap-4"
                style={{ borderLeftWidth: 4, borderLeftColor: activeDistrict.accentHex }}
              >
                <div className="space-y-1 max-w-2xl">
                  <div className="flex items-center gap-2">
                    <span
                      className="px-2 py-0.5 text-[11px] font-mono font-bold rounded text-[#091118]"
                      style={{ backgroundColor: activeDistrict.accentHex }}
                    >
                      {activeDistrict.code} · {activeDistrict.street[lang]}
                    </span>
                    <span className="text-xs text-[#94a3b8]">
                      {lang === 'zh'
                        ? `街区引导员：${activeDistrict.guideName.zh}`
                        : `Guide: ${activeDistrict.guideName.en}`}
                    </span>
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-[#faf6ee]">
                    {activeDistrict.name[lang]}
                  </h3>
                  <p className="text-xs text-[#cbd5e1] leading-relaxed">
                    {activeDistrict.summary[lang]}
                  </p>
                </div>

                <div className="text-right font-mono tabular-nums">
                  <div className="text-lg font-bold text-[#faf6ee]">
                    {activeStats.done} / {activeStats.total}
                  </div>
                  <div className="text-[11px] text-[#94a3b8]">
                    {lang === 'zh'
                      ? `60 关四学段实验${
                          activeStats.handcraftedIds.length > 0
                            ? ` + ${activeStats.handcraftedIds.length} 关手绘实验室`
                            : ''
                        }`
                      : `60 Tiered Labs${
                          activeStats.handcraftedIds.length > 0
                            ? ` + ${activeStats.handcraftedIds.length} Handcrafted`
                            : ''
                        }`}
                  </div>
                </div>
              </div>

              {/* One-Page First Principles District Dossier */}
              {(() => {
                const dossier = getDistrictFirstPrinciplesDossier(
                  activeDistrict.id
                );
                return (
                  <div
                    data-testid="district-fp-dossier"
                    className="rounded-xl bg-[#0c1620] border border-[#253d52] overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setShowDossier((v) => !v)}
                      aria-expanded={showDossier}
                      className="w-full px-4 py-2.5 flex items-center justify-between gap-2 bg-[#11202e] hover:bg-[#152839] transition-colors cursor-pointer text-left"
                    >
                      <span className="inline-flex items-center gap-2 text-xs font-bold text-[#7dd3fc]">
                        <FileText className="w-3.5 h-3.5 text-[#38bdf8] shrink-0" />
                        <span>
                          {lang === 'zh'
                            ? '一页纸第一性拆题档案 · 先看墙上的孔，再核实事实'
                            : 'One-Page First Principles Dossier · True Goal & Ground Truth'}
                        </span>
                      </span>
                      {showDossier ? (
                        <ChevronUp className="w-4 h-4 text-[#94a3b8] shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-[#94a3b8] shrink-0" />
                      )}
                    </button>

                    {showDossier && (
                      <div className="p-3.5 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                        <div className="space-y-2">
                          <div className="p-2.5 rounded-lg bg-[#0b131b] border border-[#1f3447]">
                            <div className="text-[11px] font-bold text-[#38bdf8] mb-1">
                              {lang === 'zh'
                                ? '① 真目标（墙上的孔，不含方案词）'
                                : '1. True Goal (Hole in the Wall)'}
                            </div>
                            <p className="text-[#e2e8f0] leading-relaxed">
                              {dossier.trueGoal[lang]}
                            </p>
                          </div>

                          <div className="p-2.5 rounded-lg bg-[#0b131b] border border-[#1f3447]">
                            <div className="text-[11px] font-bold text-[#4ade80] mb-1">
                              {lang === 'zh'
                                ? '② 亲自核实的底层事实底座'
                                : '2. Verified Ground-Truth Facts'}
                            </div>
                            <ul className="space-y-1 text-[#cbd5e1] leading-relaxed list-disc pl-4">
                              {dossier.verifiedFacts.map((f, i) => (
                                <li key={i}>{f[lang]}</li>
                              ))}
                            </ul>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <div className="p-2.5 rounded-lg bg-[#1a1309] border border-[#523912]">
                            <div className="text-[11px] font-bold text-[#fbbf24] flex items-center gap-1 mb-1">
                              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                              <span>
                                {lang === 'zh'
                                  ? '③ 警惕隐形抄作业假设（先划掉再动手）'
                                  : '3. Watch Out for Hidden Assumptions'}
                              </span>
                            </div>
                            <ul className="space-y-1 text-[#fde68a]/90 leading-relaxed list-disc pl-4">
                              {dossier.commonMyths.map((m, i) => (
                                <li key={i}>{m[lang]}</li>
                              ))}
                            </ul>
                          </div>

                          <div className="p-2.5 rounded-lg bg-[#1a0f12] border border-[#5c202a]">
                            <div className="text-[11px] font-bold text-[#fda4af] flex items-center gap-1 mb-1">
                              <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                              <span>
                                {lang === 'zh'
                                  ? '④ 本区切斯特顿护栏（先查初衷再拆）'
                                  : "4. District Chesterton's Fence"}
                              </span>
                            </div>
                            <p className="text-[#fecdd3]/90 leading-relaxed">
                              {dossier.chestertonFence[lang]}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })()}
              </>
            ) : (
              <div className="text-xs text-[#94a3b8] flex items-center justify-between">
                <span>
                  {lang === 'zh'
                    ? `全城搜索「${searchQuery}」：命中 ${visibleConcepts.length} 个概念（${visibleConcepts.length * visibleTiers.length} 关）+ ${visibleHandcrafted.length} 个手绘关卡`
                    : `Citywide search "${searchQuery}": ${visibleConcepts.length} concepts + ${visibleHandcrafted.length} handcrafted stages`}
                </span>
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="text-[#38bdf8] hover:underline cursor-pointer"
                >
                  {lang === 'zh' ? '清除搜索' : 'Clear'}
                </button>
              </div>
            )}

            {/* Signature Handcrafted Circuit / Digital / Micro / CPU Labs Strip */}
            {visibleHandcrafted.length > 0 && (
              <section className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#e0a84b] flex items-center gap-1.5">
                    <Cpu className="w-3.5 h-3.5" />
                    <span>
                      {lang === 'zh'
                        ? `本街区经典手绘实验室（${visibleHandcrafted.length} 关 · 自由直达）`
                        : `Signature Handcrafted Labs (${visibleHandcrafted.length})`}
                    </span>
                  </h4>
                  {visibleHandcrafted.length > 12 && (
                    <button
                      type="button"
                      onClick={() => setExpandAllHandcrafted((v) => !v)}
                      className="text-xs text-[#38bdf8] hover:underline cursor-pointer"
                    >
                      {expandAllHandcrafted
                        ? lang === 'zh'
                          ? '收起'
                          : 'Show Less'
                        : lang === 'zh'
                          ? `展开全部 ${visibleHandcrafted.length} 关`
                          : `Show All ${visibleHandcrafted.length}`}
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
                  {displayedHandcrafted.map((lvl) => {
                    const done = Boolean(scores[lvl.id]?.completed);
                    const isCurrent = lvl.id === currentLevelId;
                    return (
                      <button
                        key={lvl.id}
                        type="button"
                        onClick={() => {
                          onSelectLevel(lvl.id);
                          onClose();
                        }}
                        className={`text-left px-2.5 py-2 rounded-lg border transition-colors cursor-pointer ${
                          isCurrent
                            ? 'bg-[#213244] border-[#e0a84b]'
                            : done
                              ? 'bg-[#0c2317] border-[#22c55e]/45 hover:border-[#22c55e]'
                              : 'bg-[#121c27] border-[#243546] hover:border-[#38bdf8]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-mono text-[10px] font-bold text-[#e0a84b]">
                            {lvl.code}
                          </span>
                          {done && (
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#4ade80] shrink-0" />
                          )}
                        </div>
                        <div className="text-xs font-semibold text-[#faf6ee] truncate mt-0.5">
                          {lvl.title[lang]}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            )}

            {/* 15 Concept Cards × 4 Independent Academic Tier Stars */}
            <section className="space-y-2.5">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#38bdf8] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>
                  {lang === 'zh'
                    ? `四学段独立选星实验站（${visibleConcepts.length} 个核心概念 × ${visibleTiers.length} 颗星 · 全开放无锁链）`
                    : `4-Tier Concept Stations (${visibleConcepts.length} concepts · Free Selection)`}
                </span>
              </h4>

              {visibleConcepts.length === 0 ? (
                <div className="py-10 text-center text-xs text-[#64748b] bg-[#101822] border border-[#1e2d3b] rounded-lg">
                  {lang === 'zh'
                    ? '未找到匹配的概念关卡，请尝试其他关键词。'
                    : 'No matching concepts found.'}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                  {visibleConcepts.map((concept, idx) => {
                    const clearedStars = ([1, 2, 3, 4] as AcademicTier[]).filter(
                      (t) => Boolean(scores[concept.tierLevelIds[t]]?.completed)
                    ).length;

                    return (
                      <div
                        key={concept.id}
                        className="p-3.5 rounded-xl bg-[#121c27] border border-[#233446] hover:border-[#354d66] transition-colors flex flex-col justify-between gap-3"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-[10px] text-[#7c8ea3]">
                              #{String(idx + 1).padStart(2, '0')} · {concept.id.toUpperCase()}
                            </span>
                            <span className="font-mono text-[11px] font-bold text-[#fbbf24]">
                              ★ {clearedStars}/4
                            </span>
                          </div>
                          <h5 className="text-sm font-bold text-[#faf6ee] mt-1">
                            {concept.name[lang]}
                          </h5>
                          <p className="text-[11px] text-[#94a3b8] leading-snug mt-1">
                            {concept.phenomenon[lang]}
                          </p>
                        </div>

                        {/* 4 Independent Clickable Academic Tier Stars with Play Mode Tags */}
                        <div className="grid grid-cols-2 gap-1.5 pt-1">
                          {visibleTiers
                            .filter(
                              (t) =>
                                modeFilter === 'all' ||
                                concept.tierModes[t] === modeFilter
                            )
                            .map((t) => {
                              const lvlId = concept.tierLevelIds[t];
                              const info = TIER_META[t];
                              const modeInfo = PLAY_MODE_META[concept.tierModes[t]];
                              const done = Boolean(scores[lvlId]?.completed);
                              const isCurrent = currentLevelId === lvlId;
                              return (
                                <button
                                  key={t}
                                  type="button"
                                  data-testid={`kingdom-star-${lvlId}`}
                                  onClick={() => {
                                    onSelectLevel(lvlId);
                                    onClose();
                                  }}
                                  className={`flex items-center justify-between gap-1 px-2 py-1.5 rounded-md border text-[11px] font-semibold transition-all cursor-pointer ${
                                    isCurrent
                                      ? 'bg-[#2a3b4e] border-[#e0a84b] text-white'
                                      : done
                                        ? 'bg-[#0c2618] border-[#22c55e]/70 text-[#86efac]'
                                        : `${info.badgeBg} ${info.border} ${info.badgeText} hover:brightness-125`
                                  }`}
                                >
                                  <span className="inline-flex items-center gap-1 truncate">
                                    <Star
                                      className={`w-3 h-3 shrink-0 ${
                                        done ? 'fill-[#fbbf24] text-[#fbbf24]' : ''
                                      }`}
                                    />
                                    <span className="truncate">
                                      {lang === 'zh'
                                        ? `${info.schoolZh}`
                                        : `T${t}`}
                                    </span>
                                  </span>
                                  <span className="inline-flex items-center gap-1 shrink-0">
                                    <span className="text-[9px] font-mono opacity-85">
                                      {lang === 'zh'
                                        ? modeInfo.shortZh
                                        : modeInfo.shortEn}
                                    </span>
                                    {done && (
                                      <CheckCircle2 className="w-3 h-3 text-[#4ade80] shrink-0" />
                                    )}
                                  </span>
                                </button>
                              );
                            })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
              </>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
