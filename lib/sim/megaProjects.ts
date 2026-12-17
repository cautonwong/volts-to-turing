import {
  AnalogComponent,
  AnalogComponentType,
  AnalogSimResult,
  BiText,
  CircuitWire,
  DigitalComponent,
  DigitalGateType,
} from './types';
import { solveAnalogCircuit } from './mnaSolver';
import { evaluateDigitalCircuit } from './digitalSolver';
import { assembleArc8 } from './arc8Cpu';
import {
  DATAGRID_SCENARIO_TICKS,
  EXTRA_MEGA_PROJECTS,
  MEGA_CAMPAIGN_ORDER,
  MEGA_PROJECT_DOMAINS,
  MegaCampaignMastery,
  ROVER_CRATER_WAVES,
  ROVER_GOLD_CODE,
  ROVER_STARTER_CODE,
  computeMegaCampaignMastery,
  runDataGridMegaTrial,
  runRoverMegaTrial,
} from './megaProjectsExtra';

export {
  DATAGRID_SCENARIO_TICKS,
  MEGA_CAMPAIGN_ORDER,
  MEGA_PROJECT_DOMAINS,
  ROVER_CRATER_WAVES,
  ROVER_GOLD_CODE,
  ROVER_STARTER_CODE,
  computeMegaCampaignMastery,
  runDataGridMegaTrial,
  runRoverMegaTrial,
};
export type { MegaCampaignMastery };

/* ============================================================================
 * IMMERSIVE ENGINEERING MEGA-PROJECTS ("寓教于乐 · 玩中学 · 学中玩")
 * Complete 6-Chapter "Volts to Turing" Grand Engineering Campaign (18★)
 * ============================================================================ */

export type MegaProjectId =
  | 'mega-lighthouse'
  | 'mega-railway'
  | 'mega-hospital'
  | 'mega-reactor'
  | 'mega-datagrid'
  | 'mega-rover';

export interface MegaWaveDef {
  id: string;
  index: 1 | 2 | 3 | 4;
  title: BiText;
  subtitle: BiText;
  durationTicks: number;
  /** Lighthouse analog wave voltage (can sag to 9.5V, surge to 20V, or reverse to -12V!) */
  supplyVoltage?: number;
  /** Hospital dual-source wave voltages */
  gridVoltage?: number;
  backupVoltage?: number;
  /** Weather / environment visual mood */
  weather?: 'dusk' | 'gale' | 'lightning' | 'reverse_fault' | 'normal' | 'blackout' | 'surge';
}

export interface ReactorTickScenario {
  waveIndex: 1 | 2 | 3 | 4;
  overheat: 0 | 1;
  ack: 0 | 1;
  expectedAlarm: 0 | 1;
  expectedSafe: 0 | 1;
  coreTempC: number;
  eventLabel: BiText;
}

export interface RailwayTickScenario {
  waveIndex: 1 | 2 | 3 | 4;
  west: 0 | 1;
  east: 0 | 1;
  manual: 0 | 1;
  trainPos: number; // -0.3 to 1.3 across track (-1 if no train)
  trainDir: 'east' | 'west' | 'both' | 'none';
  carsWaiting: number;
  eventLabel: BiText;
}

export interface MegaProjectDef {
  id: MegaProjectId;
  code: string;
  engine: 'analog' | 'digital' | 'cpu';
  title: BiText;
  subtitle: BiText;
  estimatedMinutes: string;
  trueGoal: BiText;
  storyBrief: BiText;
  starRules: {
    star1: BiText;
    star2: BiText;
    star3: BiText;
  };
  allowedAnalog?: AnalogComponentType[];
  allowedDigital?: DigitalGateType[];
  partCosts: Partial<Record<AnalogComponentType | DigitalGateType, number>>;
  silverBudget: number;
  goldBudget: number;
  silverMaxPowerW?: number;
  goldMaxTempC?: number;
  waves: MegaWaveDef[];
  initialAnalog?: { components: AnalogComponent[]; wires: CircuitWire[] };
  solutionAnalog?: { components: AnalogComponent[]; wires: CircuitWire[] };
  initialDigital?: { components: DigitalComponent[]; wires: CircuitWire[] };
  solutionDigital?: { components: DigitalComponent[]; wires: CircuitWire[] };
  initialCpuCode?: string;
  solutionCpuCode?: string;
  hints: Array<{ title: BiText; body: BiText }>;
  feynmanQuestion: {
    prompt: BiText;
    options: Array<{
      kind: 'truth' | 'jargon' | 'myth';
      text: BiText;
      feedback: BiText;
    }>;
  };
}

export interface MegaWaveOutcome {
  waveIndex: 1 | 2 | 3 | 4;
  status: 'pending' | 'running' | 'passed' | 'failed';
  detailZh: string;
  detailEn: string;
}

export interface MegaTickSnapshot {
  tick: number;
  totalTicks: number;
  waveIndex: 1 | 2 | 3 | 4;
  failed: boolean;
  failReasonZh?: string;
  failReasonEn?: string;
  // Lighthouse / Hospital analog world telemetry
  supplyVoltage?: number;
  gridVoltage?: number;
  backupVoltage?: number;
  gridCurrentA?: number;
  backupCurrentA?: number;
  activePowerSource?: 'grid' | 'backup' | 'none' | 'fault';
  mainBrightness?: number;
  auxBrightness?: number;
  totalPowerW?: number;
  tempC?: number;
  diodeBlocking?: boolean;
  burnedOut?: boolean;
  shortCircuit?: boolean;
  weather?: 'dusk' | 'gale' | 'lightning' | 'reverse_fault' | 'normal' | 'blackout' | 'surge';
  analogSim?: AnalogSimResult;
  // Railway live world telemetry
  westSensor?: 0 | 1;
  eastSensor?: 0 | 1;
  manualSensor?: 0 | 1;
  gateClosed?: boolean;
  carGreen?: boolean;
  trainPos?: number;
  trainDir?: 'east' | 'west' | 'both' | 'none';
  carsPassed?: number;
  crashOccurred?: boolean;
  gridlockOccurred?: boolean;
  // Reactor sequential latch telemetry
  overheatSensor?: 0 | 1;
  ackButton?: 0 | 1;
  alarmActive?: boolean;
  safeActive?: boolean;
  latchedMemoryBit?: 0 | 1;
  coreTempC?: number;
  meltdownOccurred?: boolean;
  digitalDelayStates?: Record<string, 0 | 1>;
  // DataGrid 2-bit ALU telemetry
  solarA?: number;
  windB?: number;
  expectedSum?: number;
  actualSum?: number;
  actualS0?: 0 | 1;
  actualS1?: 0 | 1;
  tripActive?: boolean;
  gridOverloadFault?: boolean;
  // Mars Rover ARC-8 CPU telemetry
  roverGrid?: number[][];
  roverX?: number;
  roverY?: number;
  roverDir?: 0 | 1 | 2 | 3;
  roverTrail?: Array<{ x: number; y: number }>;
  roverReachedExit?: boolean;
  roverRegs?: { R0: number; R1: number; R2: number; R3: number; R4: number; R5: number };
  roverPc?: number;
  roverLastLine?: number | null;
  roverTicks?: number;
  roverInstructionCount?: number;
  eventLabel?: BiText;
}

export interface MegaTrialSummary {
  passed: boolean;
  stars: 0 | 1 | 2 | 3;
  buildCost: number;
  peakPowerW: number;
  peakTempC: number;
  gateCount: number;
  failedAtWave?: 1 | 2 | 3 | 4;
  failReasonZh?: string;
  failReasonEn?: string;
  waveOutcomes: MegaWaveOutcome[];
  timeline: MegaTickSnapshot[];
}

export interface MegaProjectRecord {
  completed: boolean;
  bestStars: 0 | 1 | 2 | 3;
  bestCost: number;
  feynmanPassed?: boolean;
}

/* ---------- 16-TICK RAILWAY CROSSING SCENARIO (COVERS ALL 8 INPUT COMBINATIONS!) ---------- */
export const RAILWAY_SCENARIO_TICKS: RailwayTickScenario[] = [
  // Wave 1: Clear highway normal traffic (W=0, E=0, M=0)
  {
    waveIndex: 1,
    west: 0,
    east: 0,
    manual: 0,
    trainPos: -1,
    trainDir: 'none',
    carsWaiting: 0,
    eventLabel: { zh: '公路畅通 · 车流正常通过道口', en: 'Highway Clear · Cars Crossing Normally' },
  },
  {
    waveIndex: 1,
    west: 0,
    east: 0,
    manual: 0,
    trainPos: -1,
    trainDir: 'none',
    carsWaiting: 0,
    eventLabel: { zh: '早高峰车队顺畅通行', en: 'Morning Traffic Flowing Smoothly' },
  },
  {
    waveIndex: 1,
    west: 0,
    east: 0,
    manual: 0,
    trainPos: -1,
    trainDir: 'none',
    carsWaiting: 0,
    eventLabel: { zh: '无列车接近 · 道闸保持抬起', en: 'No Train · Boom Gate Stays Open' },
  },
  {
    waveIndex: 1,
    west: 0,
    east: 0,
    manual: 0,
    trainPos: -1,
    trainDir: 'none',
    carsWaiting: 0,
    eventLabel: { zh: '第 1 波车流通行测试通过', en: 'Wave 1 Highway Throughput Clear' },
  },

  // Wave 2: Westbound Express Train approaches & speeds across (W=1, E=0, M=0)
  {
    waveIndex: 2,
    west: 1,
    east: 0,
    manual: 0,
    trainPos: 0.12,
    trainDir: 'east',
    carsWaiting: 2,
    eventLabel: { zh: '西侧传感器触发！快车高速驶近！', en: 'West Sensor Triggered! Express Approaching!' },
  },
  {
    waveIndex: 2,
    west: 1,
    east: 0,
    manual: 0,
    trainPos: 0.48,
    trainDir: 'east',
    carsWaiting: 3,
    eventLabel: { zh: '特快列车正穿过道口！严禁放车！', en: 'Express Crossing Intersection! Hold All Cars!' },
  },
  {
    waveIndex: 2,
    west: 1,
    east: 0,
    manual: 0,
    trainPos: 0.85,
    trainDir: 'east',
    carsWaiting: 3,
    eventLabel: { zh: '车尾驶离道口，保持落杆', en: 'Tail Clearing Crossing, Keep Gate Down' },
  },
  {
    waveIndex: 2,
    west: 0,
    east: 0,
    manual: 0,
    trainPos: -1,
    trainDir: 'none',
    carsWaiting: 0,
    eventLabel: { zh: '列车完全通过 · 立即抬杆放行！', en: 'Track Clear · Reopen Gate & Green Light!' },
  },

  // Wave 3: Dual-Direction Trains Overlapping (E=1 -> W=1,E=1 -> W=1)
  {
    waveIndex: 3,
    west: 0,
    east: 1,
    manual: 0,
    trainPos: 0.88,
    trainDir: 'west',
    carsWaiting: 2,
    eventLabel: { zh: '东侧货运列车驶来！触发 E 传感器', en: 'East Freight Train Approaching (E=1)!' },
  },
  {
    waveIndex: 3,
    west: 1,
    east: 1,
    manual: 0,
    trainPos: 0.5,
    trainDir: 'both',
    carsWaiting: 4,
    eventLabel: { zh: '双向列车道口交会（W=1 且 E=1）！', en: 'Dual Trains Passing Simultaneously (W=1, E=1)!' },
  },
  {
    waveIndex: 3,
    west: 1,
    east: 0,
    manual: 0,
    trainPos: 0.72,
    trainDir: 'east',
    carsWaiting: 4,
    eventLabel: { zh: '东车刚走、西车未离，绝不能提前抬杆！', en: 'East Cleared but West Still Active — Hold Gate!' },
  },
  {
    waveIndex: 3,
    west: 0,
    east: 0,
    manual: 0,
    trainPos: -1,
    trainDir: 'none',
    carsWaiting: 0,
    eventLabel: { zh: '双车交会安全结束 · 恢复公路绿灯', en: 'Dual Pass Complete · Highway Green Restored' },
  },

  // Wave 4: Station Master Emergency Manual Override + Combined States (M=1 with 00, 10, 01, 11)
  {
    waveIndex: 4,
    west: 0,
    east: 0,
    manual: 1,
    trainPos: -1,
    trainDir: 'none',
    carsWaiting: 2,
    eventLabel: { zh: '暴雪道轨检修！站长按下人工封锁 M=1', en: 'Blizzard Track Repair! Manual Lock M=1!' },
  },
  {
    waveIndex: 4,
    west: 1,
    east: 0,
    manual: 1,
    trainPos: 0.45,
    trainDir: 'east',
    carsWaiting: 3,
    eventLabel: { zh: '人工封锁期间除雪车低速通过 (W=1,M=1)', en: 'Snowplow Passing Under Manual Lock (W=1,M=1)' },
  },
  {
    waveIndex: 4,
    west: 0,
    east: 1,
    manual: 1,
    trainPos: 0.55,
    trainDir: 'west',
    carsWaiting: 3,
    eventLabel: { zh: '人工封锁期间东向巡检车通过 (E=1,M=1)', en: 'East Inspection Car Under Lock (E=1,M=1)' },
  },
  {
    waveIndex: 4,
    west: 1,
    east: 1,
    manual: 1,
    trainPos: 0.5,
    trainDir: 'both',
    carsWaiting: 3,
    eventLabel: { zh: '全传感器告警 (W=1,E=1,M=1) · 最终安全验收！', en: 'All Alerts Active (W=1,E=1,M=1) · Final Check!' },
  },
];

