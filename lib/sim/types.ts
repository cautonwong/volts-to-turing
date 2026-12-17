export type Lang = 'zh' | 'en';

export interface BiText {
  zh: string;
  en: string;
}

export type EraTheme = 'workbench' | 'breadboard' | 'pcb';
export type EngineType = 'micro' | 'analog' | 'digital' | 'assembly' | 'parametric';

export type AcademicTier = 1 | 2 | 3 | 4; // 1=小学启蒙, 2=初中探索, 3=高中进阶, 4=大学深造

export type DistrictId =
  | 'p00_what_is_electricity'
  | 'p01_static_charge'
  | 'p02_dc_circuits'
  | 'p03_electrochem_power'
  | 'p04_magnetism'
  | 'p05_motors'
  | 'p06_ac_grid'
  | 'p07_power_electronics'
  | 'p08_analog_electronics'
  | 'p09_signals_comms'
  | 'p10_sensors_actuators'
  | 'p11_digital_computers'
  | 'p12_microelectronics'
  | 'p13_frontiers';

export type ParametricFormulaKind =
  | 'ohm_dc'           // V, R, R_int -> I, P, V_load
  | 'capacitor_geo'    // Area A, gap d, eps_r -> C, E_stored
  | 'coulomb_force'    // q1, q2, r -> F, E_field
  | 'resistivity_wire' // rho_idx, L, S -> R, I
  | 'electrochem_cell' // E0, r_int, R_load -> I, V_term, eff
  | 'faraday_emf'      // N, B, freq -> E_peak, V_rms
  | 'transformer_ac'   // V1, N1, N2 -> V2, I2_ratio
  | 'motor_drive'      // V_in, K_e, load_torque -> rpm, I_arm, eff
  | 'hv_transmission'  // P_mw, V_kv, R_line -> I_line, P_loss, eff
  | 'rlc_resonance'    // L_mH, C_uF, f_hz -> f0, X_net, gain
  | 'buck_pwm'         // V_in, duty, R_load -> V_out, I_out, P_out
  | 'solar_mppt'       // irradiance, v_oper, temp -> I_pv, P_pv, mppt_ratio
  | 'rc_transient'     // R_k, C_uF, t_ms -> tau, V_c, pct
  | 'opamp_gain'       // R_in, R_f, V_in -> gain, V_out
  | 'nyquist_sample'   // f_sig, f_sample, bits -> ratio, snr_db, aliased
  | 'sensor_bridge'    // env_val, r_ref, v_cc -> r_sens, v_out
  | 'cmos_power'       // v_dd, freq_mhz, c_pf -> p_dyn, delay_ns
  | 'photon_quantum';  // bandgap_ev, temp_k, freq_ghz -> lambda_nm, supercond, energy

export interface ParametricControlSpec {
  key: 'a' | 'b' | 'c';
  label: BiText;
  unit: string;
  min: number;
  max: number;
  step: number;
}

export type ParametricPlayMode =
  | 'direct_explore'
  | 'fault_diagnosis'
  | 'blind_probe'
  | 'dual_constraint';

export interface ParametricLabSpec {
  districtId: DistrictId;
  formulaKind: ParametricFormulaKind;
  formulaText: string;
  phenomenonGoal: BiText; // Kid-friendly Tier 1 description
  controls: [ParametricControlSpec, ParametricControlSpec, ParametricControlSpec];
  primaryLabel: BiText;
  primaryUnit: string;
  targetMin: number;
  targetMax: number;
  secondaryLabel?: BiText;
  secondaryUnit?: string;
  secondaryMin?: number;
  secondaryMax?: number;
  accentHex: string;
  playMode?: ParametricPlayMode;
  faultLabel?: BiText;
  blindControlKey?: 'a' | 'b' | 'c';
  /** Step 1: Predict-Observe-Explain causal intuition challenge */
  prediction?: MasteryPredictionSpec;
  /** Step 3 (T2–T4): Real-world sudden load/condition adaptation challenge */
  fieldChallenge?: FieldChallengeSpec;
  /** Step 4: Real-world rule & application mastery takeaway card */
  takeaway?: MasteryTakeawaySpec;
}

export type ParametricLabPhase = 'predict' | 'calibrate' | 'field';
export type MasteryGrade = 'master' | 'engineer';

export interface MasteryPredictionSpec {
  prompt: BiText;
  options: [BiText, BiText, BiText];
  correctIndex: 0 | 1 | 2;
  demoBefore: ParametricLabState;
  demoAfter: ParametricLabState;
  explanation: BiText;
}

export interface FieldChallengeSpec {
  incidentTitle: BiText;
  incidentPrompt: BiText;
  lockedKey?: 'a' | 'b' | 'c';
  startState: ParametricLabState;
  solutionState: ParametricLabState;
  targetMin: number;
  targetMax: number;
  secondaryMin?: number;
  secondaryMax?: number;
  requiresFaultRepair?: boolean;
  faultLabel?: BiText;
}

