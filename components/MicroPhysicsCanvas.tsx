'use client';

import React, { useEffect, useMemo, useRef } from 'react';
import {
  evaluateMicroLab,
  getShellDistribution,
} from '@/lib/sim/microPhysics';
import { Lang, MicroLabState, MicroLabType } from '@/lib/sim/types';
import {
  Atom,
  CheckCircle2,
  Magnet,
  Minus,
  Plus,
  Radio,
  Zap,
} from 'lucide-react';

interface MicroPhysicsCanvasProps {
  labType: MicroLabType;
  state: MicroLabState;
  lang: Lang;
  onChange: (patch: Partial<MicroLabState>) => void;
}

export default function MicroPhysicsCanvas({
  labType,
  state,
  lang,
  onChange,
}: MicroPhysicsCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const result = useMemo(
    () => evaluateMicroLab(labType, state),
    [labType, state]
  );

  // Store latest render inputs in refs so the 60fps loop mounts once without tearing down
  const renderRef = useRef({ labType, state, result, lang });
  useEffect(() => {
    renderRef.current = { labType, state, result, lang };
  }, [labType, state, result, lang]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const startTs = performance.now();

    const draw = (now: number) => {
      const t = (now - startTs) / 1000;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(320, Math.round(rect.width));
      const h = Math.max(220, Math.round(rect.height));

      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }

      ctx.save();
      ctx.scale(dpr, dpr);

      // Base dark optical bench background + subtle millimeter grid
      ctx.fillStyle = '#0b1219';
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = 'rgba(56, 84, 110, 0.16)';
      ctx.lineWidth = 1;
      const step = 32;
      ctx.beginPath();
      for (let x = step; x < w; x += step) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
      }
      for (let y = step; y < h; y += step) {
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
      }
      ctx.stroke();

      const { labType: mode, state: s, result: r, lang: curLang } = renderRef.current;

      if (mode === 'atom_charge') {
        drawAtomCharge(ctx, w, h, t, s, r, curLang);
      } else if (mode === 'band_conductor') {
        drawBandConductor(ctx, w, h, t, s, r, curLang);
      } else if (mode === 'coulomb_field') {
        drawCoulombField(ctx, w, h, t, s, r, curLang);
      } else if (mode === 'electron_drift') {
        drawElectronDrift(ctx, w, h, t, s, r, curLang);
      } else if (mode === 'oersted_solenoid') {
        drawOerstedSolenoid(ctx, w, h, t, s, r, curLang);
      } else if (mode === 'faraday_induction') {
        drawFaradayInduction(ctx, w, h, t, s, r, curLang);
      } else if (mode === 'pn_junction') {
        drawPnJunction(ctx, w, h, t, s, r, curLang);
      } else if (mode === 'maxwell_wave') {
        drawMaxwellWave(ctx, w, h, t, s, r, curLang);
      }

      ctx.restore();
      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  return (
    <div
      className="flex-1 flex flex-col min-h-0 bg-[#0b1219] select-none overflow-hidden"
      data-testid="micro-physics-workspace"
      data-lab-type={labType}
      data-lab-passed={result.passed ? 'true' : 'false'}
    >
      {/* Main Interactive Simulation Stage */}
      <div className="relative flex-1 min-h-[260px] w-full overflow-hidden border-b border-[#22303e]">
        <canvas
          ref={canvasRef}
          data-testid="micro-physics-canvas"
          className="w-full h-full block"
        />

        {/* Subtle status pill in top-left of viewport */}
        <div
          className={`absolute top-3 left-3 inline-flex items-center gap-2 px-3 py-1.5 rounded-md border text-xs font-semibold backdrop-blur-sm ${
            result.passed
              ? 'bg-[#122b20]/90 border-[#22c55e]/60 text-[#86efac]'
              : 'bg-[#121c26]/90 border-[#2a3b4c] text-[#cbd5e1]'
          }`}
          data-testid="micro-status-badge"
        >
          {result.passed ? (
            <CheckCircle2 className="w-3.5 h-3.5 text-[#22c55e]" />
          ) : (
            <Atom className="w-3.5 h-3.5 text-[#e0a84b]" />
          )}
          <span>
            {result.passed
              ? lang === 'zh'
                ? '物理条件已达标 · 可点击右上「验证测试」通关'
                : 'Target Reached · Click Verify to Clear'
              : lang === 'zh'
                ? '微观物理实时仿真运行中'
                : 'Real-Time Micro-Physics Simulation'}
          </span>
        </div>
      </div>

      {/* Live SI Telemetry Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 px-4 py-2.5 bg-[#101821] border-b border-[#22303e] shrink-0">
        {result.telemetry.map((item, idx) => {
          const valColor =
            item.tone === 'ok'
              ? 'text-[#4ade80]'
              : item.tone === 'warn'
                ? 'text-[#fbbf24]'
                : item.tone === 'accent'
                  ? 'text-[#38bdf8]'
                  : 'text-[#faf6ee]';
          return (
            <div
              key={idx}
              className="px-3 py-1.5 rounded-md bg-[#16212c] border border-[#243444]"
            >
              <div className="text-[10px] text-[#8fa3b8] uppercase tracking-wider truncate">
                {lang === 'zh' ? item.labelZh : item.labelEn}
              </div>
              <div className={`text-xs sm:text-sm font-mono font-bold truncate ${valColor}`}>
                {item.value}
              </div>
            </div>
          );
        })}
      </div>

      {/* Precision Instrument Control Deck */}
      <div className="pl-14 pr-4 py-3 bg-[#131c26] shrink-0">
        {labType === 'atom_charge' && (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2 bg-[#1a2634] border border-[#2a3b4c] rounded-lg px-3 py-1.5">
                <span className="text-xs text-[#fca5a5] font-semibold">
                  {lang === 'zh' ? '质子 Z (+)' : 'Protons Z (+)'}
                </span>
                <button
                  type="button"
                  aria-label="Decrease protons"
                  onClick={() =>
                    onChange({ protons: Math.max(1, (state.protons ?? 11) - 1) })
                  }
                  className="p-1 rounded bg-[#223142] hover:bg-[#2d4056] text-[#faf6ee] cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-7 text-center font-mono text-sm font-bold text-[#faf6ee]">
                  {state.protons ?? 11}
                </span>
                <button
                  type="button"
                  aria-label="Increase protons"
                  onClick={() =>
                    onChange({ protons: Math.min(14, (state.protons ?? 11) + 1) })
                  }
                  className="p-1 rounded bg-[#223142] hover:bg-[#2d4056] text-[#faf6ee] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex items-center gap-2 bg-[#1a2634] border border-[#2a3b4c] rounded-lg px-3 py-1.5">
                <span className="text-xs text-[#7dd3fc] font-semibold">
                  {lang === 'zh' ? '核外电子 e⁻ (-)' : 'Electrons e⁻ (-)'}
                </span>
                <button
                  type="button"
                  data-testid="micro-electrons-minus"
                  aria-label="Decrease electrons"
                  onClick={() =>
                    onChange({ electrons: Math.max(0, (state.electrons ?? 11) - 1) })
                  }
                  className="p-1 rounded bg-[#223142] hover:bg-[#2d4056] text-[#faf6ee] cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-7 text-center font-mono text-sm font-bold text-[#faf6ee]">
                  {state.electrons ?? 11}
                </span>
                <button
                  type="button"
                  data-testid="micro-electrons-plus"
                  aria-label="Increase electrons"
                  onClick={() =>
                    onChange({ electrons: Math.min(16, (state.electrons ?? 11) + 1) })
                  }
                  className="p-1 rounded bg-[#223142] hover:bg-[#2d4056] text-[#faf6ee] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <button
              type="button"
              data-testid="micro-action-strip"
              onClick={() =>
                onChange({
                  protons: state.protons ?? 11,
                  electrons: Math.max(0, (state.electrons ?? 11) - 1),
                })
              }
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold bg-[#e0a84b] hover:bg-[#eab85f] text-[#0d141c] cursor-pointer transition-colors"
            >
              <Zap className="w-4 h-4" />
              <span>
                {lang === 'zh'
                  ? '电离最外层电子 (-1 e⁻)'
                  : 'Strip Outer Valence Electron (-1 e⁻)'}
              </span>
            </button>
          </div>
        )}

        {labType === 'band_conductor' && (
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-1.5 bg-[#0e151d] p-1 rounded-lg border border-[#243444]">
              {(
                [
                  { id: 'insulator', zh: '玻璃绝缘体 (9eV)', en: 'Glass (9eV)' },
                  { id: 'semiconductor', zh: '本征硅 (1.1eV)', en: 'Silicon (1.1eV)' },
                  { id: 'conductor', zh: '铜导体 (0eV)', en: 'Copper (0eV)' },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  data-testid={`micro-material-${m.id}`}
                  onClick={() => onChange({ material: m.id })}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer transition-colors ${
                    (state.material ?? 'insulator') === m.id
                      ? 'bg-[#e0a84b] text-[#0d141c]'
                      : 'text-[#cbd5e1] hover:bg-[#1c2836]'
                  }`}
                >
                  {lang === 'zh' ? m.zh : m.en}
                </button>
              ))}
            </div>

            <SliderControl
              testId="micro-slider-field"
              label={lang === 'zh' ? '外加电场 E' : 'Electric Field E'}
              valueText={`${(state.fieldStrength ?? 0).toFixed(1)} V/m`}
              min={0}
              max={10}
              step={0.5}
              value={state.fieldStrength ?? 0}
              onChange={(v) => onChange({ fieldStrength: v })}
            />
            <SliderControl
              testId="micro-slider-temp"
              label={lang === 'zh' ? '晶格温度 T' : 'Temp T'}
              valueText={`${Math.round(state.temperatureK ?? 300)} K`}
              min={100}
              max={600}
              step={20}
              value={state.temperatureK ?? 300}
              onChange={(v) => onChange({ temperatureK: v })}
            />
          </div>
        )}

        {labType === 'coulomb_field' && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <SliderControl
              testId="micro-slider-q1"
              label={lang === 'zh' ? '左侧电荷 q₁' : 'Left Charge q₁'}
              valueText={`${(state.q1 ?? 2) > 0 ? '+' : ''}${state.q1 ?? 2} μC`}
              min={-5}
              max={5}
              step={1}
              value={state.q1 ?? 2}
              onChange={(v) => onChange({ q1: v })}
            />
            <SliderControl
              testId="micro-slider-q2"
              label={lang === 'zh' ? '右侧电荷 q₂' : 'Right Charge q₂'}
              valueText={`${(state.q2 ?? 2) > 0 ? '+' : ''}${state.q2 ?? 2} μC`}
              min={-5}
              max={5}
              step={1}
              value={state.q2 ?? 2}
              onChange={(v) => onChange({ q2: v })}
            />
            <SliderControl
              testId="micro-slider-distance"
              label={lang === 'zh' ? '电荷间距 r' : 'Distance r'}
              valueText={`${(state.distance ?? 3.0).toFixed(2)} m`}
              min={0.8}
              max={5.0}
              step={0.1}
              value={state.distance ?? 3.0}
              onChange={(v) => onChange({ distance: v })}
            />
          </div>
        )}

        {labType === 'electron_drift' && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <SliderControl
              testId="micro-slider-voltage"
              label={lang === 'zh' ? '电势差 V' : 'Voltage V'}
              valueText={`${(state.voltage ?? 3.0).toFixed(1)} V`}
              min={0}
              max={12}
              step={0.5}
              value={state.voltage ?? 3.0}
              onChange={(v) => onChange({ voltage: v })}
            />
            <SliderControl
              testId="micro-slider-length"
              label={lang === 'zh' ? '导线长度 L' : 'Wire Length L'}
              valueText={`${(state.lengthFactor ?? 2.0).toFixed(1)}×`}
              min={0.5}
              max={3.0}
              step={0.25}
              value={state.lengthFactor ?? 2.0}
              onChange={(v) => onChange({ lengthFactor: v })}
            />
            <SliderControl
              testId="micro-slider-scattering"
              label={lang === 'zh' ? '晶格散射（温度）' : 'Lattice Scattering'}
              valueText={`${(state.tempScattering ?? 2.5).toFixed(1)}×`}
              min={1.0}
              max={4.0}
              step={0.25}
              value={state.tempScattering ?? 2.5}
              onChange={(v) => onChange({ tempScattering: v })}
            />
          </div>
        )}

        {labType === 'oersted_solenoid' && (
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-1.5 bg-[#0e151d] p-1 rounded-lg border border-[#243444]">
              <button
                type="button"
                data-testid="micro-core-air"
                onClick={() => onChange({ coreType: 'air' })}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
                  (state.coreType ?? 'air') === 'air'
                    ? 'bg-[#38bdf8] text-[#0d141c]'
                    : 'text-[#cbd5e1] hover:bg-[#1c2836]'
                }`}
              >
                {lang === 'zh' ? '空心空气 (μ_r=1)' : 'Air Core (μ_r=1)'}
              </button>
              <button
                type="button"
                data-testid="micro-core-iron"
                onClick={() => onChange({ coreType: 'iron' })}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
                  state.coreType === 'iron'
                    ? 'bg-[#e0a84b] text-[#0d141c]'
                    : 'text-[#cbd5e1] hover:bg-[#1c2836]'
                }`}
              >
                <Magnet className="w-3.5 h-3.5" />
                <span>{lang === 'zh' ? '插入软铁芯 (μ_r=50)' : 'Soft Iron (μ_r=50)'}</span>
              </button>
            </div>
            <SliderControl
              testId="micro-slider-current"
              label={lang === 'zh' ? '直流电流 I' : 'DC Current I'}
              valueText={`${(state.current ?? 1) >= 0 ? '+' : ''}${(state.current ?? 1).toFixed(1)} A`}
              min={-6}
              max={6}
              step={0.5}
              value={state.current ?? 1}
              onChange={(v) => onChange({ current: v })}
            />
            <SliderControl
              testId="micro-slider-turns"
              label={lang === 'zh' ? '线圈匝数 N' : 'Coil Turns N'}
              valueText={`${Math.round(state.turns ?? 20)} T`}
              min={10}
              max={100}
              step={5}
              value={state.turns ?? 20}
              onChange={(v) => onChange({ turns: v })}
            />
          </div>
        )}

        {labType === 'faraday_induction' && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <SliderControl
              testId="micro-slider-omega"
              label={lang === 'zh' ? '转子角速度 ω' : 'Rotor Speed ω'}
              valueText={`${Math.round(state.omega ?? 15)} rad/s`}
              min={0}
              max={120}
              step={1}
              value={state.omega ?? 15}
              onChange={(v) => onChange({ omega: v })}
            />
            <SliderControl
              testId="micro-slider-coilturns"
              label={lang === 'zh' ? '定子匝数 N' : 'Stator Turns N'}
              valueText={`${Math.round(state.coilTurns ?? 10)} T`}
              min={5}
              max={50}
              step={1}
              value={state.coilTurns ?? 10}
              onChange={(v) => onChange({ coilTurns: v })}
            />
            <SliderControl
              testId="micro-slider-magnetb"
              label={lang === 'zh' ? '永磁体强度 B' : 'Magnet B'}
              valueText={`${(state.magnetB ?? 0.5).toFixed(2)} T`}
              min={0.2}
              max={1.5}
              step={0.05}
              value={state.magnetB ?? 0.5}
              onChange={(v) => onChange({ magnetB: v })}
            />
          </div>
        )}

        {labType === 'pn_junction' && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <SliderControl
              testId="micro-slider-pdoping"
              label={lang === 'zh' ? 'P 型硼掺杂（空穴）' : 'P-Type Boron'}
              valueText={`Lv.${Math.round(state.pDoping ?? 1)}`}
              min={0}
              max={5}
              step={1}
              value={state.pDoping ?? 1}
              onChange={(v) => onChange({ pDoping: v })}
            />
            <SliderControl
              testId="micro-slider-ndoping"
              label={lang === 'zh' ? 'N 型磷掺杂（电子）' : 'N-Type Phosphorus'}
              valueText={`Lv.${Math.round(state.nDoping ?? 1)}`}
              min={0}
              max={5}
              step={1}
              value={state.nDoping ?? 1}
              onChange={(v) => onChange({ nDoping: v })}
            />
            <SliderControl
              testId="micro-slider-bias"
              label={lang === 'zh' ? '外加偏压 V_bias' : 'Bias Voltage'}
              valueText={`${(state.biasVoltage ?? -1) >= 0 ? '+' : ''}${(state.biasVoltage ?? -1).toFixed(2)} V`}
              min={-3.0}
              max={2.0}
              step={0.05}
              value={state.biasVoltage ?? -1}
              onChange={(v) => onChange({ biasVoltage: v })}
            />
          </div>
        )}

        {labType === 'maxwell_wave' && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <SliderControl
              testId="micro-slider-freq"
              label={lang === 'zh' ? '振荡频率 f' : 'Frequency f'}
              valueText={`${Math.round(state.frequencyMHz ?? 40)} MHz`}
              min={10}
              max={200}
              step={5}
              value={state.frequencyMHz ?? 40}
              onChange={(v) => onChange({ frequencyMHz: v })}
            />
            <SliderControl
              testId="micro-slider-eps"
              label={lang === 'zh' ? '介质介电常数 ε_r' : 'Permittivity ε_r'}
              valueText={`${(state.permittivity ?? 1.0).toFixed(2)}`}
              min={1.0}
              max={4.0}
              step={0.25}
              value={state.permittivity ?? 1.0}
              onChange={(v) => onChange({ permittivity: v })}
            />
            <SliderControl
              testId="micro-slider-amp"
              label={lang === 'zh' ? '发射辐射振幅' : 'Radiation Amplitude'}
              valueText={`${Math.round(state.amplitude ?? 4)} / 10`}
              min={1}
              max={10}
              step={1}
              value={state.amplitude ?? 4}
              onChange={(v) => onChange({ amplitude: v })}
              icon={<Radio className="w-3.5 h-3.5 text-[#e0a84b]" />}
            />
          </div>
        )}
      </div>
    </div>
  );
}

function SliderControl({
  testId,
  label,
  valueText,
  min,
  max,
  step,
  value,
  onChange,
  icon,
}: {
  testId: string;
  label: string;
  valueText: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (v: number) => void;
  icon?: React.ReactNode;
}) {
  return (
    <label className="flex-1 min-w-[160px] flex flex-col gap-1.5 bg-[#182330] border border-[#263647] rounded-lg px-3 py-2">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="inline-flex items-center gap-1.5 text-[#cbd5e1] font-medium">
          {icon}
          {label}
        </span>
        <span className="font-mono font-bold text-[#e0a84b]">{valueText}</span>
      </div>
      <input
        type="range"
        data-testid={testId}
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full accent-[#e0a84b] cursor-pointer"
      />
    </label>
  );
}

/* ============================================================================
 * Canvas 2D Physics Renderers (Pure HTML5 Canvas · High-Contrast Scientific UI)
 * ========================================================================== */

function drawAtomCharge(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  s: MicroLabState,
  r: ReturnType<typeof evaluateMicroLab>,
  lang: Lang
) {
  const protons = Math.max(1, Math.min(14, Math.round(s.protons ?? 11)));
  const electrons = Math.max(0, Math.min(16, Math.round(s.electrons ?? 11)));
  const shells = getShellDistribution(electrons);
  const cx = w * 0.44;
  const cy = h * 0.52;
  const maxR = Math.min(w * 0.34, h * 0.4);
  const radii = [maxR * 0.34, maxR * 0.65, maxR * 0.96];

  // Draw shell orbital rings
  radii.forEach((rad, idx) => {
    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.strokeStyle =
      idx === 2 && (shells[2] ?? 0) === 1
        ? 'rgba(224, 168, 75, 0.5)'
        : 'rgba(125, 211, 252, 0.25)';
    ctx.lineWidth = idx === 2 ? 1.5 : 1.2;
    ctx.setLineDash(idx === 2 ? [6, 5] : []);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#64748b';
    ctx.font = '11px ui-monospace, monospace';
    ctx.fillText(`n=${idx + 1}`, cx + rad + 6, cy + 4);
  });

  // Nucleus glow & nucleon cluster
  const nucGrad = ctx.createRadialGradient(cx, cy, 4, cx, cy, 34);
  nucGrad.addColorStop(0, 'rgba(244, 63, 94, 0.55)');
  nucGrad.addColorStop(1, 'rgba(244, 63, 94, 0)');
  ctx.fillStyle = nucGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, 34, 0, Math.PI * 2);
  ctx.fill();

  const nucleons = Math.min(22, protons * 2);
  for (let i = 0; i < nucleons; i++) {
    const angle = i * 2.39996;
    const dist = Math.min(16, Math.sqrt(i) * 4.2);
    const nx = cx + Math.cos(angle + t * 0.2) * dist;
    const ny = cy + Math.sin(angle + t * 0.2) * dist;
    const isProton = i % 2 === 0;
    ctx.beginPath();
    ctx.arc(nx, ny, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = isProton ? '#f43f5e' : '#64748b';
    ctx.fill();
  }

  // Element & charge label below nucleus
  ctx.fillStyle = '#faf6ee';
  ctx.font = 'bold 14px ui-monospace, monospace';
  ctx.textAlign = 'center';
  const sym = String(r.derived.symbol ?? 'Na');
  const net = Number(r.derived.netCharge ?? 0);
  const ionBadge = net === 0 ? sym : net > 0 ? `${sym}${net > 1 ? net : ''}⁺` : `${sym}${Math.abs(net) > 1 ? Math.abs(net) : ''}⁻`;
  ctx.fillText(`${ionBadge} (${protons}p⁺ / ${electrons}e⁻)`, cx, cy + maxR + 24);

  // Orbiting bound electrons
  shells.forEach((count, shellIdx) => {
    const rad = radii[shellIdx] ?? maxR;
    const speed = shellIdx === 0 ? 1.8 : shellIdx === 1 ? -1.1 : 0.75;
    for (let i = 0; i < count; i++) {
      const a = (i / Math.max(1, count)) * Math.PI * 2 + t * speed;
      const ex = cx + Math.cos(a) * rad;
      const ey = cy + Math.sin(a) * rad;

      ctx.beginPath();
      ctx.arc(ex, ey, 6.5, 0, Math.PI * 2);
      ctx.fillStyle = shellIdx === 2 ? '#e0a84b' : '#38bdf8';
      ctx.fill();

      ctx.fillStyle = '#081018';
      ctx.font = 'bold 10px ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.fillText('−', ex, ey + 3.5);
    }
  });

  // Freed electrons drifting on the right when ionized (protons > electrons)
  const freed = Math.max(0, protons - electrons);
  if (freed > 0) {
    const zoneX = w * 0.76;
    ctx.strokeStyle = 'rgba(34, 197, 94, 0.35)';
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(cx + radii[2] * 0.75, cy - radii[2] * 0.55);
    ctx.quadraticCurveTo(w * 0.62, cy - radii[2] * 0.9, zoneX, cy - 30);
    ctx.stroke();
    ctx.setLineDash([]);

    for (let i = 0; i < Math.min(4, freed); i++) {
      const fx = zoneX + Math.sin(t * 2.2 + i * 1.7) * 28;
      const fy = cy - 40 + i * 34 + Math.cos(t * 1.7 + i) * 10;
      ctx.beginPath();
      ctx.arc(fx, fy, 8, 0, Math.PI * 2);
      ctx.fillStyle = '#22c55e';
      ctx.fill();
      ctx.fillStyle = '#05140b';
      ctx.font = 'bold 11px ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.fillText('e⁻', fx, fy + 4);
    }

    ctx.fillStyle = '#86efac';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(
      lang === 'zh' ? `已电离自由电子 ×${freed}` : `Freed Electron ×${freed}`,
      zoneX,
      cy + 100
    );
  }
  ctx.textAlign = 'left';
}

function drawBandConductor(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  s: MicroLabState,
  r: ReturnType<typeof evaluateMicroLab>,
  lang: Lang
) {
  const mat = s.material ?? 'insulator';
  const field = s.fieldStrength ?? 0;
  const jVal = Number(r.derived.currentDensity ?? 0);

  // Left region: Crystal Lattice (68% width)
  const lx = 28;
  const ly = 54;
  const lw = w * 0.62;
  const lh = h - 82;

  ctx.fillStyle = '#111b26';
  ctx.strokeStyle = '#253749';
  ctx.lineWidth = 1.5;
  ctx.fillRect(lx, ly, lw, lh);
  ctx.strokeRect(lx, ly, lw, lh);

  // Electric field E arrow banner across top of crystal
  if (field > 0) {
    ctx.strokeStyle = 'rgba(224, 168, 75, 0.75)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(lx + 24, ly - 14);
    ctx.lineTo(lx + lw - 24, ly - 14);
    ctx.stroke();
    ctx.fillStyle = '#e0a84b';
    ctx.beginPath();
    ctx.moveTo(lx + lw - 20, ly - 14);
    ctx.lineTo(lx + lw - 30, ly - 19);
    ctx.lineTo(lx + lw - 30, ly - 9);
    ctx.fill();
    ctx.font = 'bold 11px ui-monospace, monospace';
    ctx.fillText(`E = ${field.toFixed(1)} V/m →`, lx + lw * 0.38, ly - 20);
  }

  // Draw atomic cores in 5x3 grid
  const cols = 6;
  const rows = 3;
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const ax = lx + ((col + 0.5) / cols) * lw;
      const ay = ly + ((row + 0.5) / rows) * lh;

      // Covalent bonds for insulator/semiconductor
      if (mat !== 'conductor') {
        ctx.strokeStyle = mat === 'insulator' ? 'rgba(148,163,184,0.35)' : 'rgba(56,189,248,0.28)';
        ctx.lineWidth = 2;
        if (col < cols - 1) {
          ctx.beginPath();
          ctx.moveTo(ax, ay);
          ctx.lineTo(ax + lw / cols, ay);
          ctx.stroke();
        }
        if (row < rows - 1) {
          ctx.beginPath();
          ctx.moveTo(ax, ay);
          ctx.lineTo(ax, ay + lh / rows);
          ctx.stroke();
        }
      }

      // Ion core
      ctx.beginPath();
      ctx.arc(ax, ay, 11, 0, Math.PI * 2);
      ctx.fillStyle =
        mat === 'conductor' ? '#b45309' : mat === 'semiconductor' ? '#1e3a5f' : '#334155';
      ctx.fill();
      ctx.fillStyle = '#faf6ee';
      ctx.font = 'bold 10px ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(mat === 'conductor' ? 'Cu⁺' : mat === 'semiconductor' ? 'Si' : 'SiO₂', ax, ay + 3.5);

      // Bound orbiting electrons in insulator
      if (mat === 'insulator') {
        for (let k = 0; k < 2; k++) {
          const ang = t * 1.4 + row + col + k * Math.PI;
          ctx.beginPath();
          ctx.arc(ax + Math.cos(ang) * 18, ay + Math.sin(ang) * 18, 3.5, 0, Math.PI * 2);
          ctx.fillStyle = '#94a3b8';
          ctx.fill();
        }
      }
    }
  }

  // Drifting free electrons (opposite to E -> drifting right-to-left)
  const freeCount = mat === 'conductor' ? 32 : mat === 'semiconductor' ? Math.max(2, Math.round(jVal * 6)) : 0;
  const speed = 18 + jVal * 32;
  for (let i = 0; i < freeCount; i++) {
    const seedX = (i * 97) % lw;
    const ex = lx + ((seedX - t * speed + lw * 100) % lw);
    const ey = ly + 18 + ((i * 53) % (lh - 36)) + Math.sin(t * 4 + i) * 5;
    ctx.beginPath();
    ctx.arc(ex, ey, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = '#38bdf8';
    ctx.fill();
  }

  // Right inset: Energy Band Diagram
  const bx = lx + lw + 22;
  const bw = w - bx - 24;
  ctx.fillStyle = '#111b26';
  ctx.strokeStyle = '#253749';
  ctx.fillRect(bx, ly, bw, lh);
  ctx.strokeRect(bx, ly, bw, lh);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(lang === 'zh' ? '固体能带结构' : 'Energy Bands', bx + bw / 2, ly + 22);

  const gapPx = mat === 'insulator' ? lh * 0.36 : mat === 'semiconductor' ? lh * 0.16 : 0;
  const bandH = lh * 0.22;
  const midY = ly + lh * 0.54;

  // Conduction band
  ctx.fillStyle = 'rgba(56, 189, 248, 0.28)';
  ctx.strokeStyle = '#38bdf8';
  ctx.fillRect(bx + 18, midY - gapPx / 2 - bandH, bw - 36, bandH);
  ctx.strokeRect(bx + 18, midY - gapPx / 2 - bandH, bw - 36, bandH);
  ctx.fillStyle = '#7dd3fc';
  ctx.font = '11px sans-serif';
  ctx.fillText(lang === 'zh' ? '导带 (自由电子)' : 'Conduction Band', bx + bw / 2, midY - gapPx / 2 - bandH / 2 + 4);

  // Valence band
  ctx.fillStyle = 'rgba(224, 168, 75, 0.25)';
  ctx.strokeStyle = '#e0a84b';
  ctx.fillRect(bx + 18, midY + gapPx / 2, bw - 36, bandH);
  ctx.strokeRect(bx + 18, midY + gapPx / 2, bw - 36, bandH);
  ctx.fillStyle = '#fde68a';
  ctx.fillText(lang === 'zh' ? '价带 (束缚电子)' : 'Valence Band', bx + bw / 2, midY + gapPx / 2 + bandH / 2 + 4);

  // Gap label
  ctx.fillStyle = mat === 'conductor' ? '#4ade80' : '#fca5a5';
  ctx.font = 'bold 11px ui-monospace, monospace';
  ctx.fillText(
    mat === 'conductor'
      ? 'E_g = 0 eV (重叠!)'
      : `E_g = ${Number(r.derived.bandGapEv ?? 0).toFixed(2)} eV`,
    bx + bw / 2,
    midY + 4
  );
  ctx.textAlign = 'left';
}

function drawCoulombField(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  s: MicroLabState,
  r: ReturnType<typeof evaluateMicroLab>,
  lang: Lang
) {
  const q1 = s.q1 ?? 2;
  const q2 = s.q2 ?? 2;
  const dist = s.distance ?? 3.0;
  const spanPx = ((dist - 0.8) / (5.0 - 0.8)) * (w * 0.52) + w * 0.16;
  const x1 = w / 2 - spanPx / 2;
  const x2 = w / 2 + spanPx / 2;
  const cy = h * 0.52;

  // Draw 2D Electric Field vector grid
  const cols = 17;
  const rows = 9;
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const px = ((col + 0.5) / cols) * w;
      const py = ((row + 0.5) / rows) * h;

      const dx1 = px - x1;
      const dy1 = py - cy;
      const d1Sq = dx1 * dx1 + dy1 * dy1 + 400;
      const d1 = Math.sqrt(d1Sq);

      const dx2 = px - x2;
      const dy2 = py - cy;
      const d2Sq = dx2 * dx2 + dy2 * dy2 + 400;
      const d2 = Math.sqrt(d2Sq);

      if (d1 < 30 || d2 < 30) continue;

      const ex = (q1 * dx1) / (d1Sq * d1) + (q2 * dx2) / (d2Sq * d2);
      const ey = (q1 * dy1) / (d1Sq * d1) + (q2 * dy2) / (d2Sq * d2);
      const mag = Math.hypot(ex, ey);
      if (mag < 1e-7) continue;

      const ux = ex / mag;
      const uy = ey / mag;
      const alpha = Math.min(0.85, 0.18 + Math.log10(1 + mag * 1.8e5) * 0.35);
      const len = 14;

      ctx.strokeStyle = `rgba(125, 211, 252, ${alpha.toFixed(2)})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(px - ux * len * 0.5, py - uy * len * 0.5);
      ctx.lineTo(px + ux * len * 0.5, py + uy * len * 0.5);
      ctx.stroke();

      // Tiny arrowhead
      const hx = px + ux * len * 0.5;
      const hy = py + uy * len * 0.5;
      ctx.fillStyle = `rgba(125, 211, 252, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(hx, hy, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Force arrows between charges
  const isAttract = Boolean(r.derived.isAttractive);
  const fMag = Number(r.derived.forceMagMn ?? 0);
  if (fMag > 0.1) {
    const fLen = Math.min(72, 22 + fMag * 0.9);
    const pulse = 1 + Math.sin(t * 5) * 0.08;
    const drawForceArrow = (fromX: number, dir: 1 | -1) => {
      const toX = fromX + dir * fLen * pulse;
      ctx.strokeStyle = isAttract ? '#22c55e' : '#f43f5e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(fromX, cy);
      ctx.lineTo(toX, cy);
      ctx.stroke();
      ctx.fillStyle = isAttract ? '#22c55e' : '#f43f5e';
      ctx.beginPath();
      ctx.moveTo(toX + dir * 7, cy);
      ctx.lineTo(toX - dir * 5, cy - 6);
      ctx.lineTo(toX - dir * 5, cy + 6);
      ctx.fill();
    };
    drawForceArrow(x1, isAttract ? 1 : -1);
    drawForceArrow(x2, isAttract ? -1 : 1);
  }

  // Draw the two point charges
  const drawCharge = (cx: number, q: number, label: string) => {
    const color = q > 0 ? '#f43f5e' : q < 0 ? '#38bdf8' : '#64748b';
    const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, 34);
    grad.addColorStop(0, color);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, 34, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(cx, cy, 20, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = '#faf6ee';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#081018';
    ctx.font = 'bold 13px ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`${q > 0 ? '+' : ''}${q}`, cx, cy + 5);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '11px ui-monospace, monospace';
    ctx.fillText(`${label} (${q} μC)`, cx, cy + 38);
  };

  drawCharge(x1, q1, 'q₁');
  drawCharge(x2, q2, 'q₂');

  // Distance ruler & force readout
  const ry = cy + 64;
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(x1, ry);
  ctx.lineTo(x2, ry);
  ctx.moveTo(x1, ry - 6);
  ctx.lineTo(x1, ry + 6);
  ctx.moveTo(x2, ry - 6);
  ctx.lineTo(x2, ry + 6);
  ctx.stroke();

  ctx.fillStyle = r.passed ? '#4ade80' : '#e0a84b';
  ctx.font = 'bold 12px ui-monospace, monospace';
  ctx.textAlign = 'center';
  ctx.fillText(
    `r = ${dist.toFixed(2)} m  ·  |F| = ${fMag.toFixed(1)} mN  (${lang === 'zh' ? '目标 35~45 mN 吸引' : 'Target 35–45 mN Attract'})`,
    w / 2,
    ry + 22
  );
  ctx.textAlign = 'left';
}

function drawElectronDrift(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  s: MicroLabState,
  r: ReturnType<typeof evaluateMicroLab>,
  lang: Lang
) {
  const voltage = s.voltage ?? 3;
  const lenFactor = s.lengthFactor ?? 2;
  const scatter = s.tempScattering ?? 2.5;
  const current = Number(r.derived.current ?? 0);
  const power = Number(r.derived.joulePower ?? 0);

  const wireW = Math.min(w * 0.72, w * 0.32 + lenFactor * w * 0.14);
  const wireH = 128;
  const wx = (w - wireW) / 2;
  const wy = h * 0.52 - wireH / 2;

  // Copper cutaway conductor tube with thermal glow
  const heatAlpha = Math.min(0.45, (power / 24) * 0.45);
  ctx.fillStyle = `rgba(239, 68, 68, ${heatAlpha.toFixed(2)})`;
  ctx.fillRect(wx, wy, wireW, wireH);
  ctx.strokeStyle = power > 18 ? '#ef4444' : '#e0a84b';
  ctx.lineWidth = 3;
  ctx.strokeRect(wx, wy, wireW, wireH);

  // +V Left Terminal & 0V Right Terminal
  ctx.fillStyle = '#f43f5e';
  ctx.fillRect(wx - 28, wy + 20, 28, wireH - 40);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(wx + wireW, wy + 20, 28, wireH - 40);

  ctx.fillStyle = '#faf6ee';
  ctx.font = 'bold 12px ui-monospace, monospace';
  ctx.textAlign = 'center';
  ctx.fillText(`+${voltage.toFixed(1)}V`, wx - 14, wy + wireH / 2 + 4);
  ctx.fillText('0V (−)', wx + wireW + 14, wy + wireH / 2 + 4);

  // Vibrating copper lattice ions (amplitude scales with tempScattering)
  const ionCols = Math.max(4, Math.round(lenFactor * 4));
  const ionRows = 3;
  for (let row = 0; row < ionRows; row++) {
    for (let col = 0; col < ionCols; col++) {
      const vib = (scatter - 0.8) * 2.2;
      const ix = wx + ((col + 0.5) / ionCols) * wireW + Math.sin(t * 14 + col * 2.1 + row) * vib;
      const iy = wy + ((row + 0.5) / ionRows) * wireH + Math.cos(t * 12 + row * 3.3 + col) * vib;
      ctx.beginPath();
      ctx.arc(ix, iy, 9, 0, Math.PI * 2);
      ctx.fillStyle = power > 18 ? '#dc2626' : '#92400e';
      ctx.fill();
      ctx.fillStyle = '#fde68a';
      ctx.font = 'bold 9px ui-monospace, monospace';
      ctx.fillText('+', ix, iy + 3);
    }
  }

  // Free electrons drifting RIGHT-TO-LEFT (- -> +)
  const speed = current * 42;
  for (let i = 0; i < 28; i++) {
    const base = (i * 83) % wireW;
    const ex = wx + ((base - t * speed + wireW * 100) % wireW);
    const ey = wy + 16 + ((i * 41) % (wireH - 32)) + Math.sin(t * 8 + i) * (scatter * 1.8);
    ctx.beginPath();
    ctx.arc(ex, ey, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = '#38bdf8';
    ctx.fill();
  }

  // Direction comparison annotations above and below wire
  ctx.fillStyle = '#e0a84b';
  ctx.font = 'bold 12px sans-serif';
  ctx.fillText(
    lang === 'zh'
      ? `常规电流方向 I = ${current.toFixed(2)} A  （+ 极 ───────→ − 极）`
      : `Conventional Current I = ${current.toFixed(2)} A  (+ ───────→ −)`,
    w / 2,
    wy - 18
  );
  ctx.fillStyle = '#38bdf8';
  ctx.fillText(
    lang === 'zh'
      ? '自由电子真实漂移方向 e⁻  （+ 极 ←─────── − 极）'
      : 'Actual Free Electron Drift e⁻  (+ ←─────── −)',
    w / 2,
    wy + wireH + 26
  );
  ctx.textAlign = 'left';
}

function drawOerstedSolenoid(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  s: MicroLabState,
  r: ReturnType<typeof evaluateMicroLab>,
  lang: Lang
) {
  const current = s.current ?? 1;
  const turns = s.turns ?? 20;
  const isIron = s.coreType === 'iron';
  const bMt = Number(r.derived.bFieldMt ?? 0);
  const pulled = Boolean(r.derived.armaturePulled);

  const cx = w * 0.42;
  const cy = h * 0.52;
  const solW = 210;
  const solH = 74;

  // Magnetic field loops around solenoid
  const loopCount = Math.min(5, Math.max(0, Math.ceil(Math.abs(bMt) / 80)));
  for (let i = 1; i <= loopCount; i++) {
    const rx = solW * 0.62 + i * 28;
    const ry = solH * 0.6 + i * 24;
    ctx.strokeStyle = bMt >= 0 ? 'rgba(56, 189, 248, 0.42)' : 'rgba(244, 63, 94, 0.42)';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([8, 6]);
    ctx.lineDashOffset = (bMt >= 0 ? -1 : 1) * t * 35;
    ctx.beginPath();
    ctx.ellipse(cx, cy - ry * 0.45, rx, ry * 0.52, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(cx, cy + ry * 0.45, rx, ry * 0.52, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Solenoid core (Iron vs Air)
  ctx.fillStyle = isIron ? '#475569' : 'rgba(30, 41, 59, 0.35)';
  ctx.strokeStyle = isIron ? '#94a3b8' : '#334155';
  ctx.lineWidth = 2;
  ctx.fillRect(cx - solW / 2 - 12, cy - solH / 2 + 12, solW + 24, solH - 24);
  ctx.strokeRect(cx - solW / 2 - 12, cy - solH / 2 + 12, solW + 24, solH - 24);

  // Copper coil windings
  const drawnWindings = Math.max(6, Math.min(20, Math.round(turns / 5)));
  for (let i = 0; i < drawnWindings; i++) {
    const wx = cx - solW / 2 + (i / (drawnWindings - 1)) * solW;
    ctx.strokeStyle = '#e0a84b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(wx, cy - solH / 2);
    ctx.lineTo(wx, cy + solH / 2);
    ctx.stroke();
  }

  // N/S Pole labels
  if (Math.abs(current) > 0.05) {
    ctx.font = 'bold 16px ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = current > 0 ? '#38bdf8' : '#f43f5e';
    ctx.fillText(current > 0 ? 'S' : 'N', cx - solW / 2 - 28, cy + 6);
    ctx.fillStyle = current > 0 ? '#f43f5e' : '#38bdf8';
    ctx.fillText(current > 0 ? 'N' : 'S', cx + solW / 2 + 28, cy + 6);
  }

  // Hinged iron relay armature on the right
  const ax = cx + solW / 2 + 95;
  const pivotY = cy + 68;
  const tilt = pulled ? -0.24 : 0.16;
  ctx.save();
  ctx.translate(ax, pivotY);
  ctx.rotate(tilt);
  ctx.fillStyle = pulled ? '#22c55e' : '#94a3b8';
  ctx.fillRect(-8, -118, 16, 118);
  ctx.restore();

  // Pivot & contact label
  ctx.beginPath();
  ctx.arc(ax, pivotY, 7, 0, Math.PI * 2);
  ctx.fillStyle = '#e0a84b';
  ctx.fill();

  ctx.fillStyle = pulled ? '#4ade80' : '#94a3b8';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(
    pulled
      ? lang === 'zh'
        ? '衔铁已吸合! (≥250 mT)'
        : 'Armature Pulled! (≥250 mT)'
      : lang === 'zh'
        ? '铁质衔铁（阈值 250 mT）'
        : 'Iron Armature (250 mT min)',
    ax + 16,
    cy - 66
  );
  ctx.textAlign = 'left';
}

function drawFaradayInduction(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  s: MicroLabState,
  r: ReturnType<typeof evaluateMicroLab>,
  lang: Lang
) {
  const omega = s.omega ?? 15;
  const peak = Number(r.derived.peakEmf ?? 0);
  const freq = Number(r.derived.freqHz ?? 0);

  // Left: Spinning N-S magnet inside copper stator coil
  const cx = w * 0.27;
  const cy = h * 0.54;
  const statorR = Math.min(w * 0.16, h * 0.31);

  // Stator copper coil ring
  ctx.beginPath();
  ctx.arc(cx, cy, statorR, 0, Math.PI * 2);
  ctx.strokeStyle = '#e0a84b';
  ctx.lineWidth = 8;
  ctx.stroke();

  // Spinning rotor magnet
  const angle = t * (omega * 0.12);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  const magL = statorR * 1.25;
  const magH = 28;
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(0, -magH / 2, magL / 2, magH);
  ctx.fillStyle = '#3b82f6';
  ctx.fillRect(-magL / 2, -magH / 2, magL / 2, magH);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 12px ui-monospace, monospace';
  ctx.textAlign = 'center';
  ctx.fillText('N', magL * 0.25, 4);
  ctx.fillText('S', -magL * 0.25, 4);
  ctx.restore();

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '12px ui-monospace, monospace';
  ctx.textAlign = 'center';
  ctx.fillText(`ω = ${omega} rad/s · f = ${freq.toFixed(1)} Hz`, cx, cy + statorR + 28);

  // Right: Live AC Sinusoidal EMF Oscilloscope
  const sx = w * 0.52;
  const sy = 48;
  const sw = w * 0.44;
  const sh = h - 84;
  const midY = sy + sh / 2;

  ctx.fillStyle = '#071117';
  ctx.strokeStyle = '#25394a';
  ctx.lineWidth = 1.5;
  ctx.fillRect(sx, sy, sw, sh);
  ctx.strokeRect(sx, sy, sw, sh);

  // Target 10-14V peak band guides
  const vScale = (sh * 0.42) / 18;
  const drawTargetBand = (sign: 1 | -1) => {
    const y1 = midY - sign * 10 * vScale;
    const y2 = midY - sign * 14 * vScale;
    ctx.fillStyle = 'rgba(34, 197, 94, 0.12)';
    ctx.fillRect(sx + 1, Math.min(y1, y2), sw - 2, Math.abs(y2 - y1));
  };
  drawTargetBand(1);
  drawTargetBand(-1);

  // Zero axis
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.3)';
  ctx.beginPath();
  ctx.moveTo(sx, midY);
  ctx.lineTo(sx + sw, midY);
  ctx.stroke();

  // Sinusoidal trace
  ctx.strokeStyle = r.passed ? '#22c55e' : '#38bdf8';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  for (let i = 0; i <= 140; i++) {
    const frac = i / 140;
    const px = sx + frac * sw;
    const phase = frac * Math.max(1, freq * 0.35) * Math.PI * 2 - t * Math.max(1.5, omega * 0.12);
    const val = peak * Math.sin(phase);
    const py = Math.max(sy + 6, Math.min(sy + sh - 6, midY - val * vScale));
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();

  ctx.fillStyle = '#86efac';
  ctx.font = '11px ui-monospace, monospace';
  ctx.textAlign = 'left';
  ctx.fillText(
    lang === 'zh'
      ? `感生交流波形 e(t) · 绿带目标 10~14V`
      : `Induced AC e(t) · Target 10–14V`,
    sx + 10,
    sy + 18
  );
}

function drawPnJunction(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  s: MicroLabState,
  r: ReturnType<typeof evaluateMicroLab>,
  lang: Lang
) {
  const pDop = s.pDoping ?? 1;
  const nDop = s.nDoping ?? 1;
  const bias = s.biasVoltage ?? -1;
  const formed = Boolean(r.derived.junctionFormed);
  const depW = Number(r.derived.depletionWidth ?? 0);
  const currentMa = Number(r.derived.currentMa ?? 0);

  const bx = w * 0.12;
  const bw = w * 0.76;
  const by = h * 0.24;
  const bh = h * 0.54;
  const midX = bx + bw / 2;

  // P-side (left) and N-side (right)
  ctx.fillStyle = `rgba(244, 63, 94, ${(0.08 + pDop * 0.04).toFixed(2)})`;
  ctx.fillRect(bx, by, bw / 2, bh);
  ctx.fillStyle = `rgba(56, 189, 248, ${(0.08 + nDop * 0.04).toFixed(2)})`;
  ctx.fillRect(midX, by, bw / 2, bh);

  // Depletion zone barrier in middle
  if (formed) {
    const depPx = Math.max(12, Math.min(bw * 0.42, depW * 58));
    ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
    ctx.fillRect(midX - depPx / 2, by, depPx, bh);
    ctx.strokeStyle = bias >= 0.7 ? '#22c55e' : '#e0a84b';
    ctx.lineWidth = 2;
    ctx.strokeRect(midX - depPx / 2, by, depPx, bh);

    ctx.fillStyle = '#fde68a';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(
      lang === 'zh' ? '耗尽层势垒' : 'Depletion Zone',
      midX,
      by - 10
    );
  }

  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 2;
  ctx.strokeRect(bx, by, bw, bh);

  // Holes (+) on P-side & Electrons (-) on N-side
  const flowSpeed = formed && currentMa > 2 ? Math.min(130, 24 + currentMa * 1.1) : 0;
  for (let i = 0; i < pDop * 4; i++) {
    const span = flowSpeed > 0 ? bw * 0.8 : bw * 0.38;
    const hx = bx + 16 + (((i * 37) + t * flowSpeed) % span);
    const hy = by + 18 + ((i * 29) % (bh - 36));
    ctx.beginPath();
    ctx.arc(hx, hy, 6, 0, Math.PI * 2);
    ctx.strokeStyle = '#fb7185';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#fb7185';
    ctx.font = 'bold 10px ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('+', hx, hy + 3.5);
  }

  for (let i = 0; i < nDop * 4; i++) {
    const span = flowSpeed > 0 ? bw * 0.8 : bw * 0.38;
    const ex = bx + bw - 16 - (((i * 41) + t * flowSpeed) % span);
    const ey = by + 18 + ((i * 31) % (bh - 36));
    ctx.beginPath();
    ctx.arc(ex, ey, 5.5, 0, Math.PI * 2);
    ctx.fillStyle = '#38bdf8';
    ctx.fill();
    ctx.fillStyle = '#081018';
    ctx.font = 'bold 10px ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('−', ex, ey + 3.5);
  }

  ctx.fillStyle = '#fda4af';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(lang === 'zh' ? 'P 型硅（硼 · 空穴）' : 'P-Type (Boron Holes)', bx + bw * 0.22, by + bh + 24);
  ctx.fillStyle = '#7dd3fc';
  ctx.fillText(lang === 'zh' ? 'N 型硅（磷 · 电子）' : 'N-Type (Phosphorus e⁻)', bx + bw * 0.78, by + bh + 24);
  ctx.textAlign = 'left';
}

function drawMaxwellWave(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  s: MicroLabState,
  r: ReturnType<typeof evaluateMicroLab>,
  lang: Lang
) {
  const amp = s.amplitude ?? 4;
  const lambdaM = Number(r.derived.wavelengthM ?? 3.0);
  const speedRatio = Number(r.derived.waveSpeedRatio ?? 1.0);

  const startX = w * 0.14;
  const endX = w * 0.92;
  const spanX = endX - startX;
  const midY = h * 0.54;

  // Dipole antenna oscillating on the left
  ctx.strokeStyle = '#e0a84b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(startX - 24, midY - 62);
  ctx.lineTo(startX - 24, midY + 62);
  ctx.stroke();

  const oscY = midY + Math.sin(t * 6) * 34;
  ctx.beginPath();
  ctx.arc(startX - 24, oscY, 8, 0, Math.PI * 2);
  ctx.fillStyle = '#38bdf8';
  ctx.fill();

  // Propagation axis k
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(startX, midY);
  ctx.lineTo(endX, midY);
  ctx.stroke();

  // Map physical wavelength lambdaM (meters) to pixels (scale: 1m = 68px)
  const lambdaPx = Math.max(42, Math.min(spanX * 0.9, lambdaM * 68));
  const waveAmp = 14 + amp * 8.5;
  const phaseShift = t * 5.2 * speedRatio;

  // Vertical Electric Field E(x,t) (amber) + Slanted Magnetic Field B(x,t) (cyan)
  const samples = 96;
  ctx.strokeStyle = '#e0a84b';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  for (let i = 0; i <= samples; i++) {
    const x = startX + (i / samples) * spanX;
    const val = Math.sin(((x - startX) / lambdaPx) * Math.PI * 2 - phaseShift);
    const ey = midY - val * waveAmp;
    if (i === 0) ctx.moveTo(x, ey);
    else ctx.lineTo(x, ey);
  }
  ctx.stroke();

  // Perspective horizontal Magnetic Field B(x,t) (cyan)
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  for (let i = 0; i <= samples; i++) {
    const x = startX + (i / samples) * spanX;
    const val = Math.sin(((x - startX) / lambdaPx) * Math.PI * 2 - phaseShift);
    const bx = x + val * waveAmp * 0.42;
    const by = midY + val * waveAmp * 0.34;
    if (i === 0) ctx.moveTo(bx, by);
    else ctx.lineTo(bx, by);
  }
  ctx.stroke();

  // Orthogonal field spokes every few samples
  for (let i = 4; i <= samples; i += 6) {
    const x = startX + (i / samples) * spanX;
    const val = Math.sin(((x - startX) / lambdaPx) * Math.PI * 2 - phaseShift);
    ctx.strokeStyle = 'rgba(224, 168, 75, 0.32)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, midY);
    ctx.lineTo(x, midY - val * waveAmp);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(56, 189, 248, 0.32)';
    ctx.beginPath();
    ctx.moveTo(x, midY);
    ctx.lineTo(x + val * waveAmp * 0.42, midY + val * waveAmp * 0.34);
    ctx.stroke();
  }

  // Wavelength caliper
  const calY = midY - waveAmp - 26;
  const calEnd = Math.min(endX, startX + lambdaPx);
  ctx.strokeStyle = r.passed ? '#22c55e' : '#f8fafc';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(startX, calY);
  ctx.lineTo(calEnd, calY);
  ctx.moveTo(startX, calY - 6);
  ctx.lineTo(startX, calY + 6);
  ctx.moveTo(calEnd, calY - 6);
  ctx.lineTo(calEnd, calY + 6);
  ctx.stroke();

  ctx.fillStyle = r.passed ? '#4ade80' : '#faf6ee';
  ctx.font = 'bold 12px ui-monospace, monospace';
  ctx.textAlign = 'center';
  ctx.fillText(
    `λ = ${lambdaM.toFixed(2)} m (${lang === 'zh' ? '目标 2.80~3.20 m' : 'Target 2.80–3.20 m'})`,
    (startX + calEnd) / 2,
    calY - 8
  );

  // Legend
  ctx.textAlign = 'left';
  ctx.fillStyle = '#e0a84b';
  ctx.fillText(lang === 'zh' ? '━━ 电场 E（垂直振荡）' : '━━ E-Field (Vertical)', startX, h - 22);
  ctx.fillStyle = '#38bdf8';
  ctx.fillText(lang === 'zh' ? '━━ 磁场 B（正交振荡）' : '━━ B-Field (Orthogonal)', startX + 200, h - 22);
}
