'use client';

import React, { useEffect, useRef } from 'react';
import {
  AnalogComponent,
  AnalogComponentType,
  AnalogSimResult,
  CircuitWire,
  CustomIcDef,
  DigitalComponent,
  DigitalGateType,
  DigitalSimResult,
  EngineType,
  EraTheme,
} from '@/lib/sim/types';
import { getAnalogPins, getRotatedPinOffset } from '@/lib/sim/mnaSolver';
import { getComponentDigitalPins } from '@/lib/sim/digitalSolver';
import { soundFx } from '@/lib/sim/soundFx';

const GRID = 36; // Base grid cell in world pixels

interface HoverProbe {
  label: string;
  voltage?: number;
  current?: number;
  bit?: 0 | 1;
}

interface CircuitCanvasProps {
  engine: EngineType;
  era: EraTheme;
  analogComponents: AnalogComponent[];
  analogWires: CircuitWire[];
  analogSim: AnalogSimResult | null;
  digitalComponents: DigitalComponent[];
  digitalWires: CircuitWire[];
  digitalSim: DigitalSimResult | null;
  customIcs?: Record<string, CustomIcDef>;
  selectedId: string | null;
  selectedIds?: string[];
  placingType: AnalogComponentType | DigitalGateType | null;
  placingCustomIcId?: string | null;
  deleteMode: boolean;
  onSelectComponent: (id: string | null) => void;
  onSelectMultiple?: (ids: string[]) => void;
  onToggleInteractive: (id: string) => void;
  onMoveComponent: (id: string, gx: number, gy: number) => void;
  onMoveMultiple?: (moves: Array<{ id: string; gx: number; gy: number }>) => void;
  onAddWire: (fromComp: string, fromPin: number, toComp: string, toPin: number) => void;
  onDeleteWire: (wireId: string) => void;
  onDeleteComponent: (compId: string) => void;
  onPlaceComponent: (gx: number, gy: number) => void;
  onHoverProbe?: (probe: HoverProbe | null) => void;
}

interface SmokeParticle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
}

function getPinWorldPos(
  engine: EngineType,
  comp: AnalogComponent | DigitalComponent,
  pinId: number,
  customIcs?: Record<string, CustomIcDef>
): { x: number; y: number } {
  if (engine === 'analog') {
    const ac = comp as AnalogComponent;
    const pin = getAnalogPins(ac.type).find((p) => p.id === pinId);
    if (!pin) return { x: ac.x * GRID, y: ac.y * GRID };
    const off = getRotatedPinOffset(pin, ac.rotation ?? 0);
    return { x: (ac.x + off.dx) * GRID, y: (ac.y + off.dy) * GRID };
  }
  const dc = comp as DigitalComponent;
  const pin = getComponentDigitalPins(dc, customIcs).find((p) => p.id === pinId);
  if (!pin) return { x: dc.x * GRID, y: dc.y * GRID };
  return { x: (dc.x + pin.dx) * GRID, y: (dc.y + pin.dy) * GRID };
}