/* ---------- 16-TICK NUCLEAR COOLING TOWER SEQUENTIAL LATCH SCENARIO ---------- */
export const REACTOR_SCENARIO_TICKS: ReactorTickScenario[] = [
  // Wave 1: Steady normal power generation (OVER=0, ACK=0 -> ALARM=0, SAFE=1)
  {
    waveIndex: 1,
    overheat: 0,
    ack: 0,
    expectedAlarm: 0,
    expectedSafe: 1,
    coreTempC: 310,
    eventLabel: { zh: '堆芯平稳满发运行 · 温度 310°C', en: 'Reactor Core Nominal · 310°C' },
  },
  {
    waveIndex: 1,
    overheat: 0,
    ack: 0,
    expectedAlarm: 0,
    expectedSafe: 1,
    coreTempC: 312,
    eventLabel: { zh: '蒸汽轮机稳定并网发电', en: 'Turbine Generator Online' },
  },
  {
    waveIndex: 1,
    overheat: 0,
    ack: 0,
    expectedAlarm: 0,
    expectedSafe: 1,
    coreTempC: 315,
    eventLabel: { zh: '无超温信号 · 冷却警报保持待命', en: 'No Fault · Emergency Cooling Standby' },
  },
  {
    waveIndex: 1,
    overheat: 0,
    ack: 0,
    expectedAlarm: 0,
    expectedSafe: 1,
    coreTempC: 314,
    eventLabel: { zh: '第 1 波常态发电验收通过', en: 'Wave 1 Steady Operation Passed' },
  },

  // Wave 2: Transient 1-tick core spike (OVER=1 then 0,0,0 -> ALARM MUST STAY LATCHED = 1!)
  {
    waveIndex: 2,
    overheat: 1,
    ack: 0,
    expectedAlarm: 1,
    expectedSafe: 0,
    coreTempC: 485,
    eventLabel: { zh: '警告！堆芯瞬间超温尖峰 (OVER=1)！立刻开阀！', en: 'ALERT! Core Overheat Spike (OVER=1)! Open Valve!' },
  },
  {
    waveIndex: 2,
    overheat: 0,
    ack: 0,
    expectedAlarm: 1,
    expectedSafe: 0,
    coreTempC: 440,
    eventLabel: { zh: '传感器回落 OVER=0，但堆芯余热未散！必须硬件自锁！', en: 'OVER Dropped to 0 — Hardware Latch MUST Hold Cooling!' },
  },
  {
    waveIndex: 2,
    overheat: 0,
    ack: 0,
    expectedAlarm: 1,
    expectedSafe: 0,
    coreTempC: 390,
    eventLabel: { zh: '紧急冷却水持续喷淋降温中（自锁记忆保持）', en: 'Emergency Spray Active (Memory Latch Holding)' },
  },
  {
    waveIndex: 2,
    overheat: 0,
    ack: 0,
    expectedAlarm: 1,
    expectedSafe: 0,
    coreTempC: 345,
    eventLabel: { zh: '第 2 波瞬态超温自锁考验通过！', en: 'Wave 2 Transient Fault Latch Passed!' },
  },

  // Wave 3: Chief engineer confirms safe & presses ACK=1 -> releases ACK=0 -> stays SAFE=1
  {
    waveIndex: 3,
    overheat: 0,
    ack: 1,
    expectedAlarm: 0,
    expectedSafe: 1,
    coreTempC: 318,
    eventLabel: { zh: '总工确认堆芯安全 · 按下复位确认 ACK=1', en: 'Chief Engineer Presses Reset ACK=1' },
  },
  {
    waveIndex: 3,
    overheat: 0,
    ack: 0,
    expectedAlarm: 0,
    expectedSafe: 1,
    coreTempC: 312,
    eventLabel: { zh: '松开复位按钮 ACK=0 · 记忆清零不反弹', en: 'ACK Released · Memory Cleared Cleanly' },
  },
  {
    waveIndex: 3,
    overheat: 0,
    ack: 0,
    expectedAlarm: 0,
    expectedSafe: 1,
    coreTempC: 310,
    eventLabel: { zh: '机组恢复安全绿灯发电', en: 'Reactor Back to Safe Generation' },
  },
  {
    waveIndex: 3,
    overheat: 0,
    ack: 0,
    expectedAlarm: 0,
    expectedSafe: 1,
    coreTempC: 311,
    eventLabel: { zh: '第 3 波人工复位恢复验收通过！', en: 'Wave 3 Clean Reset & Recovery Passed!' },
  },

  // Wave 4: Concurrent OVER=1 & ACK=1 (SET-DOMINANT SAFETY PRIORITY!) -> then final clear
  {
    waveIndex: 4,
    overheat: 1,
    ack: 1,
    expectedAlarm: 1,
    expectedSafe: 0,
    coreTempC: 510,
    eventLabel: { zh: '致命并发！超温时误按复位 (OVER=1, ACK=1)！严禁消警！', en: 'CRITICAL! Overheat + Accidental ACK (1,1) — ALARM MUST WIN!' },
  },
  {
    waveIndex: 4,
    overheat: 0,
    ack: 0,
    expectedAlarm: 1,
    expectedSafe: 0,
    coreTempC: 430,
    eventLabel: { zh: '冲突后余热持续 · 自锁记忆稳稳护住堆芯', en: 'Post-Conflict Latch Holding Emergency Cooling' },
  },
  {
    waveIndex: 4,
    overheat: 1,
    ack: 1,
    expectedAlarm: 1,
    expectedSafe: 0,
    coreTempC: 495,
    eventLabel: { zh: '二次并发冲击 (OVER=1, ACK=1) · 超温优先锁死！', en: 'Second Concurrent Spike (1,1) — Safety Priority Locked!' },
  },
  {
    waveIndex: 4,
    overheat: 0,
    ack: 1,
    expectedAlarm: 0,
    expectedSafe: 1,
    coreTempC: 320,
    eventLabel: { zh: '超温彻底解除 · 工程师复归验收全通！', en: 'Core Cooled · Engineer Reset Verified!' },
  },
];

/* ============================================================================
 * FOUR FLAGSHIP MEGA-PROJECTS
 * ============================================================================ */

