'use client';

import React, { useMemo, useState } from 'react';
import Image from 'next/image';
import electricityPanoramaImg from '@/public/assets/aistudio/image_005202a5.png';
import {
  ALL_ATLAS_NODES,
  AtlasLeafNode,
  ELECTRICITY_ATLAS,
  ElectricityDomainId,
} from '@/lib/data/electricityAtlas';
import { Lang, LevelScoreRecord } from '@/lib/sim/types';
import {
  ArrowRight,
  CheckCircle2,
  Cpu,
  Image as ImageIcon,
  Network,
  Search,
  X,
  Zap,
} from 'lucide-react';

interface ElectricityAtlasModalProps {
  lang: Lang;
  scores: Record<string, LevelScoreRecord>;
  onSelectLevel: (levelId: string) => void;
  onClose: () => void;
}

export function ElectricityAtlasModal({
  lang,
  scores,
  onSelectLevel,
  onClose,
}: ElectricityAtlasModalProps) {
  const [viewMode, setViewMode] = useState<'interactive' | 'diagram'>('interactive');
  const [domainFilter, setDomainFilter] = useState<'all' | ElectricityDomainId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedNodeId, setSelectedNodeId] = useState<string>(ALL_ATLAS_NODES[0].id);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredDomains = useMemo(() => {
    return ELECTRICITY_ATLAS.filter(
      (d) => domainFilter === 'all' || d.id === domainFilter
    )
      .map((domain) => {
        const groups = domain.groups
          .map((group) => {
            const items = group.items.filter((item) => {
              if (!normalizedQuery) return true;
              const hay = [
                domain.title.zh,
                domain.title.en,
                group.title.zh,
                group.title.en,
                item.title.zh,
                item.title.en,
                item.subtitle.zh,
                item.subtitle.en,
                item.formula,
                item.principle.zh,
                item.principle.en,
                item.applications.zh,
                item.applications.en,
              ]
                .join(' ')
                .toLowerCase();
              return hay.includes(normalizedQuery);
            });
            return { ...group, items };
          })
          .filter((g) => g.items.length > 0);
        return { ...domain, groups };
      })
      .filter((d) => d.groups.length > 0);
  }, [domainFilter, normalizedQuery]);

  const visibleNodes = useMemo(
    () =>
      filteredDomains.flatMap((d) => d.groups.flatMap((g) => g.items)),
    [filteredDomains]
  );

  const activeNode: AtlasLeafNode = useMemo(() => {
    const exact = ALL_ATLAS_NODES.find((n) => n.id === selectedNodeId);
    if (exact && visibleNodes.some((n) => n.id === exact.id)) return exact;
    return visibleNodes[0] ?? ALL_ATLAS_NODES[0];
  }, [selectedNodeId, visibleNodes]);

  const activeDomain = useMemo(
    () =>
      ELECTRICITY_ATLAS.find((d) => d.id === activeNode.domainId) ??
      ELECTRICITY_ATLAS[0],
    [activeNode]
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'zh' ? '关于电的一切 · 电磁全景图谱' : 'Everything About Electricity Atlas'}
      data-testid="electricity-atlas-modal"
    >
      <div className="w-full max-w-6xl h-[90vh] flex flex-col bg-[#111820] border border-[#2a3947] rounded-xl shadow-2xl overflow-hidden">
        {/* Top Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 bg-[#162029] border-b border-[#263544] shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-[#1d2b38] border border-[#e0a84b]/40 flex items-center justify-center shrink-0">
              <Zap className="w-5 h-5 text-[#e0a84b]" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-bold text-[#faf6ee] truncate">
                {lang === 'zh'
                  ? '关于电的一切 · 电与电磁全景图谱'
                  : 'Everything About Electricity · Interactive Panorama'}
              </h2>
              <p className="text-xs text-[#94a3b8] truncate">
                {lang === 'zh'
                  ? `从原子与电子出发 · 5 大层级 · ${ALL_ATLAS_NODES.length} 个工程节点 · 直通实操实验台`
                  : `Starting from Atoms & Electrons · 5 Pillars · ${ALL_ATLAS_NODES.length} Engineering Nodes · Playable Labs`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Segmented Mode Switch: Interactive Atlas vs Original Mindmap */}
            <div className="flex items-center gap-1 p-1 bg-[#0e151c] border border-[#263544] rounded-lg">
              <button
                type="button"
                data-testid="atlas-mode-interactive"
                onClick={() => setViewMode('interactive')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  viewMode === 'interactive'
                    ? 'bg-[#e0a84b] text-[#11161b] font-semibold'
                    : 'text-[#cbd5e1] hover:text-white'
                }`}
              >
                <Network className="w-3.5 h-3.5" />
                <span>{lang === 'zh' ? '交互知识图谱' : 'Interactive Atlas'}</span>
              </button>
              <button
                type="button"
                data-testid="atlas-mode-diagram"
                onClick={() => setViewMode('diagram')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  viewMode === 'diagram'
                    ? 'bg-[#e0a84b] text-[#11161b] font-semibold'
                    : 'text-[#cbd5e1] hover:text-white'
                }`}
              >
                <ImageIcon className="w-3.5 h-3.5" />
                <span>{lang === 'zh' ? '原图全景对照' : 'Reference Mindmap'}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label={lang === 'zh' ? '关闭电磁全景图谱' : 'Close Electricity Atlas'}
              className="p-2 text-[#94a3b8] hover:text-white bg-[#1b2630] rounded-lg cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Interactive Mode vs Reference Diagram Mode */}
        {viewMode === 'diagram' ? (
          <div className="flex-1 flex flex-col min-h-0 bg-[#0d141b] p-5 gap-4 overflow-y-auto">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-[#cbd5e1]">
                {lang === 'zh'
                  ? '高清全景总览图：涵盖一、电磁与电路 · 二、电能与电力 · 三、电机与驱动 · 四、电子与半导体全部体系'
                  : 'Complete panoramic mindmap covering EM & Circuits, Power Systems, Motors & Drives, and Semiconductors'}
              </div>
              <button
                type="button"
                onClick={() => {
                  onSelectLevel('14-01');
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold bg-[#22c55e] hover:bg-[#4ade80] text-[#0b130e] rounded-md cursor-pointer whitespace-nowrap"
              >
                <Zap className="w-3.5 h-3.5" />
                <span>
                  {lang === 'zh' ? '进入第 14 篇：电与电磁实操关' : 'Launch Ch. 14 Electricity Labs'}
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div
              className="flex-1 min-h-[420px] rounded-xl bg-[#f8fafc] border border-[#2a3947] p-3 flex items-center justify-center overflow-auto"
              data-testid="atlas-reference-image-wrap"
            >
              <Image
                src={electricityPanoramaImg}
                alt={
                  lang === 'zh'
                    ? '电与电磁完整知识架构思维导图：电磁学与电路理论、电能形态与电力系统、电机与电磁驱动、电子器件与半导体技术'
                    : 'Complete Electricity & Electromagnetism Knowledge Mindmap'
                }
                referrerPolicy="no-referrer"
                className="w-full h-auto max-w-[1360px] object-contain rounded"
                priority
              />
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col min-h-0">
            {/* Filter & Search Bar */}
            <div className="px-6 py-3 bg-[#0f161d] border-b border-[#22303d] flex flex-wrap items-center gap-2 shrink-0">
              <div className="relative flex-1 min-w-[200px] max-w-xs">
                <Search className="w-3.5 h-3.5 text-[#64748b] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  data-testid="atlas-search"
                  placeholder={
                    lang === 'zh'
                      ? '搜索概念/器件 (如 HVDC、三相、BLDC、SiC、IGBT)'
                      : 'Search topic or device (e.g. HVDC, BLDC, SiC, IGBT)'
                  }
                  aria-label={lang === 'zh' ? '搜索电磁全景节点' : 'Search Electricity Atlas'}
                  className="w-full pl-8 pr-2.5 py-1.5 text-xs bg-[#141d25] border border-[#263544] focus:border-[#e0a84b] rounded text-[#f3efe6] placeholder:text-[#64748b] focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  data-testid="atlas-filter-all"
                  onClick={() => setDomainFilter('all')}
                  className={`px-2.5 py-1 text-xs font-medium rounded border transition-colors cursor-pointer whitespace-nowrap ${
                    domainFilter === 'all'
                      ? 'bg-[#e0a84b] border-[#e0a84b] text-[#11161b] font-semibold'
                      : 'bg-[#162029] border-[#263544] text-[#cbd5e1] hover:border-[#64748b]'
                  }`}
                >
                  {lang === 'zh' ? `全领域 (${ALL_ATLAS_NODES.length})` : `All (${ALL_ATLAS_NODES.length})`}
                </button>
                {ELECTRICITY_ATLAS.map((dom) => {
                  const active = domainFilter === dom.id;
                  return (
                    <button
                      key={dom.id}
                      type="button"
                      data-testid={`atlas-filter-${dom.id}`}
                      onClick={() => setDomainFilter(dom.id)}
                      className={`px-2.5 py-1 text-xs font-medium rounded border transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-[#1e2c38] text-[#faf6ee] font-semibold'
                          : 'bg-[#162029] border-[#263544] text-[#cbd5e1] hover:border-[#64748b]'
                      }`}
                      style={
                        active
                          ? { borderColor: dom.accentHex, color: '#faf6ee' }
                          : undefined
                      }
                    >
                      {dom.indexLabel[lang]}
                    </button>
                  );
                })}
              </div>

              <div className="ml-auto hidden xl:flex items-center gap-2 text-xs text-[#94a3b8]">
                <span className="font-mono tabular-nums">
                  {visibleNodes.length} / {ALL_ATLAS_NODES.length}
                </span>
                <span>{lang === 'zh' ? '个知识节点' : 'nodes'}</span>
              </div>
            </div>

            {/* Two-Zone Split: Interactive Tree (Left 7 cols) + Engineer Detail Deck (Right 5 cols) */}
            <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-0 overflow-hidden">
              {/* Left Pane: Structured 4-Pillar Taxonomy Tree */}
              <div className="lg:col-span-7 overflow-y-auto p-5 space-y-5 border-b lg:border-b-0 lg:border-r border-[#22303d]">
                {filteredDomains.length === 0 ? (
                  <div className="py-14 text-center space-y-3 bg-[#0f161d] border border-[#22303d] rounded-xl">
                    <p className="text-sm text-[#cbd5e1]">
                      {lang === 'zh'
                        ? `未找到与「${searchQuery}」匹配的电学知识节点`
                        : `No nodes matched "${searchQuery}"`}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setDomainFilter('all');
                      }}
                      className="px-3.5 py-1.5 text-xs font-semibold bg-[#e0a84b] hover:bg-[#ebb75d] text-[#11161b] rounded-md cursor-pointer"
                    >
                      {lang === 'zh' ? '重置筛选' : 'Reset Filters'}
                    </button>
                  </div>
                ) : (
                  filteredDomains.map((dom) => (
                    <section key={dom.id} className="space-y-3">
                      {/* Domain Header */}
                      <div className="flex flex-wrap items-baseline justify-between gap-2 pb-1.5 border-b border-[#243342]">
                        <h3 className={`text-sm font-bold ${dom.textClass}`}>
                          {dom.title[lang]}
                        </h3>
                        <span className="text-[11px] text-[#94a3b8]">
                          {dom.subtitle[lang]}
                        </span>
                      </div>

                      {/* Groups inside Domain */}
                      <div className="space-y-3">
                        {dom.groups.map((grp) => (
                          <div key={grp.id} className="space-y-2">
                            <div className="flex flex-wrap items-baseline gap-2 text-xs">
                              <span className="font-semibold text-[#e2e8f0]">
                                {grp.title[lang]}
                              </span>
                              <span className="text-[#64748b]" aria-hidden="true">·</span>
                              <span className="text-[11px] text-[#94a3b8]">
                                {grp.summary[lang]}
                              </span>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              {grp.items.map((item) => {
                                const isSelected = activeNode.id === item.id;
                                return (
                                  <button
                                    key={item.id}
                                    type="button"
                                    data-testid={`atlas-node-${item.id}`}
                                    onClick={() => setSelectedNodeId(item.id)}
                                    className={`text-left p-3 rounded-lg border transition-colors cursor-pointer space-y-1 ${
                                      isSelected
                                        ? `${dom.softBgClass} ${dom.borderClass} ring-1 ring-white/15`
                                        : 'bg-[#151f28] border-[#243342] hover:border-[#4b6278]'
                                    }`}
                                  >
                                    <div className="flex items-center justify-between gap-2">
                                      <span className="text-xs font-bold text-[#faf6ee] leading-snug">
                                        {item.title[lang]}
                                      </span>
                                      <span className="text-[10px] font-mono tabular-nums text-[#94a3b8] shrink-0">
                                        {item.relatedLevels.length} {lang === 'zh' ? '关' : 'lab'}
                                      </span>
                                    </div>
                                    <p className="text-[11px] text-[#94a3b8] line-clamp-1">
                                      {item.subtitle[lang]}
                                    </p>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        ))}
                      </div>
                    </section>
                  ))
                )}
              </div>

              {/* Right Pane: Active Node Engineer Detail Deck */}
              <aside
                className="lg:col-span-5 overflow-y-auto p-6 bg-[#0e151c] flex flex-col justify-between gap-5"
                data-testid="atlas-detail-panel"
              >
                <div className="space-y-4">
                  {/* Breadcrumb Metadata (Clean unboxed text) */}
                  <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#94a3b8]">
                    <span className={activeDomain.textClass}>
                      {activeDomain.indexLabel[lang]}
                    </span>
                    <span aria-hidden="true">/</span>
                    <span>{activeNode.groupTitle[lang]}</span>
                  </div>

                  {/* Title & Subtitle */}
                  <div className="space-y-1">
                    <h3
                      className="text-lg font-bold text-[#faf6ee] leading-snug"
                      data-testid="atlas-detail-title"
                    >
                      {activeNode.title[lang]}
                    </h3>
                    <p className="text-xs text-[#94a3b8]">
                      {activeNode.subtitle[lang]}
                    </p>
                  </div>

                  {/* Core Formula Block */}
                  <div className="p-3.5 rounded-lg bg-[#0a1016] border border-[#243445] font-mono text-xs text-[#e0a84b] leading-relaxed break-words">
                    {activeNode.formula}
                  </div>

                  {/* Physics / Engineering Principle */}
                  <div className="space-y-1.5">
                    <div className="text-xs font-semibold text-[#e2e8f0]">
                      {lang === 'zh' ? '核心机理与物理本质' : 'Core Physics & Mechanism'}
                    </div>
                    <p className="text-xs text-[#cbd5e1] leading-relaxed">
                      {activeNode.principle[lang]}
                    </p>
                  </div>

                  {/* Real-world Applications */}
                  <div className="space-y-1.5 pt-2 border-t border-[#1e2c3a]">
                    <div className="text-xs font-semibold text-[#e2e8f0]">
                      {lang === 'zh' ? '典型工程应用' : 'Real-World Engineering Applications'}
                    </div>
                    <p className="text-xs text-[#94a3b8] leading-relaxed">
                      {activeNode.applications[lang]}
                    </p>
                  </div>

                  {/* Quantitative Reference Spec */}
                  <div className="space-y-1 pt-2 border-t border-[#1e2c3a]">
                    <div className="text-xs font-semibold text-[#e2e8f0]">
                      {lang === 'zh' ? '关键工程量级与指标' : 'Key Engineering Benchmarks'}
                    </div>
                    <p className="text-xs font-mono tabular-nums text-[#7dd3fc]">
                      {activeNode.keyMetrics[lang]}
                    </p>
                  </div>

                  {/* Playable Labs Mapped Directly to This Node */}
                  <div className="space-y-2.5 pt-3 border-t border-[#1e2c3a]">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#faf6ee]">
                        {lang === 'zh' ? '配套实操实验关卡' : 'Interactive Playable Labs'}
                      </span>
                      <span className="text-[11px] text-[#94a3b8]">
                        {lang === 'zh' ? '点击立即进入实验台' : 'Click to launch lab'}
                      </span>
                    </div>
                    <div className="space-y-2">
                      {activeNode.relatedLevels.map((rel) => {
                        const cleared = Boolean(scores[rel.id]?.completed);
                        return (
                          <button
                            key={rel.id}
                            type="button"
                            data-testid={`atlas-launch-${rel.id}`}
                            onClick={() => {
                              onSelectLevel(rel.id);
                              onClose();
                            }}
                            className="w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-lg bg-[#16222d] hover:bg-[#1e3040] border border-[#2a3f52] hover:border-[#e0a84b] text-left transition-colors cursor-pointer"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <Cpu className="w-3.5 h-3.5 text-[#e0a84b] shrink-0" />
                              <span className="text-xs font-semibold text-[#f3efe6] truncate">
                                {rel.label[lang]}
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              {cleared && (
                                <CheckCircle2 className="w-3.5 h-3.5 text-[#22c55e]" />
                              )}
                              <ArrowRight className="w-3.5 h-3.5 text-[#94a3b8]" />
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Bottom Quick Jump to Chapter 0 (Atoms) & Chapter 14 (Power Grid) */}
                <div className="pt-3 border-t border-[#1e2c3a] flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    data-testid="atlas-launch-ch0"
                    onClick={() => {
                      onSelectLevel('0-01');
                      onClose();
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#22c55e] hover:bg-[#4ade80] text-[#08150d] rounded-md cursor-pointer whitespace-nowrap"
                  >
                    <span>{lang === 'zh' ? '从 0-01 原子出发' : 'Start 0-01 Atoms'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    data-testid="atlas-launch-ch14"
                    onClick={() => {
                      onSelectLevel('14-01');
                      onClose();
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#1c2c3c] hover:bg-[#273d52] text-[#e2e8f0] border border-[#38bdf8]/40 rounded-md cursor-pointer whitespace-nowrap"
                  >
                    <span>{lang === 'zh' ? '第 14 篇强电实战' : 'Ch. 14 Power Labs'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </aside>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