function distToSegment(
  px: number,
  py: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number
): number {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return Math.hypot(px - x1, py - y1);
  let t = ((px - x1) * dx + (py - y1) * dy) / lenSq;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

export default function CircuitCanvas(props: CircuitCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Store latest props in a ref via effect so the 60Hz RAF loop reads fresh state without re-mounting
  const stateRef = useRef(props);
  useEffect(() => {
    stateRef.current = props;
  });

  // Ephemeral pointer interaction state (non-React for 60Hz crispness)
  const interactionRef = useRef<{
    wiringFrom: { compId: string; pinId: number; x: number; y: number } | null;
    draggingComp: {
      compId: string;
      offsetX: number;
      offsetY: number;
      startGx: number;
      startGy: number;
      groupStarts?: Array<{ id: string; x: number; y: number }>;
      moved: boolean;
    } | null;
    marquee: { startX: number; startY: number; curX: number; curY: number } | null;
    mouseWorld: { x: number; y: number };
    hoveredWireId: string | null;
    hoveredPin: { compId: string; pinId: number } | null;
    offsetX: number;
    offsetY: number;
    scale: number;
  }>({
    wiringFrom: null,
    draggingComp: null,
    marquee: null,
    mouseWorld: { x: 0, y: 0 },
    hoveredWireId: null,
    hoveredPin: null,
    offsetX: 28,
    offsetY: 22,
    scale: 1,
  });

  // Pre-allocated zero-GC particle pool for burnout/short-circuit smoke
  const smokePoolRef = useRef<SmokeParticle[]>(
    Array.from({ length: 48 }, () => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      life: 0,
      maxLife: 1,
      size: 6,
    }))
  );

  // Compute responsive viewport framing so 22x13 grid always fits comfortably
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const updateSize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));

      // Auto-fit 23x13 grid neatly centered inside the canvas
      const worldW = 23 * GRID;
      const worldH = 13.5 * GRID;
      const scale = Math.min(rect.width / worldW, rect.height / worldH, 1.18);
      interactionRef.current.scale = Math.max(0.55, scale);
      interactionRef.current.offsetX = (rect.width - worldW * interactionRef.current.scale) / 2;
      interactionRef.current.offsetY = (rect.height - worldH * interactionRef.current.scale) / 2;
    };

    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(container);
    return () => ro.disconnect();
  }, []);

  // Main 60Hz Canvas2D Render Loop
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();
    let animPhase = 0;

    const spawnSmoke = (x: number, y: number) => {
      const pool = smokePoolRef.current;
      for (let i = 0; i < pool.length; i++) {
        if (!pool[i].active) {
          pool[i].active = true;
          pool[i].x = x + (Math.random() - 0.5) * 14;
          pool[i].y = y - 8;
          pool[i].vx = (Math.random() - 0.5) * 18;
          pool[i].vy = -22 - Math.random() * 24;
          pool[i].life = 0;
          pool[i].maxLife = 0.7 + Math.random() * 0.5;
          pool[i].size = 5 + Math.random() * 6;
          break;
        }
      }
    };

    const draw = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      animPhase += dt;

      const canvas = canvasRef.current;
      if (!canvas) {
        rafId = requestAnimationFrame(draw);
        return;
      }
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        rafId = requestAnimationFrame(draw);
        return;
      }

      const p = stateRef.current;
      const inter = interactionRef.current;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssW = canvas.width / dpr;
      const cssH = canvas.height / dpr;

      ctx.save();
      ctx.scale(dpr, dpr);

      /* ---------- 1. ERA-SPECIFIC BACKGROUND & DRAFTING GRID ---------- */
      if (p.era === 'workbench') {
        // Warm vintage physics lab oak + drafting parchment inset
        ctx.fillStyle = '#241b15';
        ctx.fillRect(0, 0, cssW, cssH);
        const grad = ctx.createRadialGradient(
          cssW * 0.5,
          cssH * 0.45,
          40,
          cssW * 0.5,
          cssH * 0.5,
          Math.max(cssW, cssH) * 0.7
        );
        grad.addColorStop(0, '#30241c');
        grad.addColorStop(1, '#1c1510');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, cssW, cssH);
      } else if (p.era === 'breadboard') {
        // Industrial electronics lab mat + perforated breadboard field
        ctx.fillStyle = '#182026';
        ctx.fillRect(0, 0, cssW, cssH);
      } else {
        // Deep PCB emerald-slate silicon blueprint
        ctx.fillStyle = '#0d151a';
        ctx.fillRect(0, 0, cssW, cssH);
      }

      ctx.translate(inter.offsetX, inter.offsetY);
      ctx.scale(inter.scale, inter.scale);

      // Subtle era-matched grid
      const cols = 23;
      const rows = 13;
      if (p.era === 'breadboard') {
        // Breadboard cream substrate with generous margins
        ctx.fillStyle = '#e7e4da';
        ctx.strokeStyle = '#9ca3af';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(GRID * 0.4, GRID * 0.4, (cols - 0.8) * GRID, (rows + 0.35) * GRID, 12);
        ctx.fill();
        ctx.stroke();

        // Top +5V red rail & bottom GND blue rail lines
        ctx.strokeStyle = 'rgba(220, 38, 38, 0.45)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(GRID * 1.2, GRID * 1.0);
        ctx.lineTo((cols - 1.2) * GRID, GRID * 1.0);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(37, 99, 235, 0.45)';
        ctx.beginPath();
        ctx.moveTo(GRID * 1.2, (rows + 0.35) * GRID - 10);
        ctx.lineTo((cols - 1.2) * GRID, (rows + 0.35) * GRID - 10);
        ctx.stroke();

        // Perforated breadboard tie-point holes
        ctx.fillStyle = 'rgba(51, 65, 85, 0.25)';
        for (let gx = 1; gx < cols; gx++) {
          for (let gy = 2; gy < rows; gy++) {
            ctx.fillRect(gx * GRID - 2, gy * GRID - 2, 4, 4);
          }
        }
      } else {
        // Workbench or PCB crisp drafting grid
        ctx.strokeStyle =
          p.era === 'workbench'
            ? 'rgba(212, 164, 89, 0.09)'
            : 'rgba(34, 197, 94, 0.08)';
        ctx.lineWidth = 1;
        for (let gx = 0; gx <= cols; gx++) {
          ctx.beginPath();
          ctx.moveTo(gx * GRID, 0);
          ctx.lineTo(gx * GRID, rows * GRID);
          ctx.stroke();
        }
        for (let gy = 0; gy <= rows; gy++) {
          ctx.beginPath();
          ctx.moveTo(0, gy * GRID);
          ctx.lineTo(cols * GRID, gy * GRID);
          ctx.stroke();
        }
      }

      /* ---------- 2. DRAW WIRES + LIVE ELECTRON FLOW / SIGNAL STATE ---------- */
      const wires = p.engine === 'analog' ? p.analogWires : p.digitalWires;
      const compMap = new Map<string, AnalogComponent | DigitalComponent>();
      if (p.engine === 'analog') {
        p.analogComponents.forEach((c) => compMap.set(c.id, c));
      } else {
        p.digitalComponents.forEach((c) => compMap.set(c.id, c));
      }

      for (const w of wires) {
        const c1 = compMap.get(w.fromComp);
        const c2 = compMap.get(w.toComp);
        if (!c1 || !c2) continue;

        const pt1 = getPinWorldPos(p.engine, c1, w.fromPin, p.customIcs);
        const pt2 = getPinWorldPos(p.engine, c2, w.toPin, p.customIcs);
        const midX = (pt1.x + pt2.x) / 2;

        const isHovered = inter.hoveredWireId === w.id;
        let strokeColor = p.era === 'breadboard' ? '#475569' : '#8a7a68';
        let lineW = isHovered ? 5 : 3.2;

        if (p.engine === 'analog' && p.analogSim) {
          const v = p.analogSim.nodeVoltages[`${w.fromComp}:${w.fromPin}`] ?? 0;
          const curr = p.analogSim.wireCurrents[w.id] ?? 0;
          if (p.analogSim.shortCircuit && Math.abs(curr) > 8) {
            strokeColor = '#ef4444';
            lineW = 4.6;
          } else if (v >= 3.5) {
            strokeColor = p.era === 'breadboard' ? '#dc2626' : '#f59e0b';
          } else if (v > 0.6) {
            strokeColor = '#d97706';
          } else {
            strokeColor = p.era === 'breadboard' ? '#334155' : '#6b7280';
          }
          if (isHovered) strokeColor = '#fb7185';
        } else if (p.engine === 'digital' && p.digitalSim) {
          const val =
            p.digitalSim.pinValues[`${w.fromComp}:${w.fromPin}`] ??
            p.digitalSim.pinValues[`${w.toComp}:${w.toPin}`] ??
            0;
          strokeColor = isHovered
            ? '#fb7185'
            : p.digitalSim.hasCycle
              ? '#ef4444'
              : val === 1
                ? '#22c55e'
                : '#475569';
          lineW = val === 1 ? 3.8 : 2.8;
        }

        // Orthogonal Manhattan routing
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = lineW;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(pt1.x, pt1.y);
        ctx.lineTo(midX, pt1.y);
        ctx.lineTo(midX, pt2.y);
        ctx.lineTo(pt2.x, pt2.y);
        ctx.stroke();

        // Analog animated electron flow particles proportional to real current I
        if (p.engine === 'analog' && p.analogSim) {
          const curr = p.analogSim.wireCurrents[w.id] ?? 0;
          if (Math.abs(curr) > 0.015) {
            const segs = [
              { x1: pt1.x, y1: pt1.y, x2: midX, y2: pt1.y },
              { x1: midX, y1: pt1.y, x2: midX, y2: pt2.y },
              { x1: midX, y1: pt2.y, x2: pt2.x, y2: pt2.y },
            ];
            const lengths = segs.map((s) => Math.hypot(s.x2 - s.x1, s.y2 - s.y1));
            const totalLen = lengths.reduce((a, b) => a + b, 0);
            if (totalLen > 12) {
              const speed = Math.min(150, 26 + Math.abs(curr) * 55);
              const spacing = 28;
              const offset = ((animPhase * speed) % spacing) * Math.sign(curr);
              ctx.fillStyle = Math.abs(curr) > 8 ? '#fef08a' : '#fde68a';

              for (let d = ((offset % spacing) + spacing) % spacing; d < totalLen; d += spacing) {
                let rem = d;
                for (let sIdx = 0; sIdx < segs.length; sIdx++) {
                  if (rem <= lengths[sIdx] && lengths[sIdx] > 0) {
                    const t = rem / lengths[sIdx];
                    const px = segs[sIdx].x1 + (segs[sIdx].x2 - segs[sIdx].x1) * t;
                    const py = segs[sIdx].y1 + (segs[sIdx].y2 - segs[sIdx].y1) * t;
                    ctx.beginPath();
                    ctx.arc(px, py, 2.7, 0, Math.PI * 2);
                    ctx.fill();
                    break;
                  }
                  rem -= lengths[sIdx];
                }
              }
            }
          }
        }
      }

      /* ---------- 3. DRAW COMPONENTS ---------- */
      if (p.engine === 'analog') {
        for (const c of p.analogComponents) {
          const cx = c.x * GRID;
          const cy = c.y * GRID;
          const res = p.analogSim?.components[c.id];
          const isSelected =
            p.selectedId === c.id || Boolean(p.selectedIds?.includes(c.id));

          if (res?.burnedOut || res?.overloaded) {
            if (Math.random() < 0.28) spawnSmoke(cx, cy);
          }

          ctx.save();
          ctx.translate(cx, cy);

          // Selection ring
          if (isSelected) {
            ctx.strokeStyle = '#38bdf8';
            ctx.lineWidth = 2;
            ctx.setLineDash([4, 3]);
            ctx.strokeRect(-GRID * 1.7, -GRID * 1.3, GRID * 3.4, GRID * 2.6);
            ctx.setLineDash([]);
          }

          const darkLabel = p.era === 'breadboard' ? '#1e293b' : '#f3efe6';
          const mutedLabel = p.era === 'breadboard' ? '#475569' : '#cbd5e1';

          // Draw component body rotated if needed
          ctx.save();
          const rad = ((c.rotation ?? 0) * Math.PI) / 180;
          ctx.rotate(rad);

          switch (c.type) {
            case 'battery': {
              // Metallic terminal leads
              ctx.strokeStyle = '#94a3b8';
              ctx.lineWidth = 2.6;
              ctx.beginPath();
              ctx.moveTo(-GRID * 2, 0);
              ctx.lineTo(-42, 0);
              ctx.moveTo(42, 0);
              ctx.lineTo(GRID * 2, 0);
              ctx.stroke();

              // Metallic battery housing
              ctx.fillStyle = res?.overloaded ? '#7f1d1d' : '#1f2937';
              ctx.strokeStyle = res?.overloaded ? '#ef4444' : '#d4a459';
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.roundRect(-42, -22, 84, 44, 7);
              ctx.fill();
              ctx.stroke();

              // Brass + cap
              ctx.fillStyle = '#e0a84b';
              ctx.fillRect(-42, -22, 16, 44);
              ctx.fillStyle = '#111827';
              ctx.font = 'bold 14px monospace';
              ctx.textAlign = 'center';
              ctx.fillText('+', -34, 5);
              ctx.fillStyle = '#94a3b8';
              ctx.fillText('-', 32, 5);

              ctx.fillStyle = '#f8fafc';
              ctx.font = 'bold 12px monospace';
              ctx.fillText(`${c.voltage ?? 6}V`, 4, 5);
              break;
            }
            case 'gnd': {
              ctx.strokeStyle = p.era === 'breadboard' ? '#1d4ed8' : '#60a5fa';
              ctx.lineWidth = 2.5;
              ctx.beginPath();
              ctx.moveTo(0, -GRID);
              ctx.lineTo(0, 0);
              ctx.moveTo(-16, 0);
              ctx.lineTo(16, 0);
              ctx.moveTo(-10, 7);
              ctx.lineTo(10, 7);
              ctx.moveTo(-4, 14);
              ctx.lineTo(4, 14);
              ctx.stroke();
              break;
            }
            case 'resistor': {
              // Leads
              ctx.strokeStyle = '#94a3b8';
              ctx.lineWidth = 2.5;
              ctx.beginPath();
              ctx.moveTo(-GRID * 2, 0);
              ctx.lineTo(-30, 0);
              ctx.moveTo(30, 0);
              ctx.lineTo(GRID * 2, 0);
              ctx.stroke();

              // Axial ceramic resistor body with color bands
              ctx.fillStyle = '#d6c096';
              ctx.strokeStyle = '#785a3a';
              ctx.lineWidth = 1.8;
              ctx.beginPath();
              ctx.roundRect(-30, -13, 60, 26, 6);
              ctx.fill();
              ctx.stroke();

              ctx.fillStyle = '#b91c1c';
              ctx.fillRect(-18, -12, 5, 24);
              ctx.fillStyle = '#15803d';
              ctx.fillRect(-6, -12, 5, 24);
              ctx.fillStyle = '#ca8a04';
              ctx.fillRect(14, -12, 5, 24);
              break;
            }
            case 'rheostat': {
              // Leads
              ctx.strokeStyle = '#94a3b8';
              ctx.lineWidth = 2.5;
              ctx.beginPath();
              ctx.moveTo(-GRID * 2, 0);
              ctx.lineTo(-34, 0);
              ctx.moveTo(34, 0);
              ctx.lineTo(GRID * 2, 0);
              ctx.stroke();

              // Coil bar
              ctx.fillStyle = '#334155';
              ctx.strokeStyle = '#94a3b8';
              ctx.lineWidth = 1.8;
              ctx.beginPath();
              ctx.roundRect(-34, -12, 68, 24, 4);
              ctx.fill();
              ctx.stroke();

              // Wiper slider position
              const s = c.slider ?? 0.5;
              const wx = -26 + s * 52;
              ctx.strokeStyle = '#e0a84b';
              ctx.lineWidth = 2.5;
              ctx.beginPath();
              ctx.moveTo(0, -GRID * 2);
              ctx.lineTo(0, -34);
              ctx.lineTo(wx, -34);
              ctx.lineTo(wx, -13);
              ctx.stroke();

              ctx.fillStyle = '#e0a84b';
              ctx.beginPath();
              ctx.moveTo(wx, -11);
              ctx.lineTo(wx - 6, -21);
              ctx.lineTo(wx + 6, -21);
              ctx.closePath();
              ctx.fill();
              break;
            }
            case 'bulb': {
              const bright = res?.brightness ?? 0;
              const burned = Boolean(res?.burnedOut);

              // Warm tungsten ambient glow when lit!
              if (bright > 0.05 && !burned) {
                const glowR = 26 + bright * 42;
                const glow = ctx.createRadialGradient(0, -6, 4, 0, -6, glowR);
                glow.addColorStop(0, `rgba(253, 224, 71, ${Math.min(0.9, bright * 0.85)})`);
                glow.addColorStop(0.5, `rgba(245, 158, 11, ${Math.min(0.45, bright * 0.4)})`);
                glow.addColorStop(1, 'rgba(245, 158, 11, 0)');
                ctx.fillStyle = glow;
                ctx.beginPath();
                ctx.arc(0, -6, glowR, 0, Math.PI * 2);
                ctx.fill();
              }

              // Leads
              ctx.strokeStyle = '#94a3b8';
              ctx.lineWidth = 2.5;
              ctx.beginPath();
              ctx.moveTo(-GRID * 2, 0);
              ctx.lineTo(-22, 0);
              ctx.moveTo(22, 0);
              ctx.lineTo(GRID * 2, 0);
              ctx.stroke();

              // Glass dome
              ctx.fillStyle = burned
                ? '#292524'
                : bright > 0.05
                  ? `rgba(254, 240, 138, ${0.25 + bright * 0.65})`
                  : 'rgba(148, 163, 184, 0.16)';
              ctx.strokeStyle = burned ? '#ef4444' : bright > 0.05 ? '#fbbf24' : '#94a3b8';
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.arc(0, -4, 22, 0, Math.PI * 2);
              ctx.fill();
              ctx.stroke();

              // Filament
              ctx.strokeStyle = burned ? '#ef4444' : bright > 0.05 ? '#ffffff' : '#64748b';
              ctx.lineWidth = 2;
              ctx.beginPath();
              if (burned) {
                ctx.moveTo(-10, 4);
                ctx.lineTo(-3, -6);
                ctx.moveTo(4, -3);
                ctx.lineTo(10, 4);
              } else {
                ctx.moveTo(-10, 6);
                ctx.lineTo(-6, -10);
                ctx.lineTo(0, -2);
                ctx.lineTo(6, -10);
                ctx.lineTo(10, 6);
              }
              ctx.stroke();
              break;
            }
            case 'switch': {
              // Tactile brass knife switch
              ctx.strokeStyle = '#94a3b8';
              ctx.lineWidth = 2.5;
              ctx.beginPath();
              ctx.moveTo(-GRID * 2, 0);
              ctx.lineTo(-24, 0);
              ctx.moveTo(24, 0);
              ctx.lineTo(GRID * 2, 0);
              ctx.stroke();

              ctx.fillStyle = '#1e293b';
              ctx.strokeStyle = '#64748b';
              ctx.lineWidth = 1.5;
              ctx.beginPath();
              ctx.roundRect(-28, -16, 56, 32, 6);
              ctx.fill();
              ctx.stroke();

              // Contacts
              ctx.fillStyle = '#e0a84b';
              ctx.beginPath();
              ctx.arc(-16, 4, 4, 0, Math.PI * 2);
              ctx.arc(16, 4, 4, 0, Math.PI * 2);
              ctx.fill();

              // Lever arm
              ctx.strokeStyle = c.closed ? '#22c55e' : '#e0a84b';
              ctx.lineWidth = 3.5;
              ctx.beginPath();
              ctx.moveTo(-16, 4);
              if (c.closed) ctx.lineTo(16, 4);
              else ctx.lineTo(12, -14);
              ctx.stroke();
              break;
            }
            case 'spdt': {
              ctx.strokeStyle = '#94a3b8';
              ctx.lineWidth = 2.5;
              ctx.beginPath();
              ctx.moveTo(-GRID * 2, 0);
              ctx.lineTo(-24, 0);
              ctx.moveTo(24, -GRID);
              ctx.lineTo(GRID * 2, -GRID);
              ctx.moveTo(24, GRID);
              ctx.lineTo(GRID * 2, GRID);
              ctx.stroke();

              ctx.fillStyle = '#1e293b';
              ctx.strokeStyle = '#d4a459';
              ctx.lineWidth = 1.5;
              ctx.beginPath();
              ctx.roundRect(-26, -GRID - 8, 52, GRID * 2 + 16, 6);
              ctx.fill();
              ctx.stroke();

              ctx.fillStyle = '#e0a84b';
              ctx.beginPath();
              ctx.arc(-16, 0, 4, 0, Math.PI * 2);
              ctx.arc(16, -GRID + 6, 4, 0, Math.PI * 2);
              ctx.arc(16, GRID - 6, 4, 0, Math.PI * 2);
              ctx.fill();

              const pos = c.position ?? 0;
              ctx.strokeStyle = '#22c55e';
              ctx.lineWidth = 3.5;
              ctx.beginPath();
              ctx.moveTo(-16, 0);
              ctx.lineTo(16, pos === 0 ? -GRID + 6 : GRID - 6);
              ctx.stroke();
              break;
            }
            case 'ammeter':
            case 'voltmeter': {
              ctx.strokeStyle = '#94a3b8';
              ctx.lineWidth = 2.5;
              ctx.beginPath();
              ctx.moveTo(-GRID * 2, 0);
              ctx.lineTo(-24, 0);
              ctx.moveTo(24, 0);
              ctx.lineTo(GRID * 2, 0);
              ctx.stroke();

              ctx.fillStyle = '#f8fafc';
              ctx.strokeStyle = c.type === 'ammeter' ? '#d97706' : '#0284c7';
              ctx.lineWidth = 2.5;
              ctx.beginPath();
              ctx.arc(0, 0, 24, 0, Math.PI * 2);
              ctx.fill();
              ctx.stroke();

              const val = Math.abs(res?.measuredValue ?? 0);
              ctx.fillStyle = '#0f172a';
              ctx.font = 'bold 11px monospace';
              ctx.textAlign = 'center';
              ctx.fillText(
                c.type === 'ammeter' ? `${val.toFixed(2)}A` : `${val.toFixed(1)}V`,
                0,
                4
              );
              break;
            }
            case 'capacitor': {
              ctx.strokeStyle = '#94a3b8';
              ctx.lineWidth = 2.5;
              ctx.beginPath();
              ctx.moveTo(-GRID * 2, 0);
              ctx.lineTo(-8, 0);
              ctx.moveTo(8, 0);
              ctx.lineTo(GRID * 2, 0);
              ctx.stroke();

              // Capacitor plates
              ctx.strokeStyle = '#0ea5e9';
              ctx.lineWidth = 4;
              ctx.beginPath();
              ctx.moveTo(-8, -20);
              ctx.lineTo(-8, 20);
              ctx.moveTo(8, -20);
              ctx.lineTo(8, 20);
              ctx.stroke();
              break;
            }
            case 'diode': {
              ctx.strokeStyle = '#94a3b8';
              ctx.lineWidth = 2.5;
              ctx.beginPath();
              ctx.moveTo(-GRID * 2, 0);
              ctx.lineTo(-16, 0);
              ctx.moveTo(16, 0);
              ctx.lineTo(GRID * 2, 0);
              ctx.stroke();

              ctx.fillStyle = res?.conducting ? '#22c55e' : '#334155';
              ctx.strokeStyle = '#e2e8f0';
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.moveTo(-16, -14);
              ctx.lineTo(-16, 14);
              ctx.lineTo(14, 0);
              ctx.closePath();
              ctx.fill();
              ctx.stroke();

              ctx.beginPath();
              ctx.moveTo(14, -14);
              ctx.lineTo(14, 14);
              ctx.stroke();
              break;
            }
            case 'relay': {
              const en = Boolean(res?.energized);
              ctx.fillStyle = '#1e293b';
              ctx.strokeStyle = en ? '#22c55e' : '#64748b';
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.roundRect(-52, -GRID - 10, 104, GRID * 2 + 20, 8);
              ctx.fill();
              ctx.stroke();

              // Leads
              ctx.strokeStyle = '#94a3b8';
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.moveTo(-GRID * 2, -GRID);
              ctx.lineTo(-22, -GRID);
              ctx.moveTo(22, -GRID);
              ctx.lineTo(GRID * 2, -GRID);
              ctx.moveTo(-GRID * 2, GRID);
              ctx.lineTo(-28, GRID);
              ctx.moveTo(28, GRID);
              ctx.lineTo(GRID * 2, GRID);
              ctx.stroke();

              // Top contact switch
              ctx.strokeStyle = en ? '#22c55e' : '#e0a84b';
              ctx.lineWidth = 3;
              ctx.beginPath();
              ctx.moveTo(-22, -GRID);
              ctx.lineTo(22, en ? -GRID : -GRID - 12);
              ctx.stroke();

              // Bottom electromagnet coil
              ctx.fillStyle = en ? '#d97706' : '#475569';
              ctx.beginPath();
              ctx.roundRect(-28, GRID - 10, 56, 20, 4);
              ctx.fill();
              ctx.fillStyle = '#f8fafc';
              ctx.font = 'bold 10px monospace';
              ctx.textAlign = 'center';
              ctx.fillText(en ? 'COIL ON' : 'COIL', 0, GRID + 4);
              break;
            }
            case 'nmos':
            case 'pmos': {
              const on = Boolean(res?.conducting);
              const isP = c.type === 'pmos';

              // Leads: Gate left, S/D top & bottom routed cleanly into channel elbows
              ctx.strokeStyle = '#64748b';
              ctx.lineWidth = 2.4;
              ctx.beginPath();
              ctx.moveTo(-GRID * 2, 0);
              ctx.lineTo(-14, 0);
              ctx.moveTo(GRID, -GRID * 2);
              ctx.lineTo(GRID, -12);
              ctx.lineTo(14, -12);
              ctx.moveTo(GRID, GRID * 2);
              ctx.lineTo(GRID, 12);
              ctx.lineTo(14, 12);
              ctx.stroke();

              // Circular transistor housing centered around channel
              ctx.fillStyle = on
                ? isP
                  ? '#14532d'
                  : '#1e3a8a'
                : '#1e293b';
              ctx.strokeStyle = on
                ? '#22c55e'
                : isP
                  ? '#f59e0b'
                  : '#38bdf8';
              ctx.lineWidth = 2.2;
              ctx.beginPath();
              ctx.arc(8, 0, 26, 0, Math.PI * 2);
              ctx.fill();
              ctx.stroke();

              // MOSFET gate plate & channel line
              ctx.strokeStyle = '#f8fafc';
              ctx.lineWidth = 2.5;
              ctx.beginPath();
              ctx.moveTo(-4, -12);
              ctx.lineTo(-4, 12);
              ctx.moveTo(5, -14);
              ctx.lineTo(5, 14);
              ctx.stroke();

              // Conducting glow bar between S and D
              if (on) {
                ctx.strokeStyle = '#4ade80';
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.moveTo(14, -12);
                ctx.lineTo(14, 12);
                ctx.stroke();
              }

              // PMOS inversion bubble on Gate
              if (isP) {
                ctx.fillStyle = '#f59e0b';
                ctx.beginPath();
                ctx.arc(-10, 0, 4.2, 0, Math.PI * 2);
                ctx.fill();
              }

              ctx.fillStyle = on ? '#86efac' : '#cbd5e1';
              ctx.font = 'bold 9px monospace';
              ctx.textAlign = 'center';
              ctx.fillText(isP ? 'P' : 'N', 20, 3);
              break;
            }
            case 'probe_in': {
              const high = (c.voltage ?? 0) >= 2.5;
              ctx.fillStyle = high ? '#15803d' : '#1e293b';
              ctx.strokeStyle = high ? '#22c55e' : '#64748b';
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.roundRect(-28, -18, 56, 36, 6);
              ctx.fill();
              ctx.stroke();

              ctx.strokeStyle = '#94a3b8';
              ctx.lineWidth = 2.5;
              ctx.beginPath();
              ctx.moveTo(28, 0);
              ctx.lineTo(GRID * 2, 0);
              ctx.stroke();

              ctx.fillStyle = '#ffffff';
              ctx.font = 'bold 12px monospace';
              ctx.textAlign = 'center';
              ctx.fillText(`${c.label ?? 'IN'}:${high ? '5V' : '0V'}`, 0, 4);
              break;
            }
            case 'probe_out': {
              const v = res?.measuredValue ?? 0;
              const high = v >= 3.5;
              ctx.strokeStyle = '#94a3b8';
              ctx.lineWidth = 2.5;
              ctx.beginPath();
              ctx.moveTo(-GRID * 2, 0);
              ctx.lineTo(-28, 0);
              ctx.stroke();

              ctx.fillStyle = high ? '#14532d' : '#1e293b';
              ctx.strokeStyle = high ? '#22c55e' : '#38bdf8';
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.roundRect(-28, -18, 64, 36, 6);
              ctx.fill();
              ctx.stroke();

              ctx.fillStyle = '#ffffff';
              ctx.font = 'bold 11px monospace';
              ctx.textAlign = 'center';
              ctx.fillText(`${v.toFixed(1)}V`, 4, 4);
              break;
            }
          }
          ctx.restore();

          // Unrotated crisp label below component
          ctx.fillStyle = darkLabel;
          ctx.font = '600 11px monospace';
          ctx.textAlign = 'center';
          const lbl =
            c.type === 'resistor'
              ? `${c.resistance ?? 10}Ω`
              : c.type === 'rheostat'
                ? `${Math.round((c.slider ?? 0.5) * 100)}% · ${c.maxResistance ?? 20}Ω`
                : c.label ?? c.type.toUpperCase();
          ctx.fillText(lbl, 0, c.type === 'nmos' || c.type === 'pmos' ? 44 : 36);

          // Live readout under bulb
          if (c.type === 'bulb' && res) {
            ctx.fillStyle = res.burnedOut ? '#ef4444' : mutedLabel;
            ctx.font = '10px monospace';
            ctx.fillText(
              res.burnedOut
                ? 'BURNED OUT!'
                : `${Math.abs(res.current).toFixed(2)}A · ${res.power.toFixed(1)}W`,
              0,
              49
            );
          }

          ctx.restore();

          // Draw pins
          const pins = getAnalogPins(c.type);
          for (const pin of pins) {
            const pt = getPinWorldPos('analog', c, pin.id);
            const isHot =
              inter.hoveredPin?.compId === c.id && inter.hoveredPin?.pinId === pin.id;
            const v = p.analogSim?.nodeVoltages[`${c.id}:${pin.id}`] ?? 0;

            ctx.fillStyle = isHot ? '#38bdf8' : v >= 3.5 ? '#f59e0b' : '#cbd5e1';
            ctx.strokeStyle = '#0f172a';
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, isHot ? 6.5 : 5, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          }
        }
      } else {
        /* ---------- DIGITAL LOGIC GATES (ERA 3 PCB) ---------- */
        for (const c of p.digitalComponents) {
          const cx = c.x * GRID;
          const cy = c.y * GRID;
          const isSelected =
            p.selectedId === c.id || Boolean(p.selectedIds?.includes(c.id));
          const pins = getComponentDigitalPins(c, p.customIcs);
          const customIc =
            c.type === 'custom_ic' && c.customIcId
              ? p.customIcs?.[c.customIcId]
              : undefined;
          const isTallIc = Boolean(customIc && customIc.inputLabels.length >= 4);

          ctx.save();
          ctx.translate(cx, cy);

          if (isSelected) {
            ctx.strokeStyle = '#38bdf8';
            ctx.lineWidth = 2;
            ctx.setLineDash([4, 3]);
            const selH = isTallIc ? GRID * 4.4 : GRID * 2.6;
            ctx.strokeRect(-GRID * 1.85, -selH / 2, GRID * 3.7, selH);
            ctx.setLineDash([]);
          }

          // Draw crisp orthogonal PCB pin stubs
          ctx.strokeStyle = '#64748b';
          ctx.lineWidth = 2.4;
          for (const pin of pins) {
            const px = pin.dx * GRID;
            const py = pin.dy * GRID;
            ctx.beginPath();
            ctx.moveTo(px, py);
            if (c.type === 'custom_ic') {
              const bodyEdgeX = pin.dx < 0 ? -42 : 42;
              const innerY = Math.max(-52, Math.min(52, pin.dy * 24));
              ctx.lineTo(bodyEdgeX - Math.sign(pin.dx) * 10, py);
              ctx.lineTo(bodyEdgeX - Math.sign(pin.dx) * 10, innerY);
              ctx.lineTo(bodyEdgeX, innerY);
            } else if (pin.dx !== 0 && pin.dy !== 0) {
              const bodyEdgeX = pin.dx < 0 ? -34 : 34;
              const innerY = Math.sign(pin.dy) * 16;
              ctx.lineTo(bodyEdgeX - Math.sign(pin.dx) * 12, py);
              ctx.lineTo(bodyEdgeX - Math.sign(pin.dx) * 12, innerY);
              ctx.lineTo(bodyEdgeX, innerY);
            } else if (pin.dx !== 0) {
              ctx.lineTo(pin.dx < 0 ? -24 : 24, py);
            } else {
              ctx.lineTo(px, pin.dy < 0 ? -28 : 28);
            }
            ctx.stroke();
          }

          if (c.type === 'in_bit' || c.type === 'const_high' || c.type === 'const_low') {
            const bit =
              c.type === 'const_high'
                ? 1
                : c.type === 'const_low'
                  ? 0
                  : c.value ?? 0;
            ctx.fillStyle = bit === 1 ? '#15803d' : '#1e293b';
            ctx.strokeStyle = bit === 1 ? '#22c55e' : '#475569';
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.roundRect(-28, -22, 56, 44, 8);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 18px monospace';
            ctx.textAlign = 'center';
            ctx.fillText(String(bit), 0, 6);

            ctx.fillStyle = '#94a3b8';
            ctx.font = '600 11px monospace';
            ctx.fillText(c.label ?? (c.type === 'const_high' ? '1' : '0'), 0, 38);
          } else if (c.type === 'out_bit') {
            const bit = p.digitalSim?.outputs[c.id] ?? 0;
            if (bit === 1) {
              const g = ctx.createRadialGradient(0, 0, 4, 0, 0, 34);
              g.addColorStop(0, 'rgba(34, 197, 94, 0.55)');
              g.addColorStop(1, 'rgba(34, 197, 94, 0)');
              ctx.fillStyle = g;
              ctx.beginPath();
              ctx.arc(0, 0, 34, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.fillStyle = bit === 1 ? '#16a34a' : '#1e293b';
            ctx.strokeStyle = bit === 1 ? '#86efac' : '#475569';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.arc(0, 0, 22, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 17px monospace';
            ctx.textAlign = 'center';
            ctx.fillText(String(bit), 0, 6);

            ctx.fillStyle = '#cbd5e1';
            ctx.font = '600 11px monospace';
            ctx.fillText(c.label ?? 'OUT', 0, 38);
          } else if (c.type === 'custom_ic') {
            // Packaged User Custom IC Chip DIP silhouette
            const icAccent = customIc?.color ?? '#38bdf8';
            const bodyW = 84;
            const bodyH = isTallIc ? 112 : 66;
            const anyHigh = pins.some(
              (pn) => pn.dir === 'out' && (p.digitalSim?.pinValues[`${c.id}:${pn.id}`] ?? 0) === 1
            );

            ctx.fillStyle = '#0e1722';
            ctx.strokeStyle = anyHigh ? '#4ade80' : icAccent;
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.roundRect(-bodyW / 2, -bodyH / 2, bodyW, bodyH, 8);
            ctx.fill();
            ctx.stroke();

            // Silicon color header bar + DIP pin-1 dot
            ctx.fillStyle = icAccent;
            ctx.fillRect(-bodyW / 2 + 2, -bodyH / 2 + 2, bodyW - 4, 8);
            ctx.fillStyle = '#0b1118';
            ctx.beginPath();
            ctx.arc(-bodyW / 2 + 10, -bodyH / 2 + 6, 2.2, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = '#f8fafc';
            ctx.font = 'bold 11px monospace';
            ctx.textAlign = 'center';
            ctx.fillText((customIc?.name ?? c.label ?? 'IC').slice(0, 10), 0, 3);
            ctx.fillStyle = '#94a3b8';
            ctx.font = '9px monospace';
            ctx.fillText('CUSTOM IC', 0, 16);

            // Micro pin labels on left/right edges
            ctx.font = '8.5px monospace';
            for (const pn of pins) {
              ctx.textAlign = pn.dir === 'in' ? 'left' : 'right';
              ctx.fillStyle = pn.dir === 'in' ? '#94a3b8' : '#7dd3fc';
              const ly = Math.max(-bodyH / 2 + 20, Math.min(bodyH / 2 - 8, pn.dy * 24 + 3));
              ctx.fillText(pn.label, pn.dir === 'in' ? -bodyW / 2 + 5 : bodyW / 2 - 5, ly);
            }
          } else {
            // IC Logic Gate body
            const outPin = pins.find((pn) => pn.dir === 'out');
            const outVal = outPin
              ? p.digitalSim?.pinValues[`${c.id}:${outPin.id}`] ?? 0
              : 0;
            const accent =
              c.type === 'nand'
                ? '#e0a84b'
                : c.type === 'delay'
                  ? '#a855f7'
                  : c.type === 'half_adder' || c.type === 'mux'
                    ? '#38bdf8'
                    : '#22c55e';

            ctx.fillStyle = '#141f28';
            ctx.strokeStyle = outVal === 1 ? '#22c55e' : accent;
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.roundRect(-34, -28, 68, 56, 8);
            ctx.fill();
            ctx.stroke();

            // Subtle notch on IC top
            ctx.fillStyle = accent;
            ctx.fillRect(-10, -28, 20, 3.5);

            ctx.fillStyle = '#f8fafc';
            ctx.font = 'bold 12px monospace';
            ctx.textAlign = 'center';
            const title =
              c.type === 'half_adder'
                ? 'HA'
                : c.type === 'delay'
                  ? 'DELAY'
                  : c.type.toUpperCase();
            ctx.fillText(title, 0, 4);

            // Pin micro-labels inside IC
            ctx.fillStyle = '#94a3b8';
            ctx.font = '9px monospace';
            for (const pn of pins) {
              if (c.type === 'half_adder' || c.type === 'mux') {
                ctx.fillText(pn.label, pn.dx * 10, pn.dy * 12 + 3);
              }
            }
          }

          ctx.restore();

          // Render digital pins
          for (const pin of pins) {
            const pt = getPinWorldPos('digital', c, pin.id, p.customIcs);
            const isHot =
              inter.hoveredPin?.compId === c.id && inter.hoveredPin?.pinId === pin.id;
            const val = p.digitalSim?.pinValues[`${c.id}:${pin.id}`] ?? 0;

            ctx.fillStyle = isHot ? '#38bdf8' : val === 1 ? '#22c55e' : '#94a3b8';
            ctx.strokeStyle = '#0a1014';
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, isHot ? 6.5 : 5, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          }
        }
      }

      /* ---------- 4. RUBBER-BAND WIRE PREVIEW, MARQUEE BOX & PLACEMENT GHOST ---------- */
      if (inter.marquee) {
        const mx = Math.min(inter.marquee.startX, inter.marquee.curX);
        const my = Math.min(inter.marquee.startY, inter.marquee.curY);
        const mw = Math.abs(inter.marquee.curX - inter.marquee.startX);
        const mh = Math.abs(inter.marquee.curY - inter.marquee.startY);
        ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 1.6;
        ctx.setLineDash([5, 3]);
        ctx.fillRect(mx, my, mw, mh);
        ctx.strokeRect(mx, my, mw, mh);
        ctx.setLineDash([]);
      }

      if (inter.wiringFrom) {
        const from = inter.wiringFrom;
        const to = inter.mouseWorld;
        const midX = (from.x + to.x) / 2;
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 3;
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        ctx.moveTo(from.x, from.y);
        ctx.lineTo(midX, from.y);
        ctx.lineTo(midX, to.y);
        ctx.lineTo(to.x, to.y);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      if (p.placingType) {
        const gx = Math.round(inter.mouseWorld.x / GRID);
        const gy = Math.round(inter.mouseWorld.y / GRID);
        const ghostLabel =
          p.placingType === 'custom_ic' && p.placingCustomIcId && p.customIcs?.[p.placingCustomIcId]
            ? p.customIcs[p.placingCustomIcId].name
            : p.placingType.toUpperCase();
        ctx.fillStyle = 'rgba(56, 189, 248, 0.18)';
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.roundRect(gx * GRID - 38, gy * GRID - 24, 76, 48, 6);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#38bdf8';
        ctx.font = 'bold 11px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`+ ${ghostLabel}`, gx * GRID, gy * GRID + 4);
      }

      /* ---------- 5. BURNOUT SMOKE PARTICLES ---------- */
      const pool = smokePoolRef.current;
      for (let i = 0; i < pool.length; i++) {
        const sp = pool[i];
        if (!sp.active) continue;
        sp.life += dt;
        if (sp.life >= sp.maxLife) {
          sp.active = false;
          continue;
        }
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        const alpha = (1 - sp.life / sp.maxLife) * 0.55;
        ctx.fillStyle = `rgba(220, 220, 220, ${alpha})`;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.size + sp.life * 8, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, []);

  /* ===================== POINTER EVENT HANDLERS ===================== */
  const toWorld = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const inter = interactionRef.current;
    return {
      x: (clientX - rect.left - inter.offsetX) / inter.scale,
      y: (clientY - rect.top - inter.offsetY) / inter.scale,
    };
  };

  const findPinAt = (wx: number, wy: number) => {
    const p = stateRef.current;
    const comps = p.engine === 'analog' ? p.analogComponents : p.digitalComponents;
    let best: { compId: string; pinId: number; x: number; y: number; dist: number } | null = null;
    for (const c of comps) {
      const pins =
        p.engine === 'analog'
          ? getAnalogPins((c as AnalogComponent).type)
          : getComponentDigitalPins(c as DigitalComponent, p.customIcs);
      for (const pn of pins) {
        const pt = getPinWorldPos(p.engine, c, pn.id, p.customIcs);
        const d = Math.hypot(wx - pt.x, wy - pt.y);
        if (d <= 16 && (!best || d < best.dist)) {
          best = { compId: c.id, pinId: pn.id, x: pt.x, y: pt.y, dist: d };
        }
      }
    }
    return best;
  };

  const findCompAt = (wx: number, wy: number) => {
    const p = stateRef.current;
    const comps = p.engine === 'analog' ? p.analogComponents : p.digitalComponents;
    for (let i = comps.length - 1; i >= 0; i--) {
      const c = comps[i];
      const cx = c.x * GRID;
      const cy = c.y * GRID;
      const hitY = c.type === 'custom_ic' ? 54 : 34;
      if (Math.abs(wx - cx) <= 46 && Math.abs(wy - cy) <= hitY) {
        return c;
      }
    }
    return null;
  };

  const findWireAt = (wx: number, wy: number): string | null => {
    const p = stateRef.current;
    const wires = p.engine === 'analog' ? p.analogWires : p.digitalWires;
    const comps = p.engine === 'analog' ? p.analogComponents : p.digitalComponents;
    const map = new Map<string, AnalogComponent | DigitalComponent>();
    comps.forEach((c) => map.set(c.id, c));

    for (const w of wires) {
      const c1 = map.get(w.fromComp);
      const c2 = map.get(w.toComp);
      if (!c1 || !c2) continue;
      const p1 = getPinWorldPos(p.engine, c1, w.fromPin, p.customIcs);
      const p2 = getPinWorldPos(p.engine, c2, w.toPin, p.customIcs);
      const midX = (p1.x + p2.x) / 2;
      const d = Math.min(
        distToSegment(wx, wy, p1.x, p1.y, midX, p1.y),
        distToSegment(wx, wy, midX, p1.y, midX, p2.y),
        distToSegment(wx, wy, midX, p2.y, p2.x, p2.y)
      );
      if (d <= 9) return w.id;
    }
    return null;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const w = toWorld(e.clientX, e.clientY);
    const inter = interactionRef.current;
    inter.mouseWorld = w;

    const p = stateRef.current;
    if (inter.marquee) {
      inter.marquee.curX = w.x;
      inter.marquee.curY = w.y;
      return;
    }

    if (inter.draggingComp) {
      const gx = Math.max(2, Math.min(21, Math.round((w.x - inter.draggingComp.offsetX) / GRID)));
      const gy = Math.max(2, Math.min(12, Math.round((w.y - inter.draggingComp.offsetY) / GRID)));
      if (gx !== inter.draggingComp.startGx || gy !== inter.draggingComp.startGy) {
        inter.draggingComp.moved = true;
      }
      if (inter.draggingComp.groupStarts && inter.draggingComp.groupStarts.length > 1 && p.onMoveMultiple) {
        const dx = gx - inter.draggingComp.startGx;
        const dy = gy - inter.draggingComp.startGy;
        p.onMoveMultiple(
          inter.draggingComp.groupStarts.map((item) => ({
            id: item.id,
            gx: Math.max(2, Math.min(21, item.x + dx)),
            gy: Math.max(2, Math.min(12, item.y + dy)),
          }))
        );
      } else {
        p.onMoveComponent(inter.draggingComp.compId, gx, gy);
      }
      return;
    }

    const pin = findPinAt(w.x, w.y);
    inter.hoveredPin = pin ? { compId: pin.compId, pinId: pin.pinId } : null;
    inter.hoveredWireId = pin ? null : findWireAt(w.x, w.y);

    if (p.onHoverProbe) {
      if (pin) {
        if (p.engine === 'analog' && p.analogSim) {
          const v = p.analogSim.nodeVoltages[`${pin.compId}:${pin.pinId}`] ?? 0;
          const compR = p.analogSim.components[pin.compId];
          p.onHoverProbe({
            label: `${pin.compId} #${pin.pinId}`,
            voltage: v,
            current: compR?.current ?? 0,
          });
        } else if (p.engine === 'digital' && p.digitalSim) {
          const bit = p.digitalSim.pinValues[`${pin.compId}:${pin.pinId}`] ?? 0;
          p.onHoverProbe({ label: `${pin.compId} #${pin.pinId}`, bit });
        }
      } else if (inter.hoveredWireId && p.engine === 'analog' && p.analogSim) {
        const curr = p.analogSim.wireCurrents[inter.hoveredWireId] ?? 0;
        const wireObj = p.analogWires.find((wr) => wr.id === inter.hoveredWireId);
        const v = wireObj
          ? p.analogSim.nodeVoltages[`${wireObj.fromComp}:${wireObj.fromPin}`] ?? 0
          : 0;
        p.onHoverProbe({ label: 'WIRE', voltage: v, current: curr });
      } else {
        p.onHoverProbe(null);
      }
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const w = toWorld(e.clientX, e.clientY);
    const inter = interactionRef.current;
    const p = stateRef.current;

    // Right click: delete wire or unlocked component
    if (e.button === 2) {
      const wireId = findWireAt(w.x, w.y);
      if (wireId) {
        p.onDeleteWire(wireId);
        soundFx.playSwitchClick();
        return;
      }
      const comp = findCompAt(w.x, w.y);
      if (comp && !comp.locked) {
        p.onDeleteComponent(comp.id);
        soundFx.playSwitchClick();
      }
      return;
    }

    // Placement mode
    if (p.placingType) {
      const gx = Math.max(2, Math.min(21, Math.round(w.x / GRID)));
      const gy = Math.max(2, Math.min(12, Math.round(w.y / GRID)));
      p.onPlaceComponent(gx, gy);
      soundFx.playWireSnap();
      return;
    }

    // Delete tool mode
    if (p.deleteMode) {
      const wireId = findWireAt(w.x, w.y);
      if (wireId) {
        p.onDeleteWire(wireId);
        soundFx.playSwitchClick();
        return;
      }
      const comp = findCompAt(w.x, w.y);
      if (comp && !comp.locked) {
        p.onDeleteComponent(comp.id);
        soundFx.playSwitchClick();
      }
      return;
    }

    // Check pin hit first -> start wiring
    const pin = findPinAt(w.x, w.y);
    if (pin) {
      inter.wiringFrom = { compId: pin.compId, pinId: pin.pinId, x: pin.x, y: pin.y };
      return;
    }

    // Check component hit -> select / drag (supports multi-select rigid drag) / toggle
    const comp = findCompAt(w.x, w.y);
    if (comp) {
      const inGroup = Boolean(p.selectedIds && p.selectedIds.length > 1 && p.selectedIds.includes(comp.id));
      if (!inGroup) {
        p.onSelectComponent(comp.id);
      }
      if (!comp.locked) {
        const comps = p.engine === 'analog' ? p.analogComponents : p.digitalComponents;
        const groupStarts = inGroup
          ? comps
              .filter((c) => p.selectedIds?.includes(c.id) && !c.locked)
              .map((c) => ({ id: c.id, x: c.x, y: c.y }))
          : undefined;
        inter.draggingComp = {
          compId: comp.id,
          offsetX: w.x - comp.x * GRID,
          offsetY: w.y - comp.y * GRID,
          startGx: comp.x,
          startGy: comp.y,
          groupStarts,
          moved: false,
        };
      } else {
        // Locked interactive elements (switches, SPDT, probe_in, in_bit) toggle immediately on click
        p.onToggleInteractive(comp.id);
      }
      return;
    }

    // Empty canvas drag starts CAD Marquee Box Selection
    p.onSelectComponent(null);
    inter.marquee = { startX: w.x, startY: w.y, curX: w.x, curY: w.y };
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const w = toWorld(e.clientX, e.clientY);
    const inter = interactionRef.current;
    const p = stateRef.current;

    if (inter.marquee) {
      const m = inter.marquee;
      inter.marquee = null;
      const minX = Math.min(m.startX, m.curX);
      const maxX = Math.max(m.startX, m.curX);
      const minY = Math.min(m.startY, m.curY);
      const maxY = Math.max(m.startY, m.curY);
      if (maxX - minX > 10 || maxY - minY > 10) {
        const comps = p.engine === 'analog' ? p.analogComponents : p.digitalComponents;
        const hitIds = comps
          .filter((c) => {
            const cx = c.x * GRID;
            const cy = c.y * GRID;
            return cx >= minX && cx <= maxX && cy >= minY && cy <= maxY;
          })
          .map((c) => c.id);
        if (hitIds.length > 0 && p.onSelectMultiple) {
          p.onSelectMultiple(hitIds);
          soundFx.playCadSnap();
        }
      }
      return;
    }

    if (inter.wiringFrom) {
      const targetPin = findPinAt(w.x, w.y);
      if (
        targetPin &&
        !(
          targetPin.compId === inter.wiringFrom.compId &&
          targetPin.pinId === inter.wiringFrom.pinId
        )
      ) {
        p.onAddWire(
          inter.wiringFrom.compId,
          inter.wiringFrom.pinId,
          targetPin.compId,
          targetPin.pinId
        );
        soundFx.playWireSnap();
      }
      inter.wiringFrom = null;
      return;
    }

    if (inter.draggingComp) {
      if (!inter.draggingComp.moved) {
        p.onToggleInteractive(inter.draggingComp.compId);
      }
      inter.draggingComp = null;
    }
  };

  return (
    <div
      ref={containerRef}
      className="relative flex-1 h-full overflow-hidden"
      data-testid="circuit-canvas-container"
    >
      <canvas
        ref={canvasRef}
        data-testid="circuit-canvas"
        onPointerMove={handlePointerMove}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onContextMenu={(e) => e.preventDefault()}
        className={`w-full h-full block ${
          props.placingType
            ? 'cursor-crosshair'
            : props.deleteMode
              ? 'cursor-not-allowed'
              : 'cursor-default'
        }`}
      />
    </div>
  );
}