export const MEGA_PROJECTS: MegaProjectDef[] = [
  {
    id: 'mega-lighthouse',
    code: 'MEGA-01',
    engine: 'analog',
    title: {
      zh: '风暴夜灯塔应急电网',
      en: 'Storm Lighthouse Emergency Microgrid',
    },
    subtitle: {
      zh: '直流配电 × 欧姆工作窗 × 浪涌限流 × 防反接护栏 × 散热与预算博弈',
      en: 'DC Power Distribution · Surge Limiting · Reverse Polarity Guard · Thermal & Budget',
    },
    estimatedMinutes: '20–30 min',
    trueGoal: {
      zh: '让主航标灯（MAIN）与雾警灯（AUX）在 12V 常态和 9.5V 低压暴风里双双稳定发光，同时扛住 20V 雷击浪涌不烧灯、扛住 -12V 电瓶反接零倒灌，且散热温度全程不突破 100°C 红线！',
      en: 'Keep both Main Beacon & Fog Lamp brightly lit across 12V normal & 9.5V storm sag, survive a 20V lightning surge without burnout, block -12V reverse battery polarity, and stay below 100°C thermal runaway!',
    },
    storyBrief: {
      zh: '台风“海神”登陆在即！灯塔旧电路只是把主灯和雾灯粗糙接上，既没防反接止回阀、也没扛住雷击浪涌，还留着一颗白白烤热的废电阻。请亲自改造并点击「通电试运行」，连过 4 波真实动态风暴验收！',
      en: 'Typhoon Poseidon is making landfall! The legacy lighthouse board lacks reverse protection, melts under 20V surges, and wastes heat on a dummy resistor. Rewire it and hit Run Live Trial to survive all 4 storm waves!',
    },
    starRules: {
      star1: { zh: '★ 铜星：连续扛过全部 4 波风暴不黑灯、不烧灯、不过热', en: '★ Bronze: Survive all 4 storm waves without blackout, burnout, or overheat' },
      star2: { zh: '★★ 银星：改造造价 ≤ ¥65 且峰值总功耗 ≤ 18W', en: '★★ Silver: Build cost ≤ ¥65 and peak power ≤ 18W' },
      star3: { zh: '★★★ 金星：第一性极简方案（造价 ≤ ¥55 且峰值温升 < 72°C）', en: '★★★ Gold: Minimal First Principles build (cost ≤ ¥55 & peak temp < 72°C)' },
    },
    allowedAnalog: ['resistor', 'diode', 'switch', 'rheostat', 'capacitor'],
    partCosts: {
      battery: 0,
      bulb: 0,
      resistor: 15,
      diode: 20,
      switch: 10,
      rheostat: 25,
      capacitor: 25,
    },
    silverBudget: 65,
    goldBudget: 55,
    silverMaxPowerW: 18,
    goldMaxTempC: 72,
    waves: [
      {
        id: 'lh-w1',
        index: 1,
        title: { zh: '第 1 波 · 入夜双灯并网（12V）', en: 'Wave 1 · Nightfall Dual Power (12V)' },
        subtitle: { zh: '主航标灯与雾警灯双双亮起且无过载', en: 'Both beacons brightly lit with safe current' },
        durationTicks: 4,
        supplyVoltage: 12,
        weather: 'dusk',
      },
      {
        id: 'lh-w2',
        index: 2,
        title: { zh: '第 2 波 · 暴风低压压降（9.5V）', en: 'Wave 2 · Gale Voltage Sag (9.5V)' },
        subtitle: { zh: '限流阻值不能太大，低压下仍需清晰引航', en: 'Avoid over-limiting so beacons stay visible at 9.5V' },
        durationTicks: 4,
        supplyVoltage: 9.5,
        weather: 'gale',
      },
      {
        id: 'lh-w3',
        index: 3,
        title: { zh: '第 3 波 · 雷击高压浪涌（20V）', en: 'Wave 3 · Lightning Surge (20V)' },
        subtitle: { zh: '瞬时 20V 冲击！两盏灯电流都不能冲破 1.45A 熔断线', en: '20V spike! Keep both lamps under 1.45A burnout threshold' },
        durationTicks: 4,
        supplyVoltage: 20,
        weather: 'lightning',
      },
      {
        id: 'lh-w4',
        index: 4,
        title: { zh: '第 4 波 · 抢修电瓶反接（-12V）', en: 'Wave 4 · Reverse Polarity Fault (-12V)' },
        subtitle: { zh: '应急电瓶装反！必须彻底截断反向倒灌电流', en: 'Backup battery wired backwards! Block all reverse current' },
        durationTicks: 4,
        supplyVoltage: -12,
        weather: 'reverse_fault',
      },
    ],
    // Starter board: Passes Wave 1 (12V) & Wave 2 (9.5V) running hot, FAILS Wave 3 (20V -> 1.9A burns out 1.45A lamps!) & Wave 4 (-12V reverse!)
    initialAnalog: {
      components: [
        { id: 'bat', type: 'battery', x: 3, y: 6, voltage: 12, internalResistance: 0.1, locked: true, label: '12V 主电瓶' },
        { id: 'r_dummy', type: 'resistor', x: 8, y: 10, resistance: 8, label: '祖传废负载' },
        { id: 'lamp_main', type: 'bulb', x: 14, y: 4, resistance: 10, ratedCurrent: 0.7, maxCurrent: 1.45, locked: true, label: 'MAIN 航标' },
        { id: 'lamp_aux', type: 'bulb', x: 14, y: 8, resistance: 10, ratedCurrent: 0.7, maxCurrent: 1.45, locked: true, label: 'AUX 雾灯' },
      ],
      wires: [
        { id: 'w1', fromComp: 'bat', fromPin: 0, toComp: 'lamp_main', toPin: 0 },
        { id: 'w2', fromComp: 'bat', fromPin: 0, toComp: 'lamp_aux', toPin: 0 },
        { id: 'w3', fromComp: 'bat', fromPin: 0, toComp: 'r_dummy', toPin: 0 },
        { id: 'w4', fromComp: 'lamp_main', fromPin: 1, toComp: 'bat', toPin: 1 },
        { id: 'w5', fromComp: 'lamp_aux', fromPin: 1, toComp: 'bat', toPin: 1 },
        { id: 'w6', fromComp: 'r_dummy', fromPin: 1, toComp: 'bat', toPin: 1 },
      ],
    },
    // Minimal ★★★ Gold Solution: 1 shared Diode (¥20) + 1 shared 6Ω Resistor (¥15) = ¥35 total
    // MNA math: R_tot = 5(parallel lamps) + 6(r_bus) + 0.1(bat) + 0.5(diode) = 11.6Ω
    // - Wave 1 (12V): each lamp 0.49A (70% bright), P = 11.7W
    // - Wave 2 (9.5V): each lamp 0.38A (54% bright), P = 7.2W
    // - Wave 3 (20V): each lamp 0.83A (< 1.45A SAFE!), P = 33.3W, peak temp < 72°C!
    // - Wave 4 (-12V): Diode blocks reverse current to 0.00A!
    solutionAnalog: {
      components: [
        { id: 'bat', type: 'battery', x: 3, y: 6, voltage: 12, internalResistance: 0.1, locked: true, label: '12V 主电瓶' },
        { id: 'd_guard', type: 'diode', x: 7, y: 6, label: 'D1 防反接' },
        { id: 'r_bus', type: 'resistor', x: 10, y: 6, resistance: 6, label: '6Ω 干路限流' },
        { id: 'lamp_main', type: 'bulb', x: 15, y: 4, resistance: 10, ratedCurrent: 0.7, maxCurrent: 1.45, locked: true, label: 'MAIN 航标' },
        { id: 'lamp_aux', type: 'bulb', x: 15, y: 8, resistance: 10, ratedCurrent: 0.7, maxCurrent: 1.45, locked: true, label: 'AUX 雾灯' },
      ],
      wires: [
        { id: 'w1', fromComp: 'bat', fromPin: 0, toComp: 'd_guard', toPin: 0 },
        { id: 'w2', fromComp: 'd_guard', fromPin: 1, toComp: 'r_bus', toPin: 0 },
        { id: 'w3', fromComp: 'r_bus', fromPin: 1, toComp: 'lamp_main', toPin: 0 },
        { id: 'w4', fromComp: 'r_bus', fromPin: 1, toComp: 'lamp_aux', toPin: 0 },
        { id: 'w5', fromComp: 'lamp_main', fromPin: 1, toComp: 'bat', toPin: 1 },
        { id: 'w6', fromComp: 'lamp_aux', fromPin: 1, toComp: 'bat', toPin: 1 },
      ],
    },
    hints: [
      {
        title: { zh: 'L1 · 先砍“祖母小烤盘”，再保 20V 浪涌', en: 'L1 · Cut Dummy Load & Size Surge Resistor' },
        body: {
          zh: '先把下面白白发热的「祖传废负载」拆掉！接着算账：两盏 10Ω 灯泡并联等效 5Ω，20V 雷击时必须串接限流电阻把每盏灯电流压到 1.45A 以下，但又不能太大否则 9.5V 低压下会暗到熄灭！',
          en: 'Delete the dummy load first! Two 10Ω lamps in parallel equal 5Ω: add enough series resistance to stay under 1.45A at 20V, without dimming out at 9.5V!',
        },
      },
      {
        title: { zh: 'L2 · 第 4 波 -12V 反接的唯一克星', en: 'L2 · Stopping the -12V Reverse Fault' },
        body: {
          zh: '在主干路（电池正极出口）串联 1 颗二极管（A 朝正极、K 朝负载）：正向只吃 0.7V，电瓶一反接立刻彻底关断电流！而且共用 1 颗干路二极管 + 1 颗干路 6Ω 限流电阻就能同时护住两盏灯，造价直降到 ¥35！',
          en: 'Put 1 Diode on the main bus (Anode to +, Cathode to load): it blocks -12V completely, and sharing 1 Diode + 1 6Ω bus resistor protects both lamps for just ¥35!',
        },
      },
      {
        title: { zh: 'L3 · 第一性极简金星拓扑（¥35）', en: 'L3 · Gold-Star Minimal Topology (¥35)' },
        body: {
          zh: '12V 正极 → 二极管 D1 → 6Ω 干路限流电阻 → 并联分给 MAIN 航标与 AUX 雾灯 → 共同回到 12V 负极！仅需 2 个新增零件、¥35 造价，4 波风暴全绿且温升低于 72°C！',
          en: '12V(+) → Diode → 6Ω bus resistor → parallel to MAIN & AUX lamps → 12V(-)! Just ¥35 total for a ★★★ Gold clear under 72°C!',
        },
      },
    ],
    feynmanQuestion: {
      prompt: {
        zh: '【工程复盘 · 费曼验真】为什么把 1 颗二极管和 1 颗 6Ω 电阻串在“主干路”上，就能同时保护两盏并联灯扛住 9.5V～20V 和 -12V 反接？',
        en: '[Feynman Debrief] Why does 1 Diode + 1 6Ω Resistor on the main bus protect BOTH parallel lamps from 9.5V sag, 20V surge, and -12V reversal?',
      },
      options: [
        {
          kind: 'truth',
          text: {
            zh: '干路串二极管就像总水管的单向止回阀，电瓶反接全线瞬间断流；干路限流电阻按欧姆定律吃掉多余浪涌电压，同时给两盏并联灯留足 9.5V～20V 的安全电流窗口！',
            en: 'A main-bus diode acts as a one-way check valve shutting off reverse current for the whole grid, while the bus resistor absorbs surge voltage while keeping both parallel lamps in their safe current window!',
          },
          feedback: {
            zh: '完全吃透！你已经真正掌握了真实配电工程中“工作窗口设计 + 公共保护护栏 + 砍掉无效热源”的第一性思维！',
            en: 'True engineering mastery! You combined working-window Ohm’s Law, shared Chesterton’s Fence guards, and zero thermal bloat!',
          },
        },
        {
          kind: 'jargon',
          text: {
            zh: '非线性单端整流势垒与干路集总欧姆阻抗在多工况边界下形成了帕累托最优能量流拓扑。',
            en: 'Nonlinear rectifying barriers and lumped bus impedance achieve a Pareto-optimal energy flow manifold.',
          },
          feedback: {
            zh: '黑话警报！说“帕累托能量流拓扑”没讲清单向止回阀和欧姆工作窗口的物理因果。',
            en: 'Jargon alert! Fancy phrasing hides the clear physics of a one-way valve + safe current window.',
          },
        },
        {
          kind: 'myth',
          text: {
            zh: '因为电阻越大越安全，所以给每盏灯串 100Ω 电阻永远是最稳妥的工程方案。',
            en: 'Bigger resistance is always safer, so putting a 100Ω resistor on every lamp is always best.',
          },
          feedback: {
            zh: '经典误区！电阻过大在 20V 时确实烧不了灯，但在第 2 波 9.5V 低压风暴里灯会暗到熄灭导致轮船触礁！工程永远是在上下限之间找最优工作窗。',
            en: 'Classic trap! 100Ω survives 20V, but dims the beacon to blackout in Wave 2’s 9.5V storm sag! Engineering lives inside a two-sided window.',
          },
        },
      ],
    },
  },

  {
    id: 'mega-railway',
    code: 'MEGA-02',
    engine: 'digital',
    title: {
      zh: '铁路道口全自动防撞控制器',
      en: 'Automated Railway Crossing Controller',
    },
    subtitle: {
      zh: '实时火车/车流防撞 × 传感器联锁 × 逻辑极简化简 × 零事故吞吐验收',
      en: 'Live Train & Car Interlock · Sensor Logic · Boolean Reduction · Zero-Crash Trial',
    },
    estimatedMinutes: '20–30 min',
    trueGoal: {
      zh: '只要西向列车（W）、东向列车（E）或站长紧急封锁（M）任意一个为 1，道闸（GATE）必须立刻落下（1）且公路绿灯（GO）必须熄灭（0）；一旦三者全为 0，立刻抬杆（GATE=0）并亮绿灯（GO=1）放行汽车！',
      en: 'Whenever West train (W), East train (E), or Manual lock (M) is 1, drop the boom gate (GATE=1) and kill highway green (GO=0); when all three are 0, raise the gate (GATE=0) and light green (GO=1) so cars pass!',
    },
    storyBrief: {
      zh: '新建的城际高铁每天有上百趟双向列车穿过公路道口！旧控制箱只接了西侧传感器 W，既不管东向来车、也不理会站长手动封锁，甚至公路绿灯还是常亮的——一开试运行就会车毁人亡！请亲自设计数字联锁电路并跑通 4 波全天候交通调度！',
      en: 'Hundreds of high-speed trains cross this highway daily! The legacy box only checks West (W), ignores East trains & Manual lock, and leaves highway green stuck ON! Redesign the digital interlock to pass all 4 live dispatch waves!',
    },
    starRules: {
      star1: { zh: '★ 铜星：16 拍全天候调度零撞车、零拥堵死锁', en: '★ Bronze: Zero crashes & zero gridlocks across all 16 live dispatch ticks' },
      star2: { zh: '★★ 银星：逻辑门总数 ≤ 4 门（控制成本与延迟）', en: '★★ Silver: Total logic gates ≤ 4' },
      star3: { zh: '★★★ 金星：第一性极简联锁（逻辑门 ≤ 3 门，零惯性税！）', en: '★★★ Gold: Minimal First Principles interlock (≤ 3 logic gates!)' },
    },
    allowedDigital: ['or', 'not', 'nor', 'and', 'nand', 'xor'],
    partCosts: {
      in_bit: 0,
      out_bit: 0,
      not: 1,
      or: 1,
      nor: 1,
      and: 1,
      nand: 1,
      xor: 1,
    },
    silverBudget: 4,
    goldBudget: 3,
    waves: [
      {
        id: 'rw-w1',
        index: 1,
        title: { zh: '第 1 波 · 早高峰公路放行', en: 'Wave 1 · Highway Rush Hour' },
        subtitle: { zh: '无列车时必须抬杆亮绿灯，禁止偷懒“永远落杆”', en: 'Open gate & green light when tracks are clear' },
        durationTicks: 4,
      },
      {
        id: 'rw-w2',
        index: 2,
        title: { zh: '第 2 波 · 西向特快高铁过境', en: 'Wave 2 · Westbound Express' },
        subtitle: { zh: 'W=1 触发落杆禁行，列车驶离立刻恢复通车', en: 'Drop gate on W=1, reopen cleanly once cleared' },
        durationTicks: 4,
      },
      {
        id: 'rw-w3',
        index: 3,
        title: { zh: '第 3 波 · 东西双向列车会车', en: 'Wave 3 · Dual-Track Overlap' },
        subtitle: { zh: 'E=1 → W=1,E=1 → W=1 连续重叠绝不能提前抬杆', en: 'Keep gate continuously closed through overlapping trains' },
        durationTicks: 4,
      },
      {
        id: 'rw-w4',
        index: 4,
        title: { zh: '第 4 波 · 暴雪站长人工封锁', en: 'Wave 4 · Blizzard Manual Override' },
        subtitle: { zh: '无列车时 M=1 同样必须强制封锁道口保检修安全', en: 'M=1 must lock the crossing even with no train detected' },
        durationTicks: 4,
      },
    ],
    // Starter board: Only wires W -> GATE, leaves GO unwired (0 -> gridlock on Wave 1!), ignores E and M!
    initialDigital: {
      components: [
        { id: 'inW', type: 'in_bit', x: 3, y: 3, value: 0, locked: true, label: 'W' },
        { id: 'inE', type: 'in_bit', x: 3, y: 6, value: 0, locked: true, label: 'E' },
        { id: 'inM', type: 'in_bit', x: 3, y: 9, value: 0, locked: true, label: 'M' },
        { id: 'outGate', type: 'out_bit', x: 18, y: 4, locked: true, label: 'GATE' },
        { id: 'outGo', type: 'out_bit', x: 18, y: 8, locked: true, label: 'GO' },
      ],
      wires: [
        { id: 'w1', fromComp: 'inW', fromPin: 0, toComp: 'outGate', toPin: 0 },
      ],
    },
    // Minimal ★★★ Gold Solution: 3 gates! OR(W,E) -> OR(_,M) -> GATE, NOT(GATE) -> GO
    solutionDigital: {
      components: [
        { id: 'inW', type: 'in_bit', x: 3, y: 3, value: 0, locked: true, label: 'W' },
        { id: 'inE', type: 'in_bit', x: 3, y: 6, value: 0, locked: true, label: 'E' },
        { id: 'inM', type: 'in_bit', x: 3, y: 9, value: 0, locked: true, label: 'M' },
        { id: 'or1', type: 'or', x: 8, y: 4, label: 'OR1' },
        { id: 'or2', type: 'or', x: 12, y: 6, label: 'OR2' },
        { id: 'inv1', type: 'not', x: 15, y: 8, label: 'NOT' },
        { id: 'outGate', type: 'out_bit', x: 19, y: 4, locked: true, label: 'GATE' },
        { id: 'outGo', type: 'out_bit', x: 19, y: 8, locked: true, label: 'GO' },
      ],
      wires: [
        { id: 'w1', fromComp: 'inW', fromPin: 0, toComp: 'or1', toPin: 0 },
        { id: 'w2', fromComp: 'inE', fromPin: 0, toComp: 'or1', toPin: 1 },
        { id: 'w3', fromComp: 'or1', fromPin: 2, toComp: 'or2', toPin: 0 },
        { id: 'w4', fromComp: 'inM', fromPin: 0, toComp: 'or2', toPin: 1 },
        { id: 'w5', fromComp: 'or2', fromPin: 2, toComp: 'outGate', toPin: 0 },
        { id: 'w6', fromComp: 'or2', fromPin: 2, toComp: 'inv1', toPin: 0 },
        { id: 'w7', fromComp: 'inv1', fromPin: 1, toComp: 'outGo', toPin: 0 },
      ],
    },
    hints: [
      {
        title: { zh: 'L1 · 拆出落杆条件：任意一个报警都要封道', en: 'L1 · Drop Gate on ANY Alert' },
        body: {
          zh: '西来车（W）、东来车（E）、人工封锁（M）只要有任意一个为 1，道闸就必须落下——这就是三输入或逻辑：GATE = (W OR E) OR M！用两颗 OR 门级联即可合并三个信号。',
          en: 'Any single alert (W, E, or M) must drop the gate: GATE = (W OR E) OR M! Cascade two OR gates to merge all three sensors.',
        },
      },
      {
        title: { zh: 'L2 · 绿灯互斥护栏：GO 永远与 GATE 相反', en: 'L2 · Mutual Exclusion for Green Light' },
        body: {
          zh: '别再单独拿 W/E/M 重复搭一遍复杂电路算绿灯！直接从 GATE 的输出分出一根线接 1 颗 NOT 门送给 GO（GO = NOT GATE），天然保证落杆和绿灯绝对互斥、永不撞杆！',
          en: 'Do not rebuild the logic twice! Tap GATE through a single NOT gate into GO (GO = NOT GATE) — mathematically guaranteeing the gate and green light can never conflict!',
        },
      },
      {
        title: { zh: 'L3 · 3 门第一性极简联锁（★★★）', en: 'L3 · 3-Gate Gold Minimal Interlock (★★★)' },
        body: {
          zh: 'W、E 接 OR1 → OR1 与 M 接 OR2 → OR2 输出同时连向 GATE 和 NOT → NOT 输出连向 GO！仅用 3 颗逻辑门即可 0 事故通关并拿下金星！',
          en: 'OR(W,E) → OR(_,M) → GATE, and tap OR2 → NOT → GO! Only 3 logic gates for a flawless ★★★ Gold run!',
        },
      },
    ],
    feynmanQuestion: {
      prompt: {
        zh: '【工程复盘 · 费曼验真】为什么把公路绿灯 GO 直接做成 NOT(GATE)，比分别用两套独立电路去控制道闸和红绿灯更安全？',
        en: '[Feynman Debrief] Why is deriving GO = NOT(GATE) safer than controlling the boom gate and green light with two separate circuits?',
      },
      options: [
        {
          kind: 'truth',
          text: {
            zh: '因为 GO 直接由 GATE 取反得到，从硬件结构上锁死了“互斥关系”：不管传感器怎么变，绝不可能同时出现“杆落着、灯绿着”让汽车撞杆的致命冲突！',
            en: 'Deriving GO directly from NOT(GATE) physically locks mutual exclusion in hardware—it becomes impossible to ever show a green light while the boom gate is down!',
          },
          feedback: {
            zh: '铁路信号工程师级思维！真正高可靠的工业安全联锁，靠的是物理/逻辑拓扑里的“结构性互斥”，而不是祈祷两套代码永远同步！',
            en: 'Railway-grade safety thinking! True fail-safe interlocks enforce structural mutual exclusion in hardware rather than hoping two separate paths agree!',
          },
        },
        {
          kind: 'jargon',
          text: {
            zh: '共享反相扇出节点在布尔超立方体上消除了组合状态空间的非正交汉明距离漂移。',
            en: 'Shared inverted fan-out eliminates non-orthogonal Hamming drift over the Boolean hypercube.',
          },
          feedback: {
            zh: '黑话陷阱！核心道理非常简单：共用一根信号线取反，物理上就不可能互相打架。',
            en: 'Jargon trap! The real truth is beautifully simple: inverting the same signal guarantees zero contradiction.',
          },
        },
        {
          kind: 'myth',
          text: {
            zh: '为了绝对安全，干脆把道闸一直保持落杆（GATE=1）、绿灯永远关闭（GO=0）就是最好的设计。',
            en: 'For maximum safety, keeping GATE=1 and GO=0 permanently is the best engineering design.',
          },
          feedback: {
            zh: '忽略了“真目标”！道口存在的意义是让火车和汽车安全共享路口，永远封死等于把公路废了（第 1 波直接交通瘫痪判负）！',
            en: 'Violates the True Goal! A crossing must safely serve BOTH trains and cars—locking it forever causes instant Wave 1 highway gridlock!',
          },
        },
      ],
    },
  },

  {
    id: 'mega-hospital',
    code: 'MEGA-03',
    engine: 'analog',
    title: {
      zh: '医院 ICU 不停电双电源切换站',
      en: 'Hospital ICU Seamless Dual-Power Bus',
    },
    subtitle: {
      zh: '双电源二极管或门（Diode-OR）× 0ms 无缝接管 × 防电池互充短路 × 18V 浪涌',
      en: 'Dual-Battery Diode-OR · 0ms Blackout Failover · Zero Cross-Charging · 18V Surge',
    },
    estimatedMinutes: '20–30 min',
    trueGoal: {
      zh: '让 ICU 生命监护仪与手术无影灯在 12V 市电正常、0V 市电突发全黑、18V 复电浪涌、甚至维保把 9V 备电装反（-9V）的 4 种工况下全程不断电、不烧机，且两路电源绝不互相倒灌短路！',
      en: 'Keep both the ICU Heart Monitor and Surgical Lamp powered through 12V grid normal, 0V sudden blackout, 18V recovery surge, and -9V reversed backup battery—with zero burnout and zero cross-battery backfeed!',
    },
    storyBrief: {
      zh: '心外科大手术正在进行！旧配电箱只接了 12V 市电，旁边的 9V 应急蓄电池根本没接入母线——市电一停，监护仪瞬间变成直线！但如果你直接把 12V 和 9V 并在一起，高压会瞬间把 9V 电池灌爆！请用第一性原理搭建工业级「二极管或门（Diode-OR）」不停电双电源母线！',
      en: 'Open-heart surgery is underway! The legacy board only wires the 12V Grid—when Grid drops to 0V, the EKG flatlines! Yet wiring 12V and 9V directly together slams destructive reverse current into the 9V battery! Build an industrial Diode-OR dual-power bus!',
    },
    starRules: {
      star1: { zh: '★ 铜星：连续扛过 4 波断电/浪涌/反接，心电监护零断电', en: '★ Bronze: Zero EKG flatlines across all 4 blackout, surge, and reversal waves' },
      star2: { zh: '★★ 银星：改造造价 ≤ ¥75 且市电常态功耗 ≤ 20W', en: '★★ Silver: Build cost ≤ ¥75 and nominal grid power ≤ 20W' },
      star3: { zh: '★★★ 金星：极简 Diode-OR 拓扑（造价 ≤ ¥60 且峰值温升 < 74°C）', en: '★★★ Gold: Minimal Diode-OR bus (cost ≤ ¥60 & peak temp < 74°C)' },
    },
    allowedAnalog: ['diode', 'resistor', 'switch', 'rheostat', 'capacitor'],
    partCosts: {
      battery: 0,
      bulb: 0,
      diode: 20,
      resistor: 15,
      switch: 10,
      rheostat: 25,
      capacitor: 25,
    },
    silverBudget: 75,
    goldBudget: 60,
    silverMaxPowerW: 20,
    goldMaxTempC: 74,
    waves: [
      {
        id: 'hs-w1',
        index: 1,
        title: { zh: '第 1 波 · 12V 市电主供（备电待命）', en: 'Wave 1 · 12V Main Grid (9V Standby)' },
        subtitle: { zh: '市电点亮 ICU，且绝不能倒灌充爆 9V 备电', en: 'Grid powers ICU with zero backfeed into 9V backup' },
        durationTicks: 4,
        gridVoltage: 12,
        backupVoltage: 9,
        weather: 'normal',
      },
      {
        id: 'hs-w2',
        index: 2,
        title: { zh: '第 2 波 · 市电突发 0V 全黑停电！', en: 'Wave 2 · Sudden 0V Grid Blackout!' },
        subtitle: { zh: '9V 备电 0ms 无缝接管，绝不能往死掉的市电倒灌', en: '9V backup seamlessly powers ICU without backfeeding dead grid' },
        durationTicks: 4,
        gridVoltage: 0,
        backupVoltage: 9,
        weather: 'blackout',
      },
      {
        id: 'hs-w3',
        index: 3,
        title: { zh: '第 3 波 · 复电 18V 高压浪涌冲击', en: 'Wave 3 · 18V Grid Recovery Surge' },
        subtitle: { zh: '市电恢复瞬间飙升 18V！限流保护监护仪不烧毁（上限 1.25A）', en: '18V recovery spike! Limit current below 1.25A burnout' },
        durationTicks: 4,
        gridVoltage: 18,
        backupVoltage: 9,
        weather: 'surge',
      },
      {
        id: 'hs-w4',
        index: 4,
        title: { zh: '第 4 波 · 维保误装反极性备电（-9V）', en: 'Wave 4 · Reversed Backup Battery (-9V)' },
        subtitle: { zh: '备电接反！必须彻底隔离反接电池，保障市电照常救人', en: 'Backup wired backwards! Isolate -9V fault while grid runs ICU' },
        durationTicks: 4,
        gridVoltage: 12,
        backupVoltage: -9,
        weather: 'reverse_fault',
      },
    ],
    // Starter board: Grid directly powers ICU & OR lamp; 9V backup unwired -> Passes Wave 1, FLATLINES on Wave 2 blackout!
    initialAnalog: {
      components: [
        { id: 'bat_grid', type: 'battery', x: 5, y: 2, voltage: 12, internalResistance: 0.2, locked: true, label: '12V 市电' },
        { id: 'bat_bak', type: 'battery', x: 5, y: 11, voltage: 9, internalResistance: 0.2, locked: true, label: '9V 备电' },
        { id: 'icu_ekg', type: 'bulb', x: 16, y: 4, resistance: 10, ratedCurrent: 0.65, maxCurrent: 1.25, locked: true, label: 'ICU 监护仪' },
        { id: 'or_lamp', type: 'bulb', x: 16, y: 9, resistance: 10, ratedCurrent: 0.65, maxCurrent: 1.25, locked: true, label: '手术无影灯' },
      ],
      wires: [
        { id: 'w1', fromComp: 'bat_grid', fromPin: 0, toComp: 'icu_ekg', toPin: 0 },
        { id: 'w2', fromComp: 'bat_grid', fromPin: 0, toComp: 'or_lamp', toPin: 0 },
        { id: 'w3', fromComp: 'icu_ekg', fromPin: 1, toComp: 'bat_grid', toPin: 1 },
        { id: 'w4', fromComp: 'or_lamp', fromPin: 1, toComp: 'bat_bak', toPin: 1 },
        { id: 'w5', fromComp: 'icu_ekg', fromPin: 1, toComp: 'or_lamp', toPin: 1 },
      ],
    },
    // Gold ★★★ Solution: D1 (¥20) + D2 (¥20) Diode-OR + 4Ω shared bus resistor (¥15) = ¥55!
    solutionAnalog: {
      components: [
        { id: 'bat_grid', type: 'battery', x: 5, y: 2, voltage: 12, internalResistance: 0.2, locked: true, label: '12V 市电' },
        { id: 'bat_bak', type: 'battery', x: 5, y: 11, voltage: 9, internalResistance: 0.2, locked: true, label: '9V 备电' },
        { id: 'd_grid', type: 'diode', x: 5, y: 5, label: 'D1 市电阀' },
        { id: 'd_bak', type: 'diode', x: 5, y: 8, label: 'D2 备电阀' },
        { id: 'r_bus', type: 'resistor', x: 11, y: 6, resistance: 4, label: '4Ω 稳压限流' },
        { id: 'icu_ekg', type: 'bulb', x: 16, y: 4, resistance: 10, ratedCurrent: 0.65, maxCurrent: 1.25, locked: true, label: 'ICU 监护仪' },
        { id: 'or_lamp', type: 'bulb', x: 16, y: 9, resistance: 10, ratedCurrent: 0.65, maxCurrent: 1.25, locked: true, label: '手术无影灯' },
      ],
      wires: [
        { id: 'w1', fromComp: 'bat_grid', fromPin: 0, toComp: 'd_grid', toPin: 0 },
        { id: 'w2', fromComp: 'bat_bak', fromPin: 0, toComp: 'd_bak', toPin: 0 },
        { id: 'w3', fromComp: 'd_grid', fromPin: 1, toComp: 'r_bus', toPin: 0 },
        { id: 'w4', fromComp: 'd_bak', fromPin: 1, toComp: 'r_bus', toPin: 0 },
        { id: 'w5', fromComp: 'r_bus', fromPin: 1, toComp: 'icu_ekg', toPin: 0 },
        { id: 'w6', fromComp: 'r_bus', fromPin: 1, toComp: 'or_lamp', toPin: 0 },
        { id: 'w7', fromComp: 'icu_ekg', fromPin: 1, toComp: 'bat_grid', toPin: 1 },
        { id: 'w8', fromComp: 'or_lamp', fromPin: 1, toComp: 'bat_bak', toPin: 1 },
        { id: 'w9', fromComp: 'icu_ekg', fromPin: 1, toComp: 'or_lamp', toPin: 1 },
      ],
    },
    hints: [
      {
        title: { zh: 'L1 · 为什么两块不同电压的电池绝不能直接并联？', en: 'L1 · Why You Can Never Wire 12V & 9V Directly Together' },
        body: {
          zh: '12V 市电和 9V 备电直接用导线硬并，3V 压差除以 0.4Ω 内阻会立刻产生 7.5A 暴力倒灌电流充爆备电！而且市电停电变成 0V 时，9V 备电又会反过来全灌进断电市电里！',
          en: 'Direct wiring causes 12V to slam 7.5A backward into the 9V battery—and during a 0V grid blackout, 9V drains backward into the dead grid! Each power source needs its own one-way check valve!',
        },
      },
      {
        title: { zh: 'L2 · 二极管或门（Diode-OR）：谁电压高谁自动顶上！', en: 'L2 · Diode-OR: Highest Voltage Automatically Takes Over!' },
        body: {
          zh: '给 12V 市电正极和 9V 备电正极各串 1 颗二极管（A 朝电源正极，两颗 K 极汇合到公共母线）：12V 正常时 D1 导通、D2 自动反偏关断；12V 一掉到 0V，D1 瞬间关断、D2 零毫秒无缝导通接管！别忘了在汇合后的公共母线上串 1 颗 4Ω 限流电阻扛住第 3 波 18V 浪涌！',
          en: 'Put D1 on 12V(+) and D2 on 9V(+), joining both cathodes into a shared bus! Whichever source is higher automatically powers the ICU while the other diode blocks backfeed. Add a shared 4Ω resistor on the bus to survive Wave 3’s 18V surge!',
        },
      },
      {
        title: { zh: 'L3 · ¥55 工业级双电源极简拓扑（★★★）', en: 'L3 · ¥55 Industrial Diode-OR Gold Topology (★★★)' },
        body: {
          zh: '12V(+)→D1、9V(+)→D2，两颗二极管阴极共同汇入 4Ω 干路限流电阻 → 并联供电给 ICU 监护仪与手术无影灯 → 两路电源负极共地回流！仅 ¥55 即可 4 波全绿拿下金星！',
          en: '12V(+)→D1 and 9V(+)→D2 merge into 1 shared 4Ω bus resistor → parallel ICU & Surgical Lamp → shared negative return! Only ¥55 for a ★★★ Gold run!',
        },
      },
    ],
    feynmanQuestion: {
      prompt: {
        zh: '【工程复盘 · 费曼验真】双电源二极管或门（Diode-OR）里没有任何软件代码或机械开关，为什么能在市电 0V 停电瞬间实现 0 毫秒自动切换？',
        en: '[Feynman Debrief] With zero software or mechanical relays, how does a Diode-OR power bus switch from 12V Grid to 9V Backup in 0 milliseconds?',
      },
      options: [
        {
          kind: 'truth',
          text: {
            zh: '两颗二极管就像两条水管的单向止回阀汇入总管：12V 正常时总管水压（11.3V）高于 9V，自动把备电阀门顶闭；市电一归零，总管水压瞬间低于 9V，备电立刻顶开阀门无缝接管，同时市电阀门自动关死防倒灌！',
            en: 'Both diodes act like one-way check valves into a shared pipe: 12V holds bus voltage above 9V so backup stays closed; the instant grid drops to 0V, bus pressure falls below 9V and backup immediately pushes open while the grid valve slams shut!',
          },
          feedback: {
            zh: '一针见血！这就是数据中心、医院 ICU 和航天器电源母线都在用的底层物理智慧：让物理定律本身替你完成 0ms 零延迟故障切换！',
            en: 'Spot on! Real hospitals, data centers, and spacecraft rely on this exact physics—letting semiconductor junction voltage handle 0ms failover automatically!',
          },
        },
        {
          kind: 'jargon',
          text: {
            zh: 'PN 结空间电荷区在双源拓扑中自动执行了分布式异步仲裁协议，从而优化了阻抗匹配。',
            en: 'PN space-charge regions execute a distributed asynchronous arbitration protocol for impedance matching.',
          },
          feedback: {
            zh: '术语堆砌警报！讲清楚“谁电压高谁顶开阀门、电压低的自然反偏关死”才是真正懂了物理因果。',
            en: 'Jargon alert! Always explain the clear physical mechanism: higher voltage forward-biases its diode and reverse-biases the lower source.',
          },
        },
        {
          kind: 'myth',
          text: {
            zh: '只要把 12V 市电和 9V 备电直接用粗铜线并在一起，9V 电池就能帮着一起供电，根本不需要二极管。',
            en: 'Wiring 12V and 9V directly with thick copper lets both share the load with no diodes needed.',
          },
          feedback: {
            zh: '严重电气事故误区！不同电压源直接并联会产生巨大的环流（12V 暴力倒灌进 9V），且一路短路就会把另一路也拖死！',
            en: 'Dangerous electrical myth! Paralleling unequal voltage sources creates massive destructive cross-currents and drags both buses down on any fault!',
          },
        },
      ],
    },
  },

  {
    id: 'mega-reactor',
    code: 'MEGA-04',
    engine: 'digital',
    title: {
      zh: '核电冷却塔故障自锁警报中枢',
      en: 'Nuclear Cooling Tower Fault-Latch Interlock',
    },
    subtitle: {
      zh: 'DELAY 硬件记忆自锁（SR-Latch）× 瞬态超温捕获 × 超温优先安全覆盖',
      en: 'DELAY Hardware Memory Latch · Transient Fault Capture · Set-Dominant Safety Priority',
    },
    estimatedMinutes: '20–30 min',
    trueGoal: {
      zh: '堆芯一旦出现哪怕 1 拍瞬时超温（OVER=1），紧急冷却警报（ALARM）必须立刻拉响并靠硬件记忆（DELAY）持续自锁保持喷淋，即使 OVER 回落为 0 也绝不能自动停水！直到堆芯不再超温（OVER=0）且总工按下复位（ACK=1）才解除；若超温与复位同时发生（OVER=1, ACK=1），必须超温优先保持 ALARM=1，且安全绿灯 SAFE 永远等于 NOT(ALARM)！',
      en: 'The moment core overheat pulses (OVER=1), ALARM must fire and STAY LATCHED via DELAY hardware memory even after OVER returns to 0! Only clear when OVER=0 AND engineer presses ACK=1. If OVER=1 and ACK=1 occur together, safety wins (ALARM=1), and SAFE = NOT(ALARM)!',
    },
    storyBrief: {
      zh: '核电站 3 号堆芯的旧控制板只用了普通组合逻辑直连 OVER → ALARM：结果超温尖峰闪了一下后传感器回落，喷淋阀居然自己关了，差点引发堆芯熔毁！请用「延迟记忆门 DELAY」构建工业级带自锁记忆与超温优先权的数字安全中枢！',
      en: 'Reactor #3’s legacy board wired OVER straight to ALARM: when a 1-tick overheat spike subsided, the cooling valve shut itself off mid-crisis! Use a DELAY memory element to build a real industrial Set-Dominant Safety Latch!',
    },
    starRules: {
      star1: { zh: '★ 铜星：16 拍工况零熔毁、自锁不断水、并发冲突不消警', en: '★ Bronze: Zero meltdowns across all 16 ticks, solid latch & safe priority' },
      star2: { zh: '★★ 银星：总逻辑元件 ≤ 7 颗（含 DELAY 记忆元件）', en: '★★ Silver: Total logic elements ≤ 7 (including DELAY)' },
      star3: { zh: '★★★ 金星：第一性极简 5 门自锁中枢（≤ 5 颗元件，零多余逻辑！）', en: '★★★ Gold: Minimal 5-element First Principles safety latch (≤ 5 elements!)' },
    },
    allowedDigital: ['or', 'and', 'not', 'delay', 'nor', 'nand'],
    partCosts: {
      in_bit: 0,
      out_bit: 0,
      not: 1,
      and: 1,
      or: 1,
      delay: 1,
      nor: 1,
      nand: 1,
    },
    silverBudget: 7,
    goldBudget: 5,
    waves: [
      {
        id: 'rx-w1',
        index: 1,
        title: { zh: '第 1 波 · 堆芯平稳并网发电', en: 'Wave 1 · Nominal Power Generation' },
        subtitle: { zh: '无超温时 ALARM=0、SAFE=1 保持绿色平稳发电', en: 'Keep ALARM=0 and SAFE=1 during normal operation' },
        durationTicks: 4,
      },
      {
        id: 'rx-w2',
        index: 2,
        title: { zh: '第 2 波 · 瞬时超温脉冲与硬件自锁', en: 'Wave 2 · 1-Tick Spike & Hardware Latch' },
        subtitle: { zh: 'OVER 仅闪 1 拍后归 0，ALARM 必须靠 DELAY 记忆持续锁定！', en: 'OVER pulses for 1 tick then drops—ALARM must stay latched!' },
        durationTicks: 4,
      },
      {
        id: 'rx-w3',
        index: 3,
        title: { zh: '第 3 波 · 工程师人工复归重启', en: 'Wave 3 · Engineer ACK Reset & Recovery' },
        subtitle: { zh: '确认安全后按 1 拍 ACK=1 清除记忆，松手后恢复绿灯', en: 'Pulse ACK=1 to clear latch, stay SAFE=1 after release' },
        durationTicks: 4,
      },
      {
        id: 'rx-w4',
        index: 4,
        title: { zh: '第 4 波 · 超温与误按复位并发冲突', en: 'Wave 4 · Overheat + Accidental ACK Conflict' },
        subtitle: { zh: 'OVER=1 且 ACK=1 同时发生时必须超温优先，绝不误关冷却！', en: 'When OVER=1 & ACK=1 collide, ALARM=1 MUST override ACK!' },
        durationTicks: 4,
      },
    ],
    // Starter board: Naive combinational OVER -> ALARM, SAFE unwired -> fails Wave 1 & Wave 2!
    initialDigital: {
      components: [
        { id: 'inOver', type: 'in_bit', x: 3, y: 4, value: 0, locked: true, label: 'OVER' },
        { id: 'inAck', type: 'in_bit', x: 3, y: 9, value: 0, locked: true, label: 'ACK' },
        { id: 'outAlarm', type: 'out_bit', x: 20, y: 4, locked: true, label: 'ALARM' },
        { id: 'outSafe', type: 'out_bit', x: 20, y: 9, locked: true, label: 'SAFE' },
      ],
      wires: [
        { id: 'w1', fromComp: 'inOver', fromPin: 0, toComp: 'outAlarm', toPin: 0 },
      ],
    },
    // Minimal ★★★ Gold Solution: 5 elements!
    // ALARM = OVER OR (MEM_Q AND NOT(ACK)); MEM_D = ALARM; SAFE = NOT(ALARM)
    solutionDigital: {
      components: [
        { id: 'inOver', type: 'in_bit', x: 3, y: 4, value: 0, locked: true, label: 'OVER' },
        { id: 'inAck', type: 'in_bit', x: 3, y: 9, value: 0, locked: true, label: 'ACK' },
        { id: 'memDelay', type: 'delay', x: 11, y: 2, label: 'MEM' },
        { id: 'invAck', type: 'not', x: 7, y: 9, label: 'NOT' },
        { id: 'andHold', type: 'and', x: 11, y: 7, label: 'HOLD' },
        { id: 'orSet', type: 'or', x: 15, y: 5, label: 'SET' },
        { id: 'invSafe', type: 'not', x: 17, y: 9, label: 'NOT' },
        { id: 'outAlarm', type: 'out_bit', x: 21, y: 4, locked: true, label: 'ALARM' },
        { id: 'outSafe', type: 'out_bit', x: 21, y: 9, locked: true, label: 'SAFE' },
      ],
      wires: [
        { id: 'w1', fromComp: 'inAck', fromPin: 0, toComp: 'invAck', toPin: 0 },
        { id: 'w2', fromComp: 'memDelay', fromPin: 1, toComp: 'andHold', toPin: 0 },
        { id: 'w3', fromComp: 'invAck', fromPin: 1, toComp: 'andHold', toPin: 1 },
        { id: 'w4', fromComp: 'inOver', fromPin: 0, toComp: 'orSet', toPin: 0 },
        { id: 'w5', fromComp: 'andHold', fromPin: 2, toComp: 'orSet', toPin: 1 },
        { id: 'w6', fromComp: 'orSet', fromPin: 2, toComp: 'memDelay', toPin: 0 },
        { id: 'w7', fromComp: 'orSet', fromPin: 2, toComp: 'outAlarm', toPin: 0 },
        { id: 'w8', fromComp: 'orSet', fromPin: 2, toComp: 'invSafe', toPin: 0 },
        { id: 'w9', fromComp: 'invSafe', fromPin: 1, toComp: 'outSafe', toPin: 0 },
      ],
    },
    hints: [
      {
        title: { zh: 'L1 · 组合逻辑没有“记忆”：把输出绕过 DELAY 喂回自己！', en: 'L1 · Combinational Gates Forget — Feed Back Through DELAY!' },
        body: {
          zh: '普通门电路只能看当前输入，OVER 一变回 0 就忘光了！把警报输出连到一颗 DELAY（1 拍记忆元件）的输入 D，再把 DELAY 的输出 Q 绕回电路参与下一拍判断，硬件就拥有了“记住过去状态”的能力！',
          en: 'Combinational gates have zero memory! Feed the ALARM signal into a DELAY element (D), and loop its output (Q) back into your logic so the circuit remembers a transient fault on future ticks!',
        },
      },
      {
        title: { zh: 'L2 · 怎样同时做到“能复位”又“超温优先”？', en: 'L2 · Clean Reset + Set-Dominant Safety Priority' },
        body: {
          zh: '先算“是否继续保持旧警报”：HOLD = MEM_Q AND NOT(ACK)（只要没人按复位 ACK，旧记忆就续命；一按 ACK，HOLD 立刻变 0）。再把超温信号放在最外层或门：ALARM = OVER OR HOLD！这样 OVER=1 时不管 ACK 是几，最外层 OR 永远锁死 1！',
          en: 'Compute HOLD = MEM_Q AND NOT(ACK) to keep old memory alive until ACK=1 clears it. Then put OVER on the outer OR gate: ALARM = OVER OR HOLD! Putting OVER last guarantees OVER=1 always overrides an accidental ACK=1!',
        },
      },
      {
        title: { zh: 'L3 · 5 元件极简硬件自锁蓝图（★★★）', en: 'L3 · 5-Element Gold Safety Latch Blueprint (★★★)' },
        body: {
          zh: 'ACK → NOT → 与 MEM(Q) 一起进 AND → 与 OVER 一起进 OR → OR 输出分三路：一路喂回 MEM(D) 自锁、一路接 ALARM、一路过 NOT 接 SAFE！仅 5 颗元件，零死循环且全波段满星！',
          en: 'ACK→NOT combined with MEM(Q) in AND → combined with OVER in OR → OR fans out to MEM(D), ALARM, and NOT→SAFE! Just 5 elements for ★★★ Gold!',
        },
      },
    ],
    feynmanQuestion: {
      prompt: {
        zh: '【工程复盘 · 费曼验真】为什么把 OR 门（接 OVER）放在 AND 门（接 NOT ACK）的“外层”，就能天然保证“超温优先于误按复位”？',
        en: '[Feynman Debrief] Why does placing the OVER OR-gate outside the NOT(ACK) AND-gate guarantee Set-Dominant safety priority?',
      },
      options: [
        {
          kind: 'truth',
          text: {
            zh: '因为 ALARM = OVER OR (MEM AND NOT ACK)：哪怕有人误按 ACK=1 把后面那半边清零了，只要堆芯还在超温（OVER=1），最外层 OR 门依然强制输出 1 并把 1 重新写回 DELAY 记忆里！',
            en: 'In ALARM = OVER OR (MEM AND NOT ACK), even if ACK=1 zeroes the hold branch, OVER=1 at the outermost OR gate forces ALARM=1 and writes 1 straight back into DELAY memory!',
          },
          feedback: {
            zh: '彻底掌握了时序数字电路的精髓！你刚刚亲手搭出的，正是所有工业 PLC 安全联锁与 CPU 触发器（Flip-Flop）背后的第一性记忆结构！',
            en: 'True digital sequential mastery! You just engineered the exact hardware memory feedback principle behind industrial safety PLCs and CPU flip-flops!',
          },
        },
        {
          kind: 'jargon',
          text: {
            zh: '反馈拓扑中的同步状态机通过非对称时钟域收敛，自动消除了亚稳态竞争冒险。',
            en: 'The synchronous feedback FSM converges across asymmetric clock domains to eliminate metastability.',
          },
          feedback: {
            zh: '黑话警报！核心因果就一句话：把 OVER 放在最后一级 OR 门，就能无视前面的复位清零，强行把输出顶到 1。',
            en: 'Jargon alert! The real reason is concrete Boolean precedence: OVER on the final OR gate overrides an earlier AND-clear.',
          },
        },
        {
          kind: 'myth',
          text: {
            zh: '其实不需要 DELAY 元件，把 OR 门的输出直接用一根导线连回自己的输入端也能做记忆自锁。',
            en: 'You do not need DELAY—wiring an OR gate’s output straight back to its own input creates a clean latch.',
          },
          feedback: {
            zh: '典型数字电路坑！零延迟直接把输出连回输入会产生“组合逻辑环路”，既无法按节拍控制，也会在没有清零路径时永远锁死！',
            en: 'Classic digital trap! A zero-delay combinational feedback loop creates an unstable cycle that breaks synchronous logic timing!',
          },
        },
      ],
    },
  },
  ...EXTRA_MEGA_PROJECTS,
];

