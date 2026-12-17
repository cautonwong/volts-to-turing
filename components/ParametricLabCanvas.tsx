'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PLAY_MODE_META, TIER_META } from '@/lib/data/electricKingdomCatalog';
import { getActiveParametricSpec } from '@/lib/data/masteryCurriculum';
import { evaluateParametricPhysics } from '@/lib/sim/parametricPhysics';
import { soundFx } from '@/lib/sim/soundFx';
import {
  AcademicTier,
  Lang,
  ParametricLabPhase,
  ParametricLabSpec,
  ParametricLabState,
} from '@/lib/sim/types';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Flame,
  Hand,
  HelpCircle,
  Lock,
  Sparkles,
  Wrench,
  Zap,
} from 'lucide-react';

interface ParametricLabCanvasProps {
  spec: ParametricLabSpec;
  state: ParametricLabState;
  phase?: ParametricLabPhase;
  tier?: AcademicTier;
  districtStreet?: string;
  accentHex?: string;
  lang: Lang;
  onChange: (next: ParametricLabState) => void;
  onCompletePrediction?: (firstTryCorrect: boolean) => void;
}

/** Convert optical wavelength in nm (380..750nm visible, plus UV/IR tint) to RGB hex */
function wavelengthToColor(nm: number): string {
  if (nm < 380) return '#a855f7'; // UV violet
  if (nm < 440) return '#818cf8'; // Violet-indigo
  if (nm < 490) return '#38bdf8'; // Blue
  if (nm < 515) return '#2dd4bf'; // Cyan-teal
  if (nm < 565) return '#4ade80'; // Green
  if (nm < 590) return '#facc15'; // Yellow
  if (nm < 625) return '#fb923c'; // Orange
  if (nm <= 750) return '#ef4444'; // Red
  return '#be123c'; // Near-IR deep crimson
}

