'use client';

import React, { useMemo, useState } from 'react';
import { compileCustomIc } from '@/lib/sim/digitalSolver';
import { soundFx } from '@/lib/sim/soundFx';
import {
  AnalogComponent,
  CircuitBlueprintPayload,
  CircuitWire,
  CustomIcDef,
  DigitalComponent,
  Lang,
} from '@/lib/sim/types';
import {
  Check,
  Copy,
  Cpu,
  Download,
  PackagePlus,
  Share2,
  Trash2,
  Upload,
  X,
} from 'lucide-react';

const IC_COLORS = [
  '#38bdf8',
  '#f59e0b',
  '#22c55e',
  '#a855f7',
  '#f43f5e',
  '#14b8a6',
];

interface CustomIcPackagerModalProps {
  lang: Lang;
  digitalComponents: DigitalComponent[];
  digitalWires: CircuitWire[];
  customIcs: Record<string, CustomIcDef>;
  defaultName?: string;
  onSaveIc: (ic: CustomIcDef) => void;
  onSelectIcToPlace: (icId: string) => void;
  onDeleteIc: (icId: string) => void;
  onClose: () => void;
}

export function CustomIcPackagerModal({
  lang,
  digitalComponents,
  digitalWires,
  customIcs,
  defaultName = 'MY_IC',
  onSaveIc,
  onSelectIcToPlace,
  onDeleteIc,
  onClose,
}: CustomIcPackagerModalProps) {
  const [name, setName] = useState(defaultName);
  const [color, setColor] = useState(IC_COLORS[0]);

  const compileResult = useMemo(
    () =>
      compileCustomIc({
        name,
        color,
        components: digitalComponents,
        wires: digitalWires,
        customIcMap: customIcs,
      }),
    [name, color, digitalComponents, digitalWires, customIcs]
  );

  const savedList = useMemo(
    () => Object.values(customIcs).sort((a, b) => b.createdAt - a.createdAt),
    [customIcs]
  );

  const handleConfirm = () => {
    if (!compileResult.ok) return;
    soundFx.playChipPackage();
    onSaveIc(compileResult.ic);
    onSelectIcToPlace(compileResult.ic.id);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'zh' ? '自定义芯片封装工坊' : 'Custom IC Packaging Studio'}
      data-testid="ic-packager-modal"
    >
      <div className="w-full max-w-2xl max-h-[88vh] flex flex-col bg-[#0f1720] border border-[#2b3d4f] rounded-xl shadow-2xl overflow-hidden text-[#f3efe6]">
        {/* Header */}
        <div className="px-5 py-3.5 bg-[#14202c] border-b border-[#253646] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#1c2d3e] border border-[#38bdf8]/50 flex items-center justify-center">
              <Cpu className="w-4 h-4 text-[#38bdf8]" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-bold text-[#faf6ee]">
                {lang === 'zh'
                  ? '硅片封装工坊 · 自定义 IC 芯片'
                  : 'Silicon Packaging Studio · Custom IC'}
              </h2>
              <p className="text-[11px] text-[#94a3b8]">
                {lang === 'zh'
                  ? '将当前数字画布中的组合电路编译为独立黑盒 DIP 芯片，永久复用于任意数字关卡与沙盒'
                  : 'Compile your current combinational circuit into a reusable DIP chip for any digital level or sandbox'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={lang === 'zh' ? '关闭封装工坊' : 'Close Studio'}
            className="p-1.5 text-[#94a3b8] hover:text-white bg-[#1a2836] border border-[#2d3e50] rounded-lg cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Chip Metadata Inputs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="space-y-1.5">
              <span className="text-xs font-semibold text-[#cbd5e1]">
                {lang === 'zh' ? '芯片丝印型号（1~12 字符）' : 'Chip Silkscreen Name (1–12 chars)'}
              </span>
              <input
                type="text"
                maxLength={12}
                value={name}
                data-testid="ic-name-input"
                onChange={(e) => setName(e.target.value)}
                placeholder="MY_XOR"
                className="w-full px-3 py-2 text-sm font-mono uppercase bg-[#0a1118] border border-[#2a3c4e] focus:border-[#38bdf8] rounded-lg text-[#faf6ee] outline-none"
              />
            </label>

            <div className="space-y-1.5">
              <span className="text-xs font-semibold text-[#cbd5e1]">
                {lang === 'zh' ? '封装色标' : 'Package Accent'}
              </span>
              <div className="flex items-center gap-2 pt-1">
                {IC_COLORS.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => setColor(hex)}
                    aria-label={hex}
                    className={`w-7 h-7 rounded-md cursor-pointer transition-transform ${
                      color === hex
                        ? 'ring-2 ring-white scale-110'
                        : 'opacity-75 hover:opacity-100'
                    }`}
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Compilation Status & Truth Table Preview */}
          {compileResult.ok ? (
            <div className="p-4 rounded-lg bg-[#0b131b] border border-[#22c55e]/45 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className="px-2 py-0.5 text-xs font-mono font-bold rounded text-[#091118]"
                    style={{ backgroundColor: compileResult.ic.color }}
                  >
                    {compileResult.ic.name}
                  </span>
                  <span className="text-xs text-[#86efac] font-semibold">
                    {lang === 'zh' ? '编译验证通过 · 可立即封装' : 'Verified · Ready to Package'}
                  </span>
                </div>
                <span className="font-mono text-[11px] text-[#94a3b8]">
                  {lang === 'zh' ? '引脚' : 'Pins'}: {compileResult.ic.inputLabels.length}→
                  {compileResult.ic.outputLabels.length} ·{' '}
                  {lang === 'zh' ? '门成本' : 'Cost'} {compileResult.ic.gateCost} ·{' '}
                  {lang === 'zh' ? '延迟' : 'Delay'} {compileResult.ic.delay}
                </span>
              </div>

              <div className="max-h-44 overflow-y-auto rounded border border-[#1d2c3a]">
                <table className="w-full text-[11px] font-mono tabular-nums">
                  <thead className="bg-[#15212d] text-[#94a3b8] sticky top-0">
                    <tr>
                      {compileResult.ic.inputLabels.map((lbl, i) => (
                        <th key={`in-${i}`} className="px-2 py-1 text-center">
                          {lbl}
                        </th>
                      ))}
                      {compileResult.ic.outputLabels.map((lbl, i) => (
                        <th
                          key={`out-${i}`}
                          className="px-2 py-1 text-center text-[#38bdf8]"
                        >
                          {lbl}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#182532]">
                    {Object.entries(compileResult.ic.truthTable)
                      .sort(([a], [b]) => a.localeCompare(b))
                      .map(([k, outs]) => (
                      <tr key={k} className="text-[#e2e8f0]">
                        {k.split('').map((bit, i) => (
                          <td key={i} className="px-2 py-1 text-center">
                            {bit}
                          </td>
                        ))}
                        {outs.map((bit, i) => (
                          <td
                            key={i}
                            className={`px-2 py-1 text-center font-bold ${
                              bit === 1 ? 'text-[#4ade80]' : 'text-[#64748b]'
                            }`}
                          >
                            {bit}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <button
                type="button"
                data-testid="ic-package-confirm"
                onClick={handleConfirm}
                className="w-full py-2.5 px-4 rounded-lg bg-[#22c55e] hover:bg-[#4ade80] text-[#09140d] font-bold text-xs inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <PackagePlus className="w-4 h-4" />
                <span>
                  {lang === 'zh'
                    ? `封装「${compileResult.ic.name}」并立即放置`
                    : `Package "${compileResult.ic.name}" & Place Now`}
                </span>
              </button>
            </div>
          ) : (
            <div className="p-3.5 rounded-lg bg-[#2a1216] border border-[#ef4444]/60 text-xs text-[#fecaca]">
              {lang === 'zh' ? compileResult.errorZh : compileResult.errorEn}
            </div>
          )}

          {/* Existing Saved Custom ICs Library */}
          <div className="space-y-2.5 pt-2 border-t border-[#1e2d3b]">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#94a3b8]">
                {lang === 'zh'
                  ? `我的自定义芯片库（${savedList.length} 颗）`
                  : `My Custom IC Library (${savedList.length})`}
              </h3>
            </div>
            {savedList.length === 0 ? (
              <p className="text-xs text-[#64748b]">
                {lang === 'zh'
                  ? '尚未封装任何芯片。完成上述编译后点击绿色按钮即可保存第一颗自定义 IC！'
                  : 'No custom chips packaged yet. Compile any combinational circuit above to save your first IC!'}
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {savedList.map((ic) => (
                  <div
                    key={ic.id}
                    className="p-3 rounded-lg bg-[#131e2a] border border-[#253647] flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: ic.color }}
                        />
                        <span className="font-mono text-xs font-bold text-[#faf6ee] truncate">
                          {ic.name}
                        </span>
                      </div>
                      <div className="text-[10px] font-mono text-[#94a3b8] mt-1">
                        {ic.inputLabels.join(',')} → {ic.outputLabels.join(',')} · C:{ic.gateCost} D:{ic.delay}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          onSelectIcToPlace(ic.id);
                          onClose();
                        }}
                        className="px-2.5 py-1 text-[11px] font-semibold bg-[#1c2e3f] hover:bg-[#274058] text-[#7dd3fc] border border-[#38bdf8]/40 rounded cursor-pointer"
                      >
                        {lang === 'zh' ? '放置' : 'Place'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteIc(ic.id)}
                        aria-label={lang === 'zh' ? '删除芯片' : 'Delete IC'}
                        className="p-1.5 text-[#fca5a5] hover:text-white bg-[#3b181d] rounded cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

interface BlueprintShareModalProps {
  lang: Lang;
  engine: 'analog' | 'digital';
  levelTitle: string;
  analogComponents: AnalogComponent[];
  analogWires: CircuitWire[];
  digitalComponents: DigitalComponent[];
  digitalWires: CircuitWire[];
  customIcs: Record<string, CustomIcDef>;
  onImportBlueprint: (payload: CircuitBlueprintPayload) => void;
  onClose: () => void;
}

export function BlueprintShareModal({
  lang,
  engine,
  levelTitle,
  analogComponents,
  analogWires,
  digitalComponents,
  digitalWires,
  customIcs,
  onImportBlueprint,
  onClose,
}: BlueprintShareModalProps) {
  const [copied, setCopied] = useState(false);
  const [importText, setImportText] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const exportJson = useMemo(() => {
    const usedIcIds = new Set(
      digitalComponents
        .filter((c) => c.type === 'custom_ic' && c.customIcId)
        .map((c) => c.customIcId!)
    );
    const bundledIcs = Array.from(usedIcIds)
      .map((id) => customIcs[id])
      .filter((ic): ic is CustomIcDef => Boolean(ic));

    const payload: CircuitBlueprintPayload =
      engine === 'analog'
        ? {
            version: 1,
            engine: 'analog',
            name: levelTitle,
            analogComponents,
            analogWires,
          }
        : {
            version: 1,
            engine: 'digital',
            name: levelTitle,
            digitalComponents,
            digitalWires,
            customIcs: bundledIcs.length > 0 ? bundledIcs : undefined,
          };
    return JSON.stringify(payload, null, 2);
  }, [
    engine,
    levelTitle,
    analogComponents,
    analogWires,
    digitalComponents,
    digitalWires,
    customIcs,
  ]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(exportJson);
      setCopied(true);
      soundFx.playCadSnap();
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback: user can still copy from textarea
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleDownload = () => {
    try {
      const blob = new Blob([exportJson], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `blueprint-${engine}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      // Ignore sandbox download restrictions
    }
  };

  const handleImport = () => {
    setErrorMsg(null);
    try {
      const parsed = JSON.parse(importText) as CircuitBlueprintPayload;
      if (!parsed || parsed.version !== 1 || parsed.engine !== engine) {
        setErrorMsg(
          lang === 'zh'
            ? `蓝图类型不匹配：当前画布为 ${engine === 'analog' ? '模拟电路' : '数字逻辑'}，请导入对应引擎的蓝图 JSON。`
            : `Engine mismatch: current canvas is ${engine}, please import a matching blueprint.`
        );
        return;
      }
      if (
        engine === 'analog' &&
        (!Array.isArray(parsed.analogComponents) || !Array.isArray(parsed.analogWires))
      ) {
        throw new Error('invalid analog payload');
      }
      if (
        engine === 'digital' &&
        (!Array.isArray(parsed.digitalComponents) || !Array.isArray(parsed.digitalWires))
      ) {
        throw new Error('invalid digital payload');
      }
      soundFx.playChipPackage();
      onImportBlueprint(parsed);
      onClose();
    } catch {
      setErrorMsg(
        lang === 'zh'
          ? '蓝图 JSON 解析失败，请粘贴完整的导出代码。'
          : 'Invalid blueprint JSON — please paste the complete exported text.'
      );
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'zh' ? '电路蓝图导入与分享' : 'Circuit Blueprint Sharing'}
      data-testid="blueprint-modal"
    >
      <div className="w-full max-w-2xl max-h-[86vh] flex flex-col bg-[#0f1720] border border-[#2b3d4f] rounded-xl shadow-2xl overflow-hidden text-[#f3efe6]">
        <div className="px-5 py-3.5 bg-[#14202c] border-b border-[#253646] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#1c2d3e] border border-[#e0a84b]/50 flex items-center justify-center">
              <Share2 className="w-4 h-4 text-[#e0a84b]" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-bold text-[#faf6ee]">
                {lang === 'zh'
                  ? '工程蓝图导入 / 导出分享'
                  : 'Engineering Blueprint Import / Export'}
              </h2>
              <p className="text-[11px] text-[#94a3b8]">
                {lang === 'zh'
                  ? '一键复制或下载当前电路蓝图（自动附带所用自定义 IC 芯片），发给好友直接复现！'
                  : 'Copy or download your circuit blueprint (auto-bundles used Custom ICs) to share with anyone!'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={lang === 'zh' ? '关闭蓝图窗口' : 'Close Blueprint Modal'}
            className="p-1.5 text-[#94a3b8] hover:text-white bg-[#1a2836] border border-[#2d3e50] rounded-lg cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Export section */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#e0a84b]">
                {lang === 'zh' ? '1. 导出当前电路蓝图' : '1. Export Current Circuit Blueprint'}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  data-testid="blueprint-copy-btn"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold bg-[#1c2e3f] hover:bg-[#274058] text-[#7dd3fc] border border-[#38bdf8]/45 rounded cursor-pointer"
                >
                  {copied ? (
                    <Check className="w-3.5 h-3.5 text-[#4ade80]" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {copied
                      ? lang === 'zh'
                        ? '已复制'
                        : 'Copied'
                      : lang === 'zh'
                        ? '复制蓝图代码'
                        : 'Copy JSON'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={handleDownload}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold bg-[#1a2530] hover:bg-[#253545] text-[#cbd5e1] border border-[#2d3e50] rounded cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>.json</span>
                </button>
              </div>
            </div>
            <textarea
              readOnly
              value={exportJson}
              rows={5}
              data-testid="blueprint-export-output"
              className="w-full p-2.5 text-[11px] font-mono bg-[#080e14] border border-[#223242] rounded-lg text-[#94a3b8] outline-none resize-none"
            />
          </div>

          {/* Import section */}
          <div className="space-y-2 pt-3 border-t border-[#1e2d3b]">
            <span className="text-xs font-bold text-[#38bdf8]">
              {lang === 'zh' ? '2. 粘贴好友蓝图一键导入' : '2. Paste & Import Blueprint'}
            </span>
            <textarea
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              rows={5}
              data-testid="blueprint-import-input"
              placeholder={
                lang === 'zh'
                  ? '在此粘贴导出的蓝图 JSON 文本...'
                  : 'Paste exported blueprint JSON here...'
              }
              className="w-full p-2.5 text-[11px] font-mono bg-[#0a1118] border border-[#2a3c4e] focus:border-[#38bdf8] rounded-lg text-[#faf6ee] placeholder-[#64748b] outline-none resize-none"
            />
            {errorMsg && (
              <div className="p-2.5 rounded bg-[#2c1518] border border-[#ef4444]/60 text-xs text-[#fecaca]">
                {errorMsg}
              </div>
            )}
            <button
              type="button"
              data-testid="blueprint-import-btn"
              onClick={handleImport}
              disabled={!importText.trim()}
              className="w-full py-2.5 px-4 rounded-lg bg-[#38bdf8] hover:bg-[#7dd3fc] disabled:opacity-40 text-[#091118] font-bold text-xs inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <Upload className="w-4 h-4" />
              <span>{lang === 'zh' ? '载入此蓝图到当前画布' : 'Load Blueprint onto Canvas'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
