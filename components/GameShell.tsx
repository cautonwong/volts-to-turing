'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import type { BootIntent } from './AppEntry';
import {
  ALL_1000_CAMPAIGN_LEVELS,
  CHAPTERS,
  CHESTERTON_FENCE_LEVELS,
  getLevelById,
} from '@/lib/data/levels';
import { ELECTRIC_DISTRICTS } from '@/lib/data/electricKingdomCatalog';
import { calculateMasteryGrade } from '@/lib/data/masteryCurriculum';
import { getStoryScene } from '@/lib/data/story';
import {
  createTransientState,
  solveAnalogCircuit,
} from '@/lib/sim/mnaSolver';
import { evaluateDigitalCircuit } from '@/lib/sim/digitalSolver';
import { LevelVerificationOutcome, verifyLevel } from '@/lib/sim/levelChecker';
import { soundFx } from '@/lib/sim/soundFx';
import {
  AnalogComponent,
  AnalogComponentType,
  CircuitBlueprintPayload,
  CircuitWire,
  CustomIcDef,
  DigitalComponent,
  DigitalGateType,
  Lang,
  LevelScoreRecord,
  MasteryGrade,
  MicroLabState,
  ParametricLabPhase,
  ParametricLabState,
} from '@/lib/sim/types';
import ChunkRecovery from './ChunkRecovery';
import TitleScreen from './TitleScreen';
import OscilloscopePanel from './OscilloscopePanel';
import {
  AbstractionLeapModal,
  CmosXRayModal,
  CodexModal,
  GrandFinaleModal,
  PauseModal,
  StoryCutsceneModal,
  TechTreeModal,
  VictoryModal,
} from './GameModals';

const CircuitCanvas = dynamic(() => import('./CircuitCanvas'), { ssr: false });
const AssemblyIdeView = dynamic(() => import('./AssemblyIdeView'), { ssr: false });
const MicroPhysicsCanvas = dynamic(() => import('./MicroPhysicsCanvas'), { ssr: false });
const ParametricLabCanvas = dynamic(() => import('./ParametricLabCanvas'), { ssr: false });
const ElectricityAtlasModal = dynamic(
  () => import('./ElectricityAtlasModal').then((m) => m.ElectricityAtlasModal),
  { ssr: false }
);
const ElectricKingdomModal = dynamic(
  () => import('./ElectricKingdomModal').then((m) => m.ElectricKingdomModal),
  { ssr: false }
);
const CustomIcPackagerModal = dynamic(
  () => import('./EngineeringModals').then((m) => m.CustomIcPackagerModal),
  { ssr: false }
);
const BlueprintShareModal = dynamic(
  () => import('./EngineeringModals').then((m) => m.BlueprintShareModal),
  { ssr: false }
);
const MegaProjectsView = dynamic(
  () => import('./MegaProjectsView').then((m) => m.MegaProjectsView),
  { ssr: false }
);
const FirstPrinciplesHandbookModal = dynamic(
  () =>
    import('./FirstPrinciplesHandbookModal').then(
      (m) => m.FirstPrinciplesHandbookModal
    ),
  { ssr: false }
);
import type { MegaProjectId, MegaProjectRecord } from '@/lib/sim/megaProjects';
import {
  Activity,
  BookOpen,
  CheckCircle2,
  ClipboardPaste,
  Clock,
  Copy,
  Cpu,
  Eye,
  Flame,
  Globe,
  HelpCircle,
  Map as MapIcon,
  MessageSquareText,
  Network,
  Pause,
  Play,
  Redo2,
  RotateCcw,
  RotateCw,
  Share2,
  Square,
  Trash2,
  Undo2,
  Volume2,
  VolumeX,
  AlertTriangle,
  Sliders,
  Zap,
} from 'lucide-react';

const STORAGE_KEY = 'volts_to_turing_save_v1';

const ANALOG_LABELS: Record<AnalogComponentType, { zh: string; en: string }> = {
  battery: { zh: '电源', en: 'Battery' },
  gnd: { zh: '接地', en: 'GND' },
  resistor: { zh: '电阻', en: 'Resistor' },
  rheostat: { zh: '滑变', en: 'Rheostat' },
  bulb: { zh: '灯泡', en: 'Bulb' },
  switch: { zh: '开关', en: 'Switch' },
  spdt: { zh: '双控开关', en: 'SPDT' },
  ammeter: { zh: '电流表', en: 'Ammeter' },
  voltmeter: { zh: '电压表', en: 'Voltmeter' },
  capacitor: { zh: '电容', en: 'Capacitor' },
  diode: { zh: '二极管', en: 'Diode' },
  relay: { zh: '继电器', en: 'Relay' },
  nmos: { zh: 'NMOS', en: 'NMOS' },
  pmos: { zh: 'PMOS', en: 'PMOS' },
  probe_in: { zh: '输入探针', en: 'In Probe' },
  probe_out: { zh: '输出探针', en: 'Out Probe' },
};

const DIGITAL_LABELS: Record<DigitalGateType, { zh: string; en: string }> = {
  in_bit: { zh: '输入位', en: 'IN' },
  out_bit: { zh: '输出灯', en: 'OUT' },
  nand: { zh: '与非门', en: 'NAND' },
  not: { zh: '非门', en: 'NOT' },
  and: { zh: '与门', en: 'AND' },
  or: { zh: '或门', en: 'OR' },
  nor: { zh: '或非门', en: 'NOR' },
  xor: { zh: '异或门', en: 'XOR' },
  xnor: { zh: '同或门', en: 'XNOR' },
  mux: { zh: '选择器', en: 'MUX' },
  half_adder: { zh: '半加器', en: 'Half Add' },
  delay: { zh: '延迟线', en: 'DELAY' },
  const_high: { zh: '恒高 1', en: 'HIGH 1' },
  const_low: { zh: '恒低 0', en: 'LOW 0' },
  custom_ic: { zh: '自定义芯片', en: 'Custom IC' },
};

interface UndoSnapshot {
  analogComponents: AnalogComponent[];
  analogWires: CircuitWire[];
  digitalComponents: DigitalComponent[];
  digitalWires: CircuitWire[];
}