export function getMegaProjectById(id: MegaProjectId): MegaProjectDef {
  return MEGA_PROJECTS.find((p) => p.id === id) ?? MEGA_PROJECTS[0];
}

export function computeMegaBuildCost(
  project: MegaProjectDef,
  analogComps: AnalogComponent[],
  digitalComps: DigitalComponent[],
  cpuCode?: string
): number {
  if (project.engine === 'cpu') {
    return assembleArc8(cpuCode ?? '').instructions.length;
  }
  if (project.engine === 'analog') {
    return analogComps.reduce(
      (sum, c) => sum + (c.locked ? 0 : (project.partCosts[c.type] ?? 15)),
      0
    );
  }
  return digitalComps.reduce(
    (sum, c) =>
      sum +
      (c.type === 'in_bit' || c.type === 'out_bit'
        ? 0
        : (project.partCosts[c.type] ?? 1)),
    0
  );
}

/* ============================================================================
 * DETERMINISTIC MULTI-WAVE PHYSICAL TRIAL SIMULATOR
 * Runs all 16 live ticks across 4 escalating waves using our REAL MNA SPICE
 * solver and REAL Digital Logic solver — zero faked outcomes!
 * ============================================================================ */

export function runLighthouseMegaTrial(
  comps: AnalogComponent[],
  wires: CircuitWire[]
): MegaTrialSummary {
  const project = getMegaProjectById('mega-lighthouse');
  const buildCost = computeMegaBuildCost(project, comps, []);
  const timeline: MegaTickSnapshot[] = [];
  const waveOutcomes: MegaWaveOutcome[] = project.waves.map((w) => ({
    waveIndex: w.index,
    status: 'pending',
    detailZh: w.subtitle.zh,
    detailEn: w.subtitle.en,
  }));

  const bat = comps.find((c) => c.type === 'battery');
  const mainLamp = comps.find((c) => c.id === 'lamp_main') ?? comps.find((c) => c.type === 'bulb');
  const auxLamp =
    comps.find((c) => c.id === 'lamp_aux') ??
    comps.filter((c) => c.type === 'bulb')[1];

  let tempC = 28;
  let peakPowerW = 0;
  let peakTempC = tempC;
  let nominalPowerW = 0;
  let globalTick = 0;
  const totalTicks = project.waves.reduce((s, w) => s + w.durationTicks, 0);

  if (!bat || !mainLamp || !auxLamp) {
    return {
      passed: false,
      stars: 0,
      buildCost,
      peakPowerW: 0,
      peakTempC: 28,
      gateCount: 0,
      failedAtWave: 1,
      failReasonZh: '缺少主电瓶或灯塔航标灯，请先重置项目恢复锁定设施。',
      failReasonEn: 'Missing battery or beacon lamps. Reset project to restore locked fixtures.',
      waveOutcomes,
      timeline,
    };
  }

  for (const wave of project.waves) {
    const vWave = wave.supplyVoltage ?? 12;
    const waveComps = comps.map((c) =>
      c.id === bat.id ? { ...c, voltage: vWave } : c
    );
    const sim = solveAnalogCircuit(waveComps, wires);

    const mainRes = sim.components[mainLamp.id];
    const auxRes = sim.components[auxLamp.id];
    const mainB = mainRes?.brightness ?? 0;
    const auxB = auxRes?.brightness ?? 0;
    const mainI = Math.abs(mainRes?.current ?? 0);
    const auxI = Math.abs(auxRes?.current ?? 0);
    const totalP = sim.totalPower;
    if (wave.index === 1) nominalPowerW = totalP;
    peakPowerW = Math.max(peakPowerW, totalP);

    for (let t = 0; t < wave.durationTicks; t++) {
      globalTick++;
      // Realistic cabinet thermal mass: heating above 6W baseline vs convection cooling to 28°C ambient
      const heatGain = Math.max(0, totalP - 6) * 0.42;
      const coolLoss = (tempC - 28) * 0.12;
      tempC = Math.max(28, Number((tempC + heatGain - coolLoss).toFixed(1)));
      peakTempC = Math.max(peakTempC, tempC);

      let failed = false;
      let failReasonZh: string | undefined;
      let failReasonEn: string | undefined;

      if (sim.shortCircuit) {
        failed = true;
        failReasonZh = `第 ${wave.index} 波（${vWave}V）发生电源短路！巨大电流瞬间拉垮主电瓶！`;
        failReasonEn = `Wave ${wave.index} (${vWave}V): Direct short circuit! Battery overloaded!`;
      } else if (vWave > 0) {
        if (sim.anyBurnedOut || mainRes?.burnedOut || auxRes?.burnedOut) {
          failed = true;
          failReasonZh =
            wave.index === 3
              ? `第 3 波 20V 雷击浪涌烧毁航标灯！（当前电流 MAIN ${mainI.toFixed(2)}A / AUX ${auxI.toFixed(2)}A，超过 1.45A 熔断上限）请增加干路或支路限流电阻！`
              : `第 ${wave.index} 波（${vWave}V）灯泡过流烧毁！请检查串联限流电阻。`;
          failReasonEn =
            wave.index === 3
              ? `Wave 3 (20V lightning surge) burned out the beacon! (Current ${mainI.toFixed(2)}A / ${auxI.toFixed(2)}A > 1.45A limit). Add series limiting resistance!`
              : `Wave ${wave.index} (${vWave}V): Lamp overcurrent burnout!`;
        } else if (wave.index === 1 && (mainB < 0.45 || auxB < 0.45)) {
          failed = true;
          failReasonZh = `第 1 波（12V 常态）航标亮度不足！（MAIN ${Math.round(mainB * 100)}% / AUX ${Math.round(auxB * 100)}%，需 ≥ 45%）请检查回路连接或减小过大电阻！`;
          failReasonEn = `Wave 1 (12V): Beacon too dim! (MAIN ${Math.round(mainB * 100)}% / AUX ${Math.round(auxB * 100)}%, need ≥ 45%). Check wiring or lower excessive resistance.`;
        } else if (wave.index === 2 && (mainB < 0.32 || auxB < 0.32)) {
          failed = true;
          failReasonZh = `第 2 波（9.5V 暴风低压）航标暗到熄灭！（MAIN ${Math.round(mainB * 100)}% / AUX ${Math.round(auxB * 100)}%，需 ≥ 32%）限流电阻选得太大，低压余量不够！`;
          failReasonEn = `Wave 2 (9.5V sag): Beacon dimmed out! (MAIN ${Math.round(mainB * 100)}% / AUX ${Math.round(auxB * 100)}%, need ≥ 32%). Series resistance is too high!`;
        } else if (tempC >= 100) {
          failed = true;
          failReasonZh = `第 ${wave.index} 波机箱热失控（${tempC.toFixed(0)}°C ≥ 100°C）！当前功耗 ${totalP.toFixed(1)}W 过高，请拆除多余的发热废负载！`;
          failReasonEn = `Wave ${wave.index}: Thermal runaway (${tempC.toFixed(0)}°C ≥ 100°C)! Power ${totalP.toFixed(1)}W is too high — remove dummy heat loads!`;
        }
      } else {
        // Wave 4: Reverse polarity (-12V) — reverse current MUST be blocked (< 0.02A)!
        const totalRevCurrent = Math.abs(sim.components[bat.id]?.current ?? 0);
        if (mainI > 0.02 || auxI > 0.02 || totalRevCurrent > 0.03) {
          failed = true;
          failReasonZh = `第 4 波（-12V 电瓶反接）发生反向倒灌！（逆向电流 ${Math.max(mainI, auxI, totalRevCurrent).toFixed(2)}A）请务必在干路串联二极管（切斯特顿防反接护栏）！`;
          failReasonEn = `Wave 4 (-12V reverse battery): Reverse current flooded the board (${Math.max(mainI, auxI, totalRevCurrent).toFixed(2)}A)! Wire a series Diode guard on the main bus!`;
        }
      }

      timeline.push({
        tick: globalTick,
        totalTicks,
        waveIndex: wave.index,
        failed,
        failReasonZh,
        failReasonEn,
        supplyVoltage: vWave,
        mainBrightness: mainB,
        auxBrightness: auxB,
        totalPowerW: Number(totalP.toFixed(2)),
        tempC,
        diodeBlocking: vWave < 0 && !failed,
        burnedOut: Boolean(sim.anyBurnedOut),
        shortCircuit: Boolean(sim.shortCircuit),
        weather: wave.weather,
        analogSim: sim,
      });

      if (failed) {
        waveOutcomes[wave.index - 1] = {
          waveIndex: wave.index,
          status: 'failed',
          detailZh: failReasonZh ?? '测试未通过',
          detailEn: failReasonEn ?? 'Wave failed',
        };
        return {
          passed: false,
          stars: 0,
          buildCost,
          peakPowerW: Number(peakPowerW.toFixed(1)),
          peakTempC: Number(peakTempC.toFixed(1)),
          gateCount: 0,
          failedAtWave: wave.index,
          failReasonZh,
          failReasonEn,
          waveOutcomes,
          timeline,
        };
      }
    }

    waveOutcomes[wave.index - 1] = {
      waveIndex: wave.index,
      status: 'passed',
      detailZh:
        vWave < 0
          ? '反接 -12V 零倒灌截断 ✓'
          : `${vWave}V 稳定运行（亮 ${Math.round(Math.min(mainB, auxB) * 100)}% · ${tempC.toFixed(0)}°C）✓`,
      detailEn:
        vWave < 0
          ? '-12V reverse fully blocked ✓'
          : `${vWave}V stable (${Math.round(Math.min(mainB, auxB) * 100)}% · ${tempC.toFixed(0)}°C) ✓`,
    };
  }

  // Compute 1 / 2 / 3 stars!
  let stars: 1 | 2 | 3 = 1;
  if (
    buildCost <= project.silverBudget &&
    nominalPowerW <= (project.silverMaxPowerW ?? 18)
  ) {
    stars = 2;
  }
  if (
    buildCost <= project.goldBudget &&
    peakTempC < (project.goldMaxTempC ?? 72)
  ) {
    stars = 3;
  }

  return {
    passed: true,
    stars,
    buildCost,
    peakPowerW: Number(nominalPowerW.toFixed(1)),
    peakTempC: Number(peakTempC.toFixed(1)),
    gateCount: 0,
    waveOutcomes,
    timeline,
  };
}

