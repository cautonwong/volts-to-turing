'use client';

import React, { useEffect, useState } from 'react';
import { Lang } from '@/lib/sim/types';
import { MegaProjectId, MegaTickSnapshot, ROVER_CRATER_WAVES } from '@/lib/sim/megaProjects';
import {
  DataGridWorldScene,
  LiveIdleDataGrid,
  LiveIdleRover,
  MarsRoverWorldScene,
} from './MegaWorldExtraScenes';

interface MegaWorldSceneProps {
  projectId: MegaProjectId;
  lang: Lang;
  snapshot: MegaTickSnapshot | null;
  liveIdleMainBrightness?: number;
  liveIdleAuxBrightness?: number;
  liveIdlePowerW?: number;
  liveIdleGateClosed?: boolean;
  liveIdleCarGreen?: boolean;
  liveIdleSensors?: { w: 0 | 1; e: 0 | 1; m: 0 | 1 };
  liveIdleReactor?: { over: 0 | 1; ack: 0 | 1; alarm: boolean; safe: boolean; mem: 0 | 1 };
  liveIdleDataGrid?: LiveIdleDataGrid;
  liveIdleRover?: LiveIdleRover;
  isRunning: boolean;
}

export function MegaWorldScene({
  projectId,
  lang,
  snapshot,
  liveIdleMainBrightness = 0,
  liveIdleAuxBrightness = 0,
  liveIdlePowerW = 0,
  liveIdleGateClosed = false,
  liveIdleCarGreen = false,
  liveIdleSensors = { w: 0, e: 0, m: 0 },
  liveIdleReactor = { over: 0, ack: 0, alarm: false, safe: true, mem: 0 },
  liveIdleDataGrid = { a1: 0, a0: 0, b1: 0, b0: 0, s0: 0, s1: 0, trip: 0 },
  liveIdleRover = {
    waveIndex: 1,
    grid: ROVER_CRATER_WAVES[0].grid,
    x: ROVER_CRATER_WAVES[0].startX,
    y: ROVER_CRATER_WAVES[0].startY,
    dir: ROVER_CRATER_WAVES[0].startDir,
    trail: [{ x: ROVER_CRATER_WAVES[0].startX, y: ROVER_CRATER_WAVES[0].startY }],
    regs: { R0: 0, R1: 0, R2: 0, R3: 0, R4: 0, R5: 0 },
    pc: 0,
    ticks: 0,
    instructionCount: 0,
    reachedExit: false,
  },
  isRunning,
}: MegaWorldSceneProps) {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setPhase((p) => (p + 1) % 360);
    }, 100);
    return () => window.clearInterval(id);
  }, []);

  if (projectId === 'mega-datagrid') {
    return (
      <DataGridWorldScene
        lang={lang}
        snapshot={snapshot}
        liveIdle={liveIdleDataGrid}
        phase={phase}
        isRunning={isRunning}
      />
    );
  }

  if (projectId === 'mega-rover') {
    return (
      <MarsRoverWorldScene
        lang={lang}
        snapshot={snapshot}
        liveIdle={liveIdleRover}
        phase={phase}
        isRunning={isRunning}
      />
    );
  }

  if (projectId === 'mega-lighthouse') {
    const weather = snapshot?.weather ?? 'dusk';
    const mainB = Math.max(0, Math.min(1.4, snapshot?.mainBrightness ?? liveIdleMainBrightness));
    const auxB = Math.max(0, Math.min(1.4, snapshot?.auxBrightness ?? liveIdleAuxBrightness));
    const supplyV = snapshot?.supplyVoltage ?? 12;
    const powerW = snapshot?.totalPowerW ?? liveIdlePowerW;
    const tempC = snapshot?.tempC ?? Math.round(24 + powerW * 1.45);
    const burnedOut = Boolean(snapshot?.burnedOut);
    const shortCircuit = Boolean(snapshot?.shortCircuit);
    const diodeBlocking = Boolean(snapshot?.diodeBlocking);

    const beamSweep = Math.sin((phase * Math.PI) / 45) * 8;
    const rainOffset = (phase * 7) % 40;
    const waveShift = Math.sin((phase * Math.PI) / 30) * 6;
    const lightningFlash = weather === 'lightning' && phase % 18 < 4;
    const shipBob = Math.sin((phase * Math.PI) / 25) * 3;
    const tempRatio = Math.min(1, Math.max(0, (tempC - 25) / 75));

    const skyTop =
      weather === 'lightning'
        ? lightningFlash
          ? '#334155'
          : '#0b1120'
        : weather === 'reverse_fault'
          ? '#1e1018'
          : weather === 'gale'
            ? '#0c1826'
            : '#0f1d2e';

    const statusText = burnedOut
      ? lang === 'zh'
        ? '航标过流烧毁！'
        : 'BEACON BURNED OUT!'
      : shortCircuit
        ? lang === 'zh'
          ? '母线短路过载！'
          : 'SHORT CIRCUIT!'
        : diodeBlocking
          ? lang === 'zh'
            ? '反接 -12V · 二极管护栏截断保护中'
            : 'REVERSE -12V · DIODE GUARD ACTIVE'
          : isRunning
            ? lang === 'zh'
              ? `第 ${snapshot?.waveIndex ?? 1} 波试运行中 · ${supplyV}V`
              : `WAVE ${snapshot?.waveIndex ?? 1} LIVE · ${supplyV}V`
            : lang === 'zh'
              ? '待命调试中 · 点击「通电试运行」接受 4 波风暴考验'
              : 'STANDBY · CLICK RUN TRIAL FOR 4-WAVE STORM TEST';

    return (
      <div
        data-testid="mega-world-lighthouse"
        className="relative w-full h-full overflow-hidden rounded-lg border border-[#243444] bg-[#0b131d]"
      >
        <svg
          viewBox="0 0 800 260"
          preserveAspectRatio="xMidYMid slice"
          className="w-full h-full block"
          role="img"
          aria-label={lang === 'zh' ? '风暴夜灯塔实时场景' : 'Storm Lighthouse Live Scene'}
        >
          <defs>
            <linearGradient id="lhSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={skyTop} />
              <stop offset="100%" stopColor="#16283b" />
            </linearGradient>
            <linearGradient id="lhBeam" x1="0" y1="0.5" x2="1" y2="0.5">
              <stop offset="0%" stopColor="#fde047" stopOpacity={burnedOut ? 0 : Math.min(0.85, mainB * 0.78)} />
              <stop offset="100%" stopColor="#fde047" stopOpacity="0" />
            </linearGradient>
            <radialGradient id="lhMainGlow">
              <stop offset="0%" stopColor="#fef08a" stopOpacity={burnedOut ? 0 : Math.min(1, mainB)} />
              <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="lhAuxGlow">
              <stop offset="0%" stopColor="#fb923c" stopOpacity={burnedOut ? 0 : Math.min(1, auxB)} />
              <stop offset="100%" stopColor="#ea580c" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Sky backdrop */}
          <rect width="800" height="260" fill="url(#lhSky)" />

          {/* Storm clouds */}
          <g fill={lightningFlash ? '#475569' : '#152232'} opacity="0.88">
            <ellipse cx="140" cy="36" rx="115" ry="26" />
            <ellipse cx="360" cy="28" rx="140" ry="30" />
            <ellipse cx="620" cy="38" rx="135" ry="28" />
          </g>

          {/* Lightning bolt on Wave 3 */}
          {weather === 'lightning' && (
            <path
              d="M490 12 L462 74 L486 74 L452 146 L502 68 L478 68 Z"
              fill={lightningFlash ? '#fef08a' : '#38bdf8'}
              opacity={lightningFlash ? 0.95 : 0.32}
            />
          )}

          {/* Sweeping main lighthouse light cone */}
          {!burnedOut && mainB > 0.15 && (
            <g transform={`rotate(${beamSweep}, 198, 76)`}>
              <polygon points="198,64 790,10 790,145 198,88" fill="url(#lhBeam)" />
            </g>
          )}

          {/* Horizon sea */}
          <rect x="0" y="182" width="800" height="78" fill="#0d2236" />
          <path
            d={`M${-40 + waveShift} 195 Q60 185 160 195 T360 195 T560 195 T760 195 T900 195`}
            fill="none"
            stroke="#1e496b"
            strokeWidth="3"
          />
          <path
            d={`M${-20 - waveShift} 218 Q90 208 200 218 T420 218 T640 218 T860 218`}
            fill="none"
            stroke="#245982"
            strokeWidth="2.5"
            opacity="0.7"
          />

          {/* Cargo ship navigating by lighthouse beam */}
          <g transform={`translate(565, ${172 + shipBob})`}>
            <path d="M0 16 L112 16 L98 30 L14 30 Z" fill="#334155" stroke="#64748b" strokeWidth="1.2" />
            <rect x="24" y="4" width="28" height="12" fill="#475569" />
            <rect x="58" y="8" width="22" height="8" fill="#b45309" />
            <circle cx="34" cy="10" r="2" fill="#fde047" />
            <circle cx="44" cy="10" r="2" fill="#fde047" />
          </g>

          {/* Rocky headland */}
          <path d="M0 260 L0 194 L95 178 L250 180 L300 216 L340 260 Z" fill="#1b2632" stroke="#2c3d4f" strokeWidth="1.5" />

          {/* Stone Lighthouse Tower */}
          <g>
            {/* Tower body with classic red/white maritime bands */}
            <polygon points="170,185 226,185 215,92 181,92" fill="#e2e8f0" />
            <polygon points="174,158 222,158 219,134 177,134" fill="#b91c1c" />
            <polygon points="179,112 217,112 215,94 181,94" fill="#b91c1c" />
            {/* Lantern gallery */}
            <rect x="174" y="86" width="48" height="8" rx="2" fill="#334155" />
            <rect x="182" y="64" width="32" height="22" fill="#1e293b" stroke="#94a3b8" strokeWidth="1.5" />
            {/* Dome roof */}
            <path d="M178 64 Q198 44 218 64 Z" fill="#b91c1c" />
            <line x1="198" y1="42" x2="198" y2="52" stroke="#cbd5e1" strokeWidth="2" />

            {/* MAIN beacon lamp glow */}
            <circle cx="198" cy="75" r="36" fill="url(#lhMainGlow)" />
            <circle
              cx="198"
              cy="75"
              r="9"
              fill={burnedOut ? '#450a0a' : mainB > 0.25 ? '#fef08a' : '#475569'}
              stroke={burnedOut ? '#ef4444' : '#f59e0b'}
              strokeWidth="1.5"
            />
            {burnedOut && (
              <g stroke="#ef4444" strokeWidth="2.5">
                <line x1="188" y1="65" x2="208" y2="85" />
                <line x1="208" y1="65" x2="188" y2="85" />
              </g>
            )}
          </g>

          {/* Auxiliary Fog-Horn Beacon House */}
          <g>
            <rect x="78" y="142" width="66" height="44" rx="3" fill="#253545" stroke="#475569" strokeWidth="1.5" />
            <polygon points="72,142 111,122 150,142" fill="#334155" />
            <circle cx="111" cy="156" r="24" fill="url(#lhAuxGlow)" />
            <circle
              cx="111"
              cy="156"
              r="7.5"
              fill={burnedOut ? '#450a0a' : auxB > 0.25 ? '#fb923c' : '#475569'}
              stroke={burnedOut ? '#ef4444' : '#f97316'}
              strokeWidth="1.5"
            />
            <text x="111" y="178" textAnchor="middle" fill="#cbd5e1" fontSize="9" fontFamily="monospace">
              AUX FOG
            </text>
          </g>

          {/* Diagonal rain streaks during storm waves */}
          {(weather === 'gale' || weather === 'lightning') && (
            <g stroke="#7dd3fc" strokeWidth="1.1" opacity="0.32">
              {Array.from({ length: 24 }).map((_, i) => {
                const rx = ((i * 37 + rainOffset * 2) % 820) - 10;
                const ry = ((i * 23 + rainOffset * 3) % 240) - 20;
                return <line key={i} x1={rx} y1={ry} x2={rx - 10} y2={ry + 24} />;
              })}
            </g>
          )}

          {/* Reverse Polarity Diode Guard Visual */}
          {diodeBlocking && (
            <g transform="translate(270, 128)">
              <rect x="0" y="0" width="166" height="36" rx="6" fill="#052e16" stroke="#22c55e" strokeWidth="1.5" />
              <text x="83" y="22" textAnchor="middle" fill="#86efac" fontSize="11" fontWeight="700">
                {lang === 'zh' ? '✓ 防反接止回阀已截断 -12V' : '✓ DIODE BLOCKED -12V'}
              </text>
            </g>
          )}
        </svg>

        {/* Clean non-pill overlay telemetry strip at top */}
        <div className="absolute top-2.5 left-3 right-3 flex items-center justify-between gap-3 pointer-events-none text-xs">
          <div
            className={`px-2.5 py-1 rounded bg-[#0b131d]/85 border font-semibold ${
              burnedOut || shortCircuit
                ? 'border-[#ef4444] text-[#fca5a5]'
                : diodeBlocking
                  ? 'border-[#22c55e] text-[#86efac]'
                  : 'border-[#2b3f52] text-[#faf6ee]'
            }`}
          >
            {statusText}
          </div>

          <div className="flex items-center gap-3 px-2.5 py-1 rounded bg-[#0b131d]/85 border border-[#2b3f52] font-mono tabular-nums text-[11px] text-[#cbd5e1]">
            <span>
              V: <strong className={supplyV < 0 ? 'text-[#f87171]' : 'text-[#38bdf8]'}>{supplyV}V</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              P: <strong className="text-[#fbbf24]">{powerW.toFixed(1)}W</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1.5">
              <span>T:</span>
              <strong className={tempC >= 80 ? 'text-[#f87171]' : tempC >= 65 ? 'text-[#fbbf24]' : 'text-[#4ade80]'}>
                {tempC.toFixed(0)}°C
              </strong>
              <span className="w-12 h-1.5 rounded-full bg-[#1e293b] overflow-hidden inline-block">
                <span
                  className="block h-full transition-all duration-150"
                  style={{
                    width: `${Math.round(tempRatio * 100)}%`,
                    backgroundColor: tempC >= 80 ? '#ef4444' : tempC >= 65 ? '#f59e0b' : '#22c55e',
                  }}
                />
              </span>
            </span>
          </div>
        </div>
      </div>
    );
  }

  /* ==================== HOSPITAL ICU DUAL-POWER LIVE WORLD ==================== */
  if (projectId === 'mega-hospital') {
    const vGrid = snapshot?.gridVoltage ?? 12;
    const vBak = snapshot?.backupVoltage ?? 9;
    const ekgB = Math.max(0, Math.min(1.3, snapshot?.mainBrightness ?? liveIdleMainBrightness));
    const orB = Math.max(0, Math.min(1.3, snapshot?.auxBrightness ?? liveIdleAuxBrightness));
    const burnedOut = Boolean(snapshot?.burnedOut);
    const shortCircuit = Boolean(snapshot?.shortCircuit);
    const failed = Boolean(snapshot?.failed);
    const ekgAlive = !burnedOut && !shortCircuit && ekgB >= 0.35;
    const activeSrc =
      snapshot?.activePowerSource ?? (ekgAlive ? 'grid' : 'none');
    const tempC = snapshot?.tempC ?? 26;
    const diodeIsolating = Boolean(snapshot?.diodeBlocking);

    // Build scrolling PQRST EKG heartbeat polyline (220px wide monitor)
    const ekgPoints: string[] = [];
    for (let x = 0; x <= 216; x += 4) {
      let y = 0;
      if (ekgAlive) {
        const cycle = (x + phase * 3) % 72;
        if (cycle >= 14 && cycle < 20) y = -6 * Math.sin(((cycle - 14) / 6) * Math.PI);
        else if (cycle >= 24 && cycle < 28) y = 7;
        else if (cycle >= 28 && cycle < 34) y = -34;
        else if (cycle >= 34 && cycle < 39) y = 12;
        else if (cycle >= 46 && cycle < 58) y = -9 * Math.sin(((cycle - 46) / 12) * Math.PI);
      }
      ekgPoints.push(`${536 + x},${132 + y}`);
    }

    const dashOffset = -(phase * 3) % 24;
    const statusLabel = shortCircuit
      ? lang === 'zh'
        ? '母线短路过载！'
        : 'BUS SHORT CIRCUIT!'
      : burnedOut
        ? lang === 'zh'
          ? '浪涌烧毁监护设备！'
          : 'SURGE BURNOUT!'
        : !ekgAlive && (isRunning || failed)
          ? lang === 'zh'
            ? '危急！ICU 心电监护断电变直线！'
            : 'CRITICAL! ICU EKG FLATLINED!'
          : activeSrc === 'backup'
            ? lang === 'zh'
              ? '市电 0V 断电 · 9V 备电 0ms 无缝接管中！'
              : 'GRID 0V BLACKOUT · 9V BACKUP ONLINE (0ms)!'
            : diodeIsolating
              ? lang === 'zh'
                ? '备电 -9V 反接已隔离 · 市电稳定救治'
                : 'REVERSED -9V ISOLATED · GRID STABLE'
              : isRunning
                ? lang === 'zh'
                  ? `第 ${snapshot?.waveIndex ?? 1} 波双源监测 · 市电 ${vGrid}V / 备电 ${vBak}V`
                  : `WAVE ${snapshot?.waveIndex ?? 1} · GRID ${vGrid}V / BAK ${vBak}V`
                : lang === 'zh'
                  ? '心外科手术室待命 · 点击「通电试运行」检验 4 波不断电切换'
                  : 'ICU OPERATING ROOM · CLICK RUN TRIAL FOR 4-WAVE FAILOVER';

    return (
      <div
        data-testid="mega-world-hospital"
        className="relative w-full h-full overflow-hidden rounded-lg border border-[#243444] bg-[#0b151e]"
      >
        <svg
          viewBox="0 0 800 260"
          preserveAspectRatio="xMidYMid slice"
          className="w-full h-full block"
          role="img"
          aria-label={lang === 'zh' ? '医院 ICU 不停电双电源实时场景' : 'Hospital ICU Dual-Power Live Scene'}
        >
          <defs>
            <linearGradient id="icuWall" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={vGrid === 0 ? '#091018' : '#0f1e2b'} />
              <stop offset="100%" stopColor="#0a131c" />
            </linearGradient>
            <linearGradient id="orBeam" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#e0f2fe" stopOpacity={Math.min(0.45, orB * 0.42)} />
              <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Clinical room background */}
          <rect width="800" height="260" fill="url(#icuWall)" />
          <line x1="0" y1="220" x2="800" y2="220" stroke="#1e3142" strokeWidth="2" />

          {/* Left: Dual Power Bus Substation */}
          <g transform="translate(26, 62)">
            {/* Main Grid Box */}
            <rect
              x="0"
              y="0"
              width="126"
              height="62"
              rx="6"
              fill={vGrid === 0 ? '#241115' : vGrid >= 18 ? '#2b1e0a' : '#10212e'}
              stroke={vGrid === 0 ? '#ef4444' : vGrid >= 18 ? '#f59e0b' : '#38bdf8'}
              strokeWidth="1.6"
            />
            <text x="12" y="22" fill="#94a3b8" fontSize="10" fontWeight="700">
              {lang === 'zh' ? '市电主供 GRID' : 'MAIN GRID'}
            </text>
            <text
              x="12"
              y="46"
              fill={vGrid === 0 ? '#f87171' : vGrid >= 18 ? '#fbbf24' : '#38bdf8'}
              fontSize="18"
              fontWeight="800"
              fontFamily="monospace"
            >
              {vGrid}V
            </text>
            <text x="72" y="46" fill="#cbd5e1" fontSize="10" fontFamily="monospace">
              {vGrid === 0 ? 'OFF' : vGrid >= 18 ? 'SURGE' : 'LIVE'}
            </text>

            {/* Backup Battery Bank */}
            <rect
              x="0"
              y="84"
              width="126"
              height="62"
              rx="6"
              fill={vBak < 0 ? '#271219' : activeSrc === 'backup' ? '#0e2c21' : '#111d28'}
              stroke={vBak < 0 ? '#f59e0b' : activeSrc === 'backup' ? '#22c55e' : '#475569'}
              strokeWidth="1.6"
            />
            <text x="12" y="106" fill="#94a3b8" fontSize="10" fontWeight="700">
              {lang === 'zh' ? '应急备电 BAK' : 'BACKUP BAT'}
            </text>
            <text
              x="12"
              y="130"
              fill={vBak < 0 ? '#fbbf24' : activeSrc === 'backup' ? '#4ade80' : '#94a3b8'}
              fontSize="18"
              fontWeight="800"
              fontFamily="monospace"
            >
              {vBak}V
            </text>
            <text x="68" y="130" fill="#cbd5e1" fontSize="10" fontFamily="monospace">
              {vBak < 0 ? 'REV!' : activeSrc === 'backup' ? '0ms ON' : 'STBY'}
            </text>

            {/* Animated Power Bus Lines into Diode-OR junction & ICU Bay */}
            <path
              d="M126 31 H170 V73"
              fill="none"
              stroke={activeSrc === 'grid' ? '#38bdf8' : '#334155'}
              strokeWidth={activeSrc === 'grid' ? 3.5 : 2}
              strokeDasharray={activeSrc === 'grid' ? '8 6' : undefined}
              strokeDashoffset={activeSrc === 'grid' ? dashOffset : 0}
            />
            <path
              d="M126 115 H170 V73"
              fill="none"
              stroke={activeSrc === 'backup' ? '#22c55e' : '#334155'}
              strokeWidth={activeSrc === 'backup' ? 3.5 : 2}
              strokeDasharray={activeSrc === 'backup' ? '8 6' : undefined}
              strokeDashoffset={activeSrc === 'backup' ? dashOffset : 0}
            />
            <path
              d="M170 73 H248 V124 H494"
              fill="none"
              stroke={ekgAlive ? (activeSrc === 'backup' ? '#22c55e' : '#38bdf8') : '#475569'}
              strokeWidth={ekgAlive ? 2.8 : 1.8}
              strokeDasharray={ekgAlive ? '8 6' : undefined}
              strokeDashoffset={ekgAlive ? dashOffset : 0}
              opacity={0.78}
            />
            {/* Bus Merge Node */}
            <circle
              cx="170"
              cy="73"
              r="7"
              fill={ekgAlive ? '#22c55e' : '#ef4444'}
              stroke="#faf6ee"
              strokeWidth="1.5"
            />
            <text x="170" y="96" textAnchor="middle" fill="#94a3b8" fontSize="9" fontFamily="monospace">
              DIODE-OR
            </text>
          </g>

          {/* Center: Surgical Shadowless Operating Lamp & Bay */}
          <g transform="translate(260, 48)">
            {/* Ceiling arm */}
            <line x1="115" y1="0" x2="115" y2="28" stroke="#64748b" strokeWidth="5" />
            <path d="M72 36 Q115 20 158 36 L148 48 L82 48 Z" fill="#cbd5e1" stroke="#475569" strokeWidth="1.5" />
            {/* Glowing LED array */}
            <ellipse
              cx="115"
              cy="46"
              rx="30"
              ry="6"
              fill={burnedOut ? '#7f1d1d' : orB >= 0.35 ? '#e0f2fe' : '#1e293b'}
            />
            {/* Light Cone */}
            {!burnedOut && orB >= 0.2 && (
              <polygon points="84,48 146,48 200,172 30,172" fill="url(#orBeam)" />
            )}
            {/* Operating Table */}
            <rect x="46" y="142" width="138" height="14" rx="4" fill="#334155" stroke="#64748b" strokeWidth="1.2" />
            <rect x="104" y="156" width="22" height="16" fill="#475569" />
            <rect x="82" y="170" width="66" height="6" rx="2" fill="#64748b" />
            <text x="115" y="132" textAnchor="middle" fill="#cbd5e1" fontSize="10" fontWeight="700">
              {lang === 'zh' ? `无影灯 ${Math.round(orB * 100)}%` : `OR LAMP ${Math.round(orB * 100)}%`}
            </text>
          </g>

          {/* Right: Live Scrolling EKG Heartbeat Monitor */}
          <g>
            <rect x="520" y="64" width="252" height="142" rx="8" fill="#070e14" stroke={ekgAlive ? '#22c55e' : '#ef4444'} strokeWidth="2" />
            {/* Monitor Grid Lines */}
            {[88, 112, 136, 160, 184].map((gy) => (
              <line key={gy} x1="528" y1={gy} x2="764" y2={gy} stroke="#132a22" strokeWidth="1" />
            ))}
            {/* Header inside EKG screen */}
            <text x="536" y="82" fill="#94a3b8" fontSize="10" fontWeight="700" fontFamily="monospace">
              ICU ECG · LEAD II
            </text>
            <text
              x="756"
              y="84"
              textAnchor="end"
              fill={ekgAlive ? '#4ade80' : '#ef4444'}
              fontSize="14"
              fontWeight="800"
              fontFamily="monospace"
            >
              {ekgAlive ? '72 BPM ♥' : '0 BPM FLATLINE'}
            </text>
            {/* Heartbeat Trace */}
            <polyline
              points={ekgPoints.join(' ')}
              fill="none"
              stroke={ekgAlive ? '#22c55e' : '#ef4444'}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <text x="536" y="196" fill={ekgAlive ? '#86efac' : '#fca5a5'} fontSize="10" fontFamily="monospace">
              {ekgAlive
                ? lang === 'zh'
                  ? `供电稳定 (${Math.round(ekgB * 100)}%) · SpO2 99%`
                  : `POWER OK (${Math.round(ekgB * 100)}%) · SpO2 99%`
                : lang === 'zh'
                  ? '警报：生命监护仪失去供电！'
                  : 'ALARM: LIFE MONITOR POWER LOST!'}
            </text>
          </g>
        </svg>

        {/* Clean Top Telemetry Overlay */}
        <div className="absolute top-2.5 left-3 right-3 flex items-center justify-between gap-3 pointer-events-none text-xs">
          <div
            className={`px-2.5 py-1 rounded bg-[#0b131d]/90 border font-semibold ${
              burnedOut || shortCircuit || (!ekgAlive && (isRunning || failed))
                ? 'border-[#ef4444] text-[#fca5a5]'
                : activeSrc === 'backup'
                  ? 'border-[#22c55e] text-[#86efac]'
                  : 'border-[#2b3f52] text-[#faf6ee]'
            }`}
          >
            {statusLabel}
          </div>

          <div className="flex items-center gap-3 px-2.5 py-1 rounded bg-[#0b131d]/90 border border-[#2b3f52] font-mono tabular-nums text-[11px] text-[#cbd5e1]">
            <span>
              {lang === 'zh' ? '市电' : 'GRID'}:{' '}
              <strong className={vGrid === 0 ? 'text-[#f87171]' : 'text-[#38bdf8]'}>{vGrid}V</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {lang === 'zh' ? '备电' : 'BAK'}:{' '}
              <strong className={vBak < 0 ? 'text-[#fbbf24]' : 'text-[#4ade80]'}>{vBak}V</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              T: <strong className={tempC >= 80 ? 'text-[#f87171]' : 'text-[#cbd5e1]'}>{tempC.toFixed(0)}°C</strong>
            </span>
          </div>
        </div>
      </div>
    );
  }

  /* ==================== NUCLEAR COOLING TOWER LATCH LIVE WORLD ==================== */
  if (projectId === 'mega-reactor') {
    const over = snapshot?.overheatSensor ?? liveIdleReactor.over;
    const ack = snapshot?.ackButton ?? liveIdleReactor.ack;
    const alarm = snapshot?.alarmActive ?? liveIdleReactor.alarm;
    const safe = snapshot?.safeActive ?? liveIdleReactor.safe;
    const mem = snapshot?.latchedMemoryBit ?? liveIdleReactor.mem;
    const coreTemp = snapshot?.coreTempC ?? (over ? 485 : 312);
    const meltdown = Boolean(snapshot?.meltdownOccurred);
    const sirenFlash = alarm && phase % 10 < 5;
    const sprayOffset = (phase * 6) % 28;
    const steamDrift = Math.sin((phase * Math.PI) / 40) * 6;

    const statusLine = meltdown
      ? lang === 'zh'
        ? '堆芯失冷警报！未锁住紧急喷淋！'
        : 'CORE MELTDOWN ALERT! LATCH FAILED!'
      : snapshot?.eventLabel
        ? snapshot.eventLabel[lang]
        : lang === 'zh'
          ? '核电控制室待命 · 点击「通电试运行」验收 4 波自锁与优先级工况'
          : 'REACTOR CONTROL · CLICK RUN TRIAL FOR 4-WAVE LATCH VERIFICATION';

    return (
      <div
        data-testid="mega-world-reactor"
        className="relative w-full h-full overflow-hidden rounded-lg border border-[#243444] bg-[#0b131d]"
      >
        <svg
          viewBox="0 0 800 260"
          preserveAspectRatio="xMidYMid slice"
          className="w-full h-full block"
          role="img"
          aria-label={lang === 'zh' ? '核电冷却塔故障自锁实时场景' : 'Nuclear Cooling Tower Live Scene'}
        >
          {/* Background */}
          <rect width="800" height="260" fill={meltdown ? '#260b0f' : alarm ? '#18111c' : '#0c1824'} />
          <rect x="0" y="218" width="800" height="42" fill="#13202d" />

          {/* Left: Pressurized Reactor Core Vessel */}
          <g transform="translate(44, 68)">
            <rect
              x="0"
              y="18"
              width="154"
              height="132"
              rx="20"
              fill="#152230"
              stroke={meltdown ? '#ef4444' : over ? '#f97316' : alarm ? '#38bdf8' : '#334155'}
              strokeWidth="2.5"
            />
            {/* Core Glow */}
            <rect
              x="18"
              y="52"
              width="118"
              height="78"
              rx="10"
              fill={meltdown ? '#dc2626' : over ? '#ea580c' : alarm ? '#0284c7' : '#0ea5e9'}
              opacity={meltdown ? 0.55 : over ? 0.42 : 0.25}
            />
            {/* Fuel Rods */}
            {[36, 58, 80, 102, 120].map((rx) => (
              <rect
                key={rx}
                x={rx}
                y="62"
                width="8"
                height="58"
                rx="3"
                fill={meltdown ? '#fca5a5' : over ? '#fb923c' : '#38bdf8'}
              />
            ))}
            {/* Emergency Cooling Spray Jets when ALARM=1 */}
            {alarm && (
              <g stroke="#38bdf8" strokeWidth="2.2" strokeLinecap="round" strokeDasharray="6 6" strokeDashoffset={-sprayOffset}>
                <line x1="34" y1="30" x2="34" y2="122" />
                <line x1="60" y1="30" x2="60" y2="122" />
                <line x1="86" y1="30" x2="86" y2="122" />
                <line x1="112" y1="30" x2="112" y2="122" />
              </g>
            )}
            <text x="77" y="142" textAnchor="middle" fill="#faf6ee" fontSize="11" fontWeight="700" fontFamily="monospace">
              CORE {coreTemp}°C
            </text>
          </g>

          {/* Center: Hyperbolic Cooling Tower */}
          <g transform="translate(278, 56)">
            {/* Steam Plume */}
            <g opacity={safe ? 0.35 : alarm ? 0.65 : 0.2} transform={`translate(${steamDrift}, 0)`}>
              <circle cx="80" cy="18" r="24" fill={meltdown ? '#f87171' : '#e2e8f0'} />
              <circle cx="106" cy="12" r="18" fill={meltdown ? '#fca5a5' : '#cbd5e1'} />
              <circle cx="56" cy="22" r="16" fill={meltdown ? '#fca5a5' : '#cbd5e1'} />
            </g>
            {/* Hyperbolic Tower Silhouette */}
            <path
              d="M42 40 Q56 105 26 162 L134 162 Q104 105 118 40 Z"
              fill="#263545"
              stroke="#475569"
              strokeWidth="2"
            />
            <ellipse cx="80" cy="40" rx="38" ry="6" fill="#182430" stroke="#64748b" strokeWidth="1.5" />
            {/* Emergency Beacon on Tower */}
            <circle
              cx="80"
              cy="88"
              r="14"
              fill={alarm ? (sirenFlash ? '#ef4444' : '#991b1b') : safe ? '#166534' : '#334155'}
              stroke={alarm ? '#fca5a5' : safe ? '#4ade80' : '#64748b'}
              strokeWidth="2"
            />
            <text x="80" y="138" textAnchor="middle" fill="#cbd5e1" fontSize="11" fontWeight="700">
              {alarm
                ? lang === 'zh'
                  ? '紧急冷却喷淋 ON'
                  : 'COOLING SPRAY ON'
                : safe
                  ? lang === 'zh'
                    ? '平稳并网 SAFE'
                    : 'NOMINAL SAFE'
                  : 'STANDBY'}
            </text>
          </g>

          {/* Right: Live Hardware Latch & PLC State Console */}
          <g transform="translate(508, 66)">
            <rect x="0" y="0" width="258" height="142" rx="8" fill="#0d1722" stroke="#2c4156" strokeWidth="1.6" />
            <text x="14" y="22" fill="#94a3b8" fontSize="10" fontWeight="700" fontFamily="monospace">
              SAFETY LATCH PLC · DELAY STATE
            </text>

            {/* Input Row: OVER & ACK */}
            <g transform="translate(14, 34)">
              <rect
                x="0"
                y="0"
                width="108"
                height="38"
                rx="5"
                fill={over ? '#431407' : '#13202d'}
                stroke={over ? '#f97316' : '#334155'}
                strokeWidth="1.5"
              />
              <text x="10" y="16" fill="#94a3b8" fontSize="9" fontFamily="monospace">
                OVER (超温)
              </text>
              <text x="10" y="32" fill={over ? '#fb923c' : '#64748b'} fontSize="13" fontWeight="800" fontFamily="monospace">
                {over ? '1 · SPIKE!' : '0 · NORM'}
              </text>

              <rect
                x="120"
                y="0"
                width="108"
                height="38"
                rx="5"
                fill={ack ? '#172554' : '#13202d'}
                stroke={ack ? '#38bdf8' : '#334155'}
                strokeWidth="1.5"
              />
              <text x="130" y="16" fill="#94a3b8" fontSize="9" fontFamily="monospace">
                ACK (复位)
              </text>
              <text x="130" y="32" fill={ack ? '#38bdf8' : '#64748b'} fontSize="13" fontWeight="800" fontFamily="monospace">
                {ack ? '1 · PRESS' : '0 · IDLE'}
              </text>
            </g>

            {/* Memory & Outputs Row: MEM / ALARM / SAFE */}
            <g transform="translate(14, 84)">
              <rect
                x="0"
                y="0"
                width="70"
                height="44"
                rx="5"
                fill={mem ? '#2e1065' : '#13202d'}
                stroke={mem ? '#a855f7' : '#334155'}
                strokeWidth="1.5"
              />
              <text x="35" y="16" textAnchor="middle" fill="#cbd5e1" fontSize="9" fontFamily="monospace">
                MEM
              </text>
              <text x="35" y="35" textAnchor="middle" fill={mem ? '#d8b4fe' : '#64748b'} fontSize="15" fontWeight="800" fontFamily="monospace">
                {mem}
              </text>

              <rect
                x="79"
                y="0"
                width="70"
                height="44"
                rx="5"
                fill={alarm ? '#450a0a' : '#13202d'}
                stroke={alarm ? '#ef4444' : '#334155'}
                strokeWidth="1.5"
              />
              <text x="114" y="16" textAnchor="middle" fill="#cbd5e1" fontSize="9" fontFamily="monospace">
                ALARM
              </text>
              <text x="114" y="35" textAnchor="middle" fill={alarm ? '#fca5a5' : '#64748b'} fontSize="15" fontWeight="800" fontFamily="monospace">
                {alarm ? '1' : '0'}
              </text>

              <rect
                x="158"
                y="0"
                width="70"
                height="44"
                rx="5"
                fill={safe ? '#052e16' : '#13202d'}
                stroke={safe ? '#22c55e' : '#334155'}
                strokeWidth="1.5"
              />
              <text x="193" y="16" textAnchor="middle" fill="#cbd5e1" fontSize="9" fontFamily="monospace">
                SAFE
              </text>
              <text x="193" y="35" textAnchor="middle" fill={safe ? '#4ade80' : '#64748b'} fontSize="15" fontWeight="800" fontFamily="monospace">
                {safe ? '1' : '0'}
              </text>
            </g>
          </g>
        </svg>

        {/* Clean Top Telemetry Overlay */}
        <div className="absolute top-2.5 left-3 right-3 flex items-center justify-between gap-3 pointer-events-none text-xs">
          <div
            className={`px-2.5 py-1 rounded bg-[#0b131d]/90 border font-semibold ${
              meltdown
                ? 'border-[#ef4444] text-[#fca5a5]'
                : alarm
                  ? 'border-[#f59e0b] text-[#fde68a]'
                  : 'border-[#2b3f52] text-[#faf6ee]'
            }`}
          >
            {statusLine}
          </div>

          <div className="flex items-center gap-3 px-2.5 py-1 rounded bg-[#0b131d]/90 border border-[#2b3f52] font-mono tabular-nums text-[11px] text-[#cbd5e1]">
            <span>
              MEM: <strong className={mem ? 'text-[#c084fc]' : 'text-[#94a3b8]'}>{mem}</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              ALARM: <strong className={alarm ? 'text-[#f87171]' : 'text-[#94a3b8]'}>{alarm ? 1 : 0}</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              SAFE: <strong className={safe ? 'text-[#4ade80]' : 'text-[#f87171]'}>{safe ? 1 : 0}</strong>
            </span>
          </div>
        </div>
      </div>
    );
  }

  /* ==================== RAILWAY CROSSING LIVE WORLD ==================== */
  const west = snapshot?.westSensor ?? liveIdleSensors.w;
  const east = snapshot?.eastSensor ?? liveIdleSensors.e;
  const manual = snapshot?.manualSensor ?? liveIdleSensors.m;
  const gateClosed = snapshot?.gateClosed ?? liveIdleGateClosed;
  const carGreen = snapshot?.carGreen ?? liveIdleCarGreen;
  const trainDir = snapshot?.trainDir ?? (west ? 'east' : east ? 'west' : 'none');
  const trainPos = snapshot?.trainPos ?? (west ? 0.25 : east ? 0.75 : -1);
  const crash = Boolean(snapshot?.crashOccurred);
  const gridlock = Boolean(snapshot?.gridlockOccurred);
  const carsPassed = snapshot?.carsPassed ?? 0;

  const flashRed = gateClosed && phase % 12 < 6;
  const carTravelY = carGreen && !gateClosed ? ((phase * 4.2) % 280) - 20 : 184;
  const carTravelY2 = carGreen && !gateClosed ? ((phase * 4.2 + 140) % 280) - 20 : 42;
  const trainX = trainPos >= 0 ? trainPos * 740 - 60 : -260;

  const statusLine = crash
    ? lang === 'zh'
      ? '道口碰撞事故！'
      : 'CROSSING COLLISION!'
    : gridlock
      ? lang === 'zh'
        ? '无列车却封路 · 公路大拥堵！'
        : 'HIGHWAY GRIDLOCK!'
      : snapshot?.eventLabel
        ? snapshot.eventLabel[lang]
        : lang === 'zh'
          ? '实时道口监控 · 点击「通电试运行」检验 4 波列车调度'
          : 'LIVE CROSSING · CLICK RUN TRIAL FOR 4-WAVE DISPATCH';

  return (
    <div
      data-testid="mega-world-railway"
      className="relative w-full h-full overflow-hidden rounded-lg border border-[#243444] bg-[#0f1c18]"
    >
      <svg
        viewBox="0 0 800 260"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full block"
        role="img"
        aria-label={lang === 'zh' ? '铁路道口防撞实时场景' : 'Railway Crossing Live Scene'}
      >
        {/* Terrain */}
        <rect width="800" height="260" fill="#13221c" />

        {/* Vertical Highway */}
        <rect x="342" y="0" width="116" height="260" fill="#252c34" />
        <line x1="342" y1="0" x2="342" y2="260" stroke="#475569" strokeWidth="2" />
        <line x1="458" y1="0" x2="458" y2="260" stroke="#475569" strokeWidth="2" />
        <line x1="400" y1="0" x2="400" y2="260" stroke="#eab308" strokeWidth="2" strokeDasharray="10 10" />

        {/* Horizontal Railway Ballast & Sleepers */}
        <rect x="0" y="96" width="800" height="68" fill="#1f252b" />
        {Array.from({ length: 34 }).map((_, i) => (
          <rect key={i} x={i * 24 + 4} y="102" width="8" height="56" rx="1" fill="#44372b" />
        ))}
        {/* Steel Rails */}
        <line x1="0" y1="112" x2="800" y2="112" stroke="#94a3b8" strokeWidth="3.5" />
        <line x1="0" y1="148" x2="800" y2="148" stroke="#94a3b8" strokeWidth="3.5" />

        {/* Track Sensor Pads (W & E) */}
        <g>
          <rect
            x="92"
            y="106"
            width="38"
            height="48"
            rx="4"
            fill={west ? '#7c2d12' : '#1e293b'}
            stroke={west ? '#f97316' : '#475569'}
            strokeWidth="2"
          />
          <text x="111" y="135" textAnchor="middle" fill={west ? '#fed7aa' : '#94a3b8'} fontSize="13" fontWeight="700" fontFamily="monospace">
            W={west}
          </text>

          <rect
            x="670"
            y="106"
            width="38"
            height="48"
            rx="4"
            fill={east ? '#7c2d12' : '#1e293b'}
            stroke={east ? '#f97316' : '#475569'}
            strokeWidth="2"
          />
          <text x="689" y="135" textAnchor="middle" fill={east ? '#fed7aa' : '#94a3b8'} fontSize="13" fontWeight="700" fontFamily="monospace">
            E={east}
          </text>
        </g>

        {/* Station Master Manual Override Cabin (M) */}
        <g transform="translate(500, 178)">
          <rect
            x="0"
            y="0"
            width="112"
            height="54"
            rx="6"
            fill={manual ? '#450a0a' : '#17222d'}
            stroke={manual ? '#ef4444' : '#334155'}
            strokeWidth="2"
          />
          <text x="56" y="22" textAnchor="middle" fill="#cbd5e1" fontSize="10">
            {lang === 'zh' ? '站长应急封锁' : 'MANUAL LOCK'}
          </text>
          <text
            x="56"
            y="42"
            textAnchor="middle"
            fill={manual ? '#fca5a5' : '#94a3b8'}
            fontSize="13"
            fontWeight="700"
            fontFamily="monospace"
          >
            M = {manual}
          </text>
        </g>

        {/* Highway Cars */}
        <g>
          {/* Southbound car */}
          <g transform={`translate(358, ${carTravelY2})`}>
            <rect x="0" y="0" width="26" height="40" rx="5" fill="#38bdf8" stroke="#bae6fd" strokeWidth="1.2" />
            <rect x="4" y="24" width="18" height="9" rx="2" fill="#0f172a" />
          </g>
          {/* Northbound car */}
          <g transform={`translate(416, ${240 - carTravelY})`}>
            <rect x="0" y="0" width="26" height="40" rx="5" fill="#fbbf24" stroke="#fef08a" strokeWidth="1.2" />
            <rect x="4" y="7" width="18" height="9" rx="2" fill="#0f172a" />
          </g>
        </g>

        {/* Boom Gates (rotate smoothly based on GATE output!) */}
        <g>
          {/* North boom arm */}
          <g transform={`translate(332, 84) rotate(${gateClosed ? 0 : -72})`}>
            <rect x="0" y="-4" width="132" height="8" rx="3" fill="#ef4444" stroke="#f8fafc" strokeWidth="1" strokeDasharray="14 14" />
          </g>
          <circle cx="332" cy="84" r="7" fill="#475569" stroke="#e2e8f0" strokeWidth="1.5" />

          {/* South boom arm */}
          <g transform={`translate(468, 176) rotate(${gateClosed ? 180 : 108})`}>
            <rect x="0" y="-4" width="132" height="8" rx="3" fill="#ef4444" stroke="#f8fafc" strokeWidth="1" strokeDasharray="14 14" />
          </g>
          <circle cx="468" cy="176" r="7" fill="#475569" stroke="#e2e8f0" strokeWidth="1.5" />
        </g>

        {/* Highway Traffic Signal Post (GO output!) */}
        <g transform="translate(274, 176)">
          <rect x="0" y="0" width="52" height="58" rx="6" fill="#0f172a" stroke="#475569" strokeWidth="1.5" />
          <circle cx="26" cy="18" r="9" fill={!carGreen ? (flashRed ? '#ef4444' : '#dc2626') : '#291515'} />
          <circle cx="26" cy="40" r="9" fill={carGreen ? '#22c55e' : '#10291a'} />
        </g>

        {/* High-Speed Express Train(s) */}
        {trainDir !== 'none' && trainPos >= 0 && (
          <g>
            {(trainDir === 'east' || trainDir === 'both') && (
              <g transform={`translate(${trainX}, 102)`}>
                <rect x="0" y="0" width="176" height="24" rx="7" fill="#dc2626" stroke="#fca5a5" strokeWidth="1.5" />
                <rect x="18" y="5" width="24" height="10" rx="2" fill="#fef08a" opacity="0.85" />
                <rect x="52" y="5" width="24" height="10" rx="2" fill="#fef08a" opacity="0.85" />
                <rect x="86" y="5" width="24" height="10" rx="2" fill="#fef08a" opacity="0.85" />
                <rect x="120" y="5" width="24" height="10" rx="2" fill="#fef08a" opacity="0.85" />
                <circle cx="170" cy="12" r="4" fill="#fef08a" />
              </g>
            )}
            {(trainDir === 'west' || trainDir === 'both') && (
              <g transform={`translate(${740 - trainX - 176}, 134)`}>
                <rect x="0" y="0" width="176" height="24" rx="7" fill="#2563eb" stroke="#93c5fd" strokeWidth="1.5" />
                <rect x="28" y="5" width="24" height="10" rx="2" fill="#e0f2fe" opacity="0.85" />
                <rect x="62" y="5" width="24" height="10" rx="2" fill="#e0f2fe" opacity="0.85" />
                <rect x="96" y="5" width="24" height="10" rx="2" fill="#e0f2fe" opacity="0.85" />
                <circle cx="8" cy="12" r="4" fill="#fef08a" />
              </g>
            )}
          </g>
        )}

        {/* Crash shockwave overlay */}
        {crash && (
          <g transform="translate(400, 130)">
            <circle cx="0" cy="0" r="38" fill="#ef4444" opacity="0.32" />
            <circle cx="0" cy="0" r="22" fill="#f97316" opacity="0.65" />
            <text x="0" y="5" textAnchor="middle" fill="#fff" fontSize="14" fontWeight="800">
              CRASH!
            </text>
          </g>
        )}
      </svg>

      {/* Clean non-pill overlay telemetry strip */}
      <div className="absolute top-2.5 left-3 right-3 flex items-center justify-between gap-3 pointer-events-none text-xs">
        <div
          className={`px-2.5 py-1 rounded bg-[#0b131d]/88 border font-semibold ${
            crash
              ? 'border-[#ef4444] text-[#fca5a5]'
              : gridlock
                ? 'border-[#f59e0b] text-[#fde68a]'
                : 'border-[#2b3f52] text-[#faf6ee]'
          }`}
        >
          {statusLine}
        </div>

        <div className="flex items-center gap-3 px-2.5 py-1 rounded bg-[#0b131d]/88 border border-[#2b3f52] font-mono tabular-nums text-[11px] text-[#cbd5e1]">
          <span>
            GATE:{' '}
            <strong className={gateClosed ? 'text-[#f87171]' : 'text-[#4ade80]'}>
              {gateClosed ? (lang === 'zh' ? '落杆(1)' : 'DOWN(1)') : (lang === 'zh' ? '抬杆(0)' : 'OPEN(0)')}
            </strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            GO:{' '}
            <strong className={carGreen ? 'text-[#4ade80]' : 'text-[#f87171]'}>
              {carGreen ? (lang === 'zh' ? '绿灯(1)' : 'GREEN(1)') : (lang === 'zh' ? '红灯(0)' : 'RED(0)')}
            </strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            {lang === 'zh' ? '放行' : 'Passed'}: <strong className="text-[#38bdf8]">{carsPassed}</strong>
          </span>
        </div>
      </div>
    </div>
  );
}
