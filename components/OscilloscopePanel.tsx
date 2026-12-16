'use client';

import React, { useEffect, useRef } from 'react';
import { Lang } from '@/lib/sim/types';
import { RotateCcw } from 'lucide-react';

interface OscilloscopePanelProps {
  lang: Lang;
  samples: number[];
  latestVoltage: number;
  latestCurrent: number;
  totalPower: number;
  channelLabel: string;
  onDischarge?: () => void;
  showDischarge?: boolean;
}

export default function OscilloscopePanel({
  lang,
  samples,
  latestVoltage,
  latestCurrent,
  totalPower,
  channelLabel,
  onDischarge,
  showDischarge,
}: OscilloscopePanelProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // CRT phosphor background
    ctx.fillStyle = '#091511';
    ctx.fillRect(0, 0, w, h);

    // Subtle graticule grid
    ctx.strokeStyle = 'rgba(34, 197, 94, 0.14)';
    ctx.lineWidth = 1;
    const cols = 8;
    const rows = 4;
    for (let i = 1; i < cols; i++) {
      const x = (w / cols) * i;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let j = 1; j < rows; j++) {
      const y = (h / rows) * j;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Dynamic max scale (6V, 12V, or 20V)
    const peak = Math.max(5.5, ...samples.map((v) => Math.abs(v)));
    const maxV = peak <= 6 ? 6 : peak <= 12.5 ? 12 : 20;

    // Reference axis labels
    ctx.fillStyle = 'rgba(134, 239, 172, 0.55)';
    ctx.font = '10px monospace';
    ctx.fillText(`${maxV}V`, 4, 12);
    ctx.fillText('0V', 4, h - 4);

    if (samples.length > 1) {
      ctx.strokeStyle = '#22c55e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      samples.forEach((v, idx) => {
        const x = (idx / (samples.length - 1)) * (w - 8) + 4;
        const clamped = Math.max(0, Math.min(maxV, v));
        const y = h - 8 - (clamped / maxV) * (h - 18);
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();

      // Highlight latest tip
      const lastV = Math.max(0, Math.min(maxV, samples[samples.length - 1]));
      const lx = w - 4;
      const ly = h - 8 - (lastV / maxV) * (h - 18);
      ctx.fillStyle = '#86efac';
      ctx.beginPath();
      ctx.arc(lx, ly, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }, [samples]);

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-[#cbd5e1]">
          {lang === 'zh' ? '实时示波器' : 'Live Oscilloscope'} · {channelLabel}
        </span>
        {showDischarge && onDischarge && (
          <button
            type="button"
            onClick={onDischarge}
            className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-[#cbd5e1] bg-[#1c2630] hover:bg-[#253240] border border-[#334155] rounded cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3 h-3" />
            <span>{lang === 'zh' ? '电容放电' : 'Discharge'}</span>
          </button>
        )}
      </div>

      <canvas
        ref={canvasRef}
        width={280}
        height={104}
        className="w-full h-[104px] rounded border border-[#1f3a2e] block"
      />

      {/* Live tabular multimeter telemetry */}
      <div className="grid grid-cols-3 gap-2 text-center font-mono tabular-nums pt-0.5">
        <div className="bg-[#131b22] border border-[#24303c] rounded px-2 py-1.5">
          <div className="text-[10px] text-[#94a3b8]">
            {lang === 'zh' ? '电压 V' : 'VOLT'}
          </div>
          <div className="text-sm font-semibold text-[#38bdf8]">
            {latestVoltage.toFixed(2)}V
          </div>
        </div>
        <div className="bg-[#131b22] border border-[#24303c] rounded px-2 py-1.5">
          <div className="text-[10px] text-[#94a3b8]">
            {lang === 'zh' ? '电流 I' : 'CURR'}
          </div>
          <div className="text-sm font-semibold text-[#fbbf24]">
            {Math.abs(latestCurrent).toFixed(2)}A
          </div>
        </div>
        <div className="bg-[#131b22] border border-[#24303c] rounded px-2 py-1.5">
          <div className="text-[10px] text-[#94a3b8]">
            {lang === 'zh' ? '功耗 P' : 'POWER'}
          </div>
          <div className="text-sm font-semibold text-[#34d399]">
            {totalPower < 0.1
              ? `${(totalPower * 1000).toFixed(1)}mW`
              : `${totalPower.toFixed(2)}W`}
          </div>
        </div>
      </div>
    </div>
  );
}