export function runRailwayMegaTrial(
  comps: DigitalComponent[],
  wires: CircuitWire[]
): MegaTrialSummary {
  const project = getMegaProjectById('mega-railway');
  const gateCount = comps.filter(
    (c) => c.type !== 'in_bit' && c.type !== 'out_bit'
  ).length;
  const timeline: MegaTickSnapshot[] = [];
  const waveOutcomes: MegaWaveOutcome[] = project.waves.map((w) => ({
    waveIndex: w.index,
    status: 'pending',
    detailZh: w.subtitle.zh,
    detailEn: w.subtitle.en,
  }));

  const inW = comps.find((c) => c.label === 'W' || c.id === 'inW');
  const inE = comps.find((c) => c.label === 'E' || c.id === 'inE');
  const inM = comps.find((c) => c.label === 'M' || c.id === 'inM');
  const outGate = comps.find((c) => c.label === 'GATE' || c.id === 'outGate');
  const outGo = comps.find((c) => c.label === 'GO' || c.id === 'outGo');

  if (!inW || !inE || !inM || !outGate || !outGo) {
    return {
      passed: false,
      stars: 0,
      buildCost: gateCount,
      peakPowerW: 0,
      peakTempC: 25,
      gateCount,
      failedAtWave: 1,
      failReasonZh: '缺少道口传感器（W/E/M）或执行输出（GATE/GO），请重置关卡恢复锁定接口。',
      failReasonEn: 'Missing crossing I/O pins (W/E/M/GATE/GO). Reset project to restore.',
      waveOutcomes,
      timeline,
    };
  }

  let carsPassed = 0;
  const totalTicks = RAILWAY_SCENARIO_TICKS.length;

  for (let idx = 0; idx < totalTicks; idx++) {
    const sc = RAILWAY_SCENARIO_TICKS[idx];
    const tickedComps = comps.map((c) => {
      if (c.id === inW.id) return { ...c, value: sc.west };
      if (c.id === inE.id) return { ...c, value: sc.east };
      if (c.id === inM.id) return { ...c, value: sc.manual };
      return c;
    });

    const evalRes = evaluateDigitalCircuit(tickedComps, wires);
    if (evalRes.hasCycle) {
      const failReasonZh = '检测到零延迟组合逻辑环路！请检查导线不要把门输出直接连回自己的输入。';
      const failReasonEn = 'Zero-delay combinational cycle detected! Remove direct feedback loops.';
      waveOutcomes[sc.waveIndex - 1] = {
        waveIndex: sc.waveIndex,
        status: 'failed',
        detailZh: failReasonZh,
        detailEn: failReasonEn,
      };
      return {
        passed: false,
        stars: 0,
        buildCost: gateCount,
        peakPowerW: 0,
        peakTempC: 25,
        gateCount,
        failedAtWave: sc.waveIndex,
        failReasonZh,
        failReasonEn,
        waveOutcomes,
        timeline,
      };
    }

    const gateVal: 0 | 1 = evalRes.outputs[outGate.id] ?? 0;
    const goVal: 0 | 1 = evalRes.outputs[outGo.id] ?? 0;
    const dangerActive = sc.west === 1 || sc.east === 1 || sc.manual === 1;

    let failed = false;
    let crashOccurred = false;
    let gridlockOccurred = false;
    let failReasonZh: string | undefined;
    let failReasonEn: string | undefined;

    if (gateVal === 1 && goVal === 1) {
      failed = true;
      crashOccurred = true;
      failReasonZh = `第 ${sc.waveIndex} 波信号致命冲突！道闸已落下（GATE=1）但公路却亮绿灯（GO=1），汽车直接撞向栏杆！请用 NOT(GATE) 锁死互斥！`;
      failReasonEn = `Wave ${sc.waveIndex} signal conflict! Boom gate is down (GATE=1) while highway light is GREEN (GO=1) — cars crashed into the barrier! Wire GO = NOT(GATE)!`;
    } else if (dangerActive && gateVal === 0) {
      failed = true;
      crashOccurred = true;
      failReasonZh = `第 ${sc.waveIndex} 波发生道口碰撞事故！（当前 W=${sc.west}, E=${sc.east}, M=${sc.manual}，但 GATE=0 未落杆！）只要任意传感器为 1，GATE 必须立刻落杆！`;
      failReasonEn = `Wave ${sc.waveIndex} crossing collision! (W=${sc.west}, E=${sc.east}, M=${sc.manual} yet GATE=0!). Drop the gate whenever ANY of W, E, or M is 1!`;
    } else if (!dangerActive && (gateVal === 1 || goVal === 0)) {
      failed = true;
      gridlockOccurred = true;
      failReasonZh = `第 ${sc.waveIndex} 波公路大拥堵！（当前无列车 W=0,E=0,M=0，但 GATE=${gateVal} / GO=${goVal}，汽车被死死堵住！）安全时必须抬杆（GATE=0）并亮绿灯（GO=1）！`;
      failReasonEn = `Wave ${sc.waveIndex} highway gridlock! (All clear W=0,E=0,M=0 yet GATE=${gateVal}, GO=${goVal}!). Reopen gate (0) and show green (1) when safe!`;
    } else if (!dangerActive) {
      carsPassed += 3;
    }

    timeline.push({
      tick: idx + 1,
      totalTicks,
      waveIndex: sc.waveIndex,
      failed,
      failReasonZh,
      failReasonEn,
      westSensor: sc.west,
      eastSensor: sc.east,
      manualSensor: sc.manual,
      gateClosed: gateVal === 1,
      carGreen: goVal === 1,
      trainPos: sc.trainPos,
      trainDir: sc.trainDir,
      carsPassed,
      crashOccurred,
      gridlockOccurred,
      eventLabel: sc.eventLabel,
    });

    if (failed) {
      waveOutcomes[sc.waveIndex - 1] = {
        waveIndex: sc.waveIndex,
        status: 'failed',
        detailZh: failReasonZh ?? '调度失败',
        detailEn: failReasonEn ?? 'Dispatch failed',
      };
      return {
        passed: false,
        stars: 0,
        buildCost: gateCount,
        peakPowerW: 0,
        peakTempC: 25,
        gateCount,
        failedAtWave: sc.waveIndex,
        failReasonZh,
        failReasonEn,
        waveOutcomes,
        timeline,
      };
    }

    // Mark wave passed at the last tick of each wave
    const nextWave = RAILWAY_SCENARIO_TICKS[idx + 1]?.waveIndex;
    if (nextWave !== sc.waveIndex) {
      waveOutcomes[sc.waveIndex - 1] = {
        waveIndex: sc.waveIndex,
        status: 'passed',
        detailZh: `零事故通过（累计放行 ${carsPassed} 辆车）✓`,
        detailEn: `Zero incidents (${carsPassed} cars safely crossed) ✓`,
      };
    }
  }

  let stars: 1 | 2 | 3 = 1;
  if (gateCount <= project.silverBudget) stars = 2;
  if (gateCount <= project.goldBudget) stars = 3;

  return {
    passed: true,
    stars,
    buildCost: gateCount,
    peakPowerW: 0,
    peakTempC: 25,
    gateCount,
    waveOutcomes,
    timeline,
  };
}

