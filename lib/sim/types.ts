export type Lang = 'zh' | 'en';

export interface BiText {
  zh: string;
  en: string;
}

export type EraTheme = 'workbench' | 'breadboard' | 'pcb';
export type EngineType = 'analog' | 'digital' | 'assembly';

/* ===================== ANALOG MNA TYPES ===================== */

export type AnalogComponentType =
  | 'battery'
  | 'gnd'
  | 'resistor'
  | 'rheostat'
  | 'bulb'
  | 'switch'
  | 'spdt'
  | 'ammeter'
  | 'voltmeter'
  | 'capacitor'
  | 'diode'
  | 'relay'
  | 'nmos'
  | 'pmos'
  | 'probe_in'
  | 'probe_out';

export interface PinDef {
  id: number;
  label: string;
  dx: number; // Grid offset relative to component center (in grid units)
  dy: number;
}

export interface AnalogComponent {
  id: string;
  type: AnalogComponentType;
  x: number; // Grid coordinates
  y: number;
  rotation?: 0 | 90 | 180 | 270;
  locked?: boolean;
  label?: string;
  // Component parameters
  voltage?: number; // battery / probe_in
  internalResistance?: number; // battery / ammeter
  resistance?: number; // resistor / bulb
  maxResistance?: number; // rheostat
  slider?: number; // rheostat 0.02..0.98
  ratedCurrent?: number; // bulb nominal A
  maxCurrent?: number; // bulb burnout A
  closed?: boolean; // switch
  position?: 0 | 1; // spdt
  capacitance?: number; // capacitor (F)
  normallyClosed?: boolean; // relay
  thresholdCurrent?: number; // relay coil actuation A
}

export interface CircuitWire {
  id: string;
  fromComp: string;
  fromPin: number;
  toComp: string;
  toPin: number;
}

export interface AnalogComponentResult {
  id: string;
  pinVoltages: number[];
  voltageDrop: number; // V(p0) - V(p1)
  current: number; // Main branch current in Amps
  power: number; // Watts
  brightness?: number; // Bulb 0..1.3
  burnedOut?: boolean;
  overloaded?: boolean;
  energized?: boolean; // Relay or MOSFET active state
  conducting?: boolean; // Diode / MOSFET conduction
  measuredValue?: number; // Ammeter (A), Voltmeter (V), ProbeOut (V)
}

export interface AnalogSimResult {
  nodeVoltages: Record<string, number>; // key: `${compId}:${pinIdx}`
  components: Record<string, AnalogComponentResult>;
  wireCurrents: Record<string, number>; // Signed current for animation
  shortCircuit: boolean;
  anyBurnedOut: boolean;
  totalPower: number;
  converged: boolean;
}

/* ===================== DIGITAL LOGIC TYPES ===================== */

export type DigitalGateType =
  | 'in_bit'
  | 'out_bit'
  | 'nand'
  | 'not'
  | 'and'
  | 'or'
  | 'nor'
  | 'xor'
  | 'xnor'
  | 'delay'
  | 'mux'
  | 'half_adder'
  | 'const_high'
  | 'const_low';

export interface DigitalComponent {
  id: string;
  type: DigitalGateType;
  x: number;
  y: number;
  locked?: boolean;
  label?: string;
  value?: 0 | 1; // For in_bit or stored delay state
}

export interface DigitalSimResult {
  pinValues: Record<string, 0 | 1>; // `${compId}:${pinIdx}`
  pinDelays: Record<string, number>;
  outputs: Record<string, 0 | 1>; // by component id
  hasCycle: boolean;
  maxDelay: number;
  gateCost: number;
  nextDelayStates: Record<string, 0 | 1>;
}

export interface TruthTableRow {
  inputs: Record<string, 0 | 1>;
  expected: Record<string, 0 | 1>;
  actual?: Record<string, 0 | 1>;
  passed?: boolean;
}

/* ===================== ARC-8 CPU & ASSEMBLY TYPES ===================== */

export type Arc8AluOp = 'OR' | 'NAND' | 'NOR' | 'AND' | 'ADD' | 'SUB' | 'XOR' | 'SHL';
export type Arc8RegName = 'R0' | 'R1' | 'R2' | 'R3' | 'R4' | 'R5' | 'IN' | 'OUT';

export interface Arc8Instruction {
  address: number;
  line: number;
  raw: string;
  opcode: number; // 8-bit machine code
  kind: 'IMM' | 'ALU' | 'MOV' | 'JMP';
  imm?: number;
  aluOp?: Arc8AluOp;
  src?: Arc8RegName;
  dst?: Arc8RegName;
  cond?: 'JMP' | 'JEQ' | 'JNE' | 'JLT' | 'JLE' | 'JGT' | 'JGE';
  targetLabel?: string;
}