export default function GameShell({
  initialIntent,
  initialLang,
  initialMegaProjectId,
}: {
  initialIntent?: BootIntent;
  initialLang?: Lang;
  initialMegaProjectId?: MegaProjectId;
} = {}) {
  const [screen, setScreen] = useState<
    'title' | 'playing' | 'paused' | 'gameover' | 'megaprojects'
  >('title');
  const [lang, setLang] = useState<Lang>(initialLang ?? 'zh');
  const [muted, setMuted] = useState(false);
  const [academyMode, setAcademyMode] = useState(false);
  const [scores, setScores] = useState<Record<string, LevelScoreRecord>>({});
  const [megaRecords, setMegaRecords] = useState<Record<string, MegaProjectRecord>>({});

  // Active level & circuit/micro/code states (start from 0-01 Atoms & Charge Origin!)
  const initialLvl = getLevelById('0-01');
  const [levelId, setLevelId] = useState<string>('0-01');
  const level = useMemo(() => getLevelById(levelId), [levelId]);

  const [microState, setMicroState] = useState<MicroLabState>(() => ({
    ...(initialLvl.initialMicro ?? {}),
  }));
  const [parametricState, setParametricState] = useState<ParametricLabState>(() => ({
    ...(initialLvl.initialParametric ?? { a: 0, b: 0, c: 0 }),
  }));
  const [parametricPhase, setParametricPhase] = useState<ParametricLabPhase>('calibrate');
  const [parametricResetSeq, setParametricResetSeq] = useState(0);
  const [predictionFirstTry, setPredictionFirstTry] = useState(true);
  const [usedHintInLevel, setUsedHintInLevel] = useState(false);
  const [hasAttemptedVerify, setHasAttemptedVerify] = useState(false);
  const [bypassAntiCopy, setBypassAntiCopy] = useState(false);
  const [lastMasteryGrade, setLastMasteryGrade] = useState<MasteryGrade>('engineer');
  const [analogComponents, setAnalogComponents] = useState<AnalogComponent[]>(() =>
    (initialLvl.initialAnalog?.components ?? []).map((c) => ({ ...c }))
  );
  const [analogWires, setAnalogWires] = useState<CircuitWire[]>(() =>
    (initialLvl.initialAnalog?.wires ?? []).map((w) => ({ ...w }))
  );
  const [digitalComponents, setDigitalComponents] = useState<DigitalComponent[]>(() =>
    (initialLvl.initialDigital?.components ?? []).map((c) => ({ ...c }))
  );
  const [digitalWires, setDigitalWires] = useState<CircuitWire[]>(() =>
    (initialLvl.initialDigital?.wires ?? []).map((w) => ({ ...w }))
  );
  const [delayStates, setDelayStates] = useState<Record<string, 0 | 1>>({});
  const [autoClock, setAutoClock] = useState(false);
  const [clockTick, setClockTick] = useState(0);
  const [logicHistory, setLogicHistory] = useState<Array<Record<string, 0 | 1>>>([]);
  const [assemblyCode, setAssemblyCode] = useState<string>(
    () => initialLvl.starterAssembly ?? ''
  );
  const [undoStack, setUndoStack] = useState<UndoSnapshot[]>([]);
  const [redoStack, setRedoStack] = useState<UndoSnapshot[]>([]);
  const [customIcs, setCustomIcs] = useState<Record<string, CustomIcDef>>({});

  // Interaction tools & CAD clipboard
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [placingType, setPlacingType] = useState<
    AnalogComponentType | DigitalGateType | null
  >(null);
  const [placingCustomIcId, setPlacingCustomIcId] = useState<string | null>(null);
  const [clipboard, setClipboard] = useState<{
    engine: 'analog' | 'digital';
    analogComponents: AnalogComponent[];
    analogWires: CircuitWire[];
    digitalComponents: DigitalComponent[];
    digitalWires: CircuitWire[];
  } | null>(null);
  const [deleteMode, setDeleteMode] = useState(false);
  const [hoverProbe, setHoverProbe] = useState<{
    label: string;
    voltage?: number;
    current?: number;
    bit?: 0 | 1;
  } | null>(null);

  // Panels & Modals
  const [hintTier, setHintTier] = useState<0 | 1 | 2 | 3>(0);
  const [showTechTree, setShowTechTree] = useState(false);
  const [showKingdom, setShowKingdom] = useState(false);
  const [showCodex, setShowCodex] = useState(false);
  const [showFirstPrinciples, setShowFirstPrinciples] = useState(false);
  const [initialMegaId, setInitialMegaId] = useState<MegaProjectId>(
    initialMegaProjectId ?? 'mega-lighthouse'
  );
  const [showAtlas, setShowAtlas] = useState(false);
  const [showXRay, setShowXRay] = useState(false);
  const [showIcPackager, setShowIcPackager] = useState(false);
  const [showBlueprintModal, setShowBlueprintModal] = useState(false);
  const [showLeapModal, setShowLeapModal] = useState(false);
  const [showFinaleModal, setShowFinaleModal] = useState(false);
  const [activeStoryId, setActiveStoryId] = useState<string | null>(null);
  const [seenStories, setSeenStories] = useState<string[]>([]);
  const [mobileDeckOpen, setMobileDeckOpen] = useState(false);
  const [lastOutcome, setLastOutcome] = useState<LevelVerificationOutcome | null>(null);

  // Oscilloscope samples & capacitor transient memory (kept in state for pure render)
  const transientRef = useRef(createTransientState());
  const [capVoltages, setCapVoltages] = useState<Record<string, number>>({});
  const [scopeSamples, setScopeSamples] = useState<number[]>(() =>
    new Array(48).fill(0)
  );

  // Guard persistence until initial client-side save hydration finishes
  const hasHydratedSaveRef = useRef(false);

  // Hydrate saved progress + apply initialIntent / ?autostart=1 asynchronously after mount
  useEffect(() => {
    const timer = window.setTimeout(() => {
      let hydratedScores: Record<string, LevelScoreRecord> = {};
      let hydratedSeen: string[] = [];
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed.scores) {
            hydratedScores = parsed.scores;
            setScores(parsed.scores);
          }
          if (typeof parsed.academyMode === 'boolean') setAcademyMode(parsed.academyMode);
          if (!initialLang && (parsed.lang === 'en' || parsed.lang === 'zh')) {
            setLang(parsed.lang);
          }
          if (Array.isArray(parsed.seenStories)) {
            hydratedSeen = parsed.seenStories;
            setSeenStories(parsed.seenStories);
          }
          if (parsed.customIcs && typeof parsed.customIcs === 'object') {
            setCustomIcs(parsed.customIcs);
          }
          if (parsed.megaRecords && typeof parsed.megaRecords === 'object') {
            setMegaRecords(parsed.megaRecords);
          }
        }
      } catch {
        // Ignore corrupt storage
      } finally {
        hasHydratedSaveRef.current = true;
      }

      const params = new URLSearchParams(window.location.search);
      const effectiveIntent =
        initialIntent ??
        (params.get('mode') === 'megaprojects'
          ? 'megaprojects'
          : params.get('autostart') === '1'
            ? 'campaign'
            : undefined);

      if (effectiveIntent === 'campaign') {
        const nextIncomplete =
          ALL_1000_CAMPAIGN_LEVELS.find((l) => !hydratedScores[l.id]?.completed) ??
          ALL_1000_CAMPAIGN_LEVELS[0];
        const target = getLevelById(nextIncomplete.id);
        setLevelId(target.id);
        setMicroState({ ...(target.initialMicro ?? {}) });
        const startsPredict =
          target.engine === 'parametric' &&
          Boolean(target.parametricSpec?.prediction);
        setParametricPhase(startsPredict ? 'predict' : 'calibrate');
        setPredictionFirstTry(true);
        setUsedHintInLevel(false);
        setHasAttemptedVerify(false);
        setBypassAntiCopy(false);
        setParametricState(
          startsPredict && target.parametricSpec?.prediction
            ? { ...target.parametricSpec.prediction.demoBefore }
            : { ...(target.initialParametric ?? { a: 0, b: 0, c: 0 }) }
        );
        setAnalogComponents((target.initialAnalog?.components ?? []).map((c) => ({ ...c })));
        setAnalogWires((target.initialAnalog?.wires ?? []).map((w) => ({ ...w })));
        setDigitalComponents((target.initialDigital?.components ?? []).map((c) => ({ ...c })));
        setDigitalWires((target.initialDigital?.wires ?? []).map((w) => ({ ...w })));
        setAssemblyCode(target.starterAssembly ?? '');
        const ch = CHAPTERS.find((c) => c.id === target.chapterId);
        if (ch?.storySceneId && !hydratedSeen.includes(ch.storySceneId)) {
          setActiveStoryId(ch.storySceneId);
          setSeenStories((prev) =>
            prev.includes(ch.storySceneId!) ? prev : [...prev, ch.storySceneId!]
          );
        }
        setScreen('playing');
      } else if (effectiveIntent === 'academy') {
        setAcademyMode(true);
        setScreen('playing');
        setShowTechTree(true);
      } else if (effectiveIntent === 'sandbox') {
        const sb = getLevelById('sandbox-analog');
        setLevelId(sb.id);
        setAnalogComponents((sb.initialAnalog?.components ?? []).map((c) => ({ ...c })));
        setAnalogWires((sb.initialAnalog?.wires ?? []).map((w) => ({ ...w })));
        setScreen('playing');
      } else if (effectiveIntent === 'kingdom') {
        setShowKingdom(true);
      } else if (effectiveIntent === 'atlas') {
        setShowAtlas(true);
      } else if (effectiveIntent === 'megaprojects') {
        setScreen('megaprojects');
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [initialIntent, initialLang]);

  // Persist progress & Custom IC library to localStorage (only after initial load completes)
  useEffect(() => {
    if (!hasHydratedSaveRef.current) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ scores, academyMode, lang, seenStories, customIcs, megaRecords })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [scores, academyMode, lang, seenStories, customIcs, megaRecords]);

  // Sync document.body.dataset.state for game shell state machine
  useEffect(() => {
    document.body.dataset.state = screen;
  }, [screen]);

  // Ignore bare DOM Event promise rejections (e.g. HMR WebSocket disconnects in preview iframes)
  useEffect(() => {
    const onUnhandledRejection = (ev: PromiseRejectionEvent) => {
      if (ev.reason instanceof Event) {
        ev.preventDefault();
        ev.stopImmediatePropagation();
      }
    };
    window.addEventListener('unhandledrejection', onUnhandledRejection, true);
    return () => {
      window.removeEventListener('unhandledrejection', onUnhandledRejection, true);
    };
  }, []);

  // Load level starter data explicitly on level transition or reset
  const loadLevelData = useCallback((targetLevelId: string) => {
    const lvl = getLevelById(targetLevelId);
    transientRef.current = createTransientState();
    setCapVoltages({});
    setScopeSamples(new Array(48).fill(0));
    setMicroState({ ...(lvl.initialMicro ?? {}) });
    const startsPredict =
      lvl.engine === 'parametric' && Boolean(lvl.parametricSpec?.prediction);
    setParametricPhase(startsPredict ? 'predict' : 'calibrate');
    setParametricResetSeq((s) => s + 1);
    setPredictionFirstTry(true);
    setUsedHintInLevel(false);
    setHasAttemptedVerify(false);
    setBypassAntiCopy(false);
    setParametricState(
      startsPredict && lvl.parametricSpec?.prediction
        ? { ...lvl.parametricSpec.prediction.demoBefore }
        : { ...(lvl.initialParametric ?? { a: 0, b: 0, c: 0 }) }
    );
    setAnalogComponents(
      (lvl.initialAnalog?.components ?? []).map((c) => ({ ...c }))
    );
    setAnalogWires((lvl.initialAnalog?.wires ?? []).map((w) => ({ ...w })));
    setDigitalComponents(
      (lvl.initialDigital?.components ?? []).map((c) => ({ ...c }))
    );
    setDigitalWires((lvl.initialDigital?.wires ?? []).map((w) => ({ ...w })));
    setDelayStates({});
    setAutoClock(false);
    setClockTick(0);
    setLogicHistory([]);
    setAssemblyCode(lvl.starterAssembly ?? '');
    setSelectedId(null);
    setSelectedIds([]);
    setPlacingType(null);
    setPlacingCustomIcId(null);
    setDeleteMode(false);
    setHintTier(0);
    setLastOutcome(null);
    setUndoStack([]);
    setRedoStack([]);
  }, []);

  const openStoryScene = useCallback((sceneId: string) => {
    setActiveStoryId(sceneId);
    setSeenStories((prev) => (prev.includes(sceneId) ? prev : [...prev, sceneId]));
  }, []);

  const switchLevel = useCallback(
    (targetLevelId: string, triggerStoryIfUnseen = true) => {
      const targetLvl = getLevelById(targetLevelId);
      setLevelId(targetLevelId);
      loadLevelData(targetLevelId);
      if (
        triggerStoryIfUnseen &&
        targetLvl.objective.kind !== 'sandbox' &&
        !targetLvl.id.startsWith('fp-')
      ) {
        const ch = CHAPTERS.find((c) => c.id === targetLvl.chapterId);
        if (ch?.storySceneId && !seenStories.includes(ch.storySceneId)) {
          openStoryScene(ch.storySceneId);
        }
      }
    },
    [loadLevelData, seenStories, openStoryScene]
  );

  // Real-time RC transient stepping + oscilloscope sampling (12Hz discrete update)
  const hasCapacitor = useMemo(
    () => analogComponents.some((c) => c.type === 'capacitor'),
    [analogComponents]
  );

  const analogSim = useMemo(() => {
    if (level.engine !== 'analog') return null;
    const tState = hasCapacitor
      ? { capacitorVoltages: { ...capVoltages } }
      : undefined;
    return solveAnalogCircuit(analogComponents, analogWires, tState, 0.08);
  }, [level.engine, analogComponents, analogWires, hasCapacitor, capVoltages]);

  // Push oscilloscope waveform samples & advance RC capacitor state at 12Hz
  useEffect(() => {
    if (screen !== 'playing' || level.engine !== 'analog') return;
    const id = window.setInterval(() => {
      const sim = solveAnalogCircuit(
        analogComponents,
        analogWires,
        hasCapacitor ? transientRef.current : undefined,
        0.08
      );
      if (hasCapacitor) {
        setCapVoltages({ ...transientRef.current.capacitorVoltages });
      }
      const targetComp =
        analogComponents.find((c) => c.id === selectedId) ??
        analogComponents.find((c) => c.type === 'probe_out') ??
        analogComponents.find((c) => c.type === 'bulb') ??
        analogComponents[0];

      const vSample = targetComp
        ? targetComp.type === 'probe_out'
          ? (sim.components[targetComp.id]?.measuredValue ?? 0)
          : Math.abs(sim.components[targetComp.id]?.voltageDrop ?? 0)
        : 0;

      setScopeSamples((prev) => [...prev.slice(1), vSample]);
    }, 85);
    return () => window.clearInterval(id);
  }, [screen, level.engine, analogComponents, analogWires, hasCapacitor, selectedId]);

  const digitalSim = useMemo(() => {
    if (level.engine !== 'digital') return null;
    return evaluateDigitalCircuit(digitalComponents, digitalWires, delayStates, customIcs);
  }, [level.engine, digitalComponents, digitalWires, delayStates, customIcs]);

  const hasDelayGate = useMemo(
    () =>
      level.engine === 'digital' &&
      digitalComponents.some((c) => c.type === 'delay'),
    [level.engine, digitalComponents]
  );

  const digitalSimRef = useRef(digitalSim);
  const digitalComponentsRef = useRef(digitalComponents);
  useEffect(() => {
    digitalSimRef.current = digitalSim;
    digitalComponentsRef.current = digitalComponents;
  }, [digitalSim, digitalComponents]);

  const stepDigitalClock = useCallback((silent = false) => {
    const sim = digitalSimRef.current;
    if (!sim || sim.hasCycle) {
      setAutoClock(false);
      return;
    }
    const snapshot: Record<string, 0 | 1> = {};
    for (const comp of digitalComponentsRef.current) {
      if (comp.type === 'out_bit') {
        snapshot[comp.label || comp.id] = sim.outputs[comp.id] ?? 0;
      }
    }
    setLogicHistory((prev) => [...prev.slice(-15), snapshot]);
    setDelayStates(sim.nextDelayStates);
    setClockTick((t) => t + 1);
    if (!silent) {
      soundFx.playSwitchClick();
    }
  }, []);

  const resetDigitalClock = useCallback(() => {
    setAutoClock(false);
    setDelayStates({});
    setClockTick(0);
    setLogicHistory([]);
  }, []);

  useEffect(() => {
    if (!autoClock || screen !== 'playing' || !hasDelayGate) return;
    const id = window.setInterval(() => {
      stepDigitalClock(true);
    }, 420);
    return () => window.clearInterval(id);
  }, [autoClock, screen, hasDelayGate, stepDigitalClock]);

  const digitalOutputChannels = useMemo(
    () =>
      level.engine === 'digital'
        ? digitalComponents
            .filter((c) => c.type === 'out_bit')
            .map((c) => ({
              id: c.id,
              label: c.label || c.id,
              live: (digitalSim?.outputs[c.id] ?? 0) as 0 | 1,
            }))
        : [],
    [level.engine, digitalComponents, digitalSim]
  );

  // Live truth table preview for digital levels
  const liveDigitalVerify = useMemo(() => {
    if (level.engine !== 'digital' || level.objective.kind === 'sandbox') return null;
    return verifyLevel({
      level,
      digitalComponents,
      digitalWires,
      customIcs,
    });
  }, [level, digitalComponents, digitalWires, customIcs]);

  // Live analog logic truth table preview for 2-11 / 2-12 / 2-13 / 2-14 / 2-15 / 2-16
  const liveAnalogCmosVerify = useMemo(() => {
    if (
      level.engine !== 'analog' ||
      (level.objective.kind !== 'analog_diode_or' &&
        level.objective.kind !== 'analog_diode_and' &&
        level.objective.kind !== 'analog_relay_not' &&
        level.objective.kind !== 'analog_cmos_not' &&
        level.objective.kind !== 'analog_cmos_nand')
    ) {
      return null;
    }
    return verifyLevel({
      level,
      analogComponents,
      analogWires,
    });
  }, [level, analogComponents, analogWires]);

  const pushUndo = useCallback(() => {
    setUndoStack((prev) => [
      ...prev.slice(-39),
      {
        analogComponents: analogComponents.map((c) => ({ ...c })),
        analogWires: analogWires.map((w) => ({ ...w })),
        digitalComponents: digitalComponents.map((c) => ({ ...c })),
        digitalWires: digitalWires.map((w) => ({ ...w })),
      },
    ]);
    setRedoStack([]);
  }, [analogComponents, analogWires, digitalComponents, digitalWires]);

  const handleUndo = useCallback(() => {
    if (undoStack.length === 0) return;
    const last = undoStack[undoStack.length - 1];
    setRedoStack((prev) => [
      ...prev.slice(-39),
      {
        analogComponents: analogComponents.map((c) => ({ ...c })),
        analogWires: analogWires.map((w) => ({ ...w })),
        digitalComponents: digitalComponents.map((c) => ({ ...c })),
        digitalWires: digitalWires.map((w) => ({ ...w })),
      },
    ]);
    setAnalogComponents(last.analogComponents);
    setAnalogWires(last.analogWires);
    setDigitalComponents(last.digitalComponents);
    setDigitalWires(last.digitalWires);
    setUndoStack((prev) => prev.slice(0, -1));
    soundFx.playCadSnap();
  }, [undoStack, analogComponents, analogWires, digitalComponents, digitalWires]);

  const handleRedo = useCallback(() => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setUndoStack((prev) => [
      ...prev.slice(-39),
      {
        analogComponents: analogComponents.map((c) => ({ ...c })),
        analogWires: analogWires.map((w) => ({ ...w })),
        digitalComponents: digitalComponents.map((c) => ({ ...c })),
        digitalWires: digitalWires.map((w) => ({ ...w })),
      },
    ]);
    setAnalogComponents(next.analogComponents);
    setAnalogWires(next.analogWires);
    setDigitalComponents(next.digitalComponents);
    setDigitalWires(next.digitalWires);
    setRedoStack((prev) => prev.slice(0, -1));
    soundFx.playCadSnap();
  }, [redoStack, analogComponents, analogWires, digitalComponents, digitalWires]);

  const activeSelectedIds = useMemo(() => {
    if (selectedIds.length > 0) return selectedIds;
    return selectedId ? [selectedId] : [];
  }, [selectedIds, selectedId]);

  const handleCopySelected = useCallback(() => {
    if (level.engine !== 'analog' && level.engine !== 'digital') return;
    if (activeSelectedIds.length === 0) return;
    const idSet = new Set(activeSelectedIds);
    if (level.engine === 'analog') {
      const comps = analogComponents
        .filter((c) => idSet.has(c.id) && !c.locked)
        .map((c) => ({ ...c }));
      if (comps.length === 0) return;
      const validIds = new Set(comps.map((c) => c.id));
      const wires = analogWires
        .filter((w) => validIds.has(w.fromComp) && validIds.has(w.toComp))
        .map((w) => ({ ...w }));
      setClipboard({
        engine: 'analog',
        analogComponents: comps,
        analogWires: wires,
        digitalComponents: [],
        digitalWires: [],
      });
      soundFx.playCadSnap();
    } else {
      const comps = digitalComponents
        .filter((c) => idSet.has(c.id) && !c.locked)
        .map((c) => ({ ...c }));
      if (comps.length === 0) return;
      const validIds = new Set(comps.map((c) => c.id));
      const wires = digitalWires
        .filter((w) => validIds.has(w.fromComp) && validIds.has(w.toComp))
        .map((w) => ({ ...w }));
      setClipboard({
        engine: 'digital',
        analogComponents: [],
        analogWires: [],
        digitalComponents: comps,
        digitalWires: wires,
      });
      soundFx.playCadSnap();
    }
  }, [level.engine, activeSelectedIds, analogComponents, analogWires, digitalComponents, digitalWires]);

  const handlePasteClipboard = useCallback(() => {
    if (!clipboard || clipboard.engine !== level.engine) return;
    pushUndo();
    const stamp = Date.now().toString(36);
    const idMap = new Map<string, string>();

    if (level.engine === 'analog') {
      const clonedComps = clipboard.analogComponents.map((c, idx) => {
        const newId = `cp_${stamp}_${idx}`;
        idMap.set(c.id, newId);
        return { ...c, id: newId, locked: false, x: c.x + 2, y: c.y + 1 };
      });
      const clonedWires = clipboard.analogWires.map((w, idx) => ({
        ...w,
        id: `cw_${stamp}_${idx}`,
        fromComp: idMap.get(w.fromComp) ?? w.fromComp,
        toComp: idMap.get(w.toComp) ?? w.toComp,
      }));
      setAnalogComponents((prev) => [...prev, ...clonedComps]);
      setAnalogWires((prev) => [...prev, ...clonedWires]);
      const nextIds = clonedComps.map((c) => c.id);
      setSelectedIds(nextIds);
      setSelectedId(nextIds[0] ?? null);
    } else {
      const clonedComps = clipboard.digitalComponents.map((c, idx) => {
        const newId = `cp_${stamp}_${idx}`;
        idMap.set(c.id, newId);
        return { ...c, id: newId, locked: false, x: c.x + 2, y: c.y + 1 };
      });
      const clonedWires = clipboard.digitalWires.map((w, idx) => ({
        ...w,
        id: `cw_${stamp}_${idx}`,
        fromComp: idMap.get(w.fromComp) ?? w.fromComp,
        toComp: idMap.get(w.toComp) ?? w.toComp,
      }));
      setDigitalComponents((prev) => [...prev, ...clonedComps]);
      setDigitalWires((prev) => [...prev, ...clonedWires]);
      const nextIds = clonedComps.map((c) => c.id);
      setSelectedIds(nextIds);
      setSelectedId(nextIds[0] ?? null);
    }
    soundFx.playCadSnap();
  }, [clipboard, level.engine, pushUndo]);

  const handleDuplicateSelected = useCallback(() => {
    if (level.engine !== 'analog' && level.engine !== 'digital') return;
    if (activeSelectedIds.length === 0) return;
    const idSet = new Set(activeSelectedIds);
    const stamp = Date.now().toString(36);
    const idMap = new Map<string, string>();

    if (level.engine === 'analog') {
      const src = analogComponents.filter((c) => idSet.has(c.id) && !c.locked);
      if (src.length === 0) return;
      pushUndo();
      const validIds = new Set(src.map((c) => c.id));
      const clonedComps = src.map((c, idx) => {
        const newId = `dup_${stamp}_${idx}`;
        idMap.set(c.id, newId);
        return { ...c, id: newId, locked: false, x: c.x + 2, y: c.y + 1 };
      });
      const clonedWires = analogWires
        .filter((w) => validIds.has(w.fromComp) && validIds.has(w.toComp))
        .map((w, idx) => ({
          ...w,
          id: `dw_${stamp}_${idx}`,
          fromComp: idMap.get(w.fromComp) ?? w.fromComp,
          toComp: idMap.get(w.toComp) ?? w.toComp,
        }));
      setAnalogComponents((prev) => [...prev, ...clonedComps]);
      setAnalogWires((prev) => [...prev, ...clonedWires]);
      const nextIds = clonedComps.map((c) => c.id);
      setSelectedIds(nextIds);
      setSelectedId(nextIds[0] ?? null);
      soundFx.playCadSnap();
    } else {
      const src = digitalComponents.filter((c) => idSet.has(c.id) && !c.locked);
      if (src.length === 0) return;
      pushUndo();
      const validIds = new Set(src.map((c) => c.id));
      const clonedComps = src.map((c, idx) => {
        const newId = `dup_${stamp}_${idx}`;
        idMap.set(c.id, newId);
        return { ...c, id: newId, locked: false, x: c.x + 2, y: c.y + 1 };
      });
      const clonedWires = digitalWires
        .filter((w) => validIds.has(w.fromComp) && validIds.has(w.toComp))
        .map((w, idx) => ({
          ...w,
          id: `dw_${stamp}_${idx}`,
          fromComp: idMap.get(w.fromComp) ?? w.fromComp,
          toComp: idMap.get(w.toComp) ?? w.toComp,
        }));
      setDigitalComponents((prev) => [...prev, ...clonedComps]);
      setDigitalWires((prev) => [...prev, ...clonedWires]);
      const nextIds = clonedComps.map((c) => c.id);
      setSelectedIds(nextIds);
      setSelectedId(nextIds[0] ?? null);
      soundFx.playCadSnap();
    }
  }, [level.engine, activeSelectedIds, analogComponents, analogWires, digitalComponents, digitalWires, pushUndo]);

  const handleDeleteSelected = useCallback(() => {
    if (level.engine !== 'analog' && level.engine !== 'digital') return;
    if (activeSelectedIds.length === 0) return;
    const idSet = new Set(activeSelectedIds);
    if (level.engine === 'analog') {
      const removable = new Set(
        analogComponents.filter((c) => idSet.has(c.id) && !c.locked).map((c) => c.id)
      );
      if (removable.size === 0) return;
      pushUndo();
      setAnalogComponents((prev) => prev.filter((c) => !removable.has(c.id)));
      setAnalogWires((prev) =>
        prev.filter((w) => !removable.has(w.fromComp) && !removable.has(w.toComp))
      );
    } else {
      const removable = new Set(
        digitalComponents.filter((c) => idSet.has(c.id) && !c.locked).map((c) => c.id)
      );
      if (removable.size === 0) return;
      pushUndo();
      setDigitalComponents((prev) => prev.filter((c) => !removable.has(c.id)));
      setDigitalWires((prev) =>
        prev.filter((w) => !removable.has(w.fromComp) && !removable.has(w.toComp))
      );
    }
    setSelectedId(null);
    setSelectedIds([]);
    soundFx.playCadSnap();
  }, [level.engine, activeSelectedIds, analogComponents, digitalComponents, pushUndo]);

  const handleRotateSelectedAnalog = useCallback(() => {
    if (level.engine !== 'analog' || activeSelectedIds.length === 0) return;
    const idSet = new Set(activeSelectedIds);
    const hasRotatable = analogComponents.some((c) => idSet.has(c.id) && !c.locked);
    if (!hasRotatable) return;
    pushUndo();
    setAnalogComponents((prev) =>
      prev.map((c) =>
        idSet.has(c.id) && !c.locked
          ? {
              ...c,
              rotation: (((c.rotation ?? 0) + 90) % 360) as 0 | 90 | 180 | 270,
            }
          : c
      )
    );
    soundFx.playCadSnap();
  }, [level.engine, activeSelectedIds, analogComponents, pushUndo]);

  const handleImportBlueprint = useCallback(
    (payload: CircuitBlueprintPayload) => {
      pushUndo();
      if (payload.customIcs && payload.customIcs.length > 0) {
        setCustomIcs((prev) => {
          const next = { ...prev };
          for (const ic of payload.customIcs!) {
            if (ic && ic.id) next[ic.id] = ic;
          }
          return next;
        });
      }
      if (payload.engine === 'analog' && payload.analogComponents && payload.analogWires) {
        setAnalogComponents(payload.analogComponents.map((c) => ({ ...c })));
        setAnalogWires(payload.analogWires.map((w) => ({ ...w })));
      } else if (
        payload.engine === 'digital' &&
        payload.digitalComponents &&
        payload.digitalWires
      ) {
        setDigitalComponents(payload.digitalComponents.map((c) => ({ ...c })));
        setDigitalWires(payload.digitalWires.map((w) => ({ ...w })));
        setDelayStates({});
        setAutoClock(false);
        setClockTick(0);
        setLogicHistory([]);
      }
      setSelectedId(null);
      setSelectedIds([]);
    },
    [pushUndo]
  );

  // Keyboard shortcuts (Esc/P Pause, M Mute, CAD Ctrl+Z/Y/C/V/D, Delete, R Rotate)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (screen === 'title') {
        if (e.key === 'Escape') {
          if (showFirstPrinciples) {
            e.preventDefault();
            setShowFirstPrinciples(false);
          } else if (showKingdom) {
            e.preventDefault();
            setShowKingdom(false);
          } else if (showAtlas) {
            e.preventDefault();
            setShowAtlas(false);
          }
        }
        return;
      }
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'TEXTAREA' || tag === 'INPUT') {
        if (e.key === 'Escape') {
          (e.target as HTMLElement).blur();
        }
        return;
      }

      const mod = e.ctrlKey || e.metaKey;
      const k = e.key.toLowerCase();

      if (mod && k === 'z') {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
        return;
      }
      if (mod && k === 'y') {
        e.preventDefault();
        handleRedo();
        return;
      }
      if (mod && k === 'c') {
        e.preventDefault();
        handleCopySelected();
        return;
      }
      if (mod && k === 'v') {
        e.preventDefault();
        handlePasteClipboard();
        return;
      }
      if (mod && k === 'd') {
        e.preventDefault();
        handleDuplicateSelected();
        return;
      }
      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (activeSelectedIds.length > 0 && (level.engine === 'analog' || level.engine === 'digital')) {
          e.preventDefault();
          handleDeleteSelected();
          return;
        }
      }
      if (!mod && k === 'r' && level.engine === 'analog') {
        e.preventDefault();
        handleRotateSelectedAnalog();
        return;
      }

      if (e.key === 'Escape' || (!mod && k === 'p')) {
        e.preventDefault();
        if (showFirstPrinciples) setShowFirstPrinciples(false);
        else if (showIcPackager) setShowIcPackager(false);
        else if (showBlueprintModal) setShowBlueprintModal(false);
        else if (showKingdom) setShowKingdom(false);
        else if (showAtlas) setShowAtlas(false);
        else if (showTechTree) setShowTechTree(false);
        else if (showCodex) setShowCodex(false);
        else if (showXRay) setShowXRay(false);
        else if (placingType || placingCustomIcId || deleteMode) {
          setPlacingType(null);
          setPlacingCustomIcId(null);
          setDeleteMode(false);
        } else if (selectedIds.length > 0 || selectedId) {
          setSelectedId(null);
          setSelectedIds([]);
        } else if (screen === 'playing') {
          setScreen('paused');
        } else if (screen === 'paused') {
          setScreen('playing');
        }
      } else if (!mod && k === 'm') {
        setMuted((prev) => {
          soundFx.muted = !prev;
          return !prev;
        });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    screen,
    level.engine,
    showFirstPrinciples,
    showIcPackager,
    showBlueprintModal,
    showKingdom,
    showAtlas,
    showTechTree,
    showCodex,
    showXRay,
    placingType,
    placingCustomIcId,
    deleteMode,
    selectedId,
    selectedIds,
    activeSelectedIds,
    handleUndo,
    handleRedo,
    handleCopySelected,
    handlePasteClipboard,
    handleDuplicateSelected,
    handleDeleteSelected,
    handleRotateSelectedAnalog,
  ]);

  /* ---------- CANVAS INTERACTION HANDLERS ---------- */
  const handleToggleInteractive = useCallback(
    (id: string) => {
      if (level.engine === 'analog') {
        setAnalogComponents((prev) =>
          prev.map((c) => {
            if (c.id !== id) return c;
            if (c.type === 'switch') {
              soundFx.playSwitchClick();
              return { ...c, closed: !c.closed };
            }
            if (c.type === 'spdt') {
              soundFx.playSwitchClick();
              return { ...c, position: c.position === 0 ? 1 : 0 };
            }
            if (c.type === 'probe_in') {
              soundFx.playSwitchClick();
              return { ...c, voltage: (c.voltage ?? 0) >= 2.5 ? 0 : 5 };
            }
            return c;
          })
        );
      } else if (level.engine === 'digital') {
        setDigitalComponents((prev) =>
          prev.map((c) => {
            if (c.id !== id || c.type !== 'in_bit') return c;
            soundFx.playSwitchClick();
            return { ...c, value: c.value === 1 ? 0 : 1 };
          })
        );
      }
    },
    [level.engine]
  );

  const handleMoveComponent = useCallback(
    (id: string, gx: number, gy: number) => {
      if (level.engine === 'analog') {
        setAnalogComponents((prev) =>
          prev.map((c) => (c.id === id ? { ...c, x: gx, y: gy } : c))
        );
      } else {
        setDigitalComponents((prev) =>
          prev.map((c) => (c.id === id ? { ...c, x: gx, y: gy } : c))
        );
      }
    },
    [level.engine]
  );

  const handleMoveMultiple = useCallback(
    (moves: Array<{ id: string; gx: number; gy: number }>) => {
      const moveMap = new Map(moves.map((m) => [m.id, m]));
      if (level.engine === 'analog') {
        setAnalogComponents((prev) =>
          prev.map((c) => {
            const m = moveMap.get(c.id);
            return m ? { ...c, x: m.gx, y: m.gy } : c;
          })
        );
      } else {
        setDigitalComponents((prev) =>
          prev.map((c) => {
            const m = moveMap.get(c.id);
            return m ? { ...c, x: m.gx, y: m.gy } : c;
          })
        );
      }
    },
    [level.engine]
  );

  const handleAddWire = useCallback(
    (fromComp: string, fromPin: number, toComp: string, toPin: number) => {
      pushUndo();
      const wireId = `w_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      if (level.engine === 'analog') {
        setAnalogWires((prev) => {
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
          if (exists) return prev;
          return [...prev, { id: wireId, fromComp, fromPin, toComp, toPin }];
        });
      } else {
        setDigitalWires((prev) => {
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
          if (exists) return prev;
          return [...prev, { id: wireId, fromComp, fromPin, toComp, toPin }];
        });
      }
    },
    [level.engine, pushUndo]
  );

  const handleDeleteWire = useCallback(
    (wireId: string) => {
      pushUndo();
      if (level.engine === 'analog') {
        setAnalogWires((prev) => prev.filter((w) => w.id !== wireId));
      } else {
        setDigitalWires((prev) => prev.filter((w) => w.id !== wireId));
      }
    },
    [level.engine, pushUndo]
  );

  const handleDeleteComponent = useCallback(
    (compId: string) => {
      pushUndo();
      if (level.engine === 'analog') {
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
    [level.engine, pushUndo, selectedId]
  );

  const handlePlaceComponent = useCallback(
    (gx: number, gy: number) => {
      if (!placingType) return;
      pushUndo();
      const id = `c_${Date.now().toString(36)}`;
      if (level.engine === 'analog') {
        const type = placingType as AnalogComponentType;
        const newComp: AnalogComponent = {
          id,
          type,
          x: gx,
          y: gy,
          voltage: type === 'battery' ? 6 : type === 'probe_in' ? 5 : undefined,
          internalResistance: type === 'battery' ? 0.1 : undefined,
          resistance: type === 'resistor' ? 12 : type === 'bulb' ? 10 : undefined,
          maxResistance: type === 'rheostat' ? 20 : undefined,
          slider: type === 'rheostat' ? 0.5 : undefined,
          ratedCurrent: type === 'bulb' ? 0.5 : undefined,
          maxCurrent: type === 'bulb' ? 0.85 : undefined,
          closed: type === 'switch' ? false : undefined,
          position: type === 'spdt' ? 0 : undefined,
          capacitance: type === 'capacitor' ? 0.005 : undefined,
          label: ANALOG_LABELS[type][lang],
        };
        setAnalogComponents((prev) => [...prev, newComp]);
        setSelectedId(id);
        setSelectedIds([id]);
      } else {
        const type = placingType as DigitalGateType;
        const icDef =
          type === 'custom_ic' && placingCustomIcId
            ? customIcs[placingCustomIcId]
            : undefined;
        const newComp: DigitalComponent = {
          id,
          type,
          customIcId: type === 'custom_ic' ? placingCustomIcId ?? undefined : undefined,
          x: gx,
          y: gy,
          value: type === 'in_bit' ? 0 : undefined,
          label:
            type === 'custom_ic'
              ? icDef?.name ?? 'IC'
              : type === 'in_bit'
                ? 'IN'
                : type === 'out_bit'
                  ? 'OUT'
                  : undefined,
        };
        setDigitalComponents((prev) => [...prev, newComp]);
        setSelectedId(id);
        setSelectedIds([id]);
      }
      soundFx.playCadSnap();
      setPlacingType(null);
      setPlacingCustomIcId(null);
    },
    [placingType, placingCustomIcId, customIcs, level.engine, lang, pushUndo]
  );

  /* ---------- VERIFICATION & LEVEL PROGRESSION ---------- */
  const handleVerify = useCallback(() => {
    if (level.engine === 'parametric' && parametricPhase === 'predict') {
      soundFx.playSwitchClick();
      return;
    }

    setHasAttemptedVerify(true);

    const outcome = verifyLevel({
      level,
      microState,
      parametricState,
      parametricPhase,
      analogComponents,
      analogWires,
      analogTransientV: transientRef.current.capacitorVoltages,
      digitalComponents,
      digitalWires,
      customIcs,
      assemblyCode,
    });
    setLastOutcome(outcome);

    if (outcome.passed) {
      // Seamless transition from Step 2 (Calibrate) into Step 3 (Field Incident) on T2-T4 labs!
      if (
        level.engine === 'parametric' &&
        parametricPhase === 'calibrate' &&
        level.parametricSpec?.fieldChallenge
      ) {
        soundFx.playChipPackage();
        setParametricPhase('field');
        setParametricState({
          ...level.parametricSpec.fieldChallenge.startState,
        });
        setLastOutcome(null);
        setHintTier(0);
        return;
      }

      const grade = calculateMasteryGrade({
        firstTryPrediction: predictionFirstTry,
        usedHint: usedHintInLevel,
      });
      setLastMasteryGrade(grade);

      setScores((prev) => {
        const existing = prev[level.id];
        const bestGrade: MasteryGrade =
          existing?.masteryGrade === 'master' || grade === 'master'
            ? 'master'
            : 'engineer';
        return {
          ...prev,
          [level.id]: {
            completed: true,
            bestCost: existing
              ? Math.min(existing.bestCost, outcome.cost)
              : outcome.cost,
            bestMetric: existing
              ? Math.min(existing.bestMetric, outcome.metric)
              : outcome.metric,
            completedAt: Date.now(),
            masteryGrade: bestGrade,
            feynmanPassed: existing?.feynmanPassed,
          },
        };
      });

      if (level.triggersAbstractionLeap) {
        soundFx.playAbstractionLeap();
        setShowLeapModal(true);
      } else if (level.triggersGrandFinale) {
        soundFx.playAbstractionLeap();
        setShowFinaleModal(true);
      } else {
        soundFx.playVictory();
        setScreen('gameover');
      }
    } else if (analogSim?.shortCircuit || analogSim?.anyBurnedOut) {
      soundFx.playBurnout();
    } else {
      soundFx.playSwitchClick();
    }
  }, [
    level,
    microState,
    parametricState,
    parametricPhase,
    predictionFirstTry,
    usedHintInLevel,
    analogComponents,
    analogWires,
    digitalComponents,
    digitalWires,
    customIcs,
    assemblyCode,
    analogSim,
  ]);

  const handleLoadReferenceSolution = () => {
    setUsedHintInLevel(true);
    pushUndo();
    transientRef.current = createTransientState();
    setCapVoltages({});
    if (level.solutionMicro) {
      setMicroState({ ...level.solutionMicro });
    }
    if (level.engine === 'parametric') {
      if (
        parametricPhase === 'field' &&
        level.parametricSpec?.fieldChallenge
      ) {
        setParametricState({
          ...level.parametricSpec.fieldChallenge.solutionState,
        });
      } else if (level.solutionParametric) {
        if (parametricPhase === 'predict') {
          setParametricPhase('calibrate');
          setPredictionFirstTry(false);
        }
        setParametricState({ ...level.solutionParametric });
      }
    }
    if (level.solutionAnalog) {
      setAnalogComponents(level.solutionAnalog.components.map((c) => ({ ...c })));
      setAnalogWires(level.solutionAnalog.wires.map((w) => ({ ...w })));
    }
    if (level.solutionDigital) {
      setDigitalComponents(level.solutionDigital.components.map((c) => ({ ...c })));
      setDigitalWires(level.solutionDigital.wires.map((w) => ({ ...w })));
      setDelayStates({});
      setAutoClock(false);
      setClockTick(0);
      setLogicHistory([]);
    }
    if (level.solutionAssembly) {
      setAssemblyCode(level.solutionAssembly);
    }
    soundFx.playWireSnap();
  };

  const campaignLevels = ALL_1000_CAMPAIGN_LEVELS;
  const completedCount = campaignLevels.filter((l) => scores[l.id]?.completed).length;
  const currentCampaignIdx = campaignLevels.findIndex((l) => l.id === level.id);
  const currentChestertonIdx = CHESTERTON_FENCE_LEVELS.findIndex((l) => l.id === level.id);
  const nextCampaignLevel =
    currentChestertonIdx >= 0
      ? currentChestertonIdx < CHESTERTON_FENCE_LEVELS.length - 1
        ? CHESTERTON_FENCE_LEVELS[currentChestertonIdx + 1]
        : null
      : currentCampaignIdx >= 0 && currentCampaignIdx < campaignLevels.length - 1
        ? campaignLevels[currentCampaignIdx + 1]
        : null;

  const selectedAnalog =
    level.engine === 'analog'
      ? analogComponents.find((c) => c.id === selectedId) ?? null
      : null;
  const selectedDigital =
    level.engine === 'digital'
      ? digitalComponents.find((c) => c.id === selectedId) ?? null
      : null;

  /* ---------- RENDER TITLE SCREEN ---------- */
  if (screen === 'title') {
    return (
      <>
        <ChunkRecovery />
        <TitleScreen
          lang={lang}
          onToggleLang={() => setLang((l) => (l === 'zh' ? 'en' : 'zh'))}
          onStartCampaign={() => {
            // Resume first uncompleted campaign level
            const nextIncomplete =
              campaignLevels.find((l) => !scores[l.id]?.completed) ?? campaignLevels[0];
            switchLevel(nextIncomplete.id);
            setScreen('playing');
          }}
          onStartAcademy={() => {
            setAcademyMode(true);
            setScreen('playing');
            setShowTechTree(true);
          }}
          onOpenSandbox={() => {
            switchLevel('sandbox-analog');
            setScreen('playing');
          }}
          onOpenAtlas={() => setShowAtlas(true)}
          onOpenKingdom={() => setShowKingdom(true)}
          onOpenMegaProjects={() => setScreen('megaprojects')}
          onOpenHandbook={() => setShowFirstPrinciples(true)}
          disableShortcuts={showKingdom || showAtlas || showFirstPrinciples}
          megaStarsCount={Object.values(megaRecords).reduce(
            (sum, rec) => sum + (rec?.bestStars ?? 0),
            0
          )}
          completedCount={completedCount}
          totalCampaignCount={campaignLevels.length}
        />
        {showKingdom && (
          <ElectricKingdomModal
            lang={lang}
            currentLevelId={level.id}
            scores={scores}
            onSelectLevel={(id) => {
              setAcademyMode(true);
              switchLevel(id);
              setScreen('playing');
            }}
            onClose={() => setShowKingdom(false)}
          />
        )}
        {showAtlas && (
          <ElectricityAtlasModal
            lang={lang}
            scores={scores}
            onSelectLevel={(id) => {
              setAcademyMode(true);
              switchLevel(id);
              setScreen('playing');
            }}
            onClose={() => setShowAtlas(false)}
          />
        )}
        {showFirstPrinciples && (
          <FirstPrinciplesHandbookModal
            lang={lang}
            onJumpMegaProject={(megaId) => {
              setShowFirstPrinciples(false);
              setInitialMegaId(megaId);
              setScreen('megaprojects');
            }}
            onClose={() => setShowFirstPrinciples(false)}
          />
        )}
      </>
    );
  }

  /* ---------- RENDER IMMERSIVE ENGINEERING MEGA-PROJECTS ---------- */
  if (screen === 'megaprojects') {
    return (
      <>
        <ChunkRecovery />
        <MegaProjectsView
          key={initialMegaId}
          lang={lang}
          initialProjectId={initialMegaId}
          records={megaRecords}
          onSaveRecord={(projectId: MegaProjectId, rec: MegaProjectRecord) =>
            setMegaRecords((prev) => ({ ...prev, [projectId]: rec }))
          }
          onExit={() => setScreen('title')}
        />
      </>
    );
  }

  /* ---------- COMPUTED LIVE TELEMETRY FOR OSCILLOSCOPE ---------- */
  const scopeTarget =
    selectedAnalog ??
    analogComponents.find((c) => c.type === 'probe_out') ??
    analogComponents.find((c) => c.type === 'bulb') ??
    analogComponents[0];
  const scopeCompRes =
    scopeTarget && analogSim ? analogSim.components[scopeTarget.id] : undefined;
  const scopeVoltage = scopeTarget
    ? scopeTarget.type === 'probe_out'
      ? (scopeCompRes?.measuredValue ?? 0)
      : Math.abs(scopeCompRes?.voltageDrop ?? 0)
    : 0;
  const scopeCurrent = scopeCompRes?.current ?? 0;

  const chapterMeta = CHAPTERS.find((c) => c.id === level.chapterId);
  const districtMeta = level.districtId
    ? ELECTRIC_DISTRICTS.find((d) => d.id === level.districtId)
    : undefined;

  return (
    <div
      className="h-screen w-screen flex flex-col overflow-hidden bg-[#0e151b] text-[#f3efe6]"
      data-testid="game-shell"
    >
      <ChunkRecovery />
      {/* ==================== TOP COMPACT GAMEPLAY HUD BAR ==================== */}
      <div className="h-13 shrink-0 px-2.5 sm:px-4 flex items-center justify-between gap-2 bg-[#131c24] border-b border-[#243240]">
        {/* Left: Electric City 1000-Stage Map + Tech Tree + Current Level Title */}
        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
          <button
            type="button"
            onClick={() => setShowKingdom(true)}
            data-testid="open-kingdom-button"
            aria-label={lang === 'zh' ? '电力之城 1000 关地图' : 'Electric City 1000 Map'}
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-bold bg-[#e0a84b] hover:bg-[#ebb75d] text-[#0e151b] rounded-md cursor-pointer whitespace-nowrap shrink-0"
          >
            <Zap className="w-3.5 h-3.5 fill-current" />
            <span className="hidden sm:inline">
              {lang === 'zh' ? '电力之城 (1000关)' : 'City (1000)'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setScreen('megaprojects')}
            data-testid="open-megaprojects-button"
            aria-label={lang === 'zh' ? '沉浸工程战役' : 'Mega-Projects'}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold bg-[#132c22] hover:bg-[#193b2d] text-[#86efac] border border-[#22c55e]/55 rounded-md cursor-pointer whitespace-nowrap shrink-0"
          >
            <Flame className="w-3.5 h-3.5 text-[#4ade80]" />
            <span className="hidden lg:inline">
              {lang === 'zh' ? '工程大关' : 'Mega-Projects'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setShowTechTree(true)}
            aria-label={lang === 'zh' ? '科技树' : 'Tech Tree'}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold bg-[#1c2834] hover:bg-[#253545] text-[#faf6ee] border border-[#304254] rounded-md cursor-pointer whitespace-nowrap shrink-0"
          >
            <MapIcon className="w-3.5 h-3.5 text-[#e0a84b]" />
            <span className="hidden md:inline">
              {lang === 'zh' ? '科技树' : 'Tech Tree'}
            </span>
          </button>

          <div className="min-w-0 flex items-baseline gap-1.5 sm:gap-2 truncate">
            <span className="font-mono text-xs font-bold text-[#e0a84b] shrink-0">
              {level.code}
            </span>
            <h1 className="text-xs sm:text-sm font-bold text-[#faf6ee] truncate">
              {level.title[lang]}
            </h1>
            <span className="hidden xl:inline text-xs text-[#94a3b8] truncate">
              · {districtMeta ? `${districtMeta.street[lang]} · ${districtMeta.name[lang]}` : chapterMeta?.schoolStage[lang]}
            </span>
          </div>
        </div>

        {/* Center/Right Primary Simulation & Utility Actions */}
        <div className="flex items-center gap-1 sm:gap-1.5 md:gap-2 shrink-0">
          {hasDelayGate && (
            <div className="inline-flex items-center gap-1">
              <button
                type="button"
                onClick={() => stepDigitalClock(false)}
                data-testid="digital-step-clock"
                aria-label={lang === 'zh' ? '单步时钟' : 'Step Clock'}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold bg-[#3b1d5e] hover:bg-[#4c267a] text-[#e9d5ff] border border-[#7e22ce]/60 rounded-md cursor-pointer whitespace-nowrap"
              >
                <Clock className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">
                  {lang === 'zh' ? '单步时钟' : 'Step'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setAutoClock((prev) => !prev)}
                data-testid="digital-autoclock-toggle"
                aria-label={
                  autoClock
                    ? lang === 'zh'
                      ? '停止自动时钟'
                      : 'Stop Auto-Clock'
                    : lang === 'zh'
                      ? '启动自动时钟'
                      : 'Start Auto-Clock'
                }
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                  autoClock
                    ? 'bg-[#7f1d1d] hover:bg-[#991b1b] text-[#fecaca] border-[#ef4444]/70'
                    : 'bg-[#143d2b] hover:bg-[#195138] text-[#86efac] border-[#22c55e]/50'
                }`}
              >
                {autoClock ? (
                  <Square className="w-3 h-3 fill-current" />
                ) : (
                  <Play className="w-3 h-3 fill-current" />
                )}
                <span className="hidden md:inline">
                  {autoClock
                    ? lang === 'zh'
                      ? '停止时钟'
                      : 'Stop CLK'
                    : lang === 'zh'
                      ? '自动时钟'
                      : 'Auto CLK'}
                </span>
                <span className="font-mono text-[10px] opacity-90 tabular-nums">
                  T{clockTick}
                </span>
              </button>
            </div>
          )}

          {level.objective.kind !== 'sandbox' && (
            <button
              type="button"
              onClick={handleVerify}
              disabled={level.engine === 'parametric' && parametricPhase === 'predict'}
              data-testid="verify-button"
              className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 text-xs font-bold rounded-md shadow-sm transition-colors whitespace-nowrap ${
                level.engine === 'parametric' && parametricPhase === 'predict'
                  ? 'bg-[#1f2d3a] text-[#64748b] border border-[#2c3f50] cursor-not-allowed'
                  : level.engine === 'parametric' && parametricPhase === 'field'
                    ? 'bg-[#f97316] hover:bg-[#fb923c] text-[#140a04] cursor-pointer'
                    : 'bg-[#22c55e] hover:bg-[#4ade80] text-[#0b130e] cursor-pointer'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>
                {level.engine === 'parametric' && parametricPhase === 'predict'
                  ? lang === 'zh'
                    ? '请先完成预测'
                    : 'Predict First'
                  : level.engine === 'parametric' &&
                      parametricPhase === 'calibrate' &&
                      level.parametricSpec?.fieldChallenge
                    ? lang === 'zh'
                      ? '进入突发工况'
                      : 'Next: Incident'
                    : level.engine === 'parametric' && parametricPhase === 'field'
                      ? lang === 'zh'
                        ? '提交实战验收'
                        : 'Verify Rescue'
                      : lang === 'zh'
                        ? '验证测试'
                        : 'Verify'}
              </span>
            </button>
          )}

          {level.engine === 'digital' && (
            <button
              type="button"
              onClick={() => setShowIcPackager(true)}
              data-testid="open-ic-packager-btn"
              aria-label={lang === 'zh' ? '封装自定义芯片' : 'Package Custom IC'}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#7dd3fc] hover:text-white bg-[#132535] border border-[#38bdf8]/45 hover:border-[#38bdf8] rounded-md cursor-pointer whitespace-nowrap"
            >
              <Cpu className="w-3.5 h-3.5 text-[#38bdf8]" />
              <span className="hidden md:inline">
                {lang === 'zh' ? '封装芯片' : 'Pack IC'}
              </span>
            </button>
          )}

          {(level.engine === 'analog' || level.engine === 'digital') && (
            <>
              <button
                type="button"
                onClick={() => setShowBlueprintModal(true)}
                data-testid="open-blueprint-btn"
                aria-label={lang === 'zh' ? '电路蓝图导入导出' : 'Blueprint Share'}
                className="hidden sm:inline-flex items-center gap-1 px-2 py-1.5 text-xs font-medium text-[#fde68a] hover:text-white bg-[#1f1e18] border border-[#e0a84b]/40 hover:border-[#e0a84b] rounded-md cursor-pointer whitespace-nowrap"
              >
                <Share2 className="w-3.5 h-3.5 text-[#e0a84b]" />
                <span className="hidden xl:inline">
                  {lang === 'zh' ? '蓝图' : 'Blueprint'}
                </span>
              </button>
              <button
                type="button"
                onClick={handleUndo}
                disabled={undoStack.length === 0}
                aria-label={lang === 'zh' ? '撤销 (Ctrl+Z)' : 'Undo (Ctrl+Z)'}
                className="hidden sm:inline-flex p-2 text-[#cbd5e1] hover:text-white bg-[#1b2630] disabled:opacity-40 rounded-md cursor-pointer"
              >
                <Undo2 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={handleRedo}
                disabled={redoStack.length === 0}
                data-testid="cad-redo-btn"
                aria-label={lang === 'zh' ? '重做 (Ctrl+Y)' : 'Redo (Ctrl+Y)'}
                className="hidden sm:inline-flex p-2 text-[#cbd5e1] hover:text-white bg-[#1b2630] disabled:opacity-40 rounded-md cursor-pointer"
              >
                <Redo2 className="w-3.5 h-3.5" />
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => loadLevelData(levelId)}
            aria-label={lang === 'zh' ? '重置本关' : 'Reset Level'}
            className="p-2 text-[#cbd5e1] hover:text-white bg-[#1b2630] rounded-md cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setShowAtlas(true)}
            data-testid="open-atlas-button"
            aria-label={lang === 'zh' ? '关于电的一切全景图谱' : 'Electricity Atlas'}
            className="hidden md:inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#bae6fd] hover:text-white bg-[#132230] border border-[#38bdf8]/40 hover:border-[#38bdf8] rounded-md cursor-pointer whitespace-nowrap"
          >
            <Network className="w-3.5 h-3.5 text-[#38bdf8]" />
            <span>{lang === 'zh' ? '电学全景' : 'Atlas'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowCodex(true)}
            aria-label={lang === 'zh' ? '原理百科' : 'Codex'}
            className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#cbd5e1] hover:text-white bg-[#1b2630] border border-[#2c3c4c] rounded-md cursor-pointer whitespace-nowrap"
          >
            <BookOpen className="w-3.5 h-3.5 text-[#e0a84b]" />
            <span>{lang === 'zh' ? '百科' : 'Codex'}</span>
          </button>

          <button
            type="button"
            onClick={() => setLang((l) => (l === 'zh' ? 'en' : 'zh'))}
            aria-label={lang === 'zh' ? 'Switch to English' : '切换中文'}
            className="inline-flex items-center gap-1 px-2 py-1.5 text-xs font-medium text-[#cbd5e1] hover:text-white bg-[#1b2630] border border-[#2c3c4c] rounded-md cursor-pointer whitespace-nowrap"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>{lang === 'zh' ? '中' : 'EN'}</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileDeckOpen((o) => !o)}
            aria-label={lang === 'zh' ? '任务与仪表盘' : 'Instruments & Mission'}
            className="lg:hidden p-2 text-[#e0a84b] bg-[#1b2630] border border-[#2c3c4c] rounded-md cursor-pointer"
          >
            <Sliders className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => {
              setMuted((prev) => {
                soundFx.muted = !prev;
                return !prev;
              });
            }}
            aria-label={muted ? 'Unmute' : 'Mute'}
            className="hidden sm:inline-flex p-2 text-[#cbd5e1] hover:text-white bg-[#1b2630] rounded-md cursor-pointer"
          >
            {muted ? (
              <VolumeX className="w-3.5 h-3.5" />
            ) : (
              <Volume2 className="w-3.5 h-3.5" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setScreen('paused')}
            aria-label={lang === 'zh' ? '暂停' : 'Pause'}
            className="p-2 text-[#cbd5e1] hover:text-white bg-[#1b2630] rounded-md cursor-pointer"
          >
            <Pause className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* ==================== MAIN SPLIT STAGE + INSTRUMENT DECK ==================== */}
      <div className="flex-1 flex min-h-0 relative overflow-hidden">
        {/* Main Interactive Stage */}
        <div className="flex-1 flex flex-col min-w-0 min-h-0 relative">
          {level.engine === 'parametric' && level.parametricSpec ? (
            <ParametricLabCanvas
              key={`${level.id}-${parametricResetSeq}`}
              spec={level.parametricSpec}
              state={parametricState}
              phase={parametricPhase}
              tier={level.tier}
              districtStreet={districtMeta?.street[lang]}
              accentHex={districtMeta?.accentHex}
              lang={lang}
              onChange={(next) => {
                setParametricState(next);
                setLastOutcome(null);
              }}
              onCompletePrediction={(firstTry) => {
                setPredictionFirstTry(firstTry);
                setParametricPhase('calibrate');
                setParametricState({
                  ...(level.initialParametric ?? { a: 0, b: 0, c: 0 }),
                });
                setLastOutcome(null);
              }}
            />
          ) : level.engine === 'micro' && level.microLabType ? (
            <MicroPhysicsCanvas
              key={level.id}
              labType={level.microLabType}
              state={microState}
              lang={lang}
              onChange={(patch) => {
                setMicroState((prev) => ({ ...prev, ...patch }));
                setLastOutcome(null);
              }}
            />
          ) : level.engine === 'assembly' ? (
            <AssemblyIdeView
              key={level.id}
              level={level}
              lang={lang}
              code={assemblyCode}
              onChangeCode={setAssemblyCode}
              onVerify={handleVerify}
            />
          ) : (
            <CircuitCanvas
              engine={level.engine === 'digital' ? 'digital' : 'analog'}
              era={level.era}
              analogComponents={analogComponents}
              analogWires={analogWires}
              analogSim={analogSim}
              digitalComponents={digitalComponents}
              digitalWires={digitalWires}
              digitalSim={digitalSim}
              customIcs={customIcs}
              selectedId={selectedId}
              selectedIds={selectedIds}
              placingType={placingType}
              placingCustomIcId={placingCustomIcId}
              deleteMode={deleteMode}
              onSelectComponent={(id) => {
                setSelectedId(id);
                setSelectedIds(id ? [id] : []);
              }}
              onSelectMultiple={(ids) => {
                setSelectedIds(ids);
                setSelectedId(ids[0] ?? null);
              }}
              onToggleInteractive={handleToggleInteractive}
              onMoveComponent={handleMoveComponent}
              onMoveMultiple={handleMoveMultiple}
              onAddWire={handleAddWire}
              onDeleteWire={handleDeleteWire}
              onDeleteComponent={handleDeleteComponent}
              onPlaceComponent={handlePlaceComponent}
              onHoverProbe={setHoverProbe}
            />
          )}

          {/* Floating Multimeter Probe & Alert Bar (pointer-events-none over canvas) */}
          {level.engine !== 'assembly' && level.engine !== 'micro' && level.engine !== 'parametric' && (
            <div className="pointer-events-none absolute top-3 left-3 right-3 flex items-start justify-between gap-2">
              {hoverProbe ? (
                <div className="px-3 py-1.5 rounded bg-[#0c1319]/95 border border-[#38bdf8]/50 font-mono text-xs tabular-nums text-[#e2e8f0] shadow-lg">
                  <span className="text-[#38bdf8] font-semibold">
                    {hoverProbe.label}
                  </span>
                  {hoverProbe.voltage !== undefined && (
                    <span className="ml-2.5 text-[#fbbf24]">
                      {hoverProbe.voltage.toFixed(2)}V
                    </span>
                  )}
                  {hoverProbe.current !== undefined && (
                    <span className="ml-2.5 text-[#34d399]">
                      {Math.abs(hoverProbe.current).toFixed(2)}A
                    </span>
                  )}
                  {hoverProbe.bit !== undefined && (
                    <span className="ml-2.5 text-[#22c55e] font-bold">
                      BIT {hoverProbe.bit}
                    </span>
                  )}
                </div>
              ) : (
                <div />
              )}

              {(analogSim?.shortCircuit ||
                analogSim?.anyBurnedOut ||
                digitalSim?.hasCycle) && (
                <div className="px-3 py-1.5 rounded bg-[#7f1d1d]/95 border border-[#ef4444] text-xs font-semibold text-[#fee2e2] flex items-center gap-1.5 shadow-lg">
                  <AlertTriangle className="w-4 h-4 text-[#fca5a5]" />
                  <span>
                    {analogSim?.shortCircuit
                      ? lang === 'zh'
                        ? '警告：检测到电源短路过载！'
                        : 'WARNING: Short Circuit Overload!'
                      : analogSim?.anyBurnedOut
                        ? lang === 'zh'
                          ? '警告：电流超限，灯泡钨丝已烧毁！'
                          : 'WARNING: Filament Burned Out!'
                        : lang === 'zh'
                          ? '警告：检测到零延迟组合逻辑循环依赖！'
                          : 'WARNING: Zero-Delay Circular Dependency!'}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Bottom Unified Component Dock (Analog & Digital + User Custom ICs) */}
          {level.engine !== 'assembly' && level.engine !== 'micro' && level.engine !== 'parametric' && (
            <div className="shrink-0 px-14 py-2 bg-[#131c24] border-t border-[#243240] flex items-center justify-center gap-1.5 overflow-x-auto">
              <button
                type="button"
                onClick={() => {
                  setPlacingType(null);
                  setPlacingCustomIcId(null);
                  setDeleteMode(false);
                }}
                className={`px-3 py-1.5 text-xs font-medium rounded border cursor-pointer whitespace-nowrap shrink-0 ${
                  !placingType && !deleteMode
                    ? 'bg-[#e0a84b] text-[#11161b] border-[#e0a84b] font-semibold'
                    : 'bg-[#1a2530] text-[#cbd5e1] border-[#2c3c4c] hover:border-[#64748b]'
                }`}
              >
                {lang === 'zh' ? '连线 / 框选' : 'Wire / Select'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setPlacingType(null);
                  setPlacingCustomIcId(null);
                  setDeleteMode((d) => !d);
                }}
                className={`inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded border cursor-pointer whitespace-nowrap shrink-0 ${
                  deleteMode
                    ? 'bg-[#b91c1c] text-white border-[#ef4444]'
                    : 'bg-[#1a2530] text-[#cbd5e1] border-[#2c3c4c] hover:border-[#64748b]'
                }`}
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{lang === 'zh' ? '拆除' : 'Cut'}</span>
              </button>

              <div className="w-px h-5 bg-[#2a3947] mx-1 shrink-0" />

              {level.engine === 'analog'
                ? (level.allowedAnalog ?? []).map((type) => {
                    const active = placingType === type;
                    return (
                      <button
                        key={type}
                        type="button"
                        onClick={() => {
                          setDeleteMode(false);
                          setPlacingCustomIcId(null);
                          setPlacingType(active ? null : type);
                        }}
                        className={`px-3 py-1.5 text-xs font-medium rounded border cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                          active
                            ? 'bg-[#0284c7] text-white border-[#38bdf8]'
                            : 'bg-[#1a2530] text-[#e2e8f0] border-[#2c3c4c] hover:border-[#e0a84b]'
                        }`}
                      >
                        + {ANALOG_LABELS[type][lang]}
                      </button>
                    );
                  })
                : (
                  <>
                    {(level.allowedDigital ?? []).map((type) => {
                      const active = placingType === type && !placingCustomIcId;
                      return (
                        <button
                          key={type}
                          type="button"
                          onClick={() => {
                            setDeleteMode(false);
                            setPlacingCustomIcId(null);
                            setPlacingType(active ? null : type);
                          }}
                          className={`px-3 py-1.5 text-xs font-medium rounded border cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                            active
                              ? 'bg-[#15803d] text-white border-[#22c55e]'
                              : 'bg-[#1a2530] text-[#e2e8f0] border-[#2c3c4c] hover:border-[#22c55e]'
                          }`}
                        >
                          + {DIGITAL_LABELS[type][lang]}
                        </button>
                      );
                    })}

                    {Object.values(customIcs).length > 0 && (
                      <>
                        <div className="w-px h-5 bg-[#2a3947] mx-1 shrink-0" />
                        {Object.values(customIcs).map((ic) => {
                          const active =
                            placingType === 'custom_ic' && placingCustomIcId === ic.id;
                          return (
                            <button
                              key={ic.id}
                              type="button"
                              data-testid={`place-custom-ic-${ic.id}`}
                              onClick={() => {
                                setDeleteMode(false);
                                if (active) {
                                  setPlacingType(null);
                                  setPlacingCustomIcId(null);
                                } else {
                                  setPlacingType('custom_ic');
                                  setPlacingCustomIcId(ic.id);
                                }
                              }}
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-mono font-semibold rounded border cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                                active
                                  ? 'bg-[#0369a1] text-white border-[#38bdf8]'
                                  : 'bg-[#13212f] text-[#bae6fd] border-[#38bdf8]/40 hover:border-[#38bdf8]'
                              }`}
                            >
                              <span
                                className="w-2 h-2 rounded-full shrink-0"
                                style={{ backgroundColor: ic.color }}
                              />
                              <span>{ic.name}</span>
                            </button>
                          );
                        })}
                      </>
                    )}
                  </>
                )}
            </div>
          )}
        </div>

        {/* ==================== RIGHT CONCEPT, INSPECTOR & INSTRUMENT DECK ==================== */}
        <aside
          className={`${
            mobileDeckOpen
              ? 'fixed inset-y-13 right-0 z-30 w-80 shadow-2xl'
              : 'hidden lg:flex lg:w-80 xl:w-[340px]'
          } shrink-0 flex-col bg-[#111920] border-l border-[#243240] overflow-y-auto`}
        >
          <div className="p-4 space-y-5">
            {/* Mission Brief */}
            <section className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <div className="text-[11px] font-medium text-[#e0a84b]">
                  {level.conceptTag[lang]}
                </div>
                {chapterMeta?.storySceneId && (
                  <button
                    type="button"
                    onClick={() => openStoryScene(chapterMeta.storySceneId!)}
                    data-testid="replay-chapter-story"
                    className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium text-[#cbd5e1] hover:text-[#e0a84b] bg-[#16202a] border border-[#273847] rounded cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <MessageSquareText className="w-3 h-3 text-[#e0a84b]" />
                    <span>{lang === 'zh' ? '剧情' : 'Story'}</span>
                  </button>
                )}
              </div>
              <p className="text-xs text-[#94a3b8] leading-relaxed">
                {level.storyBrief[lang]}
              </p>
              <div
                className={`p-3 rounded-lg border text-xs leading-relaxed font-medium ${
                  level.engine === 'parametric' &&
                  parametricPhase === 'field' &&
                  level.parametricSpec?.fieldChallenge
                    ? 'bg-[#2a120a] border-[#f97316]/75 text-[#fed7aa]'
                    : 'bg-[#16202a] border-[#273847] text-[#faf6ee]'
                }`}
              >
                {level.engine === 'parametric' &&
                parametricPhase === 'field' &&
                level.parametricSpec?.fieldChallenge
                  ? level.parametricSpec.fieldChallenge.incidentPrompt[lang]
                  : level.taskPrompt[lang]}
              </div>

              {/* Latest Verification Diagnostic */}
              {lastOutcome && !lastOutcome.passed && (
                <div className="p-2.5 rounded-lg bg-[#2c1518] border border-[#991b1b] text-xs text-[#fecaca]">
                  {lang === 'zh' ? lastOutcome.summaryZh : lastOutcome.summaryEn}
                </div>
              )}
            </section>

            {/* Pro CAD Multi-Selection Group Actions */}
            {(level.engine === 'analog' || level.engine === 'digital') &&
              selectedIds.length > 1 && (
                <section
                  data-testid="cad-multiselect-bar"
                  className="p-3 rounded-lg bg-[#132230] border border-[#38bdf8]/45 space-y-2.5"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[#7dd3fc]">
                      {lang === 'zh'
                        ? `CAD 框选：已选中 ${selectedIds.length} 个元件`
                        : `CAD Group: ${selectedIds.length} Selected`}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedId(null);
                        setSelectedIds([]);
                      }}
                      className="text-[11px] text-[#94a3b8] hover:text-white cursor-pointer"
                    >
                      {lang === 'zh' ? '取消' : 'Clear'}
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={handleCopySelected}
                      className="inline-flex items-center justify-center gap-1.5 py-1.5 text-[11px] font-semibold bg-[#1b2d3e] hover:bg-[#243d54] text-[#e2e8f0] rounded cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5 text-[#38bdf8]" />
                      <span>{lang === 'zh' ? '复制 Ctrl+C' : 'Copy'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handlePasteClipboard}
                      disabled={!clipboard || clipboard.engine !== level.engine}
                      className="inline-flex items-center justify-center gap-1.5 py-1.5 text-[11px] font-semibold bg-[#1b2d3e] hover:bg-[#243d54] disabled:opacity-40 text-[#e2e8f0] rounded cursor-pointer"
                    >
                      <ClipboardPaste className="w-3.5 h-3.5 text-[#38bdf8]" />
                      <span>{lang === 'zh' ? '粘贴 Ctrl+V' : 'Paste'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleDuplicateSelected}
                      className="inline-flex items-center justify-center gap-1.5 py-1.5 text-[11px] font-semibold bg-[#1b2d3e] hover:bg-[#243d54] text-[#fde68a] rounded cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5 text-[#e0a84b]" />
                      <span>{lang === 'zh' ? '副本 Ctrl+D' : 'Duplicate'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleDeleteSelected}
                      className="inline-flex items-center justify-center gap-1.5 py-1.5 text-[11px] font-semibold bg-[#3b181d] hover:bg-[#522026] text-[#fca5a5] rounded cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>{lang === 'zh' ? '删除 Del' : 'Delete'}</span>
                    </button>
                  </div>
                </section>
              )}

            {/* Selected Component Inspector */}
            {selectedAnalog && selectedIds.length <= 1 && (
              <section className="p-3.5 rounded-lg bg-[#16202a] border border-[#2a3b4c] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#faf6ee]">
                    {ANALOG_LABELS[selectedAnalog.type][lang]} ({selectedAnalog.label ?? selectedAnalog.id})
                  </span>
                  <div className="flex items-center gap-1">
                    {!selectedAnalog.locked && (
                      <>
                        <button
                          type="button"
                          onClick={handleDuplicateSelected}
                          aria-label={lang === 'zh' ? '创建副本 (Ctrl+D)' : 'Duplicate (Ctrl+D)'}
                          className="p-1 text-[#cbd5e1] hover:text-white bg-[#1e2c3a] rounded cursor-pointer"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={handleRotateSelectedAnalog}
                          aria-label={lang === 'zh' ? '旋转元件 (R)' : 'Rotate (R)'}
                          className="p-1 text-[#cbd5e1] hover:text-white bg-[#1e2c3a] rounded cursor-pointer"
                        >
                          <RotateCw className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteComponent(selectedAnalog.id)}
                          aria-label={lang === 'zh' ? '删除元件' : 'Delete'}
                          className="p-1 text-[#fca5a5] hover:text-white bg-[#3b181d] rounded cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {selectedAnalog.type === 'resistor' && !selectedAnalog.locked && (
                  <label className="block space-y-1">
                    <div className="flex justify-between text-xs font-mono tabular-nums text-[#cbd5e1]">
                      <span>{lang === 'zh' ? '电阻阻值 R' : 'Resistance R'}</span>
                      <span className="text-[#e0a84b]">
                        {selectedAnalog.resistance ?? 10} Ω
                      </span>
                    </div>
                    <input
                      type="range"
                      min={2}
                      max={100}
                      step={1}
                      value={selectedAnalog.resistance ?? 10}
                      onChange={(e) => {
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
                  </label>
                )}

                {selectedAnalog.type === 'rheostat' && (
                  <label className="block space-y-1">
                    <div className="flex justify-between text-xs font-mono tabular-nums text-[#cbd5e1]">
                      <span>{lang === 'zh' ? '滑片位置' : 'Wiper Position'}</span>
                      <span className="text-[#e0a84b]">
                        {Math.round((selectedAnalog.slider ?? 0.5) * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={2}
                      max={98}
                      step={1}
                      value={Math.round((selectedAnalog.slider ?? 0.5) * 100)}
                      onChange={(e) => {
                        const val = Number(e.target.value) / 100;
                        setAnalogComponents((prev) =>
                          prev.map((c) =>
                            c.id === selectedAnalog.id ? { ...c, slider: val } : c
                          )
                        );
                      }}
                      className="w-full accent-[#e0a84b]"
                    />
                  </label>
                )}

                {selectedAnalog.type === 'battery' && !selectedAnalog.locked && (
                  <label className="block space-y-1">
                    <div className="flex justify-between text-xs font-mono tabular-nums text-[#cbd5e1]">
                      <span>{lang === 'zh' ? '电源电压' : 'Voltage'}</span>
                      <span className="text-[#e0a84b]">
                        {selectedAnalog.voltage ?? 6} V
                      </span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={24}
                      step={1}
                      value={selectedAnalog.voltage ?? 6}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setAnalogComponents((prev) =>
                          prev.map((c) =>
                            c.id === selectedAnalog.id
                              ? { ...c, voltage: val, label: `${val}V` }
                              : c
                          )
                        );
                      }}
                      className="w-full accent-[#e0a84b]"
                    />
                  </label>
                )}

                {(selectedAnalog.type === 'switch' ||
                  selectedAnalog.type === 'spdt' ||
                  selectedAnalog.type === 'probe_in') && (
                  <button
                    type="button"
                    onClick={() => handleToggleInteractive(selectedAnalog.id)}
                    className="w-full py-2 text-xs font-semibold bg-[#223242] hover:bg-[#2c4054] text-[#faf6ee] rounded cursor-pointer"
                  >
                    {lang === 'zh' ? '切换状态' : 'Toggle State'}
                  </button>
                )}
              </section>
            )}

            {/* Digital Selected Gate Inspector + Custom IC Info + Microscopic CMOS X-Ray Peek! */}
            {selectedDigital && selectedIds.length <= 1 && (
              <section className="p-3.5 rounded-lg bg-[#16202a] border border-[#2a3b4c] space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#faf6ee]">
                    {selectedDigital.type === 'custom_ic'
                      ? `${DIGITAL_LABELS.custom_ic[lang]} · ${
                          (selectedDigital.customIcId &&
                            customIcs[selectedDigital.customIcId]?.name) ||
                          selectedDigital.label ||
                          'IC'
                        }`
                      : DIGITAL_LABELS[selectedDigital.type][lang]}
                  </span>
                  {!selectedDigital.locked && (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={handleDuplicateSelected}
                        aria-label={lang === 'zh' ? '创建副本 (Ctrl+D)' : 'Duplicate (Ctrl+D)'}
                        className="p-1 text-[#cbd5e1] hover:text-white bg-[#1e2c3a] rounded cursor-pointer"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteComponent(selectedDigital.id)}
                        aria-label={lang === 'zh' ? '删除逻辑门' : 'Delete Gate'}
                        className="p-1 text-[#fca5a5] bg-[#3b181d] rounded cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>

                {selectedDigital.type === 'custom_ic' &&
                  selectedDigital.customIcId &&
                  customIcs[selectedDigital.customIcId] && (
                    <div className="p-2.5 rounded bg-[#0c141d] border border-[#253646] space-y-1 text-[11px] font-mono text-[#94a3b8]">
                      <div className="flex items-center justify-between">
                        <span>{lang === 'zh' ? '引脚拓扑' : 'Pinout'}</span>
                        <span className="text-[#7dd3fc]">
                          {customIcs[selectedDigital.customIcId].inputLabels.join(',')} →{' '}
                          {customIcs[selectedDigital.customIcId].outputLabels.join(',')}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>{lang === 'zh' ? '封装指标' : 'Metrics'}</span>
                        <span className="text-[#e2e8f0]">
                          Cost {customIcs[selectedDigital.customIcId].gateCost} · Delay{' '}
                          {customIcs[selectedDigital.customIcId].delay}
                        </span>
                      </div>
                    </div>
                  )}

                {selectedDigital.type === 'nand' && (
                  <button
                    type="button"
                    onClick={() => setShowXRay(true)}
                    data-testid="cmos-xray-button"
                    className="w-full inline-flex items-center justify-center gap-2 py-2 text-xs font-semibold bg-[#2b2316] hover:bg-[#3a2f1d] text-[#f59e0b] border border-[#e0a84b]/50 rounded cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>
                      {lang === 'zh'
                        ? '微观透视：查看内部 4 管 CMOS'
                        : 'CMOS X-Ray: View 4 MOSFETs'}
                    </span>
                  </button>
                )}
              </section>
            )}

            {/* Always-accessible CMOS X-Ray Peek button in Digital Era */}
            {level.engine === 'digital' &&
              digitalComponents.some((c) => c.type === 'nand') &&
              selectedDigital?.type !== 'nand' && (
                <button
                  type="button"
                  onClick={() => setShowXRay(true)}
                  data-testid="cmos-xray-shortcut"
                  className="w-full inline-flex items-center justify-center gap-2 py-2 text-xs font-medium bg-[#18222c] hover:bg-[#21303d] text-[#e0a84b] border border-[#2f4254] rounded-lg cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>
                    {lang === 'zh'
                      ? '微观透视 NAND 内部晶体管'
                      : 'X-Ray NAND Gate Transistors'}
                  </span>
                </button>
              )}

            {/* Analog Live Oscilloscope & Multimeter */}
            {level.engine === 'analog' && (
              <section className="pt-1 border-t border-[#22313f]">
                <OscilloscopePanel
                  lang={lang}
                  samples={scopeSamples}
                  latestVoltage={scopeVoltage}
                  latestCurrent={scopeCurrent}
                  totalPower={analogSim?.totalPower ?? 0}
                  channelLabel={scopeTarget?.label ?? 'CH1'}
                  showDischarge={hasCapacitor}
                  onDischarge={() => {
                    transientRef.current = createTransientState();
                    setCapVoltages({});
                    setScopeSamples(new Array(48).fill(0));
                  }}
                />
              </section>
            )}

            {/* Analog CMOS Truth Table for 2-15 / 2-16 */}
            {liveAnalogCmosVerify?.analogTruthRows && (
              <section className="pt-2 border-t border-[#22313f] space-y-2">
                <div className="text-xs font-semibold text-[#cbd5e1]">
                  {level.objective.kind === 'analog_cmos_not' ||
                  level.objective.kind === 'analog_cmos_nand'
                    ? lang === 'zh'
                      ? 'CMOS 电平核对'
                      : 'CMOS Voltage Verification'
                    : lang === 'zh'
                      ? '模拟逻辑电平核对'
                      : 'Analog Logic Voltage Check'}
                </div>
                <table className="w-full text-[11px] font-mono tabular-nums bg-[#0c1319] border border-[#202f3d] rounded overflow-hidden">
                  <thead className="bg-[#15202b] text-[#94a3b8]">
                    <tr>
                      {Object.keys(liveAnalogCmosVerify.analogTruthRows[0].inputs).map(
                        (k) => (
                          <th key={k} className="px-2 py-1.5 text-center">
                            {k}
                          </th>
                        )
                      )}
                      <th className="px-2 py-1.5 text-center">OUT(V)</th>
                      <th className="px-2 py-1.5 text-center">EXP</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1b2936]">
                    {liveAnalogCmosVerify.analogTruthRows.map((row, idx) => (
                      <tr
                        key={idx}
                        className={row.passed ? 'text-[#86efac]' : 'text-[#fca5a5]'}
                      >
                        {Object.values(row.inputs).map((v, j) => (
                          <td key={j} className="px-2 py-1 text-center">
                            {v ? '5V' : '0V'}
                          </td>
                        ))}
                        <td className="px-2 py-1 text-center">
                          {row.outputVoltage.toFixed(1)}V
                        </td>
                        <td className="px-2 py-1 text-center font-bold">
                          {row.expectedBit ? '5V' : '0V'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
            )}

            {/* Digital Live Truth Table Verifier */}
            {level.engine === 'digital' && liveDigitalVerify?.truthRows && (
              <section className="pt-2 border-t border-[#22313f] space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#cbd5e1]">
                    {lang === 'zh' ? '真值表实时核对' : 'Live Truth Table'}
                  </span>
                  <span className="font-mono tabular-nums text-[11px] text-[#94a3b8]">
                    {lang === 'zh' ? '成本' : 'Cost'} {liveDigitalVerify.cost} ·{' '}
                    {lang === 'zh' ? '延迟' : 'Delay'} {liveDigitalVerify.metric}
                  </span>
                </div>
                <table className="w-full text-[11px] font-mono tabular-nums bg-[#0c1319] border border-[#202f3d] rounded overflow-hidden">
                  <thead className="bg-[#15202b] text-[#94a3b8]">
                    <tr>
                      {Object.keys(liveDigitalVerify.truthRows[0].inputs).map((k) => (
                        <th key={k} className="px-2 py-1.5 text-center">
                          {k}
                        </th>
                      ))}
                      {Object.keys(liveDigitalVerify.truthRows[0].expected).map((k) => (
                        <th key={k} className="px-2 py-1.5 text-center">
                          {k}
                        </th>
                      ))}
                      <th className="px-2 py-1.5 text-center">OK</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1b2936]">
                    {liveDigitalVerify.truthRows.map((row, idx) => (
                      <tr
                        key={idx}
                        className={row.passed ? 'text-[#86efac]' : 'text-[#cbd5e1]'}
                      >
                        {Object.values(row.inputs).map((v, j) => (
                          <td key={j} className="px-2 py-1 text-center">
                            {v}
                          </td>
                        ))}
                        {Object.entries(row.expected).map(([k, exp]) => (
                          <td key={k} className="px-2 py-1 text-center">
                            {row.actual?.[k] ?? 0}
                            <span className="text-[#64748b]">/{exp}</span>
                          </td>
                        ))}
                        <td className="px-2 py-1 text-center font-bold">
                          {row.passed ? '✓' : '×'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
            )}

            {/* Digital Live Logic Analyzer (Sequential Timing Diagram) */}
            {hasDelayGate && digitalOutputChannels.length > 0 && (
              <section
                className="pt-2 border-t border-[#22313f] space-y-2"
                data-testid="digital-logic-analyzer"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#e9d5ff]">
                    <Activity className="w-3.5 h-3.5 text-[#a855f7]" />
                    <span>
                      {lang === 'zh' ? '数字时序逻辑分析仪' : 'Digital Logic Analyzer'}
                    </span>
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span
                      className="font-mono tabular-nums text-[11px] text-[#c084fc]"
                      data-testid="logic-analyzer-tick"
                    >
                      T:{clockTick}
                    </span>
                    <button
                      type="button"
                      onClick={resetDigitalClock}
                      data-testid="digital-clock-reset"
                      className="px-1.5 py-0.5 text-[10px] font-medium text-[#94a3b8] hover:text-white bg-[#1a2530] border border-[#2c3c4c] rounded cursor-pointer"
                    >
                      {lang === 'zh' ? '清零' : 'Reset'}
                    </button>
                  </div>
                </div>

                <div className="p-2.5 rounded-lg bg-[#0a1116] border border-[#243445] space-y-2">
                  {digitalOutputChannels.map((ch) => {
                    const samples: Array<0 | 1 | null> = [];
                    const pad = Math.max(0, 12 - logicHistory.length);
                    for (let i = 0; i < pad; i++) samples.push(null);
                    for (const snap of logicHistory.slice(-12)) {
                      samples.push(snap[ch.label] ?? 0);
                    }
                    return (
                      <div key={ch.id} className="flex items-center gap-2">
                        <div className="w-12 shrink-0 flex items-center justify-between font-mono text-[11px]">
                          <span className="text-[#cbd5e1] truncate" title={ch.label}>
                            {ch.label}
                          </span>
                          <span
                            className={`font-bold ${
                              ch.live === 1 ? 'text-[#4ade80]' : 'text-[#64748b]'
                            }`}
                          >
                            {ch.live}
                          </span>
                        </div>
                        <div className="flex-1 grid grid-cols-13 gap-0.5 h-5 items-end">
                          {samples.map((bit, idx) => (
                            <div
                              key={idx}
                              className={`h-full rounded-[2px] flex flex-col justify-end overflow-hidden ${
                                bit === null
                                  ? 'bg-[#121c25] border-b border-[#1e2d3b]'
                                  : bit === 1
                                    ? 'bg-[#14532d]/80 border-t-2 border-[#4ade80]'
                                    : 'bg-[#111a22] border-b-2 border-[#475569]'
                              }`}
                            />
                          ))}
                          <div
                            title={lang === 'zh' ? '当前拍' : 'Live'}
                            className={`h-full rounded-[2px] ${
                              ch.live === 1
                                ? 'bg-[#22c55e] border-t-2 border-[#dcfce7]'
                                : 'bg-[#1e293b] border-b-2 border-[#94a3b8]'
                            }`}
                          />
                        </div>
                      </div>
                    );
                  })}
                  <div className="flex items-center justify-between text-[10px] text-[#64748b] pt-0.5 border-t border-[#18232e]">
                    <span>
                      {logicHistory.length === 0
                        ? lang === 'zh'
                          ? '点击上方「单步时钟」或「自动时钟」捕获波形'
                          : 'Click Step or Auto CLK to capture waveform'
                        : lang === 'zh'
                          ? `最近 ${Math.min(12, logicHistory.length)} 拍历史 + 当前实时电平`
                          : `Last ${Math.min(12, logicHistory.length)} ticks + live state`}
                    </span>
                    <span className="font-mono text-[#4ade80]">
                      {autoClock ? '● RUN' : '○ HOLD'}
                    </span>
                  </div>
                </div>
              </section>
            )}

            {/* 3-Level Progressive Hint Ladder */}
            <section className="pt-2 border-t border-[#22313f] space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#cbd5e1]">
                  <HelpCircle className="w-3.5 h-3.5 text-[#e0a84b]" />
                  <span>{lang === 'zh' ? '三级渐进提示' : 'Hint Ladder'}</span>
                </span>
                <div className="flex items-center gap-1">
                  {([1, 2, 3] as const).map((tier) => (
                    <button
                      key={tier}
                      type="button"
                      onClick={() => {
                        if (hintTier !== tier) {
                          setUsedHintInLevel(true);
                        }
                        setHintTier(hintTier === tier ? 0 : tier);
                      }}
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
                    {level.hints[hintTier - 1].title[lang]}
                  </div>
                  <p className="text-xs text-[#cbd5e1] leading-relaxed">
                    {level.hints[hintTier - 1].body[lang]}
                  </p>
                  {hintTier === 3 &&
                    level.objective.kind !== 'sandbox' &&
                    (!hasAttemptedVerify && !bypassAntiCopy ? (
                      <div
                        data-testid="anti-copy-lock"
                        className="p-2.5 rounded-lg bg-[#1d1508] border border-[#eab308]/45 space-y-2"
                      >
                        <div className="text-[11px] font-bold text-[#fbbf24]">
                          {lang === 'zh'
                            ? '第一性原则 · 防抄作业保护'
                            : 'First Principles · Anti-Copy Lock'}
                        </div>
                        <p className="text-[11px] text-[#fde68a]/90 leading-relaxed">
                          {lang === 'zh'
                            ? '先凭自己核实的事实动手搭一版，点击至少 1 次「验证测试」观察真实物理反馈后，再解锁标准方案对照——避免中途偷看图纸被吸回旧模板。'
                            : 'Build and click Verify at least once from your own verified facts first, then compare with the reference blueprint—so you do not get pulled back into blind copying.'}
                        </p>
                        <button
                          type="button"
                          data-testid="anti-copy-bypass"
                          onClick={() => setBypassAntiCopy(true)}
                          className="text-[11px] text-[#94a3b8] hover:text-[#fde68a] underline cursor-pointer"
                        >
                          {lang === 'zh'
                            ? '我彻底卡住了 · 跳过试错直接对照'
                            : 'I am stuck · Unlock reference anyway'}
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        data-testid="load-demo-solution"
                        onClick={handleLoadReferenceSolution}
                        className="w-full py-2 text-xs font-semibold bg-[#e0a84b] hover:bg-[#ebb75d] text-[#11161b] rounded cursor-pointer"
                      >
                        {lang === 'zh'
                          ? '对照并加载参考方案'
                          : 'Compare & Load Reference'}
                      </button>
                    ))}
                </div>
              )}
            </section>
          </div>
        </aside>
      </div>

      {/* ==================== MODALS ==================== */}
      {showTechTree && (
        <TechTreeModal
          lang={lang}
          currentLevelId={level.id}
          academyMode={academyMode}
          onToggleAcademy={() => setAcademyMode((a) => !a)}
          scores={scores}
          onSelectLevel={(id) => {
            switchLevel(id);
            setScreen('playing');
          }}
          onPlayStory={(sceneId) => openStoryScene(sceneId)}
          onOpenAtlas={() => setShowAtlas(true)}
          onClose={() => setShowTechTree(false)}
        />
      )}

      {showKingdom && (
        <ElectricKingdomModal
          lang={lang}
          currentLevelId={level.id}
          scores={scores}
          onSelectLevel={(id) => {
            setAcademyMode(true);
            switchLevel(id);
            setScreen('playing');
          }}
          onClose={() => setShowKingdom(false)}
        />
      )}

      {showAtlas && (
        <ElectricityAtlasModal
          lang={lang}
          scores={scores}
          onSelectLevel={(id) => {
            setAcademyMode(true);
            switchLevel(id);
            setScreen('playing');
          }}
          onClose={() => setShowAtlas(false)}
        />
      )}

      {showCodex && (
        <CodexModal
          lang={lang}
          onOpenFirstPrinciples={() => setShowFirstPrinciples(true)}
          onClose={() => setShowCodex(false)}
        />
      )}

      {showFirstPrinciples && (
        <FirstPrinciplesHandbookModal
          lang={lang}
          onJumpMegaProject={(megaId) => {
            setShowFirstPrinciples(false);
            setInitialMegaId(megaId);
            setScreen('megaprojects');
          }}
          onClose={() => setShowFirstPrinciples(false)}
        />
      )}

      {showXRay && (
        <CmosXRayModal lang={lang} onClose={() => setShowXRay(false)} />
      )}

      {showIcPackager && level.engine === 'digital' && (
        <CustomIcPackagerModal
          lang={lang}
          digitalComponents={digitalComponents}
          digitalWires={digitalWires}
          customIcs={customIcs}
          defaultName={level.code.replace(/[^A-Za-z0-9]/g, '_').slice(0, 10) || 'MY_IC'}
          onSaveIc={(ic) => {
            setCustomIcs((prev) => ({ ...prev, [ic.id]: ic }));
          }}
          onSelectIcToPlace={(icId) => {
            setDeleteMode(false);
            setPlacingType('custom_ic');
            setPlacingCustomIcId(icId);
          }}
          onDeleteIc={(icId) => {
            setCustomIcs((prev) => {
              const next = { ...prev };
              delete next[icId];
              return next;
            });
            if (placingCustomIcId === icId) {
              setPlacingType(null);
              setPlacingCustomIcId(null);
            }
          }}
          onClose={() => setShowIcPackager(false)}
        />
      )}

      {showBlueprintModal &&
        (level.engine === 'analog' || level.engine === 'digital') && (
          <BlueprintShareModal
            lang={lang}
            engine={level.engine}
            levelTitle={`${level.code} ${level.title[lang]}`}
            analogComponents={analogComponents}
            analogWires={analogWires}
            digitalComponents={digitalComponents}
            digitalWires={digitalWires}
            customIcs={customIcs}
            onImportBlueprint={handleImportBlueprint}
            onClose={() => setShowBlueprintModal(false)}
          />
        )}

      {activeStoryId && getStoryScene(activeStoryId) && (
        <StoryCutsceneModal
          key={activeStoryId}
          lang={lang}
          scene={getStoryScene(activeStoryId)!}
          onClose={() => setActiveStoryId(null)}
        />
      )}

      {showLeapModal && (
        <AbstractionLeapModal
          lang={lang}
          onEnterDigitalEra={() => {
            setShowLeapModal(false);
            switchLevel('3-03');
            setScreen('playing');
          }}
        />
      )}

      {showFinaleModal && (
        <GrandFinaleModal
          lang={lang}
          completedCount={completedCount}
          totalCount={campaignLevels.length}
          ticks={lastOutcome?.metric ?? 0}
          onPlayEpilogueStory={() => {
            setShowFinaleModal(false);
            openStoryScene('grand_finale');
          }}
          onOpenSandbox={() => {
            setShowFinaleModal(false);
            switchLevel('sandbox-analog', false);
            setScreen('playing');
          }}
          onOpenTechTree={() => {
            setShowFinaleModal(false);
            setShowTechTree(true);
          }}
          onClose={() => setShowFinaleModal(false)}
        />
      )}

      {screen === 'gameover' && lastOutcome?.passed && (
        <VictoryModal
          key={`${level.id}-${lastOutcome.cost}-${lastOutcome.metric}`}
          lang={lang}
          level={level}
          cost={lastOutcome.cost}
          metric={lastOutcome.metric}
          summary={lang === 'zh' ? lastOutcome.summaryZh : lastOutcome.summaryEn}
          masteryGrade={lastMasteryGrade}
          hasNextLevel={Boolean(nextCampaignLevel)}
          onFeynmanVerified={(firstTryPassed) => {
            setScores((prev) => {
              const existing = prev[level.id];
              if (!existing) return prev;
              const upgradedGrade: MasteryGrade =
                existing.masteryGrade === 'master' ||
                (firstTryPassed && predictionFirstTry && !usedHintInLevel)
                  ? 'master'
                  : 'engineer';
              return {
                ...prev,
                [level.id]: {
                  ...existing,
                  feynmanPassed: true,
                  masteryGrade: upgradedGrade,
                },
              };
            });
          }}
          onNextLevel={() => {
            if (nextCampaignLevel) {
              switchLevel(nextCampaignLevel.id);
              setScreen('playing');
            }
          }}
          onReplay={() => setScreen('playing')}
          onOpenTechTree={() => {
            setScreen('playing');
            setShowTechTree(true);
          }}
        />
      )}

      {screen === 'paused' && (
        <PauseModal
          lang={lang}
          onResume={() => setScreen('playing')}
          onRestart={() => {
            loadLevelData(levelId);
            setScreen('playing');
          }}
          onOpenTechTree={() => {
            setScreen('playing');
            setShowTechTree(true);
          }}
          onExportSave={() => {
            try {
              const payload = JSON.stringify(
                { version: 1, scores, academyMode, lang, seenStories, customIcs },
                null,
                2
              );
              const blob = new Blob([payload], { type: 'application/json' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = 'volts-to-turing-save.json';
              document.body.appendChild(a);
              a.click();
              a.remove();
              URL.revokeObjectURL(url);
            } catch {
              // Ignore download failure in restricted sandboxes
            }
          }}
          onImportSave={(jsonText: string) => {
            try {
              const parsed = JSON.parse(jsonText);
              if (!parsed || typeof parsed !== 'object' || typeof parsed.scores !== 'object') {
                return false;
              }
              setScores(parsed.scores);
              if (typeof parsed.academyMode === 'boolean') setAcademyMode(parsed.academyMode);
              if (parsed.lang === 'en' || parsed.lang === 'zh') setLang(parsed.lang);
              if (Array.isArray(parsed.seenStories)) setSeenStories(parsed.seenStories);
              if (parsed.customIcs && typeof parsed.customIcs === 'object') {
                setCustomIcs(parsed.customIcs);
              }
              return true;
            } catch {
              return false;
            }
          }}
          onReturnTitle={() => setScreen('title')}
        />
      )}
    </div>
  );
}