export interface MasteryTakeawaySpec {
  coreRule: BiText;
  realWorldApp: BiText;
}

export interface ParametricLabState {
  a: number;
  b: number;
  c: number;
  faultCleared?: boolean;
}

/* ===================== MICRO-PHYSICS (ENGINE Q) TYPES ===================== */

export type MicroLabType =
  | 'atom_charge'
  | 'band_conductor'
  | 'coulomb_field'
  | 'electron_drift'
  | 'oersted_solenoid'
  | 'faraday_induction'
  | 'pn_junction'
  | 'maxwell_wave';

export interface MicroLabState {
  // 0-01 atom_charge
  protons?: number;
  electrons?: number;
  // 0-02 band_conductor
  material?: 'insulator' | 'semiconductor' | 'conductor';
  fieldStrength?: number; // V/m (0..10)
  temperatureK?: number; // K (100..600)
  // 0-03 coulomb_field
  q1?: number; // uC (-5..+5)
  q2?: number; // uC (-5..+5)
  distance?: number; // m (0.8..5.0)
  // 0-04 electron_drift
  voltage?: number; // V (0..12)
  lengthFactor?: number; // 0.5..3.0
  tempScattering?: number; // 1.0..4.0
  // 0-05 oersted_solenoid
  current?: number; // A (-6..+6)
  turns?: number; // 10..100
  coreType?: 'air' | 'iron';
  // 0-06 faraday_induction
  omega?: number; // rad/s (0..120)
  coilTurns?: number; // 5..50
  magnetB?: number; // T (0.2..1.5)
  // 0-07 pn_junction
  pDoping?: number; // 0..5
  nDoping?: number; // 0..5
  biasVoltage?: number; // V (-3.0..+2.0)
  // 0-08 maxwell_wave
  frequencyMHz?: number; // MHz (10..200)
  permittivity?: number; // relative epsilon_r (1.0..4.0)
  amplitude?: number; // 1..10
}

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
  | 'const_low'
  | 'custom_ic';

export interface CustomIcDef {
  id: string;
  name: string;
  color: string;
  inputLabels: string[];
  outputLabels: string[];
  /** Key is bitstring of inputs e.g. "01", value is array of output bits */
  truthTable: Record<string, Array<0 | 1>>;
  gateCost: number;
  delay: number;
  createdAt: number;
}

export interface DigitalComponent {
  id: string;
  type: DigitalGateType;
  x: number;
  y: number;
  locked?: boolean;
  label?: string;
  value?: 0 | 1; // For in_bit or stored delay state
  customIcId?: string;
}

export interface CircuitBlueprintPayload {
  version: 1;
  engine: 'analog' | 'digital';
  name: string;
  analogComponents?: AnalogComponent[];
  analogWires?: CircuitWire[];
  digitalComponents?: DigitalComponent[];
  digitalWires?: CircuitWire[];
  customIcs?: CustomIcDef[];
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
    | 'analog_hvdc_efficiency'
    | 'analog_rectifier_filter'
    | 'analog_chesterton_fence'
    | 'digital_truth_table'
    | 'digital_chesterton_fence'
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
    | 'digital_bldc_3phase'
    | 'micro_physics'
    | 'parametric_physics'
    | 'assembly_io'
    | 'assembly_maze'
    | 'sandbox';
  targetMin?: number;
  targetMax?: number;
  targetCount?: number;
  maxComponents?: number;
  maxPowerW?: number;
  surgeVoltage?: number;
  requireReverseSafe?: boolean;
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
  microLabType?: MicroLabType;
  initialMicro?: MicroLabState;
  solutionMicro?: MicroLabState;
  parametricSpec?: ParametricLabSpec;
  initialParametric?: ParametricLabState;
  solutionParametric?: ParametricLabState;
  districtId?: DistrictId;
  conceptId?: string;
  conceptName?: BiText;
  tier?: AcademicTier;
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
  masteryGrade?: MasteryGrade;
  feynmanPassed?: boolean;
}

export interface FeynmanOption {
  kind: 'truth' | 'jargon' | 'myth';
  text: BiText;
  feedback: BiText;
}

export interface FeynmanQuizSpec {
  prompt: BiText;
  options: [FeynmanOption, FeynmanOption, FeynmanOption];
  correctIndex: 0 | 1 | 2;
}

export interface InertiaTaxAudit {
  userCost: number;
  minCost: number;
  extraCost: number;
  idiotIndex: number;
  verdict: 'minimal' | 'lean' | 'bloated';
  summaryZh: string;
  summaryEn: string;
}

export interface DistrictFirstPrinciplesDossier {
  districtId: DistrictId;
  trueGoal: BiText;
  verifiedFacts: BiText[];
  commonMyths: BiText[];
  chestertonFence: BiText;
}
