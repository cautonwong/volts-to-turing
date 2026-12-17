'use client';

import React from 'react';
import { Lang } from '@/lib/sim/types';
import { MegaTickSnapshot, ROVER_CRATER_WAVES } from '@/lib/sim/megaProjects';

export interface LiveIdleDataGrid {
  a1: 0 | 1;
  a0: 0 | 1;
  b1: 0 | 1;
  b0: 0 | 1;
  s0: 0 | 1;
  s1: 0 | 1;
  trip: 0 | 1;
}

export interface LiveIdleRover {
  waveIndex: 1 | 2 | 3 | 4;
  grid: number[][];
  x: number;
  y: number;
  dir: 0 | 1 | 2 | 3;
  trail: Array<{ x: number; y: number }>;
  regs: { R0: number; R1: number; R2: number; R3: number; R4: number; R5: number };
  pc: number;
  ticks: number;
  instructionCount: number;
  reachedExit: boolean;
}

export function DataGridWorldScene({
  lang,
  snapshot,
  liveIdle,
  phase,
  isRunning,
}: {
  lang: Lang;
  snapshot: MegaTickSnapshot | null;
  liveIdle: LiveIdleDataGrid;
  phase: number;
  isRunning: boolean;
}) {
  const solarA = snapshot?.solarA ?? liveIdle.a1 * 2 + liveIdle.a0;
  const windB = snapshot?.windB ?? liveIdle.b1 * 2 + liveIdle.b0;
  const expectedSum = snapshot?.expectedSum ?? solarA + windB;
  const s0 = snapshot?.actualS0 ?? liveIdle.s0;
  const s1 = snapshot?.actualS1 ?? liveIdle.s1;
  const trip = snapshot?.tripActive ?? liveIdle.trip === 1;
  const actualSum = snapshot?.actualSum ?? (trip ? 4 : 0) + s1 * 2 + s0;
  const overloadFault = Boolean(snapshot?.gridOverloadFault);
  const failed = Boolean(snapshot?.failed);

  const bladeAngle = (phase * (windB > 0 ? 9 + windB * 5 : 2)) % 360;
  const dashOffset = -(phase * 3) % 24;
  const cityPowered = !overloadFault && !trip && expectedSum > 0;

  const statusLine = overloadFault
    ? lang === 'zh'
      ? `变电站超载炸毁！${solarA}+${windB}=${expectedSum}MW 但断路器未跳闸！`
      : `TRANSFORMER OVERLOAD! ${solarA}+${windB}=${expectedSum}MW WITH TRIP=0!`
    : failed
      ? lang === 'zh'
        ? `算术计量错误：期望 ${expectedSum}MW，实测 ${actualSum}MW`
        : `ALU MISMATCH: EXPECTED ${expectedSum}MW, GOT ${actualSum}MW`
      : snapshot?.eventLabel
        ? snapshot.eventLabel[lang]
        : lang === 'zh'
          ? '微电网调度待命 · 点击 A/B 开关手动测试二进制加法或点击试运行'
          : 'MICROGRID STANDBY · TOGGLE A/B INPUTS OR RUN 4-WAVE TRIAL';

  return (
    <div
      data-testid="mega-world-datagrid"
      className="relative w-full h-full overflow-hidden rounded-lg border border-[#243444] bg-[#0b141e]"
    >
      <svg
        viewBox="0 0 800 260"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full block"
        role="img"
        aria-label={lang === 'zh' ? '城市微电网 2-Bit 算术调度实时场景' : 'City Microgrid 2-Bit ALU Scene'}
      >
        {/* Background */}
        <rect width="800" height="260" fill={overloadFault ? '#280e12' : '#0b1622'} />
        <rect x="0" y="216" width="800" height="44" fill="#11202e" />

        {/* Left Top: Solar Farm A */}
        <g transform="translate(26, 56)">
          <rect
            x="0"
            y="0"
            width="148"
            height="68"
            rx="7"
            fill="#121e2b"
            stroke={solarA > 0 ? '#f59e0b' : '#334155'}
            strokeWidth="1.6"
          />
          <text x="12" y="20" fill="#cbd5e1" fontSize="10" fontWeight="700">
            {lang === 'zh' ? '光伏区 A (A1,A0)' : 'SOLAR A (A1,A0)'}
          </text>
          <text x="12" y="46" fill="#fbbf24" fontSize="20" fontWeight="800" fontFamily="monospace">
            {solarA} MW
          </text>
          <text x="92" y="46" fill="#94a3b8" fontSize="12" fontFamily="monospace">
            {(solarA >> 1) & 1}
            {solarA & 1}₂
          </text>
          {/* Mini solar cells */}
          {[0, 1, 2].map((i) => (
            <rect
              key={i}
              x={12 + i * 24}
              y="54"
              width="18"
              height="7"
              rx="1.5"
              fill={i < solarA ? '#f59e0b' : '#1e293b'}
            />
          ))}
        </g>

        {/* Left Bottom: Wind Farm B */}
        <g transform="translate(26, 138)">
          <rect
            x="0"
            y="0"
            width="148"
            height="68"
            rx="7"
            fill="#121e2b"
            stroke={windB > 0 ? '#38bdf8' : '#334155'}
            strokeWidth="1.6"
          />
          <text x="12" y="20" fill="#cbd5e1" fontSize="10" fontWeight="700">
            {lang === 'zh' ? '风电区 B (B1,B0)' : 'WIND B (B1,B0)'}
          </text>
          <text x="12" y="46" fill="#38bdf8" fontSize="20" fontWeight="800" fontFamily="monospace">
            {windB} MW
          </text>
          {/* Rotating mini wind turbine */}
          <g transform="translate(120, 42)">
            <line x1="0" y1="0" x2="0" y2="20" stroke="#64748b" strokeWidth="2.4" />
            <g transform={`rotate(${bladeAngle})`}>
              <line x1="0" y1="0" x2="0" y2="-15" stroke="#38bdf8" strokeWidth="2.4" strokeLinecap="round" />
              <line x1="0" y1="0" x2="13" y2="8" stroke="#38bdf8" strokeWidth="2.4" strokeLinecap="round" />
              <line x1="0" y1="0" x2="-13" y2="8" stroke="#38bdf8" strokeWidth="2.4" strokeLinecap="round" />
            </g>
            <circle cx="0" cy="0" r="3" fill="#e2e8f0" />
          </g>
          {[0, 1, 2].map((i) => (
            <rect
              key={i}
              x={12 + i * 24}
              y="54"
              width="18"
              height="7"
              rx="1.5"
              fill={i < windB ? '#38bdf8' : '#1e293b'}
            />
          ))}
        </g>

        {/* Power feed lines into Substation ALU */}
        <path
          d="M174 90 H232 V124 H270"
          fill="none"
          stroke={solarA > 0 ? '#f59e0b' : '#334155'}
          strokeWidth={solarA > 0 ? 3 : 2}
          strokeDasharray={solarA > 0 ? '8 6' : undefined}
          strokeDashoffset={solarA > 0 ? dashOffset : 0}
        />
        <path
          d="M174 172 H232 V146 H270"
          fill="none"
          stroke={windB > 0 ? '#38bdf8' : '#334155'}
          strokeWidth={windB > 0 ? 3 : 2}
          strokeDasharray={windB > 0 ? '8 6' : undefined}
          strokeDashoffset={windB > 0 ? dashOffset : 0}
        />

        {/* Center: Substation 2-Bit ALU & Overload Breaker */}
        <g transform="translate(270, 62)">
          <rect
            x="0"
            y="0"
            width="238"
            height="144"
            rx="10"
            fill="#0e1926"
            stroke={overloadFault ? '#ef4444' : trip ? '#f59e0b' : '#22c55e'}
            strokeWidth="2.2"
          />
          <text x="16" y="24" fill="#94a3b8" fontSize="10" fontWeight="700" fontFamily="monospace">
            2-BIT ALU · SUBSTATION (MAX 3MW)
          </text>

          {/* Sum readout */}
          <text x="16" y="64" fill="#faf6ee" fontSize="28" fontWeight="800" fontFamily="monospace">
            {solarA} + {windB} = {actualSum}MW
          </text>

          {/* 3-Bit Binary Output Tiles: TRIP | S1 | S0 */}
          <g transform="translate(16, 80)">
            <rect
              x="0"
              y="0"
              width="66"
              height="48"
              rx="6"
              fill={trip ? '#3b1f0b' : '#13202e'}
              stroke={trip ? '#f59e0b' : '#334155'}
              strokeWidth="1.5"
            />
            <text x="33" y="17" textAnchor="middle" fill="#cbd5e1" fontSize="9" fontWeight="700">
              TRIP (4)
            </text>
            <text x="33" y="39" textAnchor="middle" fill={trip ? '#fbbf24' : '#64748b'} fontSize="19" fontWeight="800" fontFamily="monospace">
              {trip ? 1 : 0}
            </text>

            <rect
              x="76"
              y="0"
              width="60"
              height="48"
              rx="6"
              fill={s1 ? '#0e2d24' : '#13202e'}
              stroke={s1 ? '#22c55e' : '#334155'}
              strokeWidth="1.5"
            />
            <text x="106" y="17" textAnchor="middle" fill="#cbd5e1" fontSize="9" fontWeight="700">
              S1 (2)
            </text>
            <text x="106" y="39" textAnchor="middle" fill={s1 ? '#4ade80' : '#64748b'} fontSize="19" fontWeight="800" fontFamily="monospace">
              {s1}
            </text>

            <rect
              x="146"
              y="0"
              width="60"
              height="48"
              rx="6"
              fill={s0 ? '#0e2d24' : '#13202e'}
              stroke={s0 ? '#22c55e' : '#334155'}
              strokeWidth="1.5"
            />
            <text x="176" y="17" textAnchor="middle" fill="#cbd5e1" fontSize="9" fontWeight="700">
              S0 (1)
            </text>
            <text x="176" y="39" textAnchor="middle" fill={s0 ? '#4ade80' : '#64748b'} fontSize="19" fontWeight="800" fontFamily="monospace">
              {s0}
            </text>
          </g>
        </g>

        {/* Breaker link from Substation to City */}
        <line
          x1="508"
          y1="134"
          x2="564"
          y2={trip ? '114' : '134'}
          stroke={overloadFault ? '#ef4444' : trip ? '#f59e0b' : '#22c55e'}
          strokeWidth="4"
          strokeLinecap="round"
        />
        <circle cx="508" cy="134" r="5" fill="#e2e8f0" />
        <circle cx="564" cy="134" r="5" fill="#e2e8f0" />
        <text x="536" y="156" textAnchor="middle" fill={trip ? '#fbbf24' : '#86efac'} fontSize="9" fontWeight="700" fontFamily="monospace">
          {trip ? 'OPEN!' : 'CLOSED'}
        </text>

        {/* Right: City Skyline */}
        <g transform="translate(574, 54)">
          {[
            { x: 0, w: 38, h: 98 },
            { x: 44, w: 48, h: 128 },
            { x: 98, w: 42, h: 112 },
            { x: 146, w: 50, h: 86 },
          ].map((b, idx) => (
            <g key={idx}>
              <rect
                x={b.x}
                y={132 - b.h}
                width={b.w}
                height={b.h}
                rx="3"
                fill={overloadFault ? '#3b151a' : '#182738'}
                stroke={overloadFault ? '#ef4444' : '#334155'}
                strokeWidth="1.2"
              />
              {Array.from({ length: Math.floor(b.h / 20) }).map((_, r) => (
                <g key={r}>
                  <rect
                    x={b.x + 7}
                    y={132 - b.h + 10 + r * 18}
                    width={b.w / 2 - 10}
                    height="8"
                    rx="1"
                    fill={
                      overloadFault
                        ? '#ef4444'
                        : cityPowered
                          ? '#fde68a'
                          : trip
                            ? '#334155'
                            : '#1e293b'
                    }
                  />
                  <rect
                    x={b.x + b.w / 2 + 3}
                    y={132 - b.h + 10 + r * 18}
                    width={b.w / 2 - 10}
                    height="8"
                    rx="1"
                    fill={
                      overloadFault
                        ? '#ef4444'
                        : cityPowered
                          ? '#fcd34d'
                          : trip
                            ? '#334155'
                            : '#1e293b'
                    }
                  />
                </g>
              ))}
            </g>
          ))}
          <text x="98" y="152" textAnchor="middle" fill="#cbd5e1" fontSize="11" fontWeight="700">
            {overloadFault
              ? lang === 'zh'
                ? '变压器烧毁！'
                : 'GRID BLOWN!'
              : trip
                ? lang === 'zh'
                  ? '断路器保护隔离中'
                  : 'PROTECTED (TRIPPED)'
                : lang === 'zh'
                  ? '城市主电网平稳供电'
                  : 'CITY GRID ONLINE'}
          </text>
        </g>
      </svg>

      {/* Top HUD */}
      <div className="absolute top-2.5 left-3 right-3 flex items-center justify-between gap-3 pointer-events-none text-xs">
        <div
          className={`px-2.5 py-1 rounded bg-[#0b131d]/90 border font-semibold ${
            overloadFault || failed
              ? 'border-[#ef4444] text-[#fca5a5]'
              : trip
                ? 'border-[#f59e0b] text-[#fcd34d]'
                : isRunning
                  ? 'border-[#22c55e] text-[#86efac]'
                  : 'border-[#2b3f52] text-[#faf6ee]'
          }`}
        >
          {statusLine}
        </div>
        <div className="flex items-center gap-3 px-2.5 py-1 rounded bg-[#0b131d]/90 border border-[#2b3f52] font-mono tabular-nums text-[11px] text-[#cbd5e1]">
          <span>
            A: <strong className="text-[#fbbf24]">{solarA}MW</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            B: <strong className="text-[#38bdf8]">{windB}MW</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            TRIP: <strong className={trip ? 'text-[#fbbf24]' : 'text-[#4ade80]'}>{trip ? 1 : 0}</strong>
          </span>
        </div>
      </div>
    </div>
  );
}