export function runHospitalMegaTrial(
  comps: AnalogComponent[],
  wires: CircuitWire[]
): MegaTrialSummary {
  const project = getMegaProjectById('mega-hospital');
  const buildCost = computeMegaBuildCost(project, comps, []);
  const timeline: MegaTickSnapshot[] = [];
  const waveOutcomes: MegaWaveOutcome[] = project.waves.map((w) => ({
    waveIndex: w.index,
    status: 'pending',
    detailZh: w.subtitle.zh,
    detailEn: w.subtitle.en,
  }));

  const batGrid = comps.find((c) => c.id === 'bat_grid');
  const batBak = comps.find((c) => c.id === 'bat_bak');
  const icuEkg = comps.find((c) => c.id === 'icu_ekg');
  const orLamp = comps.find((c) => c.id === 'or_lamp');

  if (!batGrid || !batBak || !icuEkg || !orLamp) {
    return {
      passed: false,
      stars: 0,
      buildCost,
      peakPowerW: 0,
      peakTempC: 26,
      gateCount: 0,
      failedAtWave: 1,
      failReasonZh: '缺少市电/备电电源或 ICU 医疗负载，请点击重置恢复锁定设施。',
      failReasonEn: 'Missing grid/backup batteries or ICU loads. Reset to restore locked fixtures.',
      waveOutcomes,
      timeline,
    };
  }

  let tempC = 26;
  let peakPowerW = 0;
  let peakTempC = tempC;
  let nominalPowerW = 0;
  let globalTick = 0;
  const totalTicks = project.waves.reduce((s, w) => s + w.durationTicks, 0);

  for (const wave of project.waves) {
    const vGrid = wave.gridVoltage ?? 12;
    const vBak = wave.backupVoltage ?? 9;
    const waveComps = comps.map((c) => {
      if (c.id === batGrid.id) return { ...c, voltage: vGrid };
      if (c.id === batBak.id) return { ...c, voltage: vBak };
      return c;
    });
    const sim = solveAnalogCircuit(waveComps, wires);

    const ekgRes = sim.components[icuEkg.id];
    const orRes = sim.components[orLamp.id];
    const ekgB = ekgRes?.brightness ?? 0;
    const orB = orRes?.brightness ?? 0;
    const ekgI = Math.abs(ekgRes?.current ?? 0);
    const orI = Math.abs(orRes?.current ?? 0);
    const gridI = Math.abs(sim.components[batGrid.id]?.current ?? 0);
    const bakI = Math.abs(sim.components[batBak.id]?.current ?? 0);
    const totalP = sim.totalPower;
    if (wave.index === 1) nominalPowerW = totalP;
    peakPowerW = Math.max(peakPowerW, totalP);

    const activePowerSource: 'grid' | 'backup' | 'none' | 'fault' =
      sim.shortCircuit || sim.anyBurnedOut
        ? 'fault'
        : wave.index === 2 && bakI > 0.15 && gridI <= 0.15
          ? 'backup'
          : gridI > 0.15
            ? 'grid'
            : bakI > 0.15
              ? 'backup'
              : 'none';

    for (let t = 0; t < wave.durationTicks; t++) {
      globalTick++;
      const heatGain = Math.max(0, totalP - 7) * 0.38;
      const coolLoss = (tempC - 26) * 0.12;
      tempC = Math.max(26, Number((tempC + heatGain - coolLoss).toFixed(1)));
      peakTempC = Math.max(peakTempC, tempC);

      let failed = false;
      let failReasonZh: string | undefined;
      let failReasonEn: string | undefined;

      if (sim.shortCircuit) {
        failed = true;
        failReasonZh = `第 ${wave.index} 波发生双源严重短路！请确认两路电源各自串联单向二极管隔离！`;
        failReasonEn = `Wave ${wave.index}: Severe bus short circuit! Isolate both power sources with separate series diodes!`;
      } else if (sim.anyBurnedOut || ekgRes?.burnedOut || orRes?.burnedOut) {
        failed = true;
        failReasonZh = `第 ${wave.index} 波医疗设备过流烧毁！（电流 ${ekgI.toFixed(2)}A / ${orI.toFixed(2)}A > 1.25A 上限）请在公共母线串联约 4Ω 限流电阻！`;
        failReasonEn = `Wave ${wave.index}: ICU equipment burned out! (${ekgI.toFixed(2)}A / ${orI.toFixed(2)}A > 1.25A limit). Add ~4Ω bus limiting resistance!`;
      } else if (wave.index === 1 && bakI > 0.15) {
        failed = true;
        failReasonZh = `第 1 波 12V 市电向 9V 备电发生危险倒灌（${bakI.toFixed(2)}A）！必须在 9V 备电正极串入单向二极管（D2）防互充！`;
        failReasonEn = `Wave 1: 12V Grid is dangerously backfeeding the 9V Backup (${bakI.toFixed(2)}A)! Wire a series diode on 9V(+)!`;
      } else if (wave.index === 2 && gridI > 0.15) {
        failed = true;
        failReasonZh = `第 2 波市电停电（0V）时，9V 备电向死市电倒灌了 ${gridI.toFixed(2)}A！必须在 12V 市电正极也串入二极管（D1）！`;
        failReasonEn = `Wave 2 (0V Blackout): 9V Backup backfed ${gridI.toFixed(2)}A into the dead grid! Add a series diode on 12V(+) too!`;
      } else if (wave.index === 3 && bakI > 0.15) {
        failed = true;
        failReasonZh = `第 3 波 18V 浪涌向 9V 备电发生倒灌（${bakI.toFixed(2)}A）！请检查备电防倒灌二极管方向！`;
        failReasonEn = `Wave 3 (18V Surge): Reverse surge flooded 9V Backup (${bakI.toFixed(2)}A)! Check backup diode orientation!`;
      } else if (wave.index === 4 && bakI > 0.1) {
        failed = true;
        failReasonZh = `第 4 波备电反接（-9V）未被隔离（异常电流 ${bakI.toFixed(2)}A）！请检查 D2 止回二极管极性！`;
        failReasonEn = `Wave 4 (-9V Reversed Backup): Reverse fault current leaked (${bakI.toFixed(2)}A)! Verify D2 polarity!`;
      } else if (
        (wave.index === 2 && (ekgB < 0.35 || orB < 0.35)) ||
        (wave.index !== 2 && (ekgB < 0.45 || orB < 0.45))
      ) {
        failed = true;
        failReasonZh =
          wave.index === 2
            ? `第 2 波市电 0V 停电瞬间 ICU 监护仪断电变直线！（当前供电 ${Math.round(Math.min(ekgB, orB) * 100)}%）请用二极管或门接入 9V 备电实现 0ms 无缝接管！`
            : `第 ${wave.index} 波 ICU 供电不足（${Math.round(Math.min(ekgB, orB) * 100)}%）！请检查双源接法或减小过大电阻！`;
        failReasonEn =
          wave.index === 2
            ? `Wave 2 (0V Grid Blackout): ICU monitor FLATLINED (${Math.round(Math.min(ekgB, orB) * 100)}%)! Wire 9V Backup via Diode-OR for 0ms failover!`
            : `Wave ${wave.index}: Insufficient ICU power (${Math.round(Math.min(ekgB, orB) * 100)}%)! Check wiring or reduce excessive resistance!`;
      } else if (tempC >= 100) {
        failed = true;
        failReasonZh = `第 ${wave.index} 波配电箱过热失控（${tempC.toFixed(0)}°C ≥ 100°C）！请拆除多余发热元件！`;
        failReasonEn = `Wave ${wave.index}: Power cabinet overheated (${tempC.toFixed(0)}°C ≥ 100°C)! Remove excess heat loads!`;
      }

      timeline.push({
        tick: globalTick,
        totalTicks,
        waveIndex: wave.index,
        failed,
        failReasonZh,
        failReasonEn,
        gridVoltage: vGrid,
        backupVoltage: vBak,
        gridCurrentA: Number(gridI.toFixed(2)),
        backupCurrentA: Number(bakI.toFixed(2)),
        activePowerSource,
        mainBrightness: ekgB,
        auxBrightness: orB,
        totalPowerW: Number(totalP.toFixed(2)),
        tempC,
        diodeBlocking: wave.index === 4 && !failed,
        burnedOut: Boolean(sim.anyBurnedOut),
        shortCircuit: Boolean(sim.shortCircuit),
        weather: wave.weather,
        analogSim: sim,
      });

      if (failed) {
        waveOutcomes[wave.index - 1] = {
          waveIndex: wave.index,
          status: 'failed',
          detailZh: failReasonZh ?? '供电中断',
          detailEn: failReasonEn ?? 'Power failure',
        };
        return {
          passed: false,
          stars: 0,
          buildCost,
          peakPowerW: Number(peakPowerW.toFixed(1)),
          peakTempC: Number(peakTempC.toFixed(1)),
          gateCount: 0,
          failedAtWave: wave.index,
          failReasonZh,
          failReasonEn,
          waveOutcomes,
          timeline,
        };
      }
    }

    waveOutcomes[wave.index - 1] = {
      waveIndex: wave.index,
      status: 'passed',
      detailZh:
        wave.index === 2
          ? `0ms 备电接管成功（监护 ${Math.round(ekgB * 100)}% · 零倒灌）✓`
          : wave.index === 4
            ? `反接 -9V 彻底隔离 · 市电稳定救治 ✓`
            : `双源零互充（监护 ${Math.round(ekgB * 100)}% · ${tempC.toFixed(0)}°C）✓`,
      detailEn:
        wave.index === 2
          ? `0ms Backup Takeover (${Math.round(ekgB * 100)}% · 0 backfeed) ✓`
          : wave.index === 4
            ? `-9V Reversed Isolated · Grid Online ✓`
            : `Zero cross-current (${Math.round(ekgB * 100)}% · ${tempC.toFixed(0)}°C) ✓`,
    };
  }

  let stars: 1 | 2 | 3 = 1;
  if (
    buildCost <= project.silverBudget &&
    nominalPowerW <= (project.silverMaxPowerW ?? 20)
  ) {
    stars = 2;
  }
  if (
    buildCost <= project.goldBudget &&
    peakTempC < (project.goldMaxTempC ?? 74)
  ) {
    stars = 3;
  }

  return {
    passed: true,
    stars,
    buildCost,
    peakPowerW: Number(nominalPowerW.toFixed(1)),
    peakTempC: Number(peakTempC.toFixed(1)),
    gateCount: 0,
    waveOutcomes,
    timeline,
  };
}