export interface MazeState {
  width: number;
  height: number;
  grid: number[][]; // 0 = floor, 1 = wall, 2 = exit
  x: number;
  y: number;
  dir: 0 | 1 | 2 | 3; // 0=N, 1=E, 2=S, 3=W
  reachedExit: boolean;
  steps: number;
  trail: Array<{ x: number; y: number }>;
}

export interface Arc8State {
  regs: Record<'R0' | 'R1' | 'R2' | 'R3' | 'R4' | 'R5', number>;
  pc: number;
  ticks: number;
  halted: boolean;
  inputQueue: number[];
  inputIndex: number;
  outputs: number[];
  lastExecutedLine: number | null;
  maze?: MazeState;
}

/* ===================== LEVEL & PROGRESSION TYPES ===================== */

export interface LevelHint {
  title: BiText;
  body: BiText;
}

export interface LevelObjectiveCheck {
  kind:
    | 'analog_bulb_lit'
    | 'analog_no_short_lit'
    | 'analog_series_bulbs'
    | 'analog_parallel_independent'
    | 'analog_equiv_resistance'
    | 'analog_power_compare'
    | 'analog_meter_measure'
    | 'analog_coil_energized'
    | 'analog_spdt_xor'
    | 'analog_ohm_safe'
    | 'analog_rheostat_target'
    | 'analog_relay_control'
    | 'analog_voltage_divider'
    | 'analog_voltmeter_target'
    | 'analog_bridge_balance'
    | 'analog_kcl_branch'
    | 'analog_kvl_loop'
    | 'analog_max_power'
    | 'analog_rc_delay'
    | 'analog_rc_discharge'
    | 'analog_diode_valve'
    | 'analog_diode_or'
    | 'analog_diode_and'
    | 'analog_relay_not'
    | 'analog_cmos_not'
    | 'analog_cmos_nand'
    | 'digital_truth_table'
    | 'digital_delay_1tick'
    | 'digital_pulse_stretch'
    | 'digital_consec_ones'
    | 'digital_sr_latch'
    | 'digital_latch'
    | 'digital_toggle_counter'
    | 'digital_rising_edge'
    | 'digital_falling_edge'
    | 'digital_both_edges'
    | 'digital_shift_2bit'
    | 'digital_counter_2bit'
    | 'digital_reg_2bit'
    | 'digital_pc_reset'
    | 'digital_accum_2bit'
    | 'digital_gated_oscillator'
    | 'digital_hack_pc'
    | 'digital_scott_cell'
    | 'digital_stepper_4phase'
    | 'digital_seq_101'
    | 'assembly_io'
    | 'assembly_maze'
    | 'sandbox';
  targetMin?: number;
  targetMax?: number;
  targetCount?: number;
  truthTable?: TruthTableRow[];
  ioTests?: Array<{ inputs: number[]; expectedOutputs: number[] }>;
}

export interface GameLevel {
  id: string;
  code: string; // e.g., "1-01", "2-16"
  chapterId: number;
  era: EraTheme;
  engine: EngineType;
  title: BiText;
  subtitle: BiText;
  conceptTag: BiText;
  storyBrief: BiText;
  taskPrompt: BiText;
  isBoss?: boolean;
  triggersAbstractionLeap?: boolean;
  triggersGrandFinale?: boolean;
  allowedAnalog?: AnalogComponentType[];
  allowedDigital?: DigitalGateType[];
  initialAnalog?: {
    components: AnalogComponent[];
    wires: CircuitWire[];
  };
  solutionAnalog?: {
    components: AnalogComponent[];
    wires: CircuitWire[];
  };
  initialDigital?: {
    components: DigitalComponent[];
    wires: CircuitWire[];
  };
  solutionDigital?: {
    components: DigitalComponent[];
    wires: CircuitWire[];
  };
  starterAssembly?: string;
  solutionAssembly?: string;
  mazePreset?: {
    grid: number[][];
    startX: number;
    startY: number;
    startDir: 0 | 1 | 2 | 3;
  };
  objective: LevelObjectiveCheck;
  hints: [LevelHint, LevelHint, LevelHint];
  benchmarkCost: number;
  benchmarkMetric: number; // Delay (digital) or mW/ticks
}

export interface ChapterMeta {
  id: number;
  title: BiText;
  schoolStage: BiText;
  era: EraTheme;
  engine: EngineType;
  totalGddLevels: number;
  storySceneId?: string;
  bookSource?: 'code' | 'nand2tetris' | 'bhdi' | 'pattern';
  summary: BiText;
}

export type StorySpeakerId = 'chief_lin' | 'spark_ai' | 'nav_xia';

export interface StoryLine {
  speaker: StorySpeakerId;
  text: BiText;
}

export interface StoryScene {
  id: string;
  era: EraTheme;
  chapterBadge: BiText;
  title: BiText;
  lines: StoryLine[];
}

export interface LevelScoreRecord {
  completed: boolean;
  bestCost: number;
  bestMetric: number;
  completedAt: number;
}