export function MarsRoverWorldScene({
  lang,
  snapshot,
  liveIdle,
  phase,
  isRunning,
}: {
  lang: Lang;
  snapshot: MegaTickSnapshot | null;
  liveIdle: LiveIdleRover;
  phase: number;
  isRunning: boolean;
}) {
  const waveIdx = snapshot?.waveIndex ?? liveIdle.waveIndex;
  const crater = ROVER_CRATER_WAVES[waveIdx - 1] ?? ROVER_CRATER_WAVES[0];
  const grid = snapshot?.roverGrid ?? liveIdle.grid;
  const rx = snapshot?.roverX ?? liveIdle.x;
  const ry = snapshot?.roverY ?? liveIdle.y;
  const rdir = snapshot?.roverDir ?? liveIdle.dir;
  const trail = snapshot?.roverTrail ?? liveIdle.trail;
  const regs = snapshot?.roverRegs ?? liveIdle.regs;
  const pc = snapshot?.roverPc ?? liveIdle.pc;
  const ticks = snapshot?.roverTicks ?? liveIdle.ticks;
  const instrCount = snapshot?.roverInstructionCount ?? liveIdle.instructionCount;
  const reachedExit = snapshot?.roverReachedExit ?? liveIdle.reachedExit;
  const failed = Boolean(snapshot?.failed);

  const cellW = 46;
  const cellH = 34;
  const mapX = 34;
  const mapY = 58;
  const dirAngle = rdir * 90; // 0=Up(North), 1=Right(East=90), 2=Down(180), 3=Left(270)
  const beaconPulse = 6 + Math.sin((phase * Math.PI) / 14) * 2.5;

  const statusLine = failed
    ? lang === 'zh'
      ? `第 ${waveIdx} 波火星车迷航超时！检查雷达条件分支`
      : `WAVE ${waveIdx} STALLED! CHECK RADAR BRANCH LOGIC`
    : snapshot?.eventLabel
      ? snapshot.eventLabel[lang]
      : lang === 'zh'
        ? `火星巡航待命 · 当前地图：${crater.name.zh}（编写 ARC-8 汇编并点击试运行）`
        : `MARS ROVER STANDBY · ${crater.name.en} (WRITE ARC-8 CODE & RUN TRIAL)`;

  const trailPoints = trail
    .map((pt) => `${mapX + pt.x * cellW + cellW / 2},${mapY + pt.y * cellH + cellH / 2}`)
    .join(' ');

  const roverCx = mapX + rx * cellW + cellW / 2;
  const roverCy = mapY + ry * cellH + cellH / 2;

  return (
    <div
      data-testid="mega-world-rover"
      className="relative w-full h-full overflow-hidden rounded-lg border border-[#3a281e] bg-[#160f0c]"
    >
      <svg
        viewBox="0 0 800 260"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full block"
        role="img"
        aria-label={lang === 'zh' ? '深空火星车 ARC-8 自主避障实时场景' : 'Mars Rover ARC-8 Crater Navigation Scene'}
      >
        {/* Martian dusk sky & regolith backdrop */}
        <defs>
          <linearGradient id="marsSky" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#1f120d" />
            <stop offset="100%" stopColor="#120b09" />
          </linearGradient>
        </defs>
        <rect width="800" height="260" fill="url(#marsSky)" />

        {/* 9x5 Crater Tactical Grid */}
        <g>
          <rect
            x={mapX - 4}
            y={mapY - 4}
            width={9 * cellW + 8}
            height={5 * cellH + 8}
            rx="8"
            fill="#140c09"
            stroke={failed ? '#ef4444' : reachedExit ? '#22c55e' : '#573726'}
            strokeWidth="2"
          />
          {grid.map((row, y) =>
            row.map((cell, x) => {
              const cx = mapX + x * cellW;
              const cy = mapY + y * cellH;
              if (cell === 1) {
                return (
                  <g key={`${x}-${y}`}>
                    <rect
                      x={cx + 1}
                      y={cy + 1}
                      width={cellW - 2}
                      height={cellH - 2}
                      rx="3"
                      fill="#42291c"
                      stroke="#5c3927"
                      strokeWidth="1"
                    />
                    <line
                      x1={cx + 6}
                      y1={cy + 8}
                      x2={cx + cellW - 8}
                      y2={cy + cellH - 8}
                      stroke="#2d1a11"
                      strokeWidth="1.2"
                    />
                  </g>
                );
              }
              return (
                <g key={`${x}-${y}`}>
                  <rect
                    x={cx + 1}
                    y={cy + 1}
                    width={cellW - 2}
                    height={cellH - 2}
                    rx="2"
                    fill="#221510"
                    stroke="#332018"
                    strokeWidth="0.8"
                  />
                  {cell === 2 && (
                    <g>
                      <circle
                        cx={cx + cellW / 2}
                        cy={cy + cellH / 2}
                        r={beaconPulse + 4}
                        fill="#22c55e"
                        opacity="0.22"
                      />
                      <circle
                        cx={cx + cellW / 2}
                        cy={cy + cellH / 2}
                        r="7"
                        fill="#22c55e"
                        stroke="#dcfce7"
                        strokeWidth="1.5"
                      />
                      <text
                        x={cx + cellW / 2}
                        y={cy + cellH / 2 + 3}
                        textAnchor="middle"
                        fill="#052e16"
                        fontSize="8"
                        fontWeight="900"
                      >
                        ★
                      </text>
                    </g>
                  )}
                </g>
              );
            })
          )}

          {/* Breadcrumb path */}
          {trail.length > 1 && (
            <polyline
              points={trailPoints}
              fill="none"
              stroke="#38bdf8"
              strokeWidth="2.4"
              strokeDasharray="4 3"
              opacity="0.75"
            />
          )}

          {/* Mars Rover Unit */}
          <g transform={`translate(${roverCx}, ${roverCy}) rotate(${dirAngle})`}>
            {/* Forward laser radar beam */}
            <polygon points="-5,-11 5,-11 11,-26 -11,-26" fill="#38bdf8" opacity="0.24" />
            {/* 6 wheels */}
            <rect x="-12" y="-10" width="4" height="6" rx="1" fill="#94a3b8" />
            <rect x="-12" y="-2" width="4" height="6" rx="1" fill="#94a3b8" />
            <rect x="-12" y="6" width="4" height="6" rx="1" fill="#94a3b8" />
            <rect x="8" y="-10" width="4" height="6" rx="1" fill="#94a3b8" />
            <rect x="8" y="-2" width="4" height="6" rx="1" fill="#94a3b8" />
            <rect x="8" y="6" width="4" height="6" rx="1" fill="#94a3b8" />
            {/* Chassis */}
            <rect x="-8" y="-11" width="16" height="22" rx="3" fill="#e8b04b" stroke="#fff7ed" strokeWidth="1.2" />
            {/* Direction nose arrow */}
            <polygon points="0,-10 5,-3 -5,-3" fill="#0c1219" />
          </g>
        </g>

        {/* Right: ARC-8 Flight Computer Register Telemetry */}
        <g transform="translate(476, 56)">
          <rect
            x="0"
            y="0"
            width="298"
            height="174"
            rx="8"
            fill="#120c0a"
            stroke="#4c3123"
            strokeWidth="1.6"
          />
          <text x="14" y="22" fill="#e8b04b" fontSize="10" fontWeight="700" fontFamily="monospace">
            ARC-8 FLIGHT CPU · CRATER {waveIdx}/4
          </text>
          <text x="284" y="22" textAnchor="end" fill="#94a3b8" fontSize="10" fontFamily="monospace">
            {instrCount} INSTR
          </text>

          {/* PC & Ticks row */}
          <rect x="14" y="34" width="128" height="36" rx="5" fill="#1c1411" stroke="#3d271c" />
          <text x="24" y="48" fill="#94a3b8" fontSize="9" fontFamily="monospace">
            PC (指令指针)
          </text>
          <text x="24" y="64" fill="#38bdf8" fontSize="15" fontWeight="800" fontFamily="monospace">
            {String(pc).padStart(2, '0')}
          </text>

          <rect x="154" y="34" width="130" height="36" rx="5" fill="#1c1411" stroke="#3d271c" />
          <text x="164" y="48" fill="#94a3b8" fontSize="9" fontFamily="monospace">
            TICKS (周期)
          </text>
          <text x="164" y="64" fill="#fbbf24" fontSize="15" fontWeight="800" fontFamily="monospace">
            {ticks}
          </text>

          {/* Registers R0..R3 */}
          {(['R0', 'R1', 'R2', 'R3'] as const).map((rName, idx) => (
            <g key={rName} transform={`translate(${14 + idx * 69}, 82)`}>
              <rect
                x="0"
                y="0"
                width="62"
                height="42"
                rx="5"
                fill="#1a120e"
                stroke={rName === 'R3' ? '#22c55e' : '#3d271c'}
              />
              <text x="31" y="15" textAnchor="middle" fill="#94a3b8" fontSize="9" fontFamily="monospace">
                {rName}
              </text>
              <text
                x="31"
                y="34"
                textAnchor="middle"
                fill={rName === 'R3' ? '#4ade80' : '#faf6ee'}
                fontSize="15"
                fontWeight="800"
                fontFamily="monospace"
              >
                {regs[rName]}
              </text>
            </g>
          ))}

          {/* Protocol Cheat Strip */}
          <text x="14" y="144" fill="#cbd5e1" fontSize="9.5" fontFamily="monospace">
            IN: 0=空 1=墙 2=信标 | OUT: 0=左 1=前 2=右
          </text>
          <text x="14" y="162" fill={reachedExit ? '#4ade80' : '#94a3b8'} fontSize="10" fontWeight="700">
            {reachedExit
              ? lang === 'zh'
                ? '★ 救援信标已锁定！'
                : '★ RESCUE BEACON LOCKED!'
              : lang === 'zh'
                ? `地形：${crater.name.zh}`
                : `TERRAIN: ${crater.name.en}`}
          </text>
        </g>
      </svg>

      {/* Top HUD */}
      <div className="absolute top-2.5 left-3 right-3 flex items-center justify-between gap-3 pointer-events-none text-xs">
        <div
          className={`px-2.5 py-1 rounded bg-[#140d0a]/90 border font-semibold ${
            failed
              ? 'border-[#ef4444] text-[#fca5a5]'
              : reachedExit
                ? 'border-[#22c55e] text-[#86efac]'
                : isRunning
                  ? 'border-[#e8b04b] text-[#fde68a]'
                  : 'border-[#4c3123] text-[#faf6ee]'
          }`}
        >
          {statusLine}
        </div>
        <div className="flex items-center gap-3 px-2.5 py-1 rounded bg-[#140d0a]/90 border border-[#4c3123] font-mono tabular-nums text-[11px] text-[#cbd5e1]">
          <span>
            POS: <strong className="text-[#fbbf24]">({rx},{ry})</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            CODE: <strong className="text-[#38bdf8]">{instrCount}</strong>
          </span>
        </div>
      </div>
    </div>
  );
}
