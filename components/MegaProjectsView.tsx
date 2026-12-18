'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import {
  AnalogComponent,
  AnalogComponentType,
  Arc8State,
  CircuitWire,
  DigitalComponent,
  DigitalGateType,
  Lang,
} from '@/lib/sim/types';
import { solveAnalogCircuit } from '@/lib/sim/mnaSolver';
import { evaluateDigitalCircuit } from '@/lib/sim/digitalSolver';
import { assembleArc8, createArc8State, stepArc8 } from '@/lib/sim/arc8Cpu';
import {
  MEGA_PROJECTS,
  MegaProjectId,
  MegaProjectRecord,
  MegaTickSnapshot,
  MegaTrialSummary,
  ROVER_CRATER_WAVES,
  computeMegaBuildCost,
  computeMegaCampaignMastery,
  getMegaProjectById,
  runMegaProjectTrial,
} from '@/lib/sim/megaProjects';
import {
  buildMegaFailureAutopsy,
  computeMegaLiveXRay,
} from '@/lib/sim/megaExplain';
import { soundFx } from '@/lib/sim/soundFx';
import { MegaWorldScene } from './MegaWorldScene';
import { MegaMasteryModal } from './MegaMasteryModal';
import { FirstPrinciplesHandbookModal } from './FirstPrinciplesHandbookModal';
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Cpu,
  FastForward,
  Flame,
  HeartPulse,
  HelpCircle,
  PanelRightOpen,
  Play,
  Rocket,
  RotateCcw,
  RotateCw,
  ShieldAlert,
  Square,
  Star,
  StepForward,
  Trash2,
  TrainFront,
  X,
  XCircle,
  Zap,
} from 'lucide-react';

const CircuitCanvas = dynamic(() => import('./CircuitCanvas'), { ssr: false });

interface MegaProjectsViewProps {
  lang: Lang;
  initialProjectId?: MegaProjectId;
  records: Record<string, MegaProjectRecord>;
  onSaveRecord: (projectId: MegaProjectId, record: MegaProjectRecord) => void;
  onExit: () => void;
}

const ANALOG_PART_NAMES: Record<AnalogComponentType, { zh: string; en: string }> = {
  battery: { zh: '电池', en: 'Battery' },
  resistor: { zh: '电阻', en: 'Resistor' },
  bulb: { zh: '灯泡', en: 'Lamp' },
  switch: { zh: '开关', en: 'Switch' },
  spdt: { zh: '双掷开关', en: 'SPDT' },
  ammeter: { zh: '电流表', en: 'Ammeter' },
  voltmeter: { zh: '电压表', en: 'Voltmeter' },
  rheostat: { zh: '变阻器', en: 'Rheostat' },
  capacitor: { zh: '电容', en: 'Capacitor' },
  diode: { zh: '二极管', en: 'Diode' },
  relay: { zh: '继电器', en: 'Relay' },
  pmos: { zh: 'PMOS', en: 'PMOS' },
  nmos: { zh: 'NMOS', en: 'NMOS' },
  gnd: { zh: '接地', en: 'GND' },
  probe_in: { zh: '输入', en: 'IN' },
  probe_out: { zh: '探针', en: 'OUT' },
};

const DIGITAL_PART_NAMES: Record<DigitalGateType, string> = {
  in_bit: 'IN',
  out_bit: 'OUT',
  not: 'NOT',
  and: 'AND',
  or: 'OR',
  nand: 'NAND',
  nor: 'NOR',
  xor: 'XOR',
  xnor: 'XNOR',
  mux: 'MUX',
  half_adder: 'HALF',
  delay: 'DELAY',
  const_high: '1',
  const_low: '0',
  custom_ic: 'IC',
};

