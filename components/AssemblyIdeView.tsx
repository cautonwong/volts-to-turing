'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  assembleArc8,
  createArc8State,
  runArc8IoTests,
  stepArc8,
} from '@/lib/sim/arc8Cpu';
import { Arc8State, GameLevel, Lang } from '@/lib/sim/types';
import {
  Play,
  Square,
  StepForward,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Compass,
  Binary,
  Gauge,
} from 'lucide-react';

interface AssemblyIdeViewProps {
  level: GameLevel;
  lang: Lang;
  code: string;
  onChangeCode: (next: string) => void;
  onVerify: () => void;
}

const DIR_ARROWS = ['↑', '→', '↓', '←'];

export default function AssemblyIdeView({
  level,
  lang,
  code,
  onChangeCode,
  onVerify,
}: AssemblyIdeViewProps) {
  const assembled = useMemo(() => assembleArc8(code), [code]);
  const [cpuState, setCpuState] = useState<Arc8State>(() =>
    createArc8State(
      level.objective.ioTests?.[0]?.inputs ?? [],
      level.mazePreset
    )
  );
  const [running, setRunning] = useState(false);
  const [speed, setSpeed] = useState<'1x' | '4x' | 'max'>('1x');
  const [showRom, setShowRom] = useState(false);
  const timerRef = useRef<number | null>(null);

  // Run loop for live animated stepping (supports 1x / 4x / MAX turbo)
  useEffect(() => {
    if (!running) {
      if (timerRef.current) window.clearInterval(timerRef.current);
      timerRef.current = null;
      return;
    }
    const baseMs = level.mazePreset ? 55 : 160;
    const intervalMs = speed === '1x' ? baseMs : speed === '4x' ? Math.max(16, Math.round(baseMs / 4)) : 16;
    const stepsPerTick = speed === 'max' ? 8 : 1;
    timerRef.current = window.setInterval(() => {
      if (assembled.errors.length > 0 || assembled.instructions.length === 0) {
        setRunning(false);
        return;
      }
      setCpuState((prev) => {
        let cur = prev;
        for (let s = 0; s < stepsPerTick; s++) {
          if (cur.halted || cur.ticks >= 900 || cur.maze?.reachedExit) {
            setRunning(false);
            return cur;
          }
          cur = stepArc8(cur, assembled.instructions);
        }
        if (cur.halted || cur.maze?.reachedExit || cur.ticks >= 900) {
          setRunning(false);
        }
        return cur;
      });
    }, intervalMs);
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, [running, assembled, level.mazePreset, speed]);

  const handleReset = () => {
    setRunning(false);
    setCpuState(
      createArc8State(
        level.objective.ioTests?.[0]?.inputs ?? [],
        level.mazePreset
      )
    );
  };

  const handleStep = () => {
    if (assembled.errors.length > 0 || assembled.instructions.length === 0) return;
    setRunning(false);
    setCpuState((prev) => stepArc8(prev, assembled.instructions));
  };

  const handleRun = () => {
    if (assembled.errors.length > 0 || assembled.instructions.length === 0) return;
    if (cpuState.halted || cpuState.maze?.reachedExit) {
      setCpuState(
        createArc8State(
          level.objective.ioTests?.[0]?.inputs ?? [],
          level.mazePreset
        )
      );
    }
    setRunning(true);
  };

  const ioPreview = useMemo(() => {
    if (level.objective.kind !== 'assembly_io' || !level.objective.ioTests) {
      return null;
    }
    return runArc8IoTests(code, level.objective.ioTests);
  }, [code, level.objective]);

  const lines = code.split('\n');

  return (
    <div className="flex-1 h-full grid grid-cols-1 lg:grid-cols-12 gap-0 bg-[#0d1419] overflow-hidden">
      {/* Left: ARC-8 Assembly Editor */}
      <div className="lg:col-span-6 flex flex-col border-r border-[#1f2e3a] overflow-hidden">
        <div className="flex items-center justify-between px-4 py-2.5 bg-[#121c23] border-b border-[#1f2e3a]">
          <div className="flex items-center gap-2 text-xs text-[#cbd5e1]">
            <span className="font-semibold text-[#e2e8f0]">
              {lang === 'zh' ? 'ARC-8 汇编编辑器' : 'ARC-8 Assembly Editor'}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums text-[#94a3b8]">
              {assembled.instructions.length}{' '}
              {lang === 'zh' ? '条机器指令' : 'bytes ROM'}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {running ? (
              <button
                type="button"
                onClick={() => setRunning(false)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#dc2626] hover:bg-[#ef4444] text-white rounded cursor-pointer whitespace-nowrap"
              >
                <Square className="w-3.5 h-3.5 fill-current" />
                <span>{lang === 'zh' ? '停止' : 'Stop'}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleRun}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#16a34a] hover:bg-[#22c55e] text-white rounded cursor-pointer whitespace-nowrap"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>{lang === 'zh' ? '运行' : 'Run'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleStep}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-[#1c2934] hover:bg-[#253645] text-[#e2e8f0] border border-[#2f4152] rounded cursor-pointer whitespace-nowrap"
            >
              <StepForward className="w-3.5 h-3.5" />
              <span>{lang === 'zh' ? '单步' : 'Step'}</span>
            </button>
            <button
              type="button"
              onClick={() =>
                setSpeed((s) => (s === '1x' ? '4x' : s === '4x' ? 'max' : '1x'))
              }
              aria-label={lang === 'zh' ? '切换执行速度' : 'Toggle Execution Speed'}
              data-testid="arc8-speed-toggle"
              className="inline-flex items-center gap-1 px-2 py-1.5 text-xs font-mono font-medium bg-[#1c2934] hover:bg-[#253645] text-[#e0a84b] border border-[#2f4152] rounded cursor-pointer whitespace-nowrap"
            >
              <Gauge className="w-3.5 h-3.5" />
              <span>{speed.toUpperCase()}</span>
            </button>
            <button
              type="button"
              onClick={() => setShowRom((v) => !v)}
              aria-label={lang === 'zh' ? '查看8位机器码 ROM' : 'Toggle 8-Bit Machine Code ROM'}
              data-testid="arc8-rom-toggle"
              className={`inline-flex items-center gap-1 px-2 py-1.5 text-xs font-medium border rounded cursor-pointer whitespace-nowrap ${
                showRom
                  ? 'bg-[#173324] border-[#22c55e]/60 text-[#86efac]'
                  : 'bg-[#1c2934] hover:bg-[#253645] text-[#cbd5e1] border-[#2f4152]'
              }`}
            >
              <Binary className="w-3.5 h-3.5" />
              <span>{lang === 'zh' ? '机器码' : 'ROM'}</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              aria-label={lang === 'zh' ? '复位 CPU' : 'Reset CPU'}
              className="inline-flex items-center gap-1 px-2 py-1.5 text-xs font-medium bg-[#1c2934] hover:bg-[#253645] text-[#cbd5e1] border border-[#2f4152] rounded cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Code Textarea with line numbers */}
        <div className="flex-1 flex overflow-auto font-mono text-sm leading-6 bg-[#0a1014]">
          <div
            aria-hidden="true"
            className="w-11 py-3 px-2 text-right text-[#4d6273] bg-[#0d151b] border-r border-[#1a2630] select-none shrink-0 tabular-nums"
          >
            {lines.map((_, i) => {
              const active = cpuState.lastExecutedLine === i + 1;
              return (
                <div
                  key={i}
                  className={active ? 'text-[#22c55e] font-bold' : ''}
                >
                  {i + 1}
                </div>
              );
            })}
          </div>
          <textarea
            value={code}
            onChange={(e) => onChangeCode(e.target.value)}
            spellCheck={false}
            aria-label={lang === 'zh' ? 'ARC-8 汇编代码' : 'ARC-8 Assembly Code'}
            className="flex-1 min-h-full p-3 bg-transparent text-[#e6edf3] focus:outline-none resize-none leading-6 font-mono"
          />
        </div>

        {/* Assembler syntax diagnostics or ISA quick-reference */}
        <div className="px-4 py-2.5 bg-[#10181f] border-t border-[#1f2e3a] text-xs">
          {assembled.errors.length > 0 ? (
            <div className="text-[#f87171] font-mono">
              {lang === 'zh' ? '汇编错误' : 'Error'} [L{assembled.errors[0].line}]:{' '}
              {assembled.errors[0].message}
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[#94a3b8] font-mono text-[11px]">
              <span className="text-[#d4a459]">IMM n→R0</span>
              <span>MOV src, dst</span>
              <span>ADD/SUB/AND/OR/XOR (R1,R2→R3)</span>
              <span>JMP/JEQ/JNE label</span>
            </div>
          )}
        </div>
      </div>

      {/* Right: CPU Registers + Peripheral (Maze Robot or I/O Stream) */}
      <div className="lg:col-span-6 flex flex-col p-4 gap-4 overflow-y-auto bg-[#0f171d]">
        {/* Register File */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-[#cbd5e1]">
              {lang === 'zh' ? 'ARC-8 寄存器组与程序计数器' : 'ARC-8 Register Bank & PC'}
            </span>
            <span className="text-xs font-mono tabular-nums text-[#94a3b8]">
              PC: {cpuState.pc} · TICKS: {cpuState.ticks}
            </span>
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 font-mono tabular-nums">
            {(['R0', 'R1', 'R2', 'R3', 'R4', 'R5'] as const).map((r) => {
              const v = cpuState.regs[r];
              return (
                <div
                  key={r}
                  className="bg-[#141f28] border border-[#253545] rounded px-2.5 py-2 text-center"
                >
                  <div className="text-[11px] text-[#94a3b8]">{r}</div>
                  <div className="text-base font-semibold text-[#f8fafc]">{v}</div>
                  <div className="text-[10px] text-[#64748b]">
                    0x{v.toString(16).toUpperCase().padStart(2, '0')}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Optional Live 8-Bit Machine Code ROM Disassembly */}
        {showRom && (
          <div
            className="bg-[#0a1014] border border-[#22c55e]/30 rounded-lg overflow-hidden"
            data-testid="arc8-rom-inspector"
          >
            <div className="flex items-center justify-between px-3 py-1.5 bg-[#101c18] border-b border-[#1f3a2e] text-[11px] font-mono">
              <span className="text-[#86efac] font-semibold">
                {lang === 'zh'
                  ? 'ARC-8 8位机器码 ROM (高2位操作码: 00=IMM 01=ALU 10=MOV 11=JMP)'
                  : 'ARC-8 8-Bit ROM (Top 2 Bits: 00=IMM 01=ALU 10=MOV 11=JMP)'}
              </span>
              <span className="text-[#94a3b8]">{assembled.instructions.length}/64 B</span>
            </div>
            <div className="max-h-40 overflow-y-auto divide-y divide-[#152029] font-mono text-[11px] tabular-nums">
              {assembled.instructions.length === 0 ? (
                <div className="px-3 py-2 text-[#64748b]">
                  {lang === 'zh' ? '暂无有效机器指令' : 'No assembled instructions'}
                </div>
              ) : (
                assembled.instructions.map((inst) => {
                  const isPc = cpuState.pc === inst.address;
                  const bin = inst.opcode.toString(2).padStart(8, '0');
                  const hex = inst.opcode.toString(16).toUpperCase().padStart(2, '0');
                  return (
                    <div
                      key={inst.address}
                      className={`grid grid-cols-12 items-center px-3 py-1 ${
                        isPc ? 'bg-[#173324] text-[#dcfce7]' : 'text-[#cbd5e1]'
                      }`}
                    >
                      <span className="col-span-2 text-[#64748b]">
                        @{inst.address.toString().padStart(2, '0')}
                      </span>
                      <span className="col-span-4 text-[#22c55e]">
                        <span className="text-[#e0a84b] font-bold">{bin.slice(0, 2)}</span>
                        {bin.slice(2)}
                      </span>
                      <span className="col-span-2 text-[#38bdf8]">0x{hex}</span>
                      <span className="col-span-4 truncate text-[#94a3b8]">
                        {inst.raw}
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* Peripheral Viewport: 2D Maze Robot OR I/O Verification Table */}
        {cpuState.maze ? (
          <div className="flex-1 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#e2e8f0]">
                <Compass className="w-4 h-4 text-[#22c55e]" />
                <span>
                  {lang === 'zh'
                    ? '迷宫外设：右手法则巡航机器人'
                    : 'Peripheral: Autonomous Maze Rover'}
                </span>
              </div>
              <span className="text-xs font-mono tabular-nums text-[#94a3b8]">
                {cpuState.maze.reachedExit
                  ? lang === 'zh'
                    ? '已抵达出口'
                    : 'EXIT REACHED'
                  : `(${cpuState.maze.x}, ${cpuState.maze.y}) ${DIR_ARROWS[cpuState.maze.dir]}`}
              </span>
            </div>

            <div className="flex-1 flex items-center justify-center bg-[#0a1014] border border-[#1f2e3a] rounded-lg p-4">
              <div
                className="grid gap-1"
                style={{
                  gridTemplateColumns: `repeat(${cpuState.maze.width}, minmax(26px, 38px))`,
                }}
                data-testid="maze-grid"
              >
                {cpuState.maze.grid.map((row, y) =>
                  row.map((cell, x) => {
                    const isRover = cpuState.maze!.x === x && cpuState.maze!.y === y;
                    const visited = cpuState.maze!.trail.some(
                      (t) => t.x === x && t.y === y
                    );
                    let bg = 'bg-[#15202b]';
                    if (cell === 1) bg = 'bg-[#334155] border border-[#475569]';
                    else if (cell === 2) bg = 'bg-[#15803d] border border-[#22c55e]';
                    else if (visited) bg = 'bg-[#143026]';

                    return (
                      <div
                        key={`${x}-${y}`}
                        className={`aspect-square rounded-sm flex items-center justify-center text-sm font-bold transition-colors ${bg}`}
                      >
                        {isRover ? (
                          <span className="w-6 h-6 rounded-full bg-[#e0a84b] text-[#11161b] flex items-center justify-center text-xs font-bold shadow">
                            {DIR_ARROWS[cpuState.maze!.dir]}
                          </span>
                        ) : cell === 2 ? (
                          <span className="text-[10px] font-mono text-[#bbf7d0]">
                            EXIT
                          </span>
                        ) : null}
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-[#94a3b8]">
              <span>
                {lang === 'zh'
                  ? '输入 IN：0=通路 · 1=墙壁 · 2=出口 ｜ 输出 OUT：0=左转 · 1=前进 · 2=右转'
                  : 'IN: 0=Open · 1=Wall · 2=Exit | OUT: 0=Left · 1=Move · 2=Right'}
              </span>
              <button
                type="button"
                onClick={onVerify}
                className="px-4 py-1.5 text-xs font-semibold bg-[#e0a84b] hover:bg-[#ebb75d] text-[#11161b] rounded cursor-pointer whitespace-nowrap"
              >
                {lang === 'zh' ? '验收通关' : 'Verify Solution'}
              </button>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#e2e8f0]">
                {lang === 'zh' ? 'I/O 测试流实时核对' : 'I/O Test Vectors'}
              </span>
              <button
                type="button"
                onClick={onVerify}
                className="px-4 py-1.5 text-xs font-semibold bg-[#e0a84b] hover:bg-[#ebb75d] text-[#11161b] rounded cursor-pointer whitespace-nowrap"
              >
                {lang === 'zh' ? '验收通关' : 'Verify Solution'}
              </button>
            </div>

            <div className="bg-[#0a1014] border border-[#1f2e3a] rounded-lg overflow-hidden">
              <table className="w-full text-xs font-mono tabular-nums">
                <thead className="bg-[#121c24] text-[#94a3b8]">
                  <tr>
                    <th className="text-left px-3 py-2">IN</th>
                    <th className="text-left px-3 py-2">
                      {lang === 'zh' ? '期望 OUT' : 'EXPECTED'}
                    </th>
                    <th className="text-left px-3 py-2">
                      {lang === 'zh' ? '实际 OUT' : 'ACTUAL'}
                    </th>
                    <th className="text-right px-3 py-2">
                      {lang === 'zh' ? '状态' : 'STATUS'}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1a2630]">
                  {(ioPreview?.results ?? []).map((row, idx) => (
                    <tr key={idx}>
                      <td className="px-3 py-2 text-[#cbd5e1]">
                        [{row.inputs.join(', ')}]
                      </td>
                      <td className="px-3 py-2 text-[#38bdf8]">
                        [{row.expected.join(', ')}]
                      </td>
                      <td className="px-3 py-2 text-[#e2e8f0]">
                        [{row.actual.join(', ')}]
                      </td>
                      <td className="px-3 py-2 text-right">
                        {row.passed ? (
                          <span className="inline-flex items-center gap-1 text-[#22c55e]">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>PASS</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[#f87171]">
                            <XCircle className="w-3.5 h-3.5" />
                            <span>DIFF</span>
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