export default function ParametricLabCanvas({
  spec,
  state,
  phase = 'calibrate',
  tier = 2,
  districtStreet,
  accentHex = '#38bdf8',
  lang,
  onChange,
  onCompletePrediction,
}: ParametricLabCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [showFormulaT1, setShowFormulaT1] = useState(false);
  const [isDraggingCanvas, setIsDraggingCanvas] = useState(false);
  const [pickedOptionIdx, setPickedOptionIdx] = useState<number | null>(null);
  const [hadWrongPrediction, setHadWrongPrediction] = useState(false);

  const activeSpec = useMemo(
    () => getActiveParametricSpec(spec, phase),
    [spec, phase]
  );

  const lockedKey: 'a' | 'b' | 'c' | undefined =
    phase === 'field' ? spec.fieldChallenge?.lockedKey : undefined;

  const evalRes = useMemo(
    () => evaluateParametricPhysics(activeSpec, state),
    [activeSpec, state]
  );

  // Keep latest values in refs for smooth 60fps canvas animation without restarting RAF
  const stateRef = useRef(state);
  const specRef = useRef(activeSpec);
  const evalRef = useRef(evalRes);
  const accentRef = useRef(accentHex);
  const phaseRef = useRef(phase);
  const lockedKeyRef = useRef(lockedKey);

  useEffect(() => {
    stateRef.current = state;
    specRef.current = activeSpec;
    evalRef.current = evalRes;
    accentRef.current = accentHex;
    phaseRef.current = phase;
    lockedKeyRef.current = lockedKey;
  }, [state, activeSpec, evalRes, accentHex, phase, lockedKey]);

  const handleRepairFault = useCallback(() => {
    soundFx.playFaultRepair();
    onChange({ ...stateRef.current, faultCleared: true });
  }, [onChange]);

  const applyCanvasDirectInteraction = useCallback(
    (clientX: number, clientY: number, isInitialClick: boolean) => {
      if (phaseRef.current === 'predict') return;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      const w = Math.max(1, rect.width);
      const h = Math.max(1, rect.height);
      const cx = w * 0.5;
      const cy = h * 0.5;
      const curState = stateRef.current;
      const sp = specRef.current;
      const ev = evalRef.current;
      const locked = lockedKeyRef.current;

      // 1. Clicking directly on the pulsing hardware fault node repairs it immediately!
      if (ev.faultActive && isInitialClick) {
        const fx = cx;
        const fy = cy;
        if (Math.hypot(x - fx, y - fy) <= 64) {
          handleRepairFault();
          return;
        }
      }

      // Snap helper for any control key (respects Field Incident disturbance lock)
      const setControlFrac = (key: 'a' | 'b' | 'c', frac: number) => {
        if (locked === key) return;
        const ctrl = sp.controls.find((c) => c.key === key);
        if (!ctrl) return;
        const clamped = Math.max(0, Math.min(1, frac));
        const raw = ctrl.min + clamped * (ctrl.max - ctrl.min);
        const steps = Math.round((raw - ctrl.min) / ctrl.step);
        const snapped = Number(
          Math.max(ctrl.min, Math.min(ctrl.max, ctrl.min + steps * ctrl.step)).toFixed(3)
        );
        if (snapped !== curState[key]) {
          onChange({ ...curState, [key]: snapped });
        }
      };

      const kind = sp.formulaKind;
      if (kind === 'coulomb_force') {
        const maxHalf = Math.min(w * 0.34, 240);
        const frac = Math.min(1, Math.max(0, Math.abs(x - cx) / maxHalf));
        setControlFrac(locked === 'c' ? 'a' : 'c', frac);
      } else if (kind === 'capacitor_geo') {
        const gapFrac = Math.min(1, Math.max(0, Math.abs(y - cy) / Math.min(h * 0.32, 110)));
        const areaFrac = Math.min(1, Math.max(0, Math.abs(x - cx) / Math.min(w * 0.34, 220)));
        const ctrlA = sp.controls[0];
        const ctrlB = sp.controls[1];
        const snapVal = (ctrl: typeof ctrlA, f: number) => {
          const r = ctrl.min + f * (ctrl.max - ctrl.min);
          const st = Math.round((r - ctrl.min) / ctrl.step);
          return Number(Math.max(ctrl.min, Math.min(ctrl.max, ctrl.min + st * ctrl.step)).toFixed(3));
        };
        onChange({
          ...curState,
          a: locked === 'a' ? curState.a : snapVal(ctrlA, areaFrac),
          b: locked === 'b' ? curState.b : snapVal(ctrlB, gapFrac),
        });
      } else if (kind === 'rlc_resonance' || kind === 'rc_transient') {
        const plotW = Math.min(w * 0.78, 560);
        const px0 = cx - plotW / 2;
        setControlFrac(locked === 'c' ? 'a' : 'c', (x - px0) / plotW);
      } else if (kind === 'solar_mppt' || kind === 'buck_pwm') {
        const plotW = Math.min(w * 0.78, 560);
        const px0 = cx - plotW / 2;
        setControlFrac(locked === 'b' ? 'a' : 'b', (x - px0) / plotW);
      } else if (kind === 'photon_quantum') {
        const barW = Math.min(w * 0.72, 460);
        const barX = cx - barW / 2;
        const nmFrac = Math.max(0, Math.min(1, (x - barX) / barW));
        setControlFrac(locked === 'a' ? 'b' : 'a', 1 - nmFrac);
      } else if (kind === 'hv_transmission') {
        const spanW = Math.min(w * 0.64, 460);
        setControlFrac(locked === 'b' ? 'a' : 'b', (x - (cx - spanW / 2)) / spanW);
      } else {
        const spanW = Math.min(w * 0.66, 480);
        setControlFrac(locked === 'a' ? 'b' : 'a', (x - (cx - spanW / 2)) / spanW);
      }
    },
    [handleRepairFault, onChange]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let t = 0;

    const renderFrame = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(320, Math.floor(rect.width));
      const h = Math.max(220, Math.floor(rect.height));

      if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      t += 0.025;

      const s = stateRef.current;
      const sp = specRef.current;
      const ev = evalRef.current;
      const accent = accentRef.current;

      // 1. Crisp Dark Lab Blueprint Background + Subtle Grid
      ctx.fillStyle = '#091118';
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = 'rgba(56, 189, 248, 0.06)';
      ctx.lineWidth = 1;
      const gridStep = 32;
      ctx.beginPath();
      for (let gx = gridStep; gx < w; gx += gridStep) {
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, h);
      }
      for (let gy = gridStep; gy < h; gy += gridStep) {
        ctx.moveTo(0, gy);
        ctx.lineTo(w, gy);
      }
      ctx.stroke();

      // Subtle vignette glow behind apparatus
      const cx = w * 0.5;
      const cy = h * 0.5;
      const bgGlow = ctx.createRadialGradient(cx, cy, 20, cx, cy, Math.max(w, h) * 0.55);
      bgGlow.addColorStop(
        0,
        ev.safetyTripped
          ? 'rgba(239, 68, 68, 0.14)'
          : ev.passed
            ? 'rgba(34, 197, 94, 0.14)'
            : 'rgba(56, 189, 248, 0.09)'
      );
      bgGlow.addColorStop(1, 'rgba(9, 17, 24, 0)');
      ctx.fillStyle = bgGlow;
      ctx.fillRect(0, 0, w, h);

      // 2. Domain-Authentic Animated Apparatus Visualization
      const kind = sp.formulaKind;

      if (kind === 'ohm_dc' || kind === 'resistivity_wire' || kind === 'electrochem_cell') {
        const boxW = Math.min(w * 0.72, 520);
        const boxH = Math.min(h * 0.58, 230);
        const left = cx - boxW / 2;
        const right = cx + boxW / 2;
        const top = cy - boxH / 2;
        const bot = cy + boxH / 2;

        // Loop wire frame
        const wireThickness = kind === 'resistivity_wire' ? Math.max(2, Math.min(10, s.c * 1.4)) : 3.5;
        ctx.strokeStyle = ev.safetyTripped ? '#ef4444' : ev.passed ? '#4ade80' : '#d4a459';
        ctx.lineWidth = wireThickness;
        ctx.strokeRect(left, top, boxW, boxH);

        // Moving electron stream along perimeter
        const speed = ev.safetyTripped ? 0 : Math.max(0.25, ev.visualNorm * 2.8);
        const perimeter = 2 * (boxW + boxH);
        const dotCount = 24;
        for (let i = 0; i < dotCount; i++) {
          const dist = ((i / dotCount) * perimeter + t * speed * 42) % perimeter;
          let px = left;
          let py = top;
          if (dist < boxW) {
            px = left + dist;
            py = top;
          } else if (dist < boxW + boxH) {
            px = right;
            py = top + (dist - boxW);
          } else if (dist < 2 * boxW + boxH) {
            px = right - (dist - boxW - boxH);
            py = bot;
          } else {
            px = left;
            py = bot - (dist - 2 * boxW - boxH);
          }
          ctx.fillStyle = '#38bdf8';
          ctx.beginPath();
          ctx.arc(px, py, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }

        // Left Battery / Cell Box
        ctx.fillStyle = '#152230';
        ctx.strokeStyle = '#e0a84b';
        ctx.lineWidth = 2;
        ctx.fillRect(left - 24, cy - 36, 48, 72);
        ctx.strokeRect(left - 24, cy - 36, 48, 72);
        ctx.fillStyle = '#fbbf24';
        ctx.font = 'bold 12px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(kind === 'resistivity_wire' ? '12V' : `${s.a.toFixed(1)}V`, left, cy + 4);
        ctx.fillText('+', left, cy - 16);
        ctx.fillText('−', left, cy + 26);

        // Top Resistor / Wire Sample Segment
        const resW = kind === 'resistivity_wire' ? Math.min(boxW * 0.65, 70 + s.b * 3.5) : 110;
        ctx.fillStyle = '#1e293b';
        ctx.strokeStyle = accent;
        ctx.lineWidth = 2;
        ctx.fillRect(cx - resW / 2, top - 14, resW, 28);
        ctx.strokeRect(cx - resW / 2, top - 14, resW, 28);
        ctx.fillStyle = '#f8fafc';
        ctx.font = 'bold 11px monospace';
        ctx.fillText(
          kind === 'resistivity_wire'
            ? `L=${s.b}m · S=${s.c}mm²`
            : kind === 'electrochem_cell'
              ? `r=${s.b}Ω · R=${s.c}Ω`
              : `R=${s.b}Ω`,
          cx,
          top + 4
        );

        // Right Glowing Lamp / Load Indicator
        const glowR = 24 + ev.visualNorm * 38;
        const bulbGrad = ctx.createRadialGradient(right, cy, 4, right, cy, glowR);
        bulbGrad.addColorStop(
          0,
          ev.safetyTripped
            ? 'rgba(239, 68, 68, 0.95)'
            : `rgba(251, 191, 36, ${Math.min(0.95, 0.25 + ev.visualNorm * 0.7)})`
        );
        bulbGrad.addColorStop(1, 'rgba(251, 191, 36, 0)');
        ctx.fillStyle = bulbGrad;
        ctx.beginPath();
        ctx.arc(right, cy, glowR, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#141e29';
        ctx.strokeStyle = ev.safetyTripped ? '#ef4444' : '#fbbf24';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(right, cy, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Filament zigzag inside bulb
        ctx.strokeStyle = ev.safetyTripped ? '#f87171' : '#fef08a';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(right - 9, cy + 6);
        ctx.lineTo(right - 4, cy - 6);
        ctx.lineTo(right, cy + 4);
        ctx.lineTo(right + 4, cy - 6);
        ctx.lineTo(right + 9, cy + 6);
        ctx.stroke();

        // Center Live Meter Readout inside circuit
        ctx.fillStyle = '#94a3b8';
        ctx.font = '12px monospace';
        ctx.fillText(sp.primaryLabel[lang], cx, cy - 8);
        ctx.fillStyle = ev.passed ? '#4ade80' : '#faf6ee';
        ctx.font = 'bold 22px monospace';
        ctx.fillText(ev.primaryText, cx, cy + 18);
      } else if (kind === 'coulomb_force' || kind === 'capacitor_geo') {
        if (kind === 'coulomb_force') {
          const sep = Math.min(w * 0.56, Math.max(90, s.c * 145));
          const x1 = cx - sep / 2;
          const x2 = cx + sep / 2;

          // Field arcs between q1 and q2
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
          ctx.lineWidth = 1.4;
          for (let k = -3; k <= 3; k++) {
            ctx.beginPath();
            ctx.moveTo(x1, cy);
            ctx.quadraticCurveTo(cx, cy + k * 28, x2, cy);
            ctx.stroke();
          }

          // Pulsing force arrows
          const arrowLen = Math.min(80, 18 + ev.visualNorm * 58);
          ctx.strokeStyle = '#fbbf24';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(x1 - 24, cy);
          ctx.lineTo(x1 - 24 - arrowLen, cy);
          ctx.moveTo(x2 + 24, cy);
          ctx.lineTo(x2 + 24 + arrowLen, cy);
          ctx.stroke();

          // Spheres q1 & q2
          const r1 = 16 + Math.min(14, s.a * 1.4);
          const r2 = 16 + Math.min(14, s.b * 1.4);
          [
            { x: x1, r: r1, label: `+${s.a}μC`, color: '#f97316' },
            { x: x2, r: r2, label: `+${s.b}μC`, color: '#38bdf8' },
          ].forEach((q) => {
            ctx.fillStyle = q.color;
            ctx.beginPath();
            ctx.arc(q.x, cy, q.r, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#091118';
            ctx.font = 'bold 11px monospace';
            ctx.textAlign = 'center';
            ctx.fillText(q.label, q.x, cy + 4);
          });

          ctx.fillStyle = '#cbd5e1';
          ctx.font = '12px monospace';
          ctx.textAlign = 'center';
          ctx.fillText(`r = ${s.c.toFixed(2)} m  ·  F = ${ev.primaryText}`, cx, cy + 88);
        } else {
          // Parallel plate capacitor geometry
          const plateW = Math.min(w * 0.56, 120 + s.a * 2.2);
          const gap = Math.max(26, Math.min(130, s.b * 15));
          const topY = cy - gap / 2;
          const botY = cy + gap / 2;

          // Dielectric slab in between
          const dieAlpha = Math.min(0.65, 0.08 + (s.c / 10) * 0.55);
          ctx.fillStyle = `rgba(99, 102, 241, ${dieAlpha})`;
          ctx.fillRect(cx - plateW / 2 + 8, topY + 6, plateW - 16, gap - 12);

          // Field arrows + polarized dipoles
          const cols = Math.max(4, Math.floor(plateW / 44));
          for (let i = 0; i < cols; i++) {
            const px = cx - plateW / 2 + ((i + 0.5) * plateW) / cols;
            ctx.strokeStyle = 'rgba(56, 189, 248, 0.65)';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(px, topY + 8);
            ctx.lineTo(px, botY - 8);
            ctx.stroke();

            // Animated charge pulses
            const py = topY + 10 + (((t * 30 + i * 17) % Math.max(10, gap - 20)));
            ctx.fillStyle = '#fde047';
            ctx.beginPath();
            ctx.arc(px, py, 2.5, 0, Math.PI * 2);
            ctx.fill();
          }

          // Top (+Q) and Bottom (-Q) copper plates
          ctx.fillStyle = '#f59e0b';
          ctx.fillRect(cx - plateW / 2, topY - 8, plateW, 12);
          ctx.fillStyle = '#38bdf8';
          ctx.fillRect(cx - plateW / 2, botY - 4, plateW, 12);

          ctx.fillStyle = '#faf6ee';
          ctx.font = 'bold 13px monospace';
          ctx.textAlign = 'center';
          ctx.fillText(
            `A=${s.a}cm² · d=${s.b}mm · εr=${s.c}  ⇒  C = ${ev.primaryText}`,
            cx,
            botY + 34
          );
        }
      } else if (kind === 'faraday_emf' || kind === 'transformer_ac' || kind === 'motor_drive') {
        if (kind === 'motor_drive') {
          // Spinning electric motor stator + rotor + live RPM dial
          const statorR = Math.min(h * 0.34, 88);
          const angle = t * (0.4 + ev.visualNorm * 4.5);

          // Stator poles (N / S)
          ctx.fillStyle = 'rgba(239, 68, 68, 0.25)';
          ctx.strokeStyle = '#ef4444';
          ctx.lineWidth = 2;
          ctx.fillRect(cx - statorR - 46, cy - 36, 36, 72);
          ctx.strokeRect(cx - statorR - 46, cy - 36, 36, 72);
          ctx.fillStyle = '#fca5a5';
          ctx.font = 'bold 16px monospace';
          ctx.textAlign = 'center';
          ctx.fillText('N', cx - statorR - 28, cy + 6);

          ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
          ctx.strokeStyle = '#38bdf8';
          ctx.fillRect(cx + statorR + 10, cy - 36, 36, 72);
          ctx.strokeRect(cx + statorR + 10, cy - 36, 36, 72);
          ctx.fillStyle = '#7dd3fc';
          ctx.fillText('S', cx + statorR + 28, cy + 6);

          // Rotor outer ring
          ctx.strokeStyle = ev.passed ? '#4ade80' : '#14b8a6';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(cx, cy, statorR, 0, Math.PI * 2);
          ctx.stroke();

          // Rotating 3-phase blades
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(angle);
          for (let b = 0; b < 3; b++) {
            ctx.rotate((Math.PI * 2) / 3);
            ctx.fillStyle = b === 0 ? '#f59e0b' : '#2dd4bf';
            ctx.beginPath();
            ctx.moveTo(0, -7);
            ctx.lineTo(statorR - 14, -14);
            ctx.lineTo(statorR - 14, 14);
            ctx.lineTo(0, 7);
            ctx.closePath();
            ctx.fill();
          }
          ctx.fillStyle = '#faf6ee';
          ctx.beginPath();
          ctx.arc(0, 0, 12, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

          ctx.fillStyle = '#faf6ee';
          ctx.font = 'bold 14px monospace';
          ctx.textAlign = 'center';
          ctx.fillText(`${ev.primaryText}  ·  ${ev.secondaryText}`, cx, cy + statorR + 30);
        } else {
          // Transformer iron core or Faraday generator + live AC sine wave
          const coreW = Math.min(w * 0.34, 170);
          const coreH = Math.min(h * 0.52, 145);
          const coreX = cx - coreW * 0.95;
          const coreY = cy - coreH / 2;

          // Laminated iron core frame
          ctx.strokeStyle = '#64748b';
          ctx.lineWidth = 14;
          ctx.strokeRect(coreX, coreY, coreW, coreH);

          // Pulsing magnetic flux inside core
          ctx.strokeStyle = `rgba(99, 102, 241, ${0.35 + 0.55 * Math.abs(Math.sin(t * 2))})`;
          ctx.lineWidth = 3;
          ctx.setLineDash([8, 6]);
          ctx.lineDashOffset = -t * 36;
          ctx.strokeRect(coreX, coreY, coreW, coreH);
          ctx.setLineDash([]);

          // Primary & Secondary Windings
          const leftLoops = kind === 'transformer_ac' ? Math.max(3, Math.min(10, Math.round(s.b / 60))) : Math.max(4, Math.min(12, Math.round(s.a / 20)));
          const rightLoops = kind === 'transformer_ac' ? Math.max(3, Math.min(12, Math.round(s.c / 60))) : 5;
          ctx.strokeStyle = '#f59e0b';
          ctx.lineWidth = 3;
          for (let i = 0; i < leftLoops; i++) {
            const yy = coreY + 14 + (i * (coreH - 28)) / Math.max(1, leftLoops - 1);
            ctx.beginPath();
            ctx.moveTo(coreX - 14, yy);
            ctx.lineTo(coreX + 14, yy);
            ctx.stroke();
          }
          ctx.strokeStyle = '#38bdf8';
          for (let i = 0; i < rightLoops; i++) {
            const yy = coreY + 14 + (i * (coreH - 28)) / Math.max(1, rightLoops - 1);
            ctx.beginPath();
            ctx.moveTo(coreX + coreW - 14, yy);
            ctx.lineTo(coreX + coreW + 14, yy);
            ctx.stroke();
          }

          // Right side live AC Sine Oscilloscope
          const scopeX = cx + 24;
          const scopeW = Math.min(w * 0.42, 260);
          const scopeH = Math.min(h * 0.54, 150);
          const scopeY = cy - scopeH / 2;

          ctx.fillStyle = '#060c11';
          ctx.strokeStyle = '#243547';
          ctx.lineWidth = 1.5;
          ctx.fillRect(scopeX, scopeY, scopeW, scopeH);
          ctx.strokeRect(scopeX, scopeY, scopeW, scopeH);

          // Axis
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
          ctx.beginPath();
          ctx.moveTo(scopeX, cy);
          ctx.lineTo(scopeX + scopeW, cy);
          ctx.stroke();

          // Live Sine trace
          const amp = Math.min(scopeH * 0.42, 12 + ev.visualNorm * (scopeH * 0.34));
          const freqVisual = kind === 'faraday_emf' ? 1 + s.c / 25 : 2.2;
          ctx.strokeStyle = ev.passed ? '#4ade80' : '#38bdf8';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          for (let px = 0; px <= scopeW; px += 3) {
            const phase = (px / scopeW) * Math.PI * 2 * freqVisual - t * 2.5;
            const py = cy - Math.sin(phase) * amp;
            if (px === 0) ctx.moveTo(scopeX + px, py);
            else ctx.lineTo(scopeX + px, py);
          }
          ctx.stroke();

          ctx.fillStyle = '#faf6ee';
          ctx.font = 'bold 12px monospace';
          ctx.textAlign = 'left';
          ctx.fillText(ev.primaryText, scopeX + 10, scopeY + 20);
        }
      } else if (kind === 'hv_transmission') {
        // Twin steel transmission towers + catenary power cable + loss heat glow
        const leftX = cx - Math.min(w * 0.3, 210);
        const rightX = cx + Math.min(w * 0.3, 210);
        const baseY = cy + 65;
        const topY = cy - 55;

        const drawTower = (tx: number, label: string) => {
          ctx.strokeStyle = '#94a3b8';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(tx - 24, baseY);
          ctx.lineTo(tx, topY);
          ctx.lineTo(tx + 24, baseY);
          ctx.moveTo(tx - 32, topY + 22);
          ctx.lineTo(tx + 32, topY + 22);
          ctx.moveTo(tx - 16, baseY - 40);
          ctx.lineTo(tx + 16, baseY - 40);
          ctx.stroke();
          ctx.fillStyle = '#cbd5e1';
          ctx.font = '11px monospace';
          ctx.textAlign = 'center';
          ctx.fillText(label, tx, baseY + 18);
        };

        drawTower(leftX, `${s.a} MW`);
        drawTower(rightX, `${s.b} kV`);

        // Catenary power line color reflects efficiency
        const eff = ev.primaryValue;
        const lineColor = eff >= 92 ? '#4ade80' : eff >= 75 ? '#fbbf24' : '#ef4444';
        ctx.strokeStyle = lineColor;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(leftX + 26, topY + 22);
        ctx.quadraticCurveTo(cx, topY + 56, rightX - 26, topY + 22);
        ctx.stroke();

        // Flowing power packets
        for (let i = 0; i < 8; i++) {
          const u = ((i / 8) + t * 0.3) % 1;
          const px = (1 - u) * (leftX + 26) + u * (rightX - 26);
          const py =
            (1 - u) * (1 - u) * (topY + 22) +
            2 * (1 - u) * u * (topY + 56) +
            u * u * (topY + 22);
          ctx.fillStyle = '#fef08a';
          ctx.beginPath();
          ctx.arc(px, py, 4, 0, Math.PI * 2);
          ctx.fill();
        }

        // Efficiency & Heat Loss readout positioned cleanly below the catenary cable
        ctx.fillStyle = lineColor;
        ctx.font = 'bold 20px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`η = ${ev.primaryText}`, cx, cy + 28);
        ctx.fillStyle = '#f87171';
        ctx.font = '12px monospace';
        ctx.fillText(`ΔP_loss = ${ev.secondaryText}`, cx, cy + 50);
      } else if (kind === 'rlc_resonance' || kind === 'solar_mppt' || kind === 'rc_transient') {
        // Real-Time Scientific Curve Plotter (RLC Bell / Solar P-V MPPT / RC Exponential)
        const plotW = Math.min(w * 0.78, 560);
        const plotH = Math.min(h * 0.62, 220);
        const px0 = cx - plotW / 2;
        const py0 = cy - plotH / 2 + 6;

        ctx.fillStyle = '#060d14';
        ctx.strokeStyle = '#26384b';
        ctx.lineWidth = 1.5;
        ctx.fillRect(px0, py0, plotW, plotH);
        ctx.strokeRect(px0, py0, plotW, plotH);

        // Gridlines
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.12)';
        for (let r = 1; r < 4; r++) {
          const gy = py0 + (plotH * r) / 4;
          ctx.beginPath();
          ctx.moveTo(px0, gy);
          ctx.lineTo(px0 + plotW, gy);
          ctx.stroke();
        }

        ctx.strokeStyle = ev.passed ? '#4ade80' : accent;
        ctx.lineWidth = 2.8;
        ctx.beginPath();

        let dotX = px0 + plotW * 0.5;
        let dotY = py0 + plotH * 0.5;

        if (kind === 'rlc_resonance') {
          const f0 = ev.primaryValue;
          const maxF = Math.max(f0 * 2.2, s.c * 1.4, 200);
          for (let i = 0; i <= 100; i++) {
            const f = (i / 100) * maxF + 1;
            const r = f / Math.max(1, f0);
            const resp = 1 / Math.sqrt(1 + Math.pow(4 * (r - 1 / Math.max(0.05, r)), 2));
            const x = px0 + (i / 100) * plotW;
            const y = py0 + plotH - 10 - resp * (plotH - 26);
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();

          // Resonant peak dashed marker
          const peakX = px0 + Math.min(1, f0 / maxF) * plotW;
          ctx.strokeStyle = 'rgba(250, 204, 21, 0.6)';
          ctx.setLineDash([5, 4]);
          ctx.beginPath();
          ctx.moveTo(peakX, py0);
          ctx.lineTo(peakX, py0 + plotH);
          ctx.stroke();
          ctx.setLineDash([]);

          dotX = px0 + Math.min(1, s.c / maxF) * plotW;
          dotY = py0 + plotH - 10 - (ev.secondaryValue / 100) * (plotH - 26);
        } else if (kind === 'solar_mppt') {
          const vMp = Math.max(12, 30 - 0.12 * (s.c - 25));
          const pMax = (s.a / 1000) * 300 * Math.max(0.7, 1 - 0.004 * (s.c - 25));
          for (let i = 0; i <= 100; i++) {
            const v = (i / 100) * 44;
            const d = (v - vMp) / 10;
            const p = pMax * Math.exp(-d * d);
            const x = px0 + (i / 100) * plotW;
            const y = py0 + plotH - 10 - Math.min(1, p / 310) * (plotH - 26);
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
          dotX = px0 + Math.min(1, s.b / 44) * plotW;
          dotY = py0 + plotH - 10 - Math.min(1, ev.primaryValue / 310) * (plotH - 26);
        } else {
          // RC transient exponential 1 - exp(-t / tau)
          const tau = Math.max(0.5, ev.primaryValue);
          const maxT = Math.max(tau * 4, s.c * 1.25, 20);
          for (let i = 0; i <= 100; i++) {
            const tt = (i / 100) * maxT;
            const frac = 1 - Math.exp(-tt / tau);
            const x = px0 + (i / 100) * plotW;
            const y = py0 + plotH - 10 - frac * (plotH - 26);
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
          dotX = px0 + Math.min(1, s.c / maxT) * plotW;
          dotY = py0 + plotH - 10 - (ev.secondaryValue / 100) * (plotH - 26);
        }

        // Glowing moving operating cursor
        ctx.fillStyle = ev.passed ? '#4ade80' : '#fbbf24';
        ctx.beginPath();
        ctx.arc(dotX, dotY, 7 + Math.sin(t * 4) * 1.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#091118';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = '#faf6ee';
        ctx.font = 'bold 12px monospace';
        ctx.textAlign = 'left';
        ctx.fillText(`${sp.primaryLabel[lang]}: ${ev.primaryText}`, px0 + 12, py0 + 22);
        ctx.textAlign = 'right';
        ctx.fillStyle = '#94a3b8';
        ctx.fillText(ev.secondaryText, px0 + plotW - 12, py0 + 22);
      } else if (kind === 'buck_pwm' || kind === 'opamp_gain' || kind === 'nyquist_sample') {
        // Oscilloscope Dual-Trace Visualizer
        const scopeW = Math.min(w * 0.8, 580);
        const scopeH = Math.min(h * 0.64, 230);
        const sx = cx - scopeW / 2;
        const sy = cy - scopeH / 2 + 4;

        ctx.fillStyle = '#050c12';
        ctx.strokeStyle = '#243647';
        ctx.lineWidth = 1.5;
        ctx.fillRect(sx, sy, scopeW, scopeH);
        ctx.strokeRect(sx, sy, scopeW, scopeH);

        // Midline
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
        ctx.beginPath();
        ctx.moveTo(sx, cy + 4);
        ctx.lineTo(sx + scopeW, cy + 4);
        ctx.stroke();

        if (kind === 'buck_pwm') {
          const duty = Math.max(0.05, Math.min(0.95, s.b / 100));
          const periods = 4;
          const periodW = scopeW / periods;
          const hiY = sy + 28;
          const loY = sy + scopeH - 26;

          // PWM Square Wave
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          for (let p = 0; p < periods; p++) {
            const xStart = sx + p * periodW;
            const xDrop = xStart + periodW * duty;
            if (p === 0) ctx.moveTo(xStart, loY);
            ctx.lineTo(xStart, hiY);
            ctx.lineTo(xDrop, hiY);
            ctx.lineTo(xDrop, loY);
            ctx.lineTo(xStart + periodW, loY);
          }
          ctx.stroke();

          // Smoothed DC average output line
          const avgY = loY - duty * (loY - hiY);
          ctx.strokeStyle = ev.passed ? '#4ade80' : '#fbbf24';
          ctx.lineWidth = 3;
          ctx.setLineDash([8, 4]);
          ctx.beginPath();
          ctx.moveTo(sx, avgY);
          ctx.lineTo(sx + scopeW, avgY);
          ctx.stroke();
          ctx.setLineDash([]);

          ctx.fillStyle = '#faf6ee';
          ctx.font = 'bold 12px monospace';
          ctx.textAlign = 'left';
          ctx.fillText(`PWM Duty=${s.b}%  ⇒  V_out = ${ev.primaryText}`, sx + 12, sy + 20);
        } else if (kind === 'opamp_gain') {
          // 12V Rail clipping lines
          const railTop = sy + 24;
          const railBot = sy + scopeH - 24;
          const midY = sy + scopeH / 2;
          ctx.strokeStyle = ev.safetyTripped ? '#ef4444' : 'rgba(239, 68, 68, 0.35)';
          ctx.setLineDash([6, 4]);
          ctx.beginPath();
          ctx.moveTo(sx, railTop);
          ctx.lineTo(sx + scopeW, railTop);
          ctx.moveTo(sx, railBot);
          ctx.lineTo(sx + scopeW, railBot);
          ctx.stroke();
          ctx.setLineDash([]);

          // Input signal (subtle gray-blue)
          const maxAmpPx = scopeH / 2 - 24;
          const inAmpPx = Math.min(maxAmpPx, (s.c / 12) * maxAmpPx);
          ctx.strokeStyle = '#64748b';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          for (let px = 0; px <= scopeW; px += 3) {
            const ph = (px / scopeW) * Math.PI * 4 - t * 2;
            const py = midY - Math.sin(ph) * inAmpPx;
            if (px === 0) ctx.moveTo(sx + px, py);
            else ctx.lineTo(sx + px, py);
          }
          ctx.stroke();

          // Amplified output signal (clips cleanly at ±12V rails!)
          const rawAmpPx = ((ev.secondaryValue * s.c) / 12) * maxAmpPx;
          ctx.strokeStyle = ev.safetyTripped ? '#ef4444' : ev.passed ? '#4ade80' : '#ec4899';
          ctx.lineWidth = 2.8;
          ctx.beginPath();
          for (let px = 0; px <= scopeW; px += 3) {
            const ph = (px / scopeW) * Math.PI * 4 - t * 2;
            const rawY = Math.sin(ph) * rawAmpPx;
            const clipped = Math.max(-maxAmpPx, Math.min(maxAmpPx, rawY));
            const py = midY - clipped;
            if (px === 0) ctx.moveTo(sx + px, py);
            else ctx.lineTo(sx + px, py);
          }
          ctx.stroke();

          ctx.fillStyle = '#faf6ee';
          ctx.font = 'bold 12px monospace';
          ctx.textAlign = 'left';
          ctx.fillText(`Gain=${ev.secondaryText}  ·  V_out=${ev.primaryText}`, sx + 12, sy + 18);
        } else {
          // Nyquist Sampling & Aliasing Visualizer
          const midY = sy + scopeH / 2;
          const amp = scopeH * 0.36;
          const cycles = Math.max(1.5, Math.min(6, s.a * 0.45));

          // Continuous original analog signal
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          for (let px = 0; px <= scopeW; px += 2) {
            const ph = (px / scopeW) * Math.PI * 2 * cycles - t * 1.4;
            const py = midY - Math.sin(ph) * amp;
            if (px === 0) ctx.moveTo(sx + px, py);
            else ctx.lineTo(sx + px, py);
          }
          ctx.stroke();

          // Discrete sampled points & reconstructed polyline
          const totalSamples = Math.max(4, Math.min(48, Math.round(cycles * ev.primaryValue)));
          const pts: Array<{ x: number; y: number }> = [];
          for (let k = 0; k <= totalSamples; k++) {
            const frac = k / totalSamples;
            const px = sx + frac * scopeW;
            const ph = frac * Math.PI * 2 * cycles - t * 1.4;
            const py = midY - Math.sin(ph) * amp;
            pts.push({ x: px, y: py });
          }

          ctx.strokeStyle = ev.primaryValue < 2 ? '#f87171' : '#4ade80';
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          pts.forEach((p, idx) => {
            if (idx === 0) ctx.moveTo(p.x, p.y);
            else ctx.lineTo(p.x, p.y);
          });
          ctx.stroke();

          pts.forEach((p) => {
            ctx.fillStyle = '#fbbf24';
            ctx.beginPath();
            ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
            ctx.fill();
          });

          ctx.fillStyle = ev.primaryValue < 2 ? '#fca5a5' : '#86efac';
          ctx.font = 'bold 12px monospace';
          ctx.textAlign = 'left';
          ctx.fillText(
            `f_s / f_sig = ${ev.primaryText} (${
              ev.primaryValue < 2
                ? lang === 'zh'
                  ? '欠采样混叠!'
                  : 'Aliasing!'
                : lang === 'zh'
                  ? '满足奈奎斯特'
                  : 'Nyquist OK'
            })`,
            sx + 12,
            sy + 18
          );
        }
      } else if (kind === 'photon_quantum') {
        // Real Optical Spectrum LED / Quantum Wavepacket Cavity
        const photonColor = wavelengthToColor(ev.primaryValue);

        // Visible Spectrum Reference Bar at top
        const barW = Math.min(w * 0.72, 460);
        const barX = cx - barW / 2;
        const barY = cy - 82;
        const specGrad = ctx.createLinearGradient(barX, 0, barX + barW, 0);
        specGrad.addColorStop(0, '#8b5cf6');
        specGrad.addColorStop(0.22, '#3b82f6');
        specGrad.addColorStop(0.45, '#22c55e');
        specGrad.addColorStop(0.68, '#eab308');
        specGrad.addColorStop(0.85, '#f97316');
        specGrad.addColorStop(1, '#ef4444');
        ctx.fillStyle = specGrad;
        ctx.fillRect(barX, barY, barW, 12);

        // Wavelength pointer marker
        const nmFrac = Math.max(0, Math.min(1, (ev.primaryValue - 380) / (750 - 380)));
        const markX = barX + nmFrac * barW;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(markX, barY - 6);
        ctx.lineTo(markX - 6, barY - 14);
        ctx.lineTo(markX + 6, barY - 14);
        ctx.closePath();
        ctx.fill();

        // Glowing Quantum Emitter Core
        const glow = ctx.createRadialGradient(cx - 120, cy + 12, 8, cx - 120, cy + 12, 68);
        glow.addColorStop(0, photonColor);
        glow.addColorStop(1, 'rgba(9,17,24,0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(cx - 120, cy + 12, 68, 0, Math.PI * 2);
        ctx.fill();

        // Emitted Photon Wavepacket oscillating rightward
        ctx.strokeStyle = photonColor;
        ctx.lineWidth = 3;
        ctx.beginPath();
        const waveStart = cx - 90;
        const waveLen = Math.min(w * 0.52, 290);
        const waveFreq = 1240 / Math.max(250, ev.primaryValue);
        for (let px = 0; px <= waveLen; px += 2) {
          const u = px / waveLen;
          const env = Math.sin(u * Math.PI);
          const py = cy + 12 - Math.sin(u * 14 * waveFreq - t * 5) * 34 * env * Math.max(0.35, ev.visualNorm);
          if (px === 0) ctx.moveTo(waveStart + px, py);
          else ctx.lineTo(waveStart + px, py);
        }
        ctx.stroke();

        ctx.fillStyle = '#faf6ee';
        ctx.font = 'bold 14px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(
          `λ = ${ev.primaryText}  ·  ${sp.secondaryLabel?.[lang] ?? ''}: ${ev.secondaryText}`,
          cx,
          cy + 82
        );
      } else {
        // sensor_bridge & cmos_power: Interactive Silicon Die / Sensor Bridge Chamber
        const dieSize = Math.min(w * 0.28, h * 0.46, 140);
        const dieX = cx - dieSize / 2;
        const dieY = cy - dieSize / 2;

        // Thermal / Power Aura
        const auraR = dieSize * (0.7 + ev.visualNorm * 0.5);
        const aura = ctx.createRadialGradient(cx, cy, dieSize * 0.2, cx, cy, auraR);
        aura.addColorStop(
          0,
          kind === 'cmos_power'
            ? `rgba(59, 130, 246, ${0.2 + ev.visualNorm * 0.5})`
            : `rgba(249, 115, 22, ${0.2 + ev.visualNorm * 0.5})`
        );
        aura.addColorStop(1, 'rgba(9,17,24,0)');
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(cx, cy, auraR, 0, Math.PI * 2);
        ctx.fill();

        // IC Package Pins
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 3;
        for (let p = 0; p < 5; p++) {
          const offset = dieY + 18 + (p * (dieSize - 36)) / 4;
          ctx.beginPath();
          ctx.moveTo(dieX - 18, offset);
          ctx.lineTo(dieX, offset);
          ctx.moveTo(dieX + dieSize, offset);
          ctx.lineTo(dieX + dieSize + 18, offset);
          ctx.stroke();
        }

        // Silicon Chip Body
        ctx.fillStyle = '#111b26';
        ctx.strokeStyle = ev.passed ? '#4ade80' : accent;
        ctx.lineWidth = 2.5;
        ctx.fillRect(dieX, dieY, dieSize, dieSize);
        ctx.strokeRect(dieX, dieY, dieSize, dieSize);

        // Pulsing internal logic traces
        const pulse = 0.4 + 0.6 * Math.abs(Math.sin(t * (1.5 + ev.visualNorm * 5)));
        ctx.strokeStyle = kind === 'cmos_power' ? `rgba(56,189,248,${pulse})` : `rgba(251,146,60,${pulse})`;
        ctx.lineWidth = 1.8;
        ctx.strokeRect(dieX + 16, dieY + 16, dieSize - 32, dieSize - 32);

        ctx.fillStyle = '#faf6ee';
        ctx.font = 'bold 16px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(ev.primaryText, cx, cy + 4);
        ctx.fillStyle = '#94a3b8';
        ctx.font = '11px monospace';
        ctx.fillText(ev.secondaryText, cx, cy + 24);
      }

      // 3. Hardware Fault Diagnosis Interactive Overlay (drawn directly on apparatus)
      if (ev.faultActive) {
        const pulse = 0.65 + 0.35 * Math.sin(t * 7);
        ctx.save();
        // Dark warning halo
        const fGrad = ctx.createRadialGradient(cx, cy, 8, cx, cy, 74);
        fGrad.addColorStop(0, `rgba(239, 68, 68, ${0.42 * pulse})`);
        fGrad.addColorStop(1, 'rgba(239, 68, 68, 0)');
        ctx.fillStyle = fGrad;
        ctx.beginPath();
        ctx.arc(cx, cy, 74, 0, Math.PI * 2);
        ctx.fill();

        // Opaque shield card behind fault node so underlying apparatus readouts never collide
        const cardW = 248;
        const cardH = 116;
        const cardX = cx - cardW / 2;
        const cardY = cy - cardH / 2 + 8;
        ctx.fillStyle = 'rgba(18, 9, 13, 0.96)';
        ctx.strokeStyle = `rgba(239, 68, 68, ${0.45 + 0.35 * pulse})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(cardX, cardY, cardW, cardH, 12);
        ctx.fill();
        ctx.stroke();

        // Spark arcs radiating from fault breaker
        const badgeY = cy - 4;
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2.2;
        for (let sIdx = 0; sIdx < 6; sIdx++) {
          const ang = (sIdx / 6) * Math.PI * 2 + t * 2.2;
          const rIn = 24;
          const rMid = 34 + Math.sin(t * 14 + sIdx) * 4;
          const rOut = 44 + Math.cos(t * 11 + sIdx) * 5;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(ang) * rIn, badgeY + Math.sin(ang) * rIn);
          ctx.lineTo(cx + Math.cos(ang + 0.14) * rMid, badgeY + Math.sin(ang + 0.14) * rMid);
          ctx.lineTo(cx + Math.cos(ang - 0.08) * rOut, badgeY + Math.sin(ang - 0.08) * rOut);
          ctx.stroke();
        }

        // Clickable Fault Node Badge
        ctx.fillStyle = '#450a0a';
        ctx.strokeStyle = `rgba(248, 113, 113, ${pulse})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(cx, badgeY, 27, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#fef08a';
        ctx.font = 'bold 12px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('⚡ FAULT', cx, badgeY + 4);
        ctx.fillStyle = '#fecaca';
        ctx.font = 'bold 11px sans-serif';
        ctx.fillText(
          lang === 'zh'
            ? `点击修复：${sp.faultLabel?.zh ?? '硬件故障'}`
            : `Click to Repair: ${sp.faultLabel?.en ?? 'Fault'}`,
          cx,
          badgeY + 48
        );
        ctx.restore();
      }

      rafId = window.requestAnimationFrame(renderFrame);
    };

    rafId = window.requestAnimationFrame(renderFrame);
    return () => window.cancelAnimationFrame(rafId);
  }, [lang]);

  const tierInfo = TIER_META[tier];
  const playMode = activeSpec.playMode ?? 'direct_explore';
  const modeMeta = PLAY_MODE_META[playMode];
  const hasPrediction = Boolean(spec.prediction);
  const hasFieldChallenge = Boolean(spec.fieldChallenge);
  const prediction = spec.prediction;
  const fieldChallenge = spec.fieldChallenge;

  // Visual target meter gauge mapping primaryValue against activeSpec [targetMin, targetMax]
  const meterSpanMin = Math.min(activeSpec.targetMin * 0.4, 0);
  const meterSpanMax = Math.max(activeSpec.targetMax * 1.6, activeSpec.targetMax + 1);
  const pctOf = (v: number) =>
    Math.max(
      0,
      Math.min(100, ((v - meterSpanMin) / Math.max(0.001, meterSpanMax - meterSpanMin)) * 100)
    );
  const bandLeftPct = pctOf(activeSpec.targetMin);
  const bandWidthPct = Math.max(3, pctOf(activeSpec.targetMax) - bandLeftPct);
  const needlePct = pctOf(evalRes.primaryValue);

  const sliderKeys: Array<'a' | 'b' | 'c'> = ['a', 'b', 'c'];

  const handlePickPredictionOption = (idx: number) => {
    if (!prediction) return;
    setPickedOptionIdx(idx);
    // Run the real physics demonstration immediately on the live canvas!
    onChange({ ...prediction.demoAfter });
    if (idx === prediction.correctIndex) {
      soundFx.playChipPackage();
    } else {
      setHadWrongPrediction(true);
      soundFx.playSwitchClick();
    }
  };

  const handleContinueFromPrediction = () => {
    if (!prediction) return;
    const firstTry =
      !hadWrongPrediction && pickedOptionIdx === prediction.correctIndex;
    soundFx.playWireSnap();
    onCompletePrediction?.(firstTry);
  };

  return (
    <div
      className="flex-1 flex flex-col min-h-0 bg-[#091118] select-none overflow-hidden"
      data-testid="parametric-lab-view"
    >
      {/* ==================== TOP SI TELEMETRY & TARGET BAND STRIP ==================== */}
      <div className="shrink-0 px-4 py-2 bg-[#0f1821] border-b border-[#223242] flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2 min-w-0 flex-wrap">
          <span
            className={`px-2 py-0.5 text-[11px] font-bold rounded border whitespace-nowrap ${tierInfo.badgeBg} ${tierInfo.badgeText} ${tierInfo.border}`}
          >
            {lang === 'zh'
              ? `${tierInfo.schoolZh} · ${tierInfo.zh}星`
              : `${tierInfo.schoolEn} · T${tier}`}
          </span>

          <span
            data-testid="parametric-play-mode-badge"
            className={`px-2 py-0.5 text-[11px] font-bold rounded border whitespace-nowrap ${modeMeta.badgeCls}`}
          >
            {lang === 'zh' ? modeMeta.titleZh : modeMeta.titleEn}
          </span>

          {/* Mastery Step Progress Rail */}
          {hasPrediction && (
            <div
              data-testid="mastery-step-rail"
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#0a121a] border border-[#223446] text-[10px] font-semibold"
            >
              <span
                className={
                  phase === 'predict'
                    ? 'text-[#fbbf24] font-bold'
                    : 'text-[#4ade80]'
                }
              >
                {phase === 'predict' ? '●' : '✓'}{' '}
                {lang === 'zh' ? '1 直觉预测' : '1 Predict'}
              </span>
              <span className="text-[#475569]">→</span>
              <span
                className={
                  phase === 'calibrate'
                    ? 'text-[#38bdf8] font-bold'
                    : phase === 'field'
                      ? 'text-[#4ade80]'
                      : 'text-[#64748b]'
                }
              >
                {phase === 'field' ? '✓' : phase === 'calibrate' ? '●' : '○'}{' '}
                {lang === 'zh' ? '2 装置标定' : '2 Calibrate'}
              </span>
              {hasFieldChallenge && (
                <>
                  <span className="text-[#475569]">→</span>
                  <span
                    className={
                      phase === 'field'
                        ? 'text-[#f97316] font-bold'
                        : 'text-[#64748b]'
                    }
                  >
                    {phase === 'field' ? '●' : '○'}{' '}
                    {lang === 'zh' ? '3 突发工况' : '3 Incident'}
                  </span>
                </>
              )}
            </div>
          )}

          {districtStreet && (
            <span className="hidden xl:inline text-xs font-medium text-[#94a3b8] whitespace-nowrap">
              {districtStreet}
            </span>
          )}

          {/* Tier 1 hides heavy algebra by default (progressive reveal per design doc!) */}
          {tier === 1 && !showFormulaT1 ? (
            <button
              type="button"
              onClick={() => setShowFormulaT1(true)}
              className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] text-[#94a3b8] hover:text-[#faf6ee] bg-[#16222e] border border-[#2a3c4e] rounded cursor-pointer whitespace-nowrap"
            >
              <Eye className="w-3 h-3 text-[#4ade80]" />
              <span>{lang === 'zh' ? '查看背后公式' : 'Peek Formula'}</span>
            </button>
          ) : (
            <code className="px-2 py-0.5 text-[11px] font-mono text-[#e0a84b] bg-[#16222e] border border-[#2a3c4e] rounded truncate max-w-[300px]">
              {activeSpec.formulaText}
            </code>
          )}
        </div>

        {/* Live Primary & Secondary SI Telemetry Readouts */}
        <div className="flex items-center gap-2.5">
          <div
            className={`px-3 py-1 rounded border font-mono text-xs tabular-nums flex items-center gap-2 ${
              evalRes.faultActive || evalRes.safetyTripped
                ? 'bg-[#450a0a] border-[#ef4444] text-[#fecaca]'
                : evalRes.primaryInBand
                  ? 'bg-[#0b2a19] border-[#22c55e] text-[#86efac]'
                  : 'bg-[#131f2b] border-[#2a3b4d] text-[#faf6ee]'
            }`}
          >
            <span className="text-[11px] text-[#94a3b8] font-sans">
              {activeSpec.primaryLabel[lang]}
            </span>
            <span className="font-bold">{evalRes.primaryText}</span>
            <span className="text-[10px] text-[#64748b]">
              [{activeSpec.targetMin}–{activeSpec.targetMax}]
            </span>
          </div>

          {activeSpec.secondaryLabel && (
            <div
              className={`hidden md:flex px-2.5 py-1 rounded border font-mono text-xs tabular-nums items-center gap-1.5 ${
                activeSpec.secondaryMin !== undefined
                  ? evalRes.secondaryInBand
                    ? 'bg-[#1a1030] border-[#a855f7] text-[#e9d5ff]'
                    : 'bg-[#2a1215] border-[#f43f5e]/70 text-[#fda4af]'
                  : 'bg-[#111b25] border-[#223242] text-[#cbd5e1]'
              }`}
            >
              <span className="text-[11px] text-[#94a3b8] font-sans">
                {activeSpec.secondaryLabel[lang]}
              </span>
              <span className="font-semibold">{evalRes.secondaryText}</span>
              {activeSpec.secondaryMin !== undefined &&
                activeSpec.secondaryMax !== undefined && (
                  <span className="text-[10px] text-[#c084fc]">
                    [{activeSpec.secondaryMin}–{activeSpec.secondaryMax}]
                  </span>
                )}
            </div>
          )}
        </div>
      </div>

      {/* ==================== LIVE 60FPS INTERACTIVE PHYSICS STAGE ==================== */}
      <div className="flex-1 relative min-h-0">
        <canvas
          ref={canvasRef}
          data-testid="parametric-physics-canvas"
          onPointerDown={(e) => {
            if (phase === 'predict') return;
            e.currentTarget.setPointerCapture(e.pointerId);
            setIsDraggingCanvas(true);
            applyCanvasDirectInteraction(e.clientX, e.clientY, true);
          }}
          onPointerMove={(e) => {
            if (!isDraggingCanvas || phase === 'predict') return;
            applyCanvasDirectInteraction(e.clientX, e.clientY, false);
          }}
          onPointerUp={() => setIsDraggingCanvas(false)}
          onPointerCancel={() => setIsDraggingCanvas(false)}
          className={`w-full h-full block touch-none ${
            phase === 'predict'
              ? 'cursor-default'
              : evalRes.faultActive
                ? 'cursor-pointer'
                : isDraggingCanvas
                  ? 'cursor-grabbing'
                  : 'cursor-grab'
          }`}
        />

        {/* Floating Target Gauge Ribbon (hidden cleanly during Step 1 prediction so apparatus stands out) */}
        {phase !== 'predict' && (
          <div className="pointer-events-none absolute top-3 left-4 right-4 flex flex-wrap items-start justify-between gap-2.5">
            <div className="w-64 sm:w-80 bg-[#0b131b]/90 border border-[#243647] rounded-md px-3 py-2 shadow-lg">
              <div className="flex items-center justify-between text-[10px] font-mono text-[#94a3b8] mb-1">
                <span>
                  {phase === 'field'
                    ? lang === 'zh'
                      ? '紧急救援目标区'
                      : 'Rescue Target Zone'
                    : lang === 'zh'
                      ? '目标欢呼区'
                      : 'Target Zone'}
                </span>
                <span
                  className={
                    evalRes.faultActive
                      ? 'text-[#f87171] font-bold'
                      : evalRes.passed
                        ? 'text-[#4ade80] font-bold'
                        : 'text-[#fbbf24]'
                  }
                >
                  {evalRes.faultActive
                    ? lang === 'zh'
                      ? '✕ 硬件故障阻断'
                      : '✕ Fault Active'
                    : evalRes.passed
                      ? lang === 'zh'
                        ? '● 达标可验证'
                        : '● Ready to Verify'
                      : lang === 'zh'
                        ? '○ 调节中'
                        : '○ Tuning'}
                </span>
              </div>
              <div className="relative h-2.5 rounded bg-[#182431] overflow-hidden">
                <div
                  className="absolute top-0 bottom-0 bg-[#22c55e]/45 border-x border-[#4ade80]"
                  style={{ left: `${bandLeftPct}%`, width: `${bandWidthPct}%` }}
                />
                <div
                  className="absolute top-0 bottom-0 w-1.5 -ml-[3px] rounded-sm bg-[#faf6ee] shadow"
                  style={{ left: `${needlePct}%` }}
                />
              </div>
            </div>

            {evalRes.faultActive ? (
              <button
                type="button"
                data-testid="parametric-fault-repair"
                onClick={handleRepairFault}
                className="pointer-events-auto px-3.5 py-2 rounded-md bg-[#991b1b] hover:bg-[#b91c1c] border border-[#f87171] text-xs font-bold text-[#fef2f2] flex items-center gap-2 shadow-lg cursor-pointer animate-pulse"
              >
                <Wrench className="w-4 h-4 text-[#fde047] shrink-0" />
                <span>
                  {lang === 'zh'
                    ? `修复故障：${activeSpec.faultLabel?.zh ?? '断路器跳闸'}`
                    : `Repair Fault: ${activeSpec.faultLabel?.en ?? 'Breaker Tripped'}`}
                </span>
              </button>
            ) : evalRes.safetyTripped ? (
              <div className="px-3 py-1.5 rounded-md bg-[#7f1d1d]/95 border border-[#ef4444] text-xs font-semibold text-[#fee2e2] flex items-center gap-1.5 shadow-lg">
                <AlertTriangle className="w-4 h-4 text-[#fca5a5] shrink-0" />
                <span>{lang === 'zh' ? evalRes.safetyReasonZh : evalRes.safetyReasonEn}</span>
              </div>
            ) : evalRes.passed ? (
              <div className="px-3 py-1.5 rounded-md bg-[#0b2a19]/95 border border-[#22c55e] text-xs font-semibold text-[#86efac] flex items-center gap-1.5 shadow-lg">
                <CheckCircle2 className="w-4 h-4 text-[#4ade80] shrink-0" />
                <span>
                  {phase === 'field'
                    ? lang === 'zh'
                      ? '突发工况已稳住！点击右上「提交实战验收」领取掌握卡！'
                      : 'Incident stabilized! Click Verify Rescue to earn your Mastery Card!'
                    : hasFieldChallenge
                      ? lang === 'zh'
                        ? '额定标定达标！点击右上「进入突发工况」接受现场检验！'
                        : 'Calibrated! Click Next: Incident above for the real-world test!'
                      : lang === 'zh'
                        ? '参数已落入目标区间，点击右上「验证测试」点亮星星！'
                        : 'In target band! Click Verify above to earn this star!'}
                </span>
              </div>
            ) : null}
          </div>
        )}

        {/* Step 3 Field Incident Alert Strip */}
        {phase === 'field' && fieldChallenge && (
          <div
            data-testid="field-challenge-banner"
            className="pointer-events-none absolute top-[72px] left-4 right-4 flex justify-start"
          >
            <div className="max-w-xl px-3.5 py-2 rounded-lg bg-[#2a120a]/95 border border-[#f97316]/80 shadow-xl flex items-start gap-2.5">
              <Flame className="w-4 h-4 text-[#fb923c] shrink-0 mt-0.5" />
              <div className="min-w-0">
                <div className="text-[11px] font-bold text-[#fed7aa]">
                  {fieldChallenge.incidentTitle[lang]}
                </div>
                <div className="text-[11px] text-[#fdba74]/95 leading-snug mt-0.5">
                  {fieldChallenge.incidentPrompt[lang]}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 1 Interactive POE Causal Prediction Card */}
        {phase === 'predict' && prediction && (
          <div
            data-testid="poe-prediction-card"
            className="absolute bottom-3 left-1/2 -translate-x-1/2 w-[min(94%,640px)] bg-[#0c1520]/95 backdrop-blur-md border border-[#e0a84b]/65 rounded-xl shadow-2xl p-4 space-y-3 z-10"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#fbbf24]">
                <HelpCircle className="w-4 h-4 text-[#e0a84b]" />
                <span>
                  {lang === 'zh'
                    ? '第 1 步 · 直觉预测（先猜再看实时物理演示）'
                    : 'Step 1 · Causal Prediction (Predict → Observe Live Physics)'}
                </span>
              </div>
              <span className="text-[10px] font-mono text-[#94a3b8]">
                {lang === 'zh' ? '一次答对可获「原理大师」印章' : '1st-try unlocks Master Seal'}
              </span>
            </div>

            <p className="text-sm font-semibold text-[#faf6ee] leading-snug">
              {prediction.prompt[lang]}
            </p>

            <div className="grid grid-cols-3 gap-2">
              {prediction.options.map((opt, idx) => {
                const isPicked = pickedOptionIdx === idx;
                const isCorrect = idx === prediction.correctIndex;
                const revealed = pickedOptionIdx !== null;
                let btnCls =
                  'bg-[#132130] hover:bg-[#1a2d40] border-[#2c4054] text-[#e2e8f0]';
                if (revealed && isCorrect) {
                  btnCls =
                    'bg-[#0b2a19] border-[#22c55e] text-[#86efac] ring-1 ring-[#4ade80]/50';
                } else if (revealed && isPicked && !isCorrect) {
                  btnCls =
                    'bg-[#3b1518] border-[#ef4444] text-[#fecaca]';
                }
                return (
                  <button
                    key={idx}
                    type="button"
                    data-testid={`poe-option-${idx}`}
                    disabled={pickedOptionIdx === prediction.correctIndex}
                    onClick={() => handlePickPredictionOption(idx)}
                    className={`px-3 py-2 rounded-lg border text-xs font-bold transition-colors cursor-pointer disabled:cursor-default ${btnCls}`}
                  >
                    {opt[lang]}
                  </button>
                );
              })}
            </div>

            {pickedOptionIdx !== null && (
              <div
                data-testid="poe-explanation"
                className={`p-3 rounded-lg border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  pickedOptionIdx === prediction.correctIndex
                    ? 'bg-[#0b2417] border-[#22c55e]/60 text-[#dcfce7]'
                    : 'bg-[#291a0a] border-[#f59e0b]/60 text-[#fef3c7]'
                }`}
              >
                <div className="space-y-1 text-xs leading-relaxed">
                  <div className="font-bold">
                    {pickedOptionIdx === prediction.correctIndex
                      ? lang === 'zh'
                        ? '直觉命中！看上方实验装置的实时变化：'
                        : 'Spot on! Watch the live apparatus change above:'
                      : lang === 'zh'
                        ? '看上方实验装置的实时演示，原来如此：'
                        : 'Watch the live apparatus above — here is why:'}
                  </div>
                  <div className="opacity-95">{prediction.explanation[lang]}</div>
                </div>
                <button
                  type="button"
                  data-testid="poe-continue-btn"
                  onClick={handleContinueFromPrediction}
                  className="shrink-0 inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-bold bg-[#22c55e] hover:bg-[#4ade80] text-[#09150d] rounded-lg cursor-pointer whitespace-nowrap"
                >
                  <span>
                    {lang === 'zh'
                      ? '进入第 2 步：装置标定'
                      : 'Step 2: Calibrate Lab'}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        )}

        {/* Direct Canvas Manipulation Cue */}
        {phase !== 'predict' && (
          <div className="pointer-events-none absolute bottom-2.5 left-4 inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#0c1620]/85 border border-[#223548] text-[10px] text-[#94a3b8]">
            <Hand className="w-3 h-3 text-[#38bdf8]" />
            <span>
              {evalRes.faultActive
                ? lang === 'zh'
                  ? '点击画布中央闪烁故障点或右上按钮立即修复'
                  : 'Click the sparking fault node on canvas to repair'
                : phase === 'field'
                  ? lang === 'zh'
                    ? '环境扰动已锁定，调节其余参数或拖拽画布稳住系统'
                    : 'Disturbance locked — adjust free controls to stabilize'
                  : lang === 'zh'
                    ? '支持直接在画布上拖拽装置/曲线实时调节'
                    : 'Drag directly on the apparatus or curve to tune live'}
            </span>
          </div>
        )}
      </div>

      {/* ==================== BOTTOM 3-AXIS PRECISION CONTROL DECK ==================== */}
      {/* pl-14 pr-4 guarantees clean clearance from the floating dev badge */}
      <div className="shrink-0 pl-14 pr-4 py-3 bg-[#111a23] border-t border-[#223242]">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 max-w-5xl mx-auto">
          {activeSpec.controls.map((ctrl, idx) => {
            const key = sliderKeys[idx];
            const val = state[key];
            const isLocked = lockedKey === key;
            const isPredictLocked = phase === 'predict';
            const isMasked =
              !isLocked &&
              !isPredictLocked &&
              playMode === 'blind_probe' &&
              activeSpec.blindControlKey === key;
            return (
              <label
                key={ctrl.key}
                className={`flex flex-col gap-1.5 px-3 py-2 rounded-lg border ${
                  isLocked
                    ? 'bg-[#26120c] border-[#f97316]/75'
                    : isMasked
                      ? 'bg-[#1c1608] border-[#f59e0b]/60'
                      : isPredictLocked
                        ? 'bg-[#0b131b] border-[#1e2d3b] opacity-80'
                        : 'bg-[#0c141c] border-[#203040]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-medium text-[#cbd5e1] truncate flex items-center gap-1.5">
                    {isLocked ? (
                      <Lock className="w-3.5 h-3.5 text-[#fb923c] shrink-0" />
                    ) : isMasked ? (
                      <EyeOff className="w-3.5 h-3.5 text-[#f59e0b] shrink-0" />
                    ) : idx === 0 ? (
                      <Zap className="w-3.5 h-3.5 text-[#fbbf24] shrink-0" />
                    ) : idx === 1 ? (
                      <Sparkles className="w-3.5 h-3.5 text-[#38bdf8] shrink-0" />
                    ) : (
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#a855f7] shrink-0" />
                    )}
                    <span className="truncate">{ctrl.label[lang]}</span>
                  </span>
                  {isLocked ? (
                    <span
                      data-testid={`field-locked-badge-${key}`}
                      className="font-mono font-bold tabular-nums text-[#fed7aa] bg-[#431407] border border-[#f97316]/60 px-1.5 py-0.5 rounded text-[10px] shrink-0"
                    >
                      {Number.isInteger(ctrl.step) ? val.toFixed(0) : val.toFixed(1)}{' '}
                      {ctrl.unit} · {lang === 'zh' ? '工况锁定' : 'LOCKED'}
                    </span>
                  ) : isMasked ? (
                    <span
                      data-testid="blind-probe-masked"
                      className="font-mono font-bold text-[#fde68a] bg-[#451a03] border border-[#f59e0b]/50 px-1.5 py-0.5 rounded text-[10px] shrink-0"
                    >
                      ??? {ctrl.unit}
                    </span>
                  ) : (
                    <span className="font-mono font-bold tabular-nums text-[#faf6ee] shrink-0">
                      {Number.isInteger(ctrl.step) ? val.toFixed(0) : val.toFixed(1)}{' '}
                      <span className="text-[10px] font-normal text-[#94a3b8]">
                        {ctrl.unit}
                      </span>
                    </span>
                  )}
                </div>
                <input
                  type="range"
                  min={ctrl.min}
                  max={ctrl.max}
                  step={ctrl.step}
                  value={val}
                  disabled={isLocked || isPredictLocked}
                  data-testid={`parametric-slider-${key}`}
                  onChange={(e) => {
                    if (isLocked || isPredictLocked) return;
                    const nextVal = Number(e.target.value);
                    onChange({ ...state, [key]: nextVal });
                  }}
                  className={`w-full h-1.5 ${
                    isLocked || isPredictLocked
                      ? 'cursor-not-allowed accent-[#f97316] opacity-70'
                      : isMasked
                        ? 'cursor-pointer accent-[#f59e0b]'
                        : 'cursor-pointer accent-[#e0a84b]'
                  }`}
                />
                <div className="flex items-center justify-between text-[10px] font-mono text-[#64748b] tabular-nums">
                  <span>{isMasked ? '???' : `${ctrl.min} ${ctrl.unit}`}</span>
                  <span>
                    {isLocked
                      ? lang === 'zh'
                        ? '突发扰动固定值'
                        : 'Fixed by Incident'
                      : isMasked
                        ? lang === 'zh'
                          ? '盲测反推'
                          : 'Blind Probe'
                        : `${ctrl.max} ${ctrl.unit}`}
                  </span>
                </div>
              </label>
            );
          })}
        </div>
      </div>
    </div>
  );
}