export function MegaProjectsView({
  lang,
  initialProjectId = 'mega-lighthouse',
  records,
  onSaveRecord,
  onExit,
}: MegaProjectsViewProps) {
  const [projectId, setProjectId] = useState<MegaProjectId>(initialProjectId);
  const project = useMemo(() => getMegaProjectById(projectId), [projectId]);

  // Circuit editor state per project
  const [analogComponents, setAnalogComponents] = useState<AnalogComponent[]>(() =>
    (getMegaProjectById(initialProjectId).initialAnalog?.components ?? []).map((c) => ({ ...c }))
  );
  const [analogWires, setAnalogWires] = useState<CircuitWire[]>(() =>
    (getMegaProjectById(initialProjectId).initialAnalog?.wires ?? []).map((w) => ({ ...w }))
  );
  const [digitalComponents, setDigitalComponents] = useState<DigitalComponent[]>(() =>
    (getMegaProjectById(initialProjectId).initialDigital?.components ?? []).map((c) => ({ ...c }))
  );
  const [digitalWires, setDigitalWires] = useState<CircuitWire[]>(() =>
    (getMegaProjectById(initialProjectId).initialDigital?.wires ?? []).map((w) => ({ ...w }))
  );
  const [idleDelayStates, setIdleDelayStates] = useState<Record<string, 0 | 1>>({});
  const [cpuCode, setCpuCode] = useState<string>(
    () =>
      getMegaProjectById(initialProjectId).initialCpuCode ??
      getMegaProjectById('mega-rover').initialCpuCode ??
      ''
  );
  const [roverPreviewWave, setRoverPreviewWave] = useState<1 | 2 | 3 | 4>(1);
  const [roverDebugState, setRoverDebugState] = useState<Arc8State | null>(null);

  // Editor tools
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [placingType, setPlacingType] = useState<
    AnalogComponentType | DigitalGateType | null
  >(null);
  const [deleteMode, setDeleteMode] = useState(false);

  // Hint ladder + anti-copy protection
  const [hintTier, setHintTier] = useState<0 | 1 | 2 | 3>(0);
  const [hasAttemptedTrial, setHasAttemptedTrial] = useState(false);
  const [bypassAntiCopy, setBypassAntiCopy] = useState(false);

  // Live multi-wave playback state
  const [fastSpeed, setFastSpeed] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [trialSummary, setTrialSummary] = useState<MegaTrialSummary | null>(null);
  const [playIndex, setPlayIndex] = useState<number>(-1);
  const [showVictory, setShowVictory] = useState(false);
  const [showMastery, setShowMastery] = useState(false);
  const [showHandbook, setShowHandbook] = useState(false);
  const [mobileBriefOpen, setMobileBriefOpen] = useState(false);
  const [feynmanPick, setFeynmanPick] = useState<number | null>(null);
  const timerRef = useRef<number | null>(null);
  const runTrialRef = useRef<() => void>(() => {});

  const stopPlayback = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setIsRunning(false);
  }, []);

  const loadProject = useCallback(
    (targetId: MegaProjectId) => {
      stopPlayback();
      const target = getMegaProjectById(targetId);
      setProjectId(targetId);
      setAnalogComponents(
        (target.initialAnalog?.components ?? []).map((c) => ({ ...c }))
      );
      setAnalogWires((target.initialAnalog?.wires ?? []).map((w) => ({ ...w })));
      setDigitalComponents(
        (target.initialDigital?.components ?? []).map((c) => ({ ...c }))
      );
      setDigitalWires((target.initialDigital?.wires ?? []).map((w) => ({ ...w })));
      setIdleDelayStates({});
      if (target.initialCpuCode !== undefined) {
        setCpuCode(target.initialCpuCode);
      }
      setRoverPreviewWave(1);
      setRoverDebugState(null);
      setSelectedId(null);
      setPlacingType(null);
      setDeleteMode(false);
      setHintTier(0);
      setHasAttemptedTrial(false);
      setBypassAntiCopy(false);
      setTrialSummary(null);
      setPlayIndex(-1);
      setShowVictory(false);
      setFeynmanPick(null);
    },
    [stopPlayback]
  );

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearInterval(timerRef.current);
    };
  }, []);

  // Active live snapshot while running or paused at failure/completion
  const activeSnapshot: MegaTickSnapshot | null = useMemo(() => {
    if (!trialSummary || playIndex < 0) return null;
    return trialSummary.timeline[
      Math.min(playIndex, trialSummary.timeline.length - 1)
    ] ?? null;
  }, [trialSummary, playIndex]);

  // Live circuit simulation for the CircuitCanvas (uses wave voltages / sensors during trial!)
  const displayedAnalogComponents = useMemo(() => {
    if (project.engine !== 'analog') return [];
    if (!activeSnapshot) return analogComponents;
    if (project.id === 'mega-hospital' && activeSnapshot.gridVoltage !== undefined) {
      return analogComponents.map((c) => {
        if (c.id === 'bat_grid') return { ...c, voltage: activeSnapshot.gridVoltage };
        if (c.id === 'bat_bak') return { ...c, voltage: activeSnapshot.backupVoltage ?? 9 };
        return c;
      });
    }
    if (activeSnapshot.supplyVoltage === undefined) {
      return analogComponents;
    }
    return analogComponents.map((c) =>
      c.type === 'battery' ? { ...c, voltage: activeSnapshot.supplyVoltage } : c
    );
  }, [project.engine, project.id, analogComponents, activeSnapshot]);

  const analogSim = useMemo(() => {
    if (project.engine !== 'analog') return null;
    if (activeSnapshot?.analogSim) return activeSnapshot.analogSim;
    return solveAnalogCircuit(displayedAnalogComponents, analogWires);
  }, [project.engine, activeSnapshot, displayedAnalogComponents, analogWires]);

  const displayedDigitalComponents = useMemo(() => {
    if (project.engine !== 'digital') return [];
    if (!activeSnapshot) return digitalComponents;
    if (project.id === 'mega-reactor') {
      return digitalComponents.map((c) => {
        if (c.label === 'OVER' || c.id === 'inOver')
          return { ...c, value: activeSnapshot.overheatSensor ?? 0 };
        if (c.label === 'ACK' || c.id === 'inAck')
          return { ...c, value: activeSnapshot.ackButton ?? 0 };
        return c;
      });
    }
    if (project.id === 'mega-datagrid') {
      const a = activeSnapshot.solarA ?? 0;
      const b = activeSnapshot.windB ?? 0;
      return digitalComponents.map((c) => {
        if (c.label === 'A0' || c.id === 'inA0') return { ...c, value: (a & 1) as 0 | 1 };
        if (c.label === 'A1' || c.id === 'inA1') return { ...c, value: ((a >> 1) & 1) as 0 | 1 };
        if (c.label === 'B0' || c.id === 'inB0') return { ...c, value: (b & 1) as 0 | 1 };
        if (c.label === 'B1' || c.id === 'inB1') return { ...c, value: ((b >> 1) & 1) as 0 | 1 };
        return c;
      });
    }
    return digitalComponents.map((c) => {
      if (c.label === 'W' || c.id === 'inW')
        return { ...c, value: activeSnapshot.westSensor ?? 0 };
      if (c.label === 'E' || c.id === 'inE')
        return { ...c, value: activeSnapshot.eastSensor ?? 0 };
      if (c.label === 'M' || c.id === 'inM')
        return { ...c, value: activeSnapshot.manualSensor ?? 0 };
      return c;
    });
  }, [project.engine, project.id, digitalComponents, activeSnapshot]);

  const digitalSim = useMemo(() => {
    if (project.engine !== 'digital') return null;
    const delays = activeSnapshot?.digitalDelayStates ?? idleDelayStates;
    return evaluateDigitalCircuit(displayedDigitalComponents, digitalWires, delays);
  }, [project.engine, displayedDigitalComponents, digitalWires, activeSnapshot, idleDelayStates]);

  const cpuCompile = useMemo(
    () => (project.engine === 'cpu' ? assembleArc8(cpuCode) : null),
    [project.engine, cpuCode]
  );

  const buildCost = useMemo(
    () => computeMegaBuildCost(project, analogComponents, digitalComponents, cpuCode),
    [project, analogComponents, digitalComponents, cpuCode]
  );

  const campaignMastery = useMemo(
    () => computeMegaCampaignMastery(records),
    [records]
  );
  const totalCampaignStars = campaignMastery.totalStars;

  // Idle world telemetry when user is wiring before hitting Run Trial
  const idleMainLamp =
    analogSim?.components['lamp_main'] ?? analogSim?.components['icu_ekg'];
  const idleAuxLamp =
    analogSim?.components['lamp_aux'] ?? analogSim?.components['or_lamp'];
  const idleGateVal = digitalSim?.outputs['outGate'] ?? 0;
  const idleGoVal = digitalSim?.outputs['outGo'] ?? 0;
  const idleSensors = useMemo(() => {
    const w = (digitalComponents.find((c) => c.id === 'inW')?.value ?? 0) as 0 | 1;
    const e = (digitalComponents.find((c) => c.id === 'inE')?.value ?? 0) as 0 | 1;
    const m = (digitalComponents.find((c) => c.id === 'inM')?.value ?? 0) as 0 | 1;
    return { w, e, m };
  }, [digitalComponents]);

  const idleReactor = useMemo(() => {
    const over = (digitalComponents.find((c) => c.id === 'inOver')?.value ?? 0) as 0 | 1;
    const ack = (digitalComponents.find((c) => c.id === 'inAck')?.value ?? 0) as 0 | 1;
    const alarm = (digitalSim?.outputs['outAlarm'] ?? 0) === 1;
    const safe = (digitalSim?.outputs['outSafe'] ?? 0) === 1;
    const mem: 0 | 1 = Object.values(idleDelayStates).some((v) => v === 1) ? 1 : 0;
    return { over, ack, alarm, safe, mem };
  }, [digitalComponents, digitalSim, idleDelayStates]);

  const idleDataGrid = useMemo(() => {
    const a0 = (digitalComponents.find((c) => c.id === 'inA0')?.value ?? 0) as 0 | 1;
    const a1 = (digitalComponents.find((c) => c.id === 'inA1')?.value ?? 0) as 0 | 1;
    const b0 = (digitalComponents.find((c) => c.id === 'inB0')?.value ?? 0) as 0 | 1;
    const b1 = (digitalComponents.find((c) => c.id === 'inB1')?.value ?? 0) as 0 | 1;
    const s0 = (digitalSim?.outputs['outS0'] ?? 0) as 0 | 1;
    const s1 = (digitalSim?.outputs['outS1'] ?? 0) as 0 | 1;
    const trip = (digitalSim?.outputs['outTrip'] ?? 0) as 0 | 1;
    return { a1, a0, b1, b0, s0, s1, trip };
  }, [digitalComponents, digitalSim]);

  const idleRover = useMemo(() => {
    const crater = ROVER_CRATER_WAVES[roverPreviewWave - 1] ?? ROVER_CRATER_WAVES[0];
    if (roverDebugState?.maze) {
      return {
        waveIndex: roverPreviewWave,
        grid: crater.grid,
        x: roverDebugState.maze.x,
        y: roverDebugState.maze.y,
        dir: roverDebugState.maze.dir,
        trail: roverDebugState.maze.trail,
        regs: roverDebugState.regs,
        pc: roverDebugState.pc,
        ticks: roverDebugState.ticks,
        instructionCount: cpuCompile?.instructions.length ?? 0,
        reachedExit: roverDebugState.maze.reachedExit,
      };
    }
    return {
      waveIndex: roverPreviewWave,
      grid: crater.grid,
      x: crater.startX,
      y: crater.startY,
      dir: crater.startDir,
      trail: [{ x: crater.startX, y: crater.startY }],
      regs: { R0: 0, R1: 0, R2: 0, R3: 0, R4: 0, R5: 0 },
      pc: 0,
      ticks: 0,
      instructionCount: cpuCompile?.instructions.length ?? 0,
      reachedExit: false,
    };
  }, [cpuCompile, roverPreviewWave, roverDebugState]);

  const liveXRay = useMemo(
    () =>
      computeMegaLiveXRay({
        projectId: project.id,
        snapshot: activeSnapshot,
        analogComponents: displayedAnalogComponents,
        analogSim,
        digitalSim,
        idleSensors,
        idleReactor,
        idleDataGrid,
        idleRover,
        cpuInstructions: cpuCompile?.instructions,
      }),
    [
      project.id,
      activeSnapshot,
      displayedAnalogComponents,
      analogSim,
      digitalSim,
      idleSensors,
      idleReactor,
      idleDataGrid,
      idleRover,
      cpuCompile,
    ]
  );

  const failureAutopsy = useMemo(
    () =>
      !isRunning && trialSummary && !trialSummary.passed
        ? buildMegaFailureAutopsy(project.id, trialSummary)
        : null,
    [isRunning, trialSummary, project.id]
  );

  const handleStepRoverCpu = useCallback(() => {
    if (
      project.engine !== 'cpu' ||
      isRunning ||
      !cpuCompile ||
      cpuCompile.errors.length > 0 ||
      cpuCompile.instructions.length === 0
    ) {
      return;
    }
    setTrialSummary(null);
    setPlayIndex(-1);
    const crater = ROVER_CRATER_WAVES[roverPreviewWave - 1] ?? ROVER_CRATER_WAVES[0];
    const baseState =
      roverDebugState ??
      createArc8State([], {
        grid: crater.grid,
        startX: crater.startX,
        startY: crater.startY,
        startDir: crater.startDir,
      });
    if (baseState.halted || baseState.maze?.reachedExit) {
      return;
    }
    const nextState = stepArc8(baseState, cpuCompile.instructions);
    setRoverDebugState(nextState);
    soundFx.playSwitchClick();
  }, [project.engine, isRunning, cpuCompile, roverPreviewWave, roverDebugState]);

  const handleResetRoverCpu = useCallback(() => {
    setRoverDebugState(null);
    setTrialSummary(null);
    setPlayIndex(-1);
  }, []);

  const handleStepClock = useCallback(() => {
    if (project.engine !== 'digital' || isRunning) return;
    const res = evaluateDigitalCircuit(digitalComponents, digitalWires, idleDelayStates);
    setIdleDelayStates(res.nextDelayStates);
    soundFx.playSwitchClick();
  }, [project.engine, isRunning, digitalComponents, digitalWires, idleDelayStates]);

  // Run multi-wave live simulation!
  const handleRunTrial = () => {
    if (isRunning) {
      stopPlayback();
      return;
    }
    setHasAttemptedTrial(true);
    setShowVictory(false);
    setFeynmanPick(null);
    setPlacingType(null);
    setDeleteMode(false);
    setRoverDebugState(null);

    const summary = runMegaProjectTrial(
      project.id,
      analogComponents,
      analogWires,
      digitalComponents,
      digitalWires,
      cpuCode
    );

    setTrialSummary(summary);
    if (summary.timeline.length === 0) {
      soundFx.playBurnout();
      return;
    }

    setPlayIndex(0);
    setIsRunning(true);
    soundFx.playSwitchClick();

    const stepMs =
      project.engine === 'cpu'
        ? fastSpeed
          ? 110
          : 220
        : fastSpeed
          ? 260
          : 520;
    let idx = 0;
    timerRef.current = window.setInterval(() => {
      idx++;
      if (idx >= summary.timeline.length) {
        if (timerRef.current !== null) {
          window.clearInterval(timerRef.current);
          timerRef.current = null;
        }
        setIsRunning(false);
        if (summary.passed) {
          soundFx.playVictory();
          const prev = records[project.id];
          onSaveRecord(project.id, {
            completed: true,
            bestStars: Math.max(prev?.bestStars ?? 0, summary.stars) as 0 | 1 | 2 | 3,
            bestCost: prev ? Math.min(prev.bestCost, summary.buildCost) : summary.buildCost,
            feynmanPassed: prev?.feynmanPassed,
          });
          setShowVictory(true);
        } else {
          soundFx.playBurnout();
        }
        return;
      }
      setPlayIndex(idx);
      const snap = summary.timeline[idx];
      if (snap?.failed) {
        soundFx.playBurnout();
      }
    }, stepMs);
  };

  // Load Gold Reference Blueprint (only unlocked after attempting trial or bypass)
  const handleLoadSolution = () => {
    stopPlayback();
    setTrialSummary(null);
    setPlayIndex(-1);
    setShowVictory(false);
    if (project.solutionAnalog) {
      setAnalogComponents(project.solutionAnalog.components.map((c) => ({ ...c })));
      setAnalogWires(project.solutionAnalog.wires.map((w) => ({ ...w })));
    }
    if (project.solutionDigital) {
      setDigitalComponents(project.solutionDigital.components.map((c) => ({ ...c })));
      setDigitalWires(project.solutionDigital.wires.map((w) => ({ ...w })));
      setIdleDelayStates({});
    }
    if (project.solutionCpuCode) {
      setCpuCode(project.solutionCpuCode);
      setRoverDebugState(null);
    }
    soundFx.playWireSnap();
  };

  useEffect(() => {
    runTrialRef.current = handleRunTrial;
  });

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showHandbook) {
          setShowHandbook(false);
          return;
        }
        if (showMastery) {
          setShowMastery(false);
          return;
        }
        if (showVictory) {
          setShowVictory(false);
          return;
        }
        if (mobileBriefOpen) {
          setMobileBriefOpen(false);
          return;
        }
        setPlacingType(null);
        setDeleteMode(false);
        return;
      }
      if (e.code === 'Space' && !showMastery && !showVictory && !showHandbook) {
        const tag = (document.activeElement?.tagName ?? '').toUpperCase();
        if (
          tag === 'TEXTAREA' ||
          tag === 'INPUT' ||
          tag === 'BUTTON' ||
          tag === 'SELECT'
        ) {
          return;
        }
        e.preventDefault();
        runTrialRef.current();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showMastery, showVictory, showHandbook, mobileBriefOpen]);

  // Circuit editing handlers (automatically stop running trial on edit)
  const resetTrialOnEdit = useCallback(() => {
    if (isRunning) stopPlayback();
    setTrialSummary(null);
    setPlayIndex(-1);
    setShowVictory(false);
  }, [isRunning, stopPlayback]);

  const handleToggleInteractive = useCallback(
    (id: string) => {
      resetTrialOnEdit();
      if (project.engine === 'analog') {
        setAnalogComponents((prev) =>
          prev.map((c) => {
            if (c.id !== id) return c;
            if (c.type === 'switch') return { ...c, closed: !c.closed };
            if (c.type === 'rheostat') {
              const nextSlider = ((c.slider ?? 0.5) + 0.25) % 1.05;
              return { ...c, slider: Math.min(1, Number(nextSlider.toFixed(2))) };
            }
            return c;
          })
        );
      } else {
        setDigitalComponents((prev) =>
          prev.map((c) =>
            c.id === id && c.type === 'in_bit'
              ? { ...c, value: c.value === 1 ? 0 : 1 }
              : c
          )
        );
      }
    },
    [project.engine, resetTrialOnEdit]
  );

  const handleMoveComponent = useCallback(
    (id: string, gx: number, gy: number) => {
      resetTrialOnEdit();
      if (project.engine === 'analog') {
        setAnalogComponents((prev) =>
          prev.map((c) => (c.id === id ? { ...c, x: gx, y: gy } : c))
        );
      } else {
        setDigitalComponents((prev) =>
          prev.map((c) => (c.id === id ? { ...c, x: gx, y: gy } : c))
        );
      }
    },
    [project.engine, resetTrialOnEdit]
  );

  const handleAddWire = useCallback(
    (fromComp: string, fromPin: number, toComp: string, toPin: number) => {
      resetTrialOnEdit();
      const wireId = `mw_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const addFn = (prev: CircuitWire[]) => {
        const exists = prev.some(
          (w) =>
            (w.fromComp === fromComp &&
              w.fromPin === fromPin &&
              w.toComp === toComp &&
              w.toPin === toPin) ||
            (w.fromComp === toComp &&
              w.fromPin === toPin &&
              w.toComp === fromComp &&
              w.toPin === fromPin)
        );
        return exists
          ? prev
          : [...prev, { id: wireId, fromComp, fromPin, toComp, toPin }];
      };
      if (project.engine === 'analog') setAnalogWires(addFn);
      else setDigitalWires(addFn);
    },
    [project.engine, resetTrialOnEdit]
  );

  const handleDeleteWire = useCallback(
    (wireId: string) => {
      resetTrialOnEdit();
      if (project.engine === 'analog') {
        setAnalogWires((prev) => prev.filter((w) => w.id !== wireId));
      } else {
        setDigitalWires((prev) => prev.filter((w) => w.id !== wireId));
      }
    },
    [project.engine, resetTrialOnEdit]
  );

  const handleDeleteComponent = useCallback(
    (compId: string) => {
      resetTrialOnEdit();
      if (project.engine === 'analog') {
        setAnalogComponents((prev) =>
          prev.filter((c) => c.id !== compId || c.locked)
        );
        setAnalogWires((prev) =>
          prev.filter((w) => w.fromComp !== compId && w.toComp !== compId)
        );
      } else {
        setDigitalComponents((prev) =>
          prev.filter((c) => c.id !== compId || c.locked)
        );
        setDigitalWires((prev) =>
          prev.filter((w) => w.fromComp !== compId && w.toComp !== compId)
        );
      }
      if (selectedId === compId) setSelectedId(null);
    },
    [project.engine, resetTrialOnEdit, selectedId]
  );

  const handlePlaceComponent = useCallback(
    (gx: number, gy: number) => {
      if (!placingType) return;
      resetTrialOnEdit();
      const id = `mp_${Date.now().toString(36)}`;
      if (project.engine === 'analog') {
        const type = placingType as AnalogComponentType;
        const newComp: AnalogComponent = {
          id,
          type,
          x: gx,
          y: gy,
          resistance: type === 'resistor' ? 10 : undefined,
          maxResistance: type === 'rheostat' ? 24 : undefined,
          slider: type === 'rheostat' ? 0.5 : undefined,
          closed: type === 'switch' ? true : undefined,
          capacitance: type === 'capacitor' ? 0.005 : undefined,
          label: ANALOG_PART_NAMES[type][lang],
        };
        setAnalogComponents((prev) => [...prev, newComp]);
        setSelectedId(id);
      } else {
        const type = placingType as DigitalGateType;
        const newComp: DigitalComponent = {
          id,
          type,
          x: gx,
          y: gy,
          label: DIGITAL_PART_NAMES[type],
        };
        setDigitalComponents((prev) => [...prev, newComp]);
        setSelectedId(id);
      }
      soundFx.playCadSnap();
    },
    [placingType, project.engine, lang, resetTrialOnEdit]
  );

  const selectedAnalog =
    project.engine === 'analog'
      ? analogComponents.find((c) => c.id === selectedId) ?? null
      : null;

  // Dynamic wave statuses displayed in the right deck as playback advances
  const liveWaveCards = useMemo(() => {
    return project.waves.map((w) => {
      if (!trialSummary || playIndex < 0) {
        return {
          wave: w,
          status: 'pending' as const,
          detail: w.subtitle[lang],
        };
      }
      const curWave = activeSnapshot?.waveIndex ?? 1;
      const stored = trialSummary.waveOutcomes[w.index - 1];
      if (isRunning) {
        if (w.index < curWave) {
          return {
            wave: w,
            status: 'passed' as const,
            detail: lang === 'zh' ? stored.detailZh : stored.detailEn,
          };
        }
        if (w.index === curWave) {
          return {
            wave: w,
            status: activeSnapshot?.failed ? ('failed' as const) : ('running' as const),
            detail: activeSnapshot?.failed
              ? (lang === 'zh' ? activeSnapshot.failReasonZh : activeSnapshot.failReasonEn) ??
                w.subtitle[lang]
              : lang === 'zh'
                ? '正在实时压力测试中...'
                : 'Running live physical stress...',
          };
        }
        return { wave: w, status: 'pending' as const, detail: w.subtitle[lang] };
      }
      return {
        wave: w,
        status: stored.status,
        detail: lang === 'zh' ? stored.detailZh : stored.detailEn,
      };
    });
  }, [project.waves, trialSummary, playIndex, activeSnapshot, isRunning, lang]);

  return (
    <div
      data-testid="mega-projects-view"
      className="h-screen w-screen flex flex-col overflow-hidden bg-[#0c131a] text-[#f3efe6]"
    >
      {/* ==================== TOP COMPACT BAR ==================== */}
      <header className="h-14 shrink-0 px-2.5 sm:px-4 flex items-center justify-between gap-2 sm:gap-3 bg-[#121c26] border-b border-[#233241] overflow-hidden">
        {/* Zone 1: Back + Project Switcher */}
        <div className="flex items-center gap-2 min-w-0 flex-1 lg:flex-initial">
          <button
            type="button"
            onClick={() => {
              stopPlayback();
              onExit();
            }}
            data-testid="mega-back-button"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#cbd5e1] hover:text-white bg-[#1a2633] hover:bg-[#233344] border border-[#2d3f52] rounded-md cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{lang === 'zh' ? '返回' : 'Back'}</span>
          </button>

          <div className="flex items-center gap-0.5 p-1 bg-[#0b1218] border border-[#1e2d3b] rounded-lg overflow-x-auto min-w-0">
            {MEGA_PROJECTS.map((mp) => {
              const active = mp.id === project.id;
              const rec = records[mp.id];
              const stars = rec?.bestStars ?? 0;
              const shortLabel =
                mp.id === 'mega-lighthouse'
                  ? lang === 'zh'
                    ? '灯塔'
                    : 'Light'
                  : mp.id === 'mega-railway'
                    ? lang === 'zh'
                      ? '铁路'
                      : 'Rail'
                    : mp.id === 'mega-hospital'
                      ? lang === 'zh'
                        ? 'ICU'
                        : 'ICU'
                      : mp.id === 'mega-reactor'
                        ? lang === 'zh'
                          ? '核电'
                          : 'Core'
                        : mp.id === 'mega-datagrid'
                          ? lang === 'zh'
                            ? '微电网'
                            : 'ALU'
                          : lang === 'zh'
                            ? '火星车'
                            : 'Rover';
              const tabTestId = `mega-tab-${mp.id.replace('mega-', '')}`;
              return (
                <button
                  key={mp.id}
                  type="button"
                  data-testid={tabTestId}
                  onClick={() => loadProject(mp.id)}
                  className={`inline-flex items-center gap-1 px-2 sm:px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#e0a84b] text-[#0e151b]'
                      : 'text-[#94a3b8] hover:text-[#faf6ee]'
                  }`}
                >
                  {mp.id === 'mega-lighthouse' ? (
                    <Zap className="w-3.5 h-3.5 shrink-0" />
                  ) : mp.id === 'mega-railway' ? (
                    <TrainFront className="w-3.5 h-3.5 shrink-0" />
                  ) : mp.id === 'mega-hospital' ? (
                    <HeartPulse className="w-3.5 h-3.5 shrink-0" />
                  ) : mp.id === 'mega-reactor' ? (
                    <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                  ) : mp.id === 'mega-datagrid' ? (
                    <Cpu className="w-3.5 h-3.5 shrink-0" />
                  ) : (
                    <Rocket className="w-3.5 h-3.5 shrink-0" />
                  )}
                  <span>{shortLabel}</span>
                  {stars > 0 && (
                    <span className="font-mono text-[10px]">
                      {'★'.repeat(stars)}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Zone 2: Clean metadata + Handbook + Clickable Chief Engineer Dossier trigger */}
        <div className="flex items-center gap-1.5 sm:gap-2 text-xs text-[#94a3b8] font-mono tabular-nums whitespace-nowrap shrink-0">
          <span className="hidden xl:inline">
            {project.engine === 'analog'
              ? lang === 'zh'
                ? `造价 ¥${buildCost}`
                : `Cost ¥${buildCost}`
              : project.engine === 'cpu'
                ? lang === 'zh'
                  ? `指令 ${buildCost} 条`
                  : `Code ${buildCost}`
                : lang === 'zh'
                  ? `元件 ${buildCost} 颗`
                  : `Gates ${buildCost}`}
          </span>
          <span className="hidden xl:inline" aria-hidden="true">·</span>
          <span className="hidden xl:inline text-[#fbbf24]">
            {project.engine === 'analog'
              ? lang === 'zh'
                ? `金星 ≤ ¥${project.goldBudget}`
                : `Gold ≤ ¥${project.goldBudget}`
              : project.engine === 'cpu'
                ? lang === 'zh'
                  ? `金星 ≤ ${project.goldBudget} 条`
                  : `Gold ≤ ${project.goldBudget}`
                : lang === 'zh'
                  ? `金星 ≤ ${project.goldBudget} 颗`
                  : `Gold ≤ ${project.goldBudget}`}
          </span>
          <span className="hidden xl:inline" aria-hidden="true">·</span>
          <button
            type="button"
            data-testid="mega-open-handbook"
            onClick={() => setShowHandbook(true)}
            title={lang === 'zh' ? '第一性原理 9 卡手册与一页纸拆题器' : 'First Principles 9-Card Manual & Deconstructor'}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[#162432] hover:bg-[#1e3245] border border-[#38bdf8]/40 text-[#7dd3fc] hover:text-white cursor-pointer transition-colors"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span className="hidden md:inline font-sans font-semibold">
              {lang === 'zh' ? '手册' : 'Manual'}
            </span>
          </button>
          <button
            type="button"
            data-testid="mega-open-mastery"
            onClick={() => setShowMastery(true)}
            title={lang === 'zh' ? '查看 6 大战役总工程师档案与毕业勋章' : 'Open Chief Engineer Campaign Dossier'}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[#16232f] hover:bg-[#1e3142] border border-[#2d4458] text-[#86efac] hover:text-[#bbf7d0] cursor-pointer transition-colors"
          >
            <Award className="w-3.5 h-3.5 text-[#fbbf24]" />
            <span data-testid="mega-total-stars">{totalCampaignStars}/18★</span>
          </button>
        </div>

        {/* Zone 3: Speed + Mobile Brief Drawer + Reset + Primary CTA */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setFastSpeed((f) => !f)}
            data-testid="mega-speed-toggle"
            className={`hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-mono font-semibold rounded-md border cursor-pointer whitespace-nowrap ${
              fastSpeed
                ? 'bg-[#17314a] border-[#38bdf8] text-[#7dd3fc]'
                : 'bg-[#1a2633] border-[#2c3e50] text-[#94a3b8] hover:text-white'
            }`}
          >
            <FastForward className="w-3.5 h-3.5" />
            <span>{fastSpeed ? '2×' : '1×'}</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileBriefOpen((v) => !v)}
            data-testid="mega-mobile-brief-toggle"
            aria-label={lang === 'zh' ? '打开任务与波次面板' : 'Toggle Mission & Waves Panel'}
            className="lg:hidden inline-flex items-center gap-1 px-2 py-1.5 text-xs font-semibold bg-[#1a2633] hover:bg-[#233344] text-[#e0a84b] border border-[#e0a84b]/45 rounded-md cursor-pointer whitespace-nowrap"
          >
            <PanelRightOpen className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{lang === 'zh' ? '任务' : 'Brief'}</span>
          </button>

          <button
            type="button"
            onClick={() => loadProject(project.id)}
            aria-label={lang === 'zh' ? '重置大关电路' : 'Reset Project Circuit'}
            className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-[#1a2633] hover:bg-[#233344] text-[#cbd5e1] border border-[#2c3e50] rounded-md cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden md:inline">{lang === 'zh' ? '重置' : 'Reset'}</span>
          </button>

          <button
            type="button"
            onClick={handleRunTrial}
            data-testid="mega-run-trial"
            className={`inline-flex items-center gap-1.5 px-3 sm:px-4 py-1.5 text-xs font-bold rounded-md shadow cursor-pointer whitespace-nowrap transition-colors ${
              isRunning
                ? 'bg-[#dc2626] hover:bg-[#ef4444] text-white'
                : 'bg-[#22c55e] hover:bg-[#16a34a] text-[#06180d]'
            }`}
          >
            {isRunning ? (
              <>
                <Square className="w-3.5 h-3.5 fill-current" />
                <span>{lang === 'zh' ? '停止' : 'Stop'}</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" />
                <span className="sm:hidden">{lang === 'zh' ? '试运行' : 'Run'}</span>
                <span className="hidden sm:inline">
                  {lang === 'zh' ? '通电试运行（4 波）' : 'Run 4-Wave Trial'}
                </span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* ==================== MAIN SPLIT WORKBENCH ==================== */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        {/* LEFT COLUMN: LIVING WORLD SCENE + REAL CIRCUIT WORKBENCH + PART PALETTE */}
        <div className="flex-1 flex flex-col min-w-0 min-h-0 p-3 gap-2.5">
          {/* Top 34%: Living Animated Physical World */}
          <div className="h-[34%] min-h-[180px] max-h-[255px] shrink-0">
            <MegaWorldScene
              projectId={project.id}
              lang={lang}
              snapshot={activeSnapshot}
              liveIdleMainBrightness={idleMainLamp?.brightness ?? 0}
              liveIdleAuxBrightness={idleAuxLamp?.brightness ?? 0}
              liveIdlePowerW={analogSim?.totalPower ?? 0}
              liveIdleGateClosed={idleGateVal === 1}
              liveIdleCarGreen={idleGoVal === 1}
              liveIdleSensors={idleSensors}
              liveIdleReactor={idleReactor}
              liveIdleDataGrid={idleDataGrid}
              liveIdleRover={idleRover}
              isRunning={isRunning}
            />
          </div>

          {/* Live Physics Formula & CPU Semantic X-Ray Strip */}
          <div
            data-testid="mega-live-xray"
            data-status={liveXRay.status}
            className={`shrink-0 px-3 py-2 rounded-lg border transition-colors ${
              liveXRay.status === 'danger'
                ? 'bg-[#251015] border-[#ef4444]/65 text-[#fecaca]'
                : liveXRay.status === 'warn'
                  ? 'bg-[#241b0c] border-[#f59e0b]/55 text-[#fde68a]'
                  : 'bg-[#0e1b26] border-[#264159] text-[#dbeafe]'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5">
              <span
                className={`inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wide ${
                  liveXRay.status === 'danger'
                    ? 'text-[#f87171]'
                    : liveXRay.status === 'warn'
                      ? 'text-[#fbbf24]'
                      : 'text-[#38bdf8]'
                }`}
              >
                <Activity className="w-3.5 h-3.5 shrink-0" />
                <span>{liveXRay.badge[lang]}</span>
              </span>
              <span className="font-mono text-[11px] tabular-nums opacity-95 truncate">
                {liveXRay.formula[lang]}
              </span>
            </div>
            <p className="text-[11px] mt-0.5 leading-snug opacity-90">
              {liveXRay.explanation[lang]}
            </p>
          </div>

          {/* Middle: Real Interactive MNA / Digital Canvas OR ARC-8 Assembly Workbench */}
          {project.engine === 'cpu' ? (
            <div className="flex-1 min-h-0 grid grid-cols-12 gap-2.5">
              {/* Assembly Code Editor */}
              <div className="col-span-8 flex flex-col min-h-0 rounded-lg border border-[#3a281e] bg-[#0e141c] overflow-hidden">
                <div className="shrink-0 px-3 py-2 flex items-center justify-between bg-[#151e28] border-b border-[#253342] text-xs">
                  <span className="font-mono font-bold text-[#e8b04b]">
                    ARC-8 ASSEMBLY · ROVER_NAV.ASM
                  </span>
                  <span
                    className={`font-mono text-[11px] font-semibold ${
                      (cpuCompile?.errors.length ?? 0) > 0
                        ? 'text-[#f87171]'
                        : 'text-[#4ade80]'
                    }`}
                  >
                    {(cpuCompile?.errors.length ?? 0) > 0
                      ? lang === 'zh'
                        ? `语法错误（第 ${cpuCompile?.errors[0].line} 行）`
                        : `Syntax Error (L${cpuCompile?.errors[0].line})`
                      : lang === 'zh'
                        ? `编译就绪 · ${cpuCompile?.instructions.length ?? 0} 条机器码`
                        : `Assembled · ${cpuCompile?.instructions.length ?? 0} instr`}
                  </span>
                </div>
                <textarea
                  data-testid="mega-cpu-editor"
                  aria-label={lang === 'zh' ? 'ARC-8 火星车汇编代码编辑器' : 'ARC-8 Mars Rover Assembly Editor'}
                  value={cpuCode}
                  onChange={(e) => {
                    resetTrialOnEdit();
                    setRoverDebugState(null);
                    setCpuCode(e.target.value);
                  }}
                  spellCheck={false}
                  className="flex-1 w-full p-3.5 bg-[#0b1118] text-[#e2e8f0] font-mono text-xs leading-6 resize-none focus:outline-none"
                />
                {(cpuCompile?.errors.length ?? 0) > 0 && (
                  <div className="shrink-0 px-3 py-1.5 bg-[#2a1215] border-t border-[#ef4444]/40 text-[11px] font-mono text-[#fca5a5]">
                    L{cpuCompile?.errors[0].line}: {cpuCompile?.errors[0].message}
                  </div>
                )}
              </div>

              {/* Live Compiled ROM Machine-Code Disassembly */}
              <div className="col-span-4 flex flex-col min-h-0 rounded-lg border border-[#243444] bg-[#0e151d] overflow-hidden">
                <div className="shrink-0 px-3 py-2 flex items-center justify-between bg-[#151e28] border-b border-[#253342] text-xs">
                  <span className="font-mono font-bold text-[#38bdf8]">
                    ROM 8-BIT MACHINE CODE
                  </span>
                  <span
                    data-testid="rover-rom-pc"
                    className="font-mono text-[11px] text-[#fde68a]"
                  >
                    PC={activeSnapshot?.roverPc ?? roverDebugState?.pc ?? 0} · T=
                    {activeSnapshot?.roverTicks ?? roverDebugState?.ticks ?? 0}
                  </span>
                </div>
                <div className="flex-1 overflow-y-auto p-2 space-y-1 font-mono text-[11px]">
                  {(cpuCompile?.instructions ?? []).map((inst) => {
                    const livePc =
                      activeSnapshot?.roverPc ?? roverDebugState?.pc;
                    const activePc = livePc !== undefined && livePc === inst.address;
                    return (
                      <div
                        key={inst.address}
                        className={`flex items-center justify-between px-2 py-1 rounded ${
                          activePc
                            ? 'bg-[#2a2110] text-[#fde68a] border border-[#e0a84b]/60'
                            : 'text-[#94a3b8] bg-[#0b1117]'
                        }`}
                      >
                        <span>
                          <span className="text-[#64748b] mr-2">
                            {String(inst.address).padStart(2, '0')}
                          </span>
                          <span className="text-[#e2e8f0]">{inst.raw}</span>
                        </span>
                        <span className="text-[10px] text-[#38bdf8]">
                          {inst.opcode.toString(2).padStart(8, '0')}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex-1 min-h-0 rounded-lg border border-[#243444] overflow-hidden relative bg-[#111921]">
              <CircuitCanvas
                engine={project.engine}
                era={project.engine === 'analog' ? 'breadboard' : 'pcb'}
                analogComponents={displayedAnalogComponents}
                analogWires={analogWires}
                analogSim={analogSim}
                digitalComponents={displayedDigitalComponents}
                digitalWires={digitalWires}
                digitalSim={digitalSim}
                selectedId={selectedId}
                placingType={placingType}
                deleteMode={deleteMode}
                onSelectComponent={setSelectedId}
                onToggleInteractive={handleToggleInteractive}
                onMoveComponent={handleMoveComponent}
                onAddWire={handleAddWire}
                onDeleteWire={handleDeleteWire}
                onDeleteComponent={handleDeleteComponent}
                onPlaceComponent={handlePlaceComponent}
              />
            </div>
          )}

          {/* Bottom Compact Tool & Component Palette Bar */}
          {project.engine === 'cpu' ? (
            <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[#121c26] border border-[#223242] text-[11px] font-mono text-[#cbd5e1]">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[#94a3b8] mr-0.5">
                  {lang === 'zh' ? '单步调试地图:' : 'Debug Crater:'}
                </span>
                {([1, 2, 3, 4] as const).map((wIdx) => (
                  <button
                    key={wIdx}
                    type="button"
                    data-testid={`rover-crater-${wIdx}`}
                    disabled={isRunning}
                    onClick={() => {
                      setTrialSummary(null);
                      setPlayIndex(-1);
                      setRoverPreviewWave(wIdx);
                      setRoverDebugState(null);
                    }}
                    className={`px-2 py-1 rounded border cursor-pointer transition-colors ${
                      roverPreviewWave === wIdx
                        ? 'bg-[#e0a84b] text-[#0e151b] border-[#e0a84b] font-bold'
                        : 'bg-[#182430] text-[#cbd5e1] border-[#2a3b4c] hover:text-white'
                    }`}
                  >
                    {lang === 'zh' ? `陨坑${wIdx}` : `W${wIdx}`}
                  </button>
                ))}

                <div className="w-px h-4 bg-[#263747] mx-1" />

                <button
                  type="button"
                  data-testid="rover-step-cpu"
                  disabled={
                    isRunning ||
                    (cpuCompile?.errors.length ?? 0) > 0 ||
                    (cpuCompile?.instructions.length ?? 0) === 0
                  }
                  onClick={handleStepRoverCpu}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded border bg-[#162d3d] hover:bg-[#1e3e54] border-[#38bdf8]/70 text-[#7dd3fc] font-semibold cursor-pointer disabled:opacity-40"
                >
                  <StepForward className="w-3.5 h-3.5" />
                  <span>{lang === 'zh' ? '单步 CPU' : 'Step CPU'}</span>
                </button>

                <button
                  type="button"
                  data-testid="rover-reset-cpu"
                  disabled={isRunning || !roverDebugState}
                  onClick={handleResetRoverCpu}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded border bg-[#182430] hover:bg-[#223344] border-[#2a3b4c] text-[#cbd5e1] cursor-pointer disabled:opacity-40"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>{lang === 'zh' ? '复位' : 'Zero'}</span>
                </button>
              </div>

              <div className="text-[#94a3b8]">
                {lang === 'zh'
                  ? 'IN: 0空 1墙 2信标 · OUT: 0左转 1前进 2右转'
                  : 'IN: 0=Open 1=Wall 2=Exit · OUT: 0=L 1=Fwd 2=R'}
              </div>
            </div>
          ) : (
            <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[#121c26] border border-[#223242]">
              <div className="flex items-center gap-1.5 flex-wrap">
                <button
                  type="button"
                  onClick={() => {
                    setPlacingType(null);
                    setDeleteMode(false);
                  }}
                  className={`px-2.5 py-1 text-xs font-semibold rounded border cursor-pointer whitespace-nowrap ${
                    !placingType && !deleteMode
                      ? 'bg-[#e0a84b] text-[#0e151b] border-[#e0a84b]'
                      : 'bg-[#182430] text-[#cbd5e1] border-[#2a3b4c] hover:text-white'
                  }`}
                >
                  {lang === 'zh' ? '连线 / 拖动' : 'Wire / Move'}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setPlacingType(null);
                    setDeleteMode((d) => !d);
                  }}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded border cursor-pointer whitespace-nowrap ${
                    deleteMode
                      ? 'bg-[#dc2626] text-white border-[#ef4444]'
                      : 'bg-[#182430] text-[#cbd5e1] border-[#2a3b4c] hover:text-white'
                  }`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{lang === 'zh' ? '拆除' : 'Delete'}</span>
                </button>

                <div className="w-px h-4 bg-[#263747] mx-1" />

                {project.engine === 'analog'
                  ? (project.allowedAnalog ?? []).map((type) => {
                      const active = placingType === type;
                      const unitCost = project.partCosts[type] ?? 15;
                      return (
                        <button
                          key={type}
                          type="button"
                          onClick={() => {
                            setDeleteMode(false);
                            setPlacingType(active ? null : type);
                          }}
                          className={`px-2.5 py-1 text-xs font-medium rounded border cursor-pointer whitespace-nowrap transition-colors ${
                            active
                              ? 'bg-[#38bdf8] text-[#091118] border-[#38bdf8] font-bold'
                              : 'bg-[#16222e] text-[#e2e8f0] border-[#2a3c4e] hover:border-[#38bdf8]'
                          }`}
                        >
                          + {ANALOG_PART_NAMES[type][lang]}{' '}
                          <span className="font-mono text-[10px] opacity-80">
                            ¥{unitCost}
                          </span>
                        </button>
                      );
                    })
                  : (project.allowedDigital ?? []).map((type) => {
                      const active = placingType === type;
                      return (
                        <button
                          key={type}
                          type="button"
                          onClick={() => {
                            setDeleteMode(false);
                            setPlacingType(active ? null : type);
                          }}
                          className={`px-2.5 py-1 text-xs font-mono font-semibold rounded border cursor-pointer whitespace-nowrap transition-colors ${
                            active
                              ? 'bg-[#22c55e] text-[#051a0d] border-[#22c55e]'
                              : 'bg-[#16222e] text-[#e2e8f0] border-[#2a3c4e] hover:border-[#22c55e]'
                          }`}
                        >
                          + {DIGITAL_PART_NAMES[type]}
                        </button>
                      );
                    })}

                {project.id === 'mega-reactor' && (
                  <button
                    type="button"
                    onClick={handleStepClock}
                    data-testid="mega-step-clock"
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded border bg-[#2c194a] hover:bg-[#3b2163] text-[#e9d5ff] border-[#7e22ce]/70 cursor-pointer whitespace-nowrap ml-1"
                  >
                    <Clock className="w-3.5 h-3.5" />
                    <span>{lang === 'zh' ? '单步时钟' : 'Step CLK'}</span>
                  </button>
                )}
              </div>

              <div className="text-[11px] text-[#94a3b8] hidden md:block">
                {project.engine === 'analog'
                  ? lang === 'zh'
                    ? '拖拽引脚连线 · 右键剪线 · 点击电阻可精细调阻值'
                    : 'Drag pins to wire · Right-click wire to cut · Click resistor to tune Ω'
                  : project.id === 'mega-reactor'
                    ? lang === 'zh'
                      ? '拖拽引脚连线 · 点击 OVER/ACK + 单步时钟可手动测自锁'
                      : 'Drag pins to wire · Click OVER/ACK + Step CLK to test latch'
                    : project.id === 'mega-datagrid'
                      ? lang === 'zh'
                        ? '拖拽引脚连线 · 点击 A0/A1/B0/B1 手动验算二进制加法与进位'
                        : 'Drag pins to wire · Click A0/A1/B0/B1 to test binary addition'
                      : lang === 'zh'
                        ? '拖拽引脚连线 · 右键剪线 · 点击 W/E/M 可手动切换传感器测试'
                        : 'Drag pins to wire · Right-click wire to cut · Click W/E/M to toggle sensors'}
              </div>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: ENGINEERING BRIEF, 4-WAVE TRACKER, TUNER & HINTS (Drawer on <lg) */}
        <aside
          data-testid="mega-brief-panel"
          className={`${
            mobileBriefOpen
              ? 'fixed inset-y-14 right-0 z-40 w-[min(92vw,360px)] shadow-2xl block'
              : 'hidden'
          } lg:static lg:block lg:w-[360px] shrink-0 bg-[#101821] border-l border-[#22313f] overflow-y-auto p-4 space-y-4`}
        >
          {mobileBriefOpen && (
            <div className="lg:hidden flex items-center justify-between pb-2 border-b border-[#22313f]">
              <span className="text-xs font-bold text-[#e0a84b]">
                {lang === 'zh' ? '工程任务与 4 波工况' : 'Engineering Brief & Waves'}
              </span>
              <button
                type="button"
                onClick={() => setMobileBriefOpen(false)}
                aria-label={lang === 'zh' ? '关闭任务面板' : 'Close Brief Panel'}
                className="p-1 rounded text-[#94a3b8] hover:text-white bg-[#1a2633] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}
          {/* Mission True Goal */}
          <section className="space-y-2">
            <div className="flex items-center justify-between gap-2 text-xs text-[#94a3b8]">
              <span className="font-mono font-bold text-[#e0a84b]">
                {project.code}
              </span>
              <span>
                {project.engine === 'analog'
                  ? lang === 'zh'
                    ? `造价 ¥${buildCost} / 金星 ≤ ¥${project.goldBudget}`
                    : `¥${buildCost} / Gold ≤ ¥${project.goldBudget}`
                  : project.engine === 'cpu'
                    ? lang === 'zh'
                      ? `汇编 ${buildCost} 条 / 金星 ≤ ${project.goldBudget} 条`
                      : `${buildCost} instr / Gold ≤ ${project.goldBudget}`
                    : lang === 'zh'
                      ? `已用 ${buildCost} 颗 / 金星 ≤ ${project.goldBudget} 颗`
                      : `${buildCost} parts / Gold ≤ ${project.goldBudget}`}
              </span>
            </div>
            <h2 className="text-base font-bold text-[#faf6ee]">
              {project.title[lang]}
            </h2>
            <p className="text-xs text-[#cbd5e1] leading-relaxed">
              {project.storyBrief[lang]}
            </p>
            <div className="p-3 rounded-lg bg-[#0b131b] border border-[#243647] text-xs text-[#e2e8f0] leading-relaxed">
              <div className="text-[11px] font-bold text-[#38bdf8] mb-1">
                {lang === 'zh' ? '工程真目标（墙上的孔）' : 'True Engineering Goal'}
              </div>
              {project.trueGoal[lang]}
            </div>
          </section>

          {/* Selected Analog Resistor / Component Tuner */}
          {selectedAnalog && !selectedAnalog.locked && (
            <section className="p-3 rounded-lg bg-[#152230] border border-[#38bdf8]/50 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#faf6ee]">
                  {lang === 'zh' ? '元件参数微调' : 'Part Tuning'} ·{' '}
                  {selectedAnalog.label ?? ANALOG_PART_NAMES[selectedAnalog.type][lang]}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      resetTrialOnEdit();
                      setAnalogComponents((prev) =>
                        prev.map((c) =>
                          c.id === selectedAnalog.id
                            ? { ...c, rotation: (((c.rotation ?? 0) + 90) % 360) as 0 | 90 | 180 | 270 }
                            : c
                        )
                      );
                    }}
                    aria-label={lang === 'zh' ? '旋转元件' : 'Rotate'}
                    className="p-1 text-[#94a3b8] hover:text-white bg-[#1e2d3b] rounded cursor-pointer"
                  >
                    <RotateCw className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteComponent(selectedAnalog.id)}
                    aria-label={lang === 'zh' ? '删除元件' : 'Delete'}
                    className="p-1 text-[#fca5a5] hover:text-white bg-[#3b1518] rounded cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {selectedAnalog.type === 'resistor' && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-[#94a3b8]">
                      {lang === 'zh' ? '阻值 R' : 'Resistance R'}
                    </span>
                    <strong className="text-[#fbbf24]">
                      {selectedAnalog.resistance ?? 10} Ω
                    </strong>
                  </div>
                  <input
                    type="range"
                    min={2}
                    max={30}
                    step={1}
                    value={selectedAnalog.resistance ?? 10}
                    onChange={(e) => {
                      resetTrialOnEdit();
                      const val = Number(e.target.value);
                      setAnalogComponents((prev) =>
                        prev.map((c) =>
                          c.id === selectedAnalog.id
                            ? { ...c, resistance: val, label: `${val}Ω` }
                            : c
                        )
                      );
                    }}
                    className="w-full accent-[#e0a84b]"
                  />
                  <div className="flex items-center gap-1.5">
                    {[6, 10, 12, 15, 20].map((v) => (
                      <button
                        key={v}
                        type="button"
                        onClick={() => {
                          resetTrialOnEdit();
                          setAnalogComponents((prev) =>
                            prev.map((c) =>
                              c.id === selectedAnalog.id
                                ? { ...c, resistance: v, label: `${v}Ω` }
                                : c
                            )
                          );
                        }}
                        className="flex-1 py-1 text-[11px] font-mono bg-[#0e1720] hover:bg-[#1c2b3a] border border-[#293c4e] rounded text-[#cbd5e1] cursor-pointer"
                      >
                        {v}Ω
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </section>
          )}

          {/* Structured Toyota 5-Why Root-Cause Failure Autopsy */}
          {failureAutopsy && (
            <section
              data-testid="mega-failure-autopsy"
              className="p-3 rounded-lg bg-[#241015] border border-[#ef4444]/70 space-y-2 text-xs"
            >
              <div className="flex items-center gap-1.5 font-bold text-[#fca5a5]">
                <AlertTriangle className="w-4 h-4 text-[#ef4444] shrink-0" />
                <span>
                  {lang === 'zh'
                    ? `第 ${failureAutopsy.waveIndex} 波事故物理解剖（第一性排障）`
                    : `Wave ${failureAutopsy.waveIndex} Root-Cause Autopsy`}
                </span>
              </div>
              <div className="space-y-1.5 text-[11px] leading-relaxed">
                <div className="p-2 rounded bg-[#180b0f] border border-[#ef4444]/30 text-[#fecaca]">
                  <span className="font-bold text-[#f87171] mr-1">
                    {lang === 'zh' ? '现象：' : 'Symptom: '}
                  </span>
                  {failureAutopsy.symptom[lang]}
                </div>
                <div className="p-2 rounded bg-[#1a130b] border border-[#f59e0b]/35 text-[#fde68a]">
                  <span className="font-bold text-[#fbbf24] mr-1">
                    {lang === 'zh' ? '物理根因：' : 'Root Cause: '}
                  </span>
                  {failureAutopsy.rootCause[lang]}
                </div>
                <div className="p-2 rounded bg-[#0c2218] border border-[#22c55e]/40 text-[#dcfce7]">
                  <span className="font-bold text-[#4ade80] mr-1">
                    {lang === 'zh' ? '第一性改法：' : 'Actionable Fix: '}
                  </span>
                  {failureAutopsy.firstPrinciplesFix[lang]}
                </div>
              </div>
            </section>
          )}

          {/* 4-Wave Real-Time Stress Trial Checklist */}
          <section className="space-y-2" data-testid="mega-wave-list">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-[#faf6ee] flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5 text-[#f59e0b]" />
                <span>
                  {lang === 'zh' ? '4 波实时动态工况验收' : '4-Wave Live Stress Trial'}
                </span>
              </h3>
              {activeSnapshot && (
                <span className="font-mono text-[11px] tabular-nums text-[#38bdf8]">
                  Tick {activeSnapshot.tick}/{activeSnapshot.totalTicks}
                </span>
              )}
            </div>

            <div className="space-y-2">
              {liveWaveCards.map(({ wave, status, detail }) => (
                <div
                  key={wave.id}
                  data-testid={`mega-wave-${wave.index}`}
                  data-status={status}
                  className={`p-2.5 rounded-lg border text-xs transition-colors ${
                    status === 'passed'
                      ? 'bg-[#0b2416] border-[#22c55e]/55 text-[#dcfce7]'
                      : status === 'failed'
                        ? 'bg-[#2a0f14] border-[#ef4444]/75 text-[#fecaca]'
                        : status === 'running'
                          ? 'bg-[#162738] border-[#38bdf8] text-[#e0f2fe]'
                          : 'bg-[#0d151e] border-[#1f2f3f] text-[#94a3b8]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 font-semibold">
                    <span>{wave.title[lang]}</span>
                    {status === 'passed' ? (
                      <CheckCircle2 className="w-4 h-4 text-[#4ade80] shrink-0" />
                    ) : status === 'failed' ? (
                      <XCircle className="w-4 h-4 text-[#f87171] shrink-0" />
                    ) : status === 'running' ? (
                      <span className="font-mono text-[10px] text-[#38bdf8]">RUN</span>
                    ) : (
                      <span className="font-mono text-[10px] text-[#64748b]">WAIT</span>
                    )}
                  </div>
                  <p className="text-[11px] mt-1 leading-relaxed opacity-90">
                    {detail}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* 3-Star Engineering Targets */}
          <section className="p-3 rounded-lg bg-[#0d151e] border border-[#223242] space-y-1.5 text-[11px] text-[#cbd5e1]">
            <div className="font-bold text-[#fbbf24] flex items-center gap-1.5">
              <Star className="w-3.5 h-3.5 fill-current" />
              <span>{lang === 'zh' ? '三星工程评级目标' : '3-Star Mastery Targets'}</span>
            </div>
            <div>{project.starRules.star1[lang]}</div>
            <div>{project.starRules.star2[lang]}</div>
            <div>{project.starRules.star3[lang]}</div>
          </section>

          {/* 3-Level Hint Ladder with Anti-Copy Protection */}
          <section className="pt-2 border-t border-[#22313f] space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#cbd5e1]">
                <HelpCircle className="w-3.5 h-3.5 text-[#e0a84b]" />
                <span>{lang === 'zh' ? '工程排障提示' : 'Engineering Hints'}</span>
              </span>
              <div className="flex items-center gap-1">
                {([1, 2, 3] as const).map((tier) => (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => setHintTier(hintTier === tier ? 0 : tier)}
                    className={`px-2 py-0.5 text-[11px] font-mono rounded cursor-pointer ${
                      hintTier === tier
                        ? 'bg-[#e0a84b] text-[#11161b] font-bold'
                        : 'bg-[#1a2530] text-[#94a3b8] hover:text-white'
                    }`}
                  >
                    L{tier}
                  </button>
                ))}
              </div>
            </div>

            {hintTier > 0 && (
              <div className="p-3 rounded-lg bg-[#16202a] border border-[#2a3b4c] space-y-2.5">
                <div className="text-xs font-bold text-[#e0a84b]">
                  {project.hints[hintTier - 1].title[lang]}
                </div>
                <p className="text-xs text-[#cbd5e1] leading-relaxed">
                  {project.hints[hintTier - 1].body[lang]}
                </p>

                {hintTier === 3 &&
                  (!hasAttemptedTrial && !bypassAntiCopy ? (
                    <div
                      data-testid="mega-anti-copy-lock"
                      className="p-2.5 rounded-lg bg-[#1d1508] border border-[#eab308]/45 space-y-1.5"
                    >
                      <div className="text-[11px] font-bold text-[#fbbf24] flex items-center gap-1">
                        <ShieldAlert className="w-3.5 h-3.5" />
                        <span>
                          {lang === 'zh'
                            ? '先跑 1 次试运行，再对照参考蓝图'
                            : 'Run 1 Live Trial Before Comparing Blueprint'}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#fde68a]/85 leading-relaxed">
                        {lang === 'zh'
                          ? '先点「通电试运行」亲眼看一遍旧电路在哪一波炸掉，解锁参考方案对照！'
                          : 'Hit Run 4-Wave Trial first to witness where the legacy board fails, then unlock blueprint comparison!'}
                      </p>
                      <button
                        type="button"
                        data-testid="mega-anti-copy-bypass"
                        onClick={() => setBypassAntiCopy(true)}
                        className="text-[11px] text-[#94a3b8] hover:text-[#fde68a] underline cursor-pointer"
                      >
                        {lang === 'zh' ? '跳过试运行直接对照' : 'Unlock reference anyway'}
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      data-testid="mega-load-solution"
                      onClick={handleLoadSolution}
                      className="w-full py-2 text-xs font-semibold bg-[#e0a84b] hover:bg-[#ebb75d] text-[#11161b] rounded cursor-pointer"
                    >
                      {lang === 'zh'
                        ? '对照并加载金星参考蓝图'
                        : 'Load Gold Reference Blueprint'}
                    </button>
                  ))}
              </div>
            )}
          </section>
        </aside>
      </div>

      {/* ==================== 3-STAR VICTORY & FEYNMAN DEBRIEF MODAL ==================== */}
      {showVictory && trialSummary?.passed && (
        <div
          data-testid="mega-victory-modal"
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 overflow-y-auto"
        >
          <div className="w-full max-w-xl bg-[#111a23] border border-[#22c55e]/60 rounded-xl shadow-2xl p-6 space-y-4 my-auto">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-xs font-mono font-bold text-[#4ade80]">
                  {project.code} ·{' '}
                  {lang === 'zh' ? '4 波动态压力验收全通！' : 'ALL 4 LIVE WAVES PASSED!'}
                </div>
                <h2 className="text-xl font-bold text-[#faf6ee] mt-1">
                  {project.title[lang]}
                </h2>
              </div>
              <div
                data-testid="mega-stars-display"
                className="flex items-center gap-1 text-[#fbbf24]"
              >
                {[1, 2, 3].map((s) => (
                  <Star
                    key={s}
                    className={`w-6 h-6 ${
                      s <= trialSummary.stars
                        ? 'fill-[#fbbf24] text-[#fbbf24]'
                        : 'text-[#334155]'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Key Engineering Audit Numbers */}
            <div className="grid grid-cols-3 gap-2.5 text-center font-mono tabular-nums">
              <div className="p-2.5 rounded-lg bg-[#0b131b] border border-[#223242]">
                <div className="text-[10px] text-[#94a3b8]">
                  {project.engine === 'analog'
                    ? lang === 'zh'
                      ? '改造造价'
                      : 'Build Cost'
                    : project.engine === 'cpu'
                      ? lang === 'zh'
                        ? '机器指令数'
                        : 'Instructions'
                      : lang === 'zh'
                        ? '逻辑元件数'
                        : 'Gate Count'}
                </div>
                <div className="text-base font-bold text-[#faf6ee] mt-0.5">
                  {project.engine === 'analog'
                    ? `¥${trialSummary.buildCost}`
                    : `${trialSummary.gateCount}`}
                </div>
              </div>

              <div className="p-2.5 rounded-lg bg-[#0b131b] border border-[#223242]">
                <div className="text-[10px] text-[#94a3b8]">
                  {project.engine === 'analog'
                    ? lang === 'zh'
                      ? '峰值温升'
                      : 'Peak Temp'
                    : project.engine === 'cpu'
                      ? lang === 'zh'
                        ? '自主穿越陨坑'
                        : 'Craters Cleared'
                      : project.id === 'mega-reactor' || project.id === 'mega-datagrid'
                        ? lang === 'zh'
                          ? '全工况验收'
                          : 'Verified Ticks'
                        : lang === 'zh'
                          ? '安全放行车辆'
                          : 'Cars Passed'}
                </div>
                <div className="text-base font-bold text-[#4ade80] mt-0.5">
                  {project.engine === 'analog'
                    ? `${trialSummary.peakTempC}°C`
                    : project.engine === 'cpu'
                      ? '4 / 4'
                      : project.id === 'mega-reactor' || project.id === 'mega-datagrid'
                        ? `${trialSummary.timeline.length}/${trialSummary.timeline.length}`
                        : `${trialSummary.timeline[trialSummary.timeline.length - 1]?.carsPassed ?? 0}`}
                </div>
              </div>

              <div className="p-2.5 rounded-lg bg-[#0b131b] border border-[#223242]">
                <div className="text-[10px] text-[#94a3b8]">
                  {lang === 'zh' ? '工程评级' : 'Rating'}
                </div>
                <div className="text-base font-bold text-[#fbbf24] mt-0.5 inline-flex items-center gap-1">
                  <Award className="w-4 h-4" />
                  <span>
                    {trialSummary.stars === 3
                      ? lang === 'zh'
                        ? '金星极简'
                        : 'Gold'
                      : trialSummary.stars === 2
                        ? lang === 'zh'
                          ? '银星达标'
                          : 'Silver'
                        : lang === 'zh'
                          ? '铜星通关'
                          : 'Bronze'}
                  </span>
                </div>
              </div>
            </div>

            {/* Interactive Feynman Engineering Debrief */}
            <div
              data-testid="mega-feynman-box"
              className="p-3.5 rounded-lg bg-[#0c1622] border border-[#2a4359] space-y-2.5"
            >
              <div className="text-xs font-bold text-[#7dd3fc]">
                {project.feynmanQuestion.prompt[lang]}
              </div>
              <div className="space-y-1.5">
                {project.feynmanQuestion.options.map((opt, idx) => {
                  const picked = feynmanPick === idx;
                  return (
                    <button
                      key={idx}
                      type="button"
                      data-kind={opt.kind}
                      onClick={() => {
                        setFeynmanPick(idx);
                        if (opt.kind === 'truth') {
                          const prev = records[project.id];
                          onSaveRecord(project.id, {
                            completed: true,
                            bestStars: Math.max(
                              prev?.bestStars ?? 0,
                              trialSummary.stars
                            ) as 0 | 1 | 2 | 3,
                            bestCost: prev
                              ? Math.min(prev.bestCost, trialSummary.buildCost)
                              : trialSummary.buildCost,
                            feynmanPassed: true,
                          });
                        }
                      }}
                      className={`w-full text-left px-3 py-2 rounded-md border text-xs leading-relaxed cursor-pointer transition-colors ${
                        picked
                          ? opt.kind === 'truth'
                            ? 'bg-[#0b2a19] border-[#22c55e] text-[#dcfce7]'
                            : 'bg-[#2c1d0a] border-[#f59e0b] text-[#fde68a]'
                          : 'bg-[#121e2b] border-[#25384b] text-[#cbd5e1] hover:border-[#38bdf8]'
                      }`}
                    >
                      <span className="font-mono font-bold mr-1.5">
                        {String.fromCharCode(65 + idx)}.
                      </span>
                      {opt.text[lang]}
                    </button>
                  );
                })}
              </div>
              {feynmanPick !== null && (
                <div
                  data-testid="mega-feynman-feedback"
                  className={`p-2.5 rounded text-xs leading-relaxed border ${
                    project.feynmanQuestion.options[feynmanPick].kind === 'truth'
                      ? 'bg-[#092316] border-[#22c55e]/50 text-[#86efac]'
                      : 'bg-[#27170a] border-[#f59e0b]/50 text-[#fde68a]'
                  }`}
                >
                  {project.feynmanQuestion.options[feynmanPick].feedback[lang]}
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
              <button
                type="button"
                data-testid="mega-victory-dossier"
                onClick={() => {
                  setShowVictory(false);
                  setShowMastery(true);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#1a2532] hover:bg-[#233344] text-[#fbbf24] border border-[#e0a84b]/45 rounded-md cursor-pointer"
              >
                <Award className="w-3.5 h-3.5" />
                <span>
                  {lang === 'zh'
                    ? `总师勋章档案 (${totalCampaignStars}/18★)`
                    : `Engineer Dossier (${totalCampaignStars}/18★)`}
                </span>
              </button>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowVictory(false)}
                  className="px-4 py-2 text-xs font-medium bg-[#1a2633] hover:bg-[#233344] text-[#e2e8f0] border border-[#2d3f52] rounded-md cursor-pointer"
                >
                  {lang === 'zh' ? '留在本关继续优化' : 'Keep Optimizing'}
                </button>
                {(() => {
                  const curIdx = MEGA_PROJECTS.findIndex((p) => p.id === project.id);
                  const nextProj = MEGA_PROJECTS[(curIdx + 1) % MEGA_PROJECTS.length];
                  return (
                    <button
                      type="button"
                      data-testid="mega-next-project"
                      onClick={() => loadProject(nextProj.id)}
                      className="px-5 py-2 text-xs font-bold bg-[#22c55e] hover:bg-[#16a34a] text-[#051a0d] rounded-md cursor-pointer"
                    >
                      {lang === 'zh'
                        ? `下一工程：${nextProj.title.zh} →`
                        : `Next: ${nextProj.title.en} →`}
                    </button>
                  );
                })()}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== CHIEF ENGINEER CAMPAIGN DOSSIER MODAL ==================== */}
      {showMastery && (
        <MegaMasteryModal
          lang={lang}
          currentProjectId={project.id}
          records={records}
          mastery={campaignMastery}
          onSelectProject={(id) => loadProject(id)}
          onClose={() => setShowMastery(false)}
        />
      )}

      {/* ==================== FIRST PRINCIPLES 9-CARD HANDBOOK MODAL ==================== */}
      {showHandbook && (
        <FirstPrinciplesHandbookModal
          lang={lang}
          onJumpMegaProject={(id) => loadProject(id)}
          onClose={() => setShowHandbook(false)}
        />
      )}
    </div>
  );
}