export function runReactorMegaTrial(
  comps: DigitalComponent[],
  wires: CircuitWire[]
): MegaTrialSummary {
  const project = getMegaProjectById('mega-reactor');
  const gateCount = comps.filter(
    (c) => c.type !== 'in_bit' && c.type !== 'out_bit'
  ).length;
  const timeline: MegaTickSnapshot[] = [];
  const waveOutcomes: MegaWaveOutcome[] = project.waves.map((w) => ({
    waveIndex: w.index,
    status: 'pending',
    detailZh: w.subtitle.zh,
    detailEn: w.subtitle.en,
  }));

  const inOver = comps.find((c) => c.label === 'OVER' || c.id === 'inOver');
  const inAck = comps.find((c) => c.label === 'ACK' || c.id === 'inAck');
  const outAlarm = comps.find((c) => c.label === 'ALARM' || c.id === 'outAlarm');
  const outSafe = comps.find((c) => c.label === 'SAFE' || c.id === 'outSafe');

  if (!inOver || !inAck || !outAlarm || !outSafe) {
    return {
      passed: false,
      stars: 0,
      buildCost: gateCount,
      peakPowerW: 0,
      peakTempC: 310,
      gateCount,
      failedAtWave: 1,
      failReasonZh: '缺少堆芯输入（OVER/ACK）或执行输出（ALARM/SAFE），请重置关卡恢复锁定接口。',
      failReasonEn: 'Missing reactor I/O pins (OVER/ACK/ALARM/SAFE). Reset project to restore.',
      waveOutcomes,
      timeline,
    };
  }

  let delayStates: Record<string, 0 | 1> = {};
  const totalTicks = REACTOR_SCENARIO_TICKS.length;

  for (let idx = 0; idx < totalTicks; idx++) {
    const sc = REACTOR_SCENARIO_TICKS[idx];
    const tickedComps = comps.map((c) => {
      if (c.id === inOver.id) return { ...c, value: sc.overheat };
      if (c.id === inAck.id) return { ...c, value: sc.ack };
      return c;
    });

    const prevDelaySnapshot = { ...delayStates };
    const evalRes = evaluateDigitalCircuit(tickedComps, wires, delayStates);
    if (evalRes.hasCycle) {
      const failReasonZh = '检测到零延迟组合逻辑死循环！记忆反馈必须经过 DELAY 元件断开组合环路！';
      const failReasonEn = 'Zero-delay combinational cycle! Route your memory feedback through a DELAY element!';
      waveOutcomes[sc.waveIndex - 1] = {
        waveIndex: sc.waveIndex,
        status: 'failed',
        detailZh: failReasonZh,
        detailEn: failReasonEn,
      };
      return {
        passed: false,
        stars: 0,
        buildCost: gateCount,
        peakPowerW: 0,
        peakTempC: sc.coreTempC,
        gateCount,
        failedAtWave: sc.waveIndex,
        failReasonZh,
        failReasonEn,
        waveOutcomes,
        timeline,
      };
    }

    const alarmVal: 0 | 1 = evalRes.outputs[outAlarm.id] ?? 0;
    const safeVal: 0 | 1 = evalRes.outputs[outSafe.id] ?? 0;
    delayStates = evalRes.nextDelayStates;

    const latchedMemBit: 0 | 1 = Object.values(delayStates).some((v) => v === 1) ? 1 : 0;

    let failed = false;
    let meltdownOccurred = false;
    let failReasonZh: string | undefined;
    let failReasonEn: string | undefined;

    if (alarmVal === 1 && safeVal === 1) {
      failed = true;
      meltdownOccurred = true;
      failReasonZh = `第 ${sc.waveIndex} 波输出互斥冲突！ALARM=1 与 SAFE=1 不能同时为 1，请用 SAFE = NOT(ALARM) 锁死互斥！`;
      failReasonEn = `Wave ${sc.waveIndex}: Output conflict! ALARM=1 and SAFE=1 cannot both be HIGH — wire SAFE = NOT(ALARM)!`;
    } else if (alarmVal !== sc.expectedAlarm || safeVal !== sc.expectedSafe) {
      failed = true;
      meltdownOccurred = sc.expectedAlarm === 1 && alarmVal === 0;
      if (sc.waveIndex === 1) {
        failReasonZh = `第 1 波常态发电误报停机！（当前 ALARM=${alarmVal}, SAFE=${safeVal}，期望 ALARM=0, SAFE=1）请确认 SAFE = NOT(ALARM) 且常态不误触发！`;
        failReasonEn = `Wave 1: False plant shutdown! (Got ALARM=${alarmVal}, SAFE=${safeVal}; expected 0, 1). Wire SAFE = NOT(ALARM)!`;
      } else if (sc.waveIndex === 2) {
        failReasonZh =
          sc.overheat === 1
            ? `第 2 波堆芯超温未触发紧急喷淋！（OVER=1 时 ALARM 必须立即为 1）`
            : `第 2 波发生堆芯失冷事故！OVER 回落为 0 后警报居然自动熄灭了（ALARM=0）！请用 DELAY 元件构建自锁记忆回路！`;
        failReasonEn =
          sc.overheat === 1
            ? `Wave 2: Core overheat did not trigger cooling! (ALARM must be 1 when OVER=1)`
            : `Wave 2: Cooling lost after transient spike! ALARM dropped to 0 when OVER returned to 0 — add a DELAY memory latch!`;
      } else if (sc.waveIndex === 3) {
        failReasonZh = `第 3 波复位失败！（ACK=${sc.ack} 时 ALARM=${alarmVal}, SAFE=${safeVal}，期望 ALARM=0, SAFE=1）请用 HOLD = MEM AND NOT(ACK) 实现干净复位！`;
        failReasonEn = `Wave 3: Reset failed! (ACK=${sc.ack}: got ALARM=${alarmVal}, SAFE=${safeVal}; expected 0, 1). Use HOLD = MEM AND NOT(ACK)!`;
      } else {
        failReasonZh =
          sc.overheat === 1 && sc.ack === 1
            ? `第 4 波安全优先级失守！超温与复位并发（OVER=1, ACK=1）时竟然关闭了冷却警报！请把 OVER 放在最外层 OR 门（ALARM = OVER OR HOLD）！`
            : `第 4 波并发冲突后状态异常（OVER=${sc.overheat}, ACK=${sc.ack}，期望 ALARM=${sc.expectedAlarm}, SAFE=${sc.expectedSafe}）！`;
        failReasonEn =
          sc.overheat === 1 && sc.ack === 1
            ? `Wave 4: Safety priority breached! ACK=1 silenced a live overheat (OVER=1)! Place OVER on the outer OR gate: ALARM = OVER OR HOLD!`
            : `Wave 4: Invalid state after conflict (OVER=${sc.overheat}, ACK=${sc.ack}; expected ALARM=${sc.expectedAlarm}, SAFE=${sc.expectedSafe})!`;
      }
    }

    timeline.push({
      tick: idx + 1,
      totalTicks,
      waveIndex: sc.waveIndex,
      failed,
      failReasonZh,
      failReasonEn,
      overheatSensor: sc.overheat,
      ackButton: sc.ack,
      alarmActive: alarmVal === 1,
      safeActive: safeVal === 1,
      latchedMemoryBit: latchedMemBit,
      coreTempC: meltdownOccurred ? 920 : sc.coreTempC,
      meltdownOccurred,
      digitalDelayStates: prevDelaySnapshot,
      eventLabel: sc.eventLabel,
    });

    if (failed) {
      waveOutcomes[sc.waveIndex - 1] = {
        waveIndex: sc.waveIndex,
        status: 'failed',
        detailZh: failReasonZh ?? '核电安全验收失败',
        detailEn: failReasonEn ?? 'Safety interlock failed',
      };
      return {
        passed: false,
        stars: 0,
        buildCost: gateCount,
        peakPowerW: 0,
        peakTempC: meltdownOccurred ? 920 : sc.coreTempC,
        gateCount,
        failedAtWave: sc.waveIndex,
        failReasonZh,
        failReasonEn,
        waveOutcomes,
        timeline,
      };
    }

    const nextWave = REACTOR_SCENARIO_TICKS[idx + 1]?.waveIndex;
    if (nextWave !== sc.waveIndex) {
      waveOutcomes[sc.waveIndex - 1] = {
        waveIndex: sc.waveIndex,
        status: 'passed',
        detailZh:
          sc.waveIndex === 2
            ? '瞬态超温捕获 · DELAY 硬件记忆稳锁喷淋 ✓'
            : sc.waveIndex === 4
              ? '并发冲突超温优先锁死 · 零熔毁验收全通 ✓'
              : `安全联锁状态 100% 精准 ✓`,
        detailEn:
          sc.waveIndex === 2
            ? 'Transient fault captured · DELAY latch held ✓'
            : sc.waveIndex === 4
              ? 'Set-dominant safety priority verified ✓'
              : 'Interlock state 100% verified ✓',
      };
    }
  }

  let stars: 1 | 2 | 3 = 1;
  if (gateCount <= project.silverBudget) stars = 2;
  if (gateCount <= project.goldBudget) stars = 3;

  return {
    passed: true,
    stars,
    buildCost: gateCount,
    peakPowerW: 0,
    peakTempC: 495,
    gateCount,
    waveOutcomes,
    timeline,
  };
}

export function runMegaProjectTrial(
  projectId: MegaProjectId,
  analogComps: AnalogComponent[],
  analogWires: CircuitWire[],
  digitalComps: DigitalComponent[],
  digitalWires: CircuitWire[],
  cpuCode?: string
): MegaTrialSummary {
  switch (projectId) {
    case 'mega-lighthouse':
      return runLighthouseMegaTrial(analogComps, analogWires);
    case 'mega-railway':
      return runRailwayMegaTrial(digitalComps, digitalWires);
    case 'mega-hospital':
      return runHospitalMegaTrial(analogComps, analogWires);
    case 'mega-reactor':
      return runReactorMegaTrial(digitalComps, digitalWires);
    case 'mega-datagrid':
      return runDataGridMegaTrial(digitalComps, digitalWires);
    case 'mega-rover':
      return runRoverMegaTrial(cpuCode ?? '');
  }
}
