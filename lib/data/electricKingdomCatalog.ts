import { evaluateParametricPhysics } from '../sim/parametricPhysics';
import {
  buildFieldChallengeForStage,
  buildPredictionForStage,
  getFormulaTakeaway,
} from './masteryCurriculum';
import {
  AcademicTier,
  BiText,
  DistrictId,
  EraTheme,
  GameLevel,
  ParametricControlSpec,
  ParametricFormulaKind,
  ParametricLabSpec,
  ParametricLabState,
  ParametricPlayMode,
} from '../sim/types';

/* ============================================================================
 * 《关于电的一切 · 电力之城》 14 大街区 × 15 概念 × 4 学段 = 840 关数据驱动矩阵
 * 加上原有 160 关手绘电路 / 数字逻辑 / ARC-8 CPU / 四大名著 / 微观起源 / 强电全景关
 * => 全作精确 1,000 个真实可玩、可实时仿真、可严谨校验的独立关卡！
 * ========================================================================== */

export interface ElectricDistrictMeta {
  id: DistrictId;
  index: number;
  code: string;
  name: BiText;
  street: BiText;
  guideName: BiText;
  accentHex: string;
  era: EraTheme;
  summary: BiText;
  handcraftedIds: string[]; // Signature handcrafted stages housed in this district
}

export const TIER_META: Record<
  AcademicTier,
  {
    id: AcademicTier;
    zh: string;
    en: string;
    schoolZh: string;
    schoolEn: string;
    badgeBg: string;
    badgeText: string;
    border: string;
  }
> = {
  1: {
    id: 1,
    zh: '启蒙',
    en: 'Intro',
    schoolZh: '小学',
    schoolEn: 'Elementary',
    badgeBg: 'bg-[#0b2a19]',
    badgeText: 'text-[#4ade80]',
    border: 'border-[#22c55e]/50',
  },
  2: {
    id: 2,
    zh: '探索',
    en: 'Explore',
    schoolZh: '初中',
    schoolEn: 'Middle',
    badgeBg: 'bg-[#0c263b]',
    badgeText: 'text-[#38bdf8]',
    border: 'border-[#38bdf8]/50',
  },
  3: {
    id: 3,
    zh: '进阶',
    en: 'Advance',
    schoolZh: '高中',
    schoolEn: 'High',
    badgeBg: 'bg-[#362409]',
    badgeText: 'text-[#fbbf24]',
    border: 'border-[#e0a84b]/50',
  },
  4: {
    id: 4,
    zh: '深造',
    en: 'Deep',
    schoolZh: '大学',
    schoolEn: 'University',
    badgeBg: 'bg-[#26123b]',
    badgeText: 'text-[#c084fc]',
    border: 'border-[#a855f7]/50',
  },
};

export const ELECTRIC_DISTRICTS: ElectricDistrictMeta[] = [
  {
    id: 'p00_what_is_electricity',
    index: 0,
    code: 'P00',
    name: { zh: '电是什么', en: 'What Is Electricity' },
    street: { zh: '主广场', en: 'Central Plaza' },
    guideName: { zh: '小图', en: 'Turi' },
    accentHex: '#22c55e',
    era: 'workbench',
    summary: {
      zh: '从原子、电子与能带出发，揭开导体、电流、电压与电势差的本质。',
      en: 'Start from atoms, electrons, and bands to uncover current and voltage.',
    },
    handcraftedIds: ['0-01', '0-02', '0-04'],
  },
  {
    id: 'p01_static_charge',
    index: 1,
    code: 'P01',
    name: { zh: '静电与电荷', en: 'Static & Charge' },
    street: { zh: '静电塔', en: 'Static Spire' },
    guideName: { zh: '小电', en: 'Sparky' },
    accentHex: '#38bdf8',
    era: 'workbench',
    summary: {
      zh: '摩擦起电、库仑定律、验电器、避雷针、法拉第笼与平行板电容器。',
      en: 'Triboelectricity, Coulomb force, electroscopes, Faraday cages, and capacitors.',
    },
    handcraftedIds: ['0-03'],
  },
  {
    id: 'p02_dc_circuits',
    index: 2,
    code: 'P02',
    name: { zh: '直流电路', en: 'DC Circuits' },
    street: { zh: '小灯街', en: 'Lantern Ave' },
    guideName: { zh: '小灯', en: 'Lumen' },
    accentHex: '#f59e0b',
    era: 'workbench',
    summary: {
      zh: '闭合回路、串并联、欧姆定律、电阻率、电功率、家庭安全与戴维南等效。',
      en: 'Loops, series/parallel, Ohm’s law, resistivity, power, safety, and Thevenin.',
    },
    handcraftedIds: [
      '1-01', '1-02', '1-03', '1-04', '1-05', '1-06', '1-07', '1-08', '1-09', '1-10',
      '2-01', '2-02', '2-03', '2-05', '2-06', '2-07', '2-08',
    ],
  },
  {
    id: 'p03_electrochem_power',
    index: 3,
    code: 'P03',
    name: { zh: '电化学与电源', en: 'Electrochem & Power' },
    street: { zh: '电池工坊', en: 'Cell Foundry' },
    guideName: { zh: '小伏', en: 'Volta' },
    accentHex: '#10b981',
    era: 'workbench',
    summary: {
      zh: '水果原电池、干电池与锂电池、电解电镀、氢燃料电池与内阻特性。',
      en: 'Fruit cells, Li-ion packs, electrolysis, fuel cells, and internal resistance.',
    },
    handcraftedIds: [],
  },
  {
    id: 'p04_magnetism',
    index: 4,
    code: 'P04',
    name: { zh: '磁与电磁', en: 'Magnetism & EM' },
    street: { zh: '磁力港', en: 'Magnet Harbor' },
    guideName: { zh: '小磁', en: 'Gauss' },
    accentHex: '#6366f1',
    era: 'breadboard',
    summary: {
      zh: '磁极与磁感线、奥斯特电流磁效应、电磁铁、安培洛伦兹力、法拉第感应与变压器。',
      en: 'Magnets, Oersted solenoids, Lorentz force, Faraday induction, and transformers.',
    },
    handcraftedIds: ['0-05', '0-06', '1-11', '1-12', '2-11', '2-12'],
  },
  {
    id: 'p05_motors',
    index: 5,
    code: 'P05',
    name: { zh: '电机与拖动', en: 'Motors & Drives' },
    street: { zh: '驱动厂', en: 'Drive Works' },
    guideName: { zh: '小马达', en: 'Rotor' },
    accentHex: '#14b8a6',
    era: 'breadboard',
    summary: {
      zh: '直流有刷/无刷电机、交流异步与同步发电机、继电器控制、步进伺服与变频拖动。',
      en: 'DC/BLDC motors, generators, relays, steppers, servos, and VFD drives.',
    },
    handcraftedIds: ['14-04', '14-05', '14-06'],
  },
  {
    id: 'p06_ac_grid',
    index: 6,
    code: 'P06',
    name: { zh: '交流与电网', en: 'AC & Power Grid' },
    street: { zh: '高压城', en: 'Tesla Grid' },
    guideName: { zh: '小特', en: 'Nikola' },
    accentHex: '#eab308',
    era: 'breadboard',
    summary: {
      zh: '正弦交流电、电能表、特高压输电减损、漏电保护、三相电、RLC 谐振与微电网。',
      en: 'Sinusoidal AC, kWh meters, HVDC transmission, 3-phase, RLC resonance, and microgrids.',
    },
    handcraftedIds: ['14-02', '14-08'],
  },
  {
    id: 'p07_power_electronics',
    index: 7,
    code: 'P07',
    name: { zh: '电力电子与新能源', en: 'Power Electronics & Green' },
    street: { zh: '光伏农场', en: 'Solar Valley' },
    guideName: { zh: '小光', en: 'Photon' },
    accentHex: '#84cc16',
    era: 'breadboard',
    summary: {
      zh: '二极管与整流滤波、Buck/Boost 开关电源、逆变器 PWM、光伏 MPPT、风电与储能快充。',
      en: 'Diodes, rectifiers, Buck/Boost converters, PWM inverters, solar MPPT, wind, and storage.',
    },
    handcraftedIds: ['2-09', '2-10', '2-13', '14-03', '14-07'],
  },
  {
    id: 'p08_analog_electronics',
    index: 8,
    code: 'P08',
    name: { zh: '模拟电子', en: 'Analog Electronics' },
    street: { zh: '放大街', en: 'Amp Row' },
    guideName: { zh: '小芯', en: 'Analo' },
    accentHex: '#ec4899',
    era: 'breadboard',
    summary: {
      zh: 'RC/RL 暂态、三极管开关与放大、运算放大器虚短虚断、555 振荡器、PID 反馈与 Bode 图。',
      en: 'RC/RL transients, BJT amps, Op-Amps, 555 oscillators, PID control, and Bode plots.',
    },
    handcraftedIds: ['2-04', '2-14'],
  },
  {
    id: 'p09_signals_comms',
    index: 9,
    code: 'P09',
    name: { zh: '信号、测量与通信', en: 'Signals & Comms' },
    street: { zh: '电波塔', en: 'Wave Tower' },
    guideName: { zh: '小波', en: 'Hertz' },
    accentHex: '#06b6d4',
    era: 'pcb',
    summary: {
      zh: '万用表与示波器、采样定理、滤波、AM/FM 与数字调制、香农编码、传输线匹配与 EMC。',
      en: 'Meters, scopes, Nyquist sampling, filters, AM/FM, Shannon coding, 50Ω lines, and EMC.',
    },
    handcraftedIds: ['14-01'],
  },
  {
    id: 'p10_sensors_actuators',
    index: 10,
    code: 'P10',
    name: { zh: '电子器件与传感', en: 'Sensors & Actuators' },
    street: { zh: '感知巷', en: 'Sensor Alley' },
    guideName: { zh: '小感', en: 'Senso' },
    accentHex: '#f97316',
    era: 'breadboard',
    summary: {
      zh: '上下拉与消抖、光敏、热敏电桥、声敏比较器、霍尔与 MEMS 传感及续流执行器。',
      en: 'Pull-ups/debounce, LDR, NTC bridges, mic comparators, Hall/MEMS, and flyback drivers.',
    },
    handcraftedIds: [],
  },
  {
    id: 'p11_digital_computers',
    index: 11,
    code: 'P11',
    name: { zh: '数字逻辑与计算机', en: 'Digital & Computers' },
    street: { zh: '图灵之门', en: 'Turing Gate' },
    guideName: { zh: '小图 + 阿零', en: 'Turi & Zero' },
    accentHex: '#a855f7',
    era: 'pcb',
    summary: {
      zh: '囊括全部 116 关手绘逻辑门、时序存储、ARC-8 CPU、汇编迷宫与四大经典计算机名著！',
      en: 'Houses all 116 handcrafted logic, sequential, ARC-8 CPU, assembly, and 4 CS book stages!',
    },
    handcraftedIds: [], // Auto-populated from Ch. 3..13 in helper below
  },
  {
    id: 'p12_microelectronics',
    index: 12,
    code: 'P12',
    name: { zh: '微电子与集成电路', en: 'Microelectronics & IC' },
    street: { zh: '芯片园', en: 'Silicon Park' },
    guideName: { zh: '小芯 + 小图', en: 'Si-Core' },
    accentHex: '#3b82f6',
    era: 'pcb',
    summary: {
      zh: '硅 PN 结与载流子、4 管 CMOS 反相/与非门、SRAM/DRAM/Flash 存储单元、光刻工艺与良率。',
      en: 'PN junctions, CMOS gates, SRAM/DRAM/Flash memory, lithography resolution, and yield.',
    },
    handcraftedIds: ['0-07', '2-15', '2-16'],
  },
  {
    id: 'p13_frontiers',
    index: 13,
    code: 'P13',
    name: { zh: '前沿与交叉', en: 'Frontiers & Future' },
    street: { zh: '未来塔', en: 'Future Spire' },
    guideName: { zh: '林博士', en: 'Dr. Lin' },
    accentHex: '#8b5cf6',
    era: 'pcb',
    summary: {
      zh: 'LED 发光光谱、钙钛矿叠层光伏、生物电与脑机、超导迈斯纳与量子比特、麦克斯韦相对论与碳中和。',
      en: 'LED spectra, tandem solar, bioelectricity/BCI, superconductors/qubits, Maxwell & net-zero.',
    },
    handcraftedIds: ['0-08'],
  },
];

/* ----------------------------------------------------------------------------
 * Formula Templates (18 SI Physics Templates with crisp control definitions)
 * -------------------------------------------------------------------------- */
interface FormulaTemplate {
  formulaText: string;
  controls: [ParametricControlSpec, ParametricControlSpec, ParametricControlSpec];
  primaryLabel: BiText;
  primaryUnit: string;
  secondaryLabel: BiText;
  secondaryUnit: string;
  // Base initial state (intentionally outside typical targets)
  defaultInitial: ParametricLabState;
}

const FORMULA_TEMPLATES: Record<ParametricFormulaKind, FormulaTemplate> = {
  ohm_dc: {
    formulaText: 'I = U / (R + r)   ·   P = I²·R',
    controls: [
      { key: 'a', label: { zh: '电源电压 U', en: 'Voltage U' }, unit: 'V', min: 1, max: 24, step: 0.5 },
      { key: 'b', label: { zh: '负载电阻 R', en: 'Load R' }, unit: 'Ω', min: 1, max: 50, step: 1 },
      { key: 'c', label: { zh: '串联/内阻 r', en: 'Series r' }, unit: 'Ω', min: 0, max: 15, step: 0.5 },
    ],
    primaryLabel: { zh: '回路电流 I', en: 'Loop Current I' },
    primaryUnit: 'A',
    secondaryLabel: { zh: '负载功率 P', en: 'Load Power P' },
    secondaryUnit: 'W',
    defaultInitial: { a: 2, b: 40, c: 10 },
  },
  capacitor_geo: {
    formulaText: 'C = ε₀·ε_r·A / d   ·   E = ½·C·U²',
    controls: [
      { key: 'a', label: { zh: '极板面积 A', en: 'Plate Area A' }, unit: 'cm²', min: 5, max: 100, step: 5 },
      { key: 'b', label: { zh: '极板间距 d', en: 'Plate Gap d' }, unit: 'mm', min: 0.5, max: 5.0, step: 0.25 },
      { key: 'c', label: { zh: '介电常数 ε_r', en: 'Dielectric ε_r' }, unit: '', min: 1, max: 10, step: 0.5 },
    ],
    primaryLabel: { zh: '电容量 C', en: 'Capacitance C' },
    primaryUnit: 'pF',
    secondaryLabel: { zh: '储能 E (10V)', en: 'Stored E (10V)' },
    secondaryUnit: 'nJ',
    defaultInitial: { a: 10, b: 4.5, c: 1 },
  },
  coulomb_force: {
    formulaText: 'F = k·|q₁·q₂| / r²   ·   E = k·q / r²',
    controls: [
      { key: 'a', label: { zh: '电荷量 q₁', en: 'Charge q₁' }, unit: 'μC', min: 1, max: 10, step: 0.5 },
      { key: 'b', label: { zh: '电荷量 q₂', en: 'Charge q₂' }, unit: 'μC', min: 1, max: 10, step: 0.5 },
      { key: 'c', label: { zh: '电荷间距 r', en: 'Distance r' }, unit: 'm', min: 0.5, max: 4.0, step: 0.1 },
    ],
    primaryLabel: { zh: '静电力 F', en: 'Coulomb Force F' },
    primaryUnit: 'mN',
    secondaryLabel: { zh: '场强 E', en: 'Field E' },
    secondaryUnit: 'kV/m',
    defaultInitial: { a: 1, b: 1, c: 3.8 },
  },
  resistivity_wire: {
    formulaText: 'R = ρ·L / S   ·   I = 12V / R',
    controls: [
      { key: 'a', label: { zh: '材料系数 ρ×', en: 'Resistivity ρ×' }, unit: '×', min: 1, max: 10, step: 0.5 },
      { key: 'b', label: { zh: '导线长度 L', en: 'Length L' }, unit: 'm', min: 5, max: 200, step: 5 },
      { key: 'c', label: { zh: '截面积 S', en: 'Area S' }, unit: 'mm²', min: 0.5, max: 10, step: 0.5 },
    ],
    primaryLabel: { zh: '导线电阻 R', en: 'Wire Resistance R' },
    primaryUnit: 'Ω',
    secondaryLabel: { zh: '12V 载流 I', en: 'Current @12V' },
    secondaryUnit: 'A',
    defaultInitial: { a: 1, b: 10, c: 9.5 },
  },
  electrochem_cell: {
    formulaText: 'U_端 = E·R / (R + r)   ·   η = R / (R + r)',
    controls: [
      { key: 'a', label: { zh: '电动势 E₀', en: 'EMF E₀' }, unit: 'V', min: 1.5, max: 15, step: 0.5 },
      { key: 'b', label: { zh: '电池内阻 r', en: 'Internal r' }, unit: 'Ω', min: 0.2, max: 8.0, step: 0.2 },
      { key: 'c', label: { zh: '外接负载 R', en: 'Load R' }, unit: 'Ω', min: 1, max: 40, step: 1 },
    ],
    primaryLabel: { zh: '路端电压 U_端', en: 'Terminal V' },
    primaryUnit: 'V',
    secondaryLabel: { zh: '输出效率 η', en: 'Efficiency η' },
    secondaryUnit: '%',
    defaultInitial: { a: 2, b: 7.0, c: 2 },
  },
  faraday_emf: {
    formulaText: 'E_max = N·B·A·2πf   ·   V_rms = E_max / √2',
    controls: [
      { key: 'a', label: { zh: '线圈匝数 N', en: 'Turns N' }, unit: 'T', min: 5, max: 80, step: 5 },
      { key: 'b', label: { zh: '磁感应强度 B', en: 'Flux B' }, unit: 'T', min: 0.2, max: 1.6, step: 0.1 },
      { key: 'c', label: { zh: '旋转频率 f', en: 'Frequency f' }, unit: 'Hz', min: 2, max: 60, step: 2 },
    ],
    primaryLabel: { zh: '峰值电动势 E_m', en: 'Peak EMF E_m' },
    primaryUnit: 'V',
    secondaryLabel: { zh: '有效值 V_rms', en: 'RMS Voltage' },
    secondaryUnit: 'V',
    defaultInitial: { a: 5, b: 0.2, c: 4 },
  },
  transformer_ac: {
    formulaText: 'U₂ / U₁ = N₂ / N₁   ·   I₁·N₁ = I₂·N₂',
    controls: [
      { key: 'a', label: { zh: '原边电压 U₁', en: 'Primary U₁' }, unit: 'V', min: 10, max: 240, step: 10 },
      { key: 'b', label: { zh: '原边匝数 N₁', en: 'Primary N₁' }, unit: 'T', min: 10, max: 200, step: 10 },
      { key: 'c', label: { zh: '副边匝数 N₂', en: 'Secondary N₂' }, unit: 'T', min: 10, max: 200, step: 10 },
    ],
    primaryLabel: { zh: '副边电压 U₂', en: 'Secondary U₂' },
    primaryUnit: 'V',
    secondaryLabel: { zh: '变比 k', en: 'Turns Ratio k' },
    secondaryUnit: '×',
    defaultInitial: { a: 20, b: 180, c: 10 },
  },
  motor_drive: {
    formulaText: 'n = (U / K_e) - K_t·T_L   ·   P_mech = n·T_L / 95.5',
    controls: [
      { key: 'a', label: { zh: '电枢电压 U', en: 'Armature U' }, unit: 'V', min: 2, max: 36, step: 1 },
      { key: 'b', label: { zh: '磁通常数 K_e', en: 'Flux Const K_e' }, unit: '', min: 0.5, max: 2.5, step: 0.1 },
      { key: 'c', label: { zh: '负载转矩 T_L', en: 'Load Torque' }, unit: 'N·m', min: 0.5, max: 6.0, step: 0.5 },
    ],
    primaryLabel: { zh: '电机转速 n', en: 'Rotor Speed n' },
    primaryUnit: 'RPM',
    secondaryLabel: { zh: '机械功率 P', en: 'Mech Power P' },
    secondaryUnit: 'W',
    defaultInitial: { a: 3, b: 2.4, c: 5.5 },
  },
  hv_transmission: {
    formulaText: 'P_loss = (P / U)²·R_line   ·   η = 1 - P_loss/P',
    controls: [
      { key: 'a', label: { zh: '输送功率 P', en: 'Power P' }, unit: 'MW', min: 10, max: 200, step: 10 },
      { key: 'b', label: { zh: '输电电压 U', en: 'Line Voltage U' }, unit: 'kV', min: 10, max: 500, step: 10 },
      { key: 'c', label: { zh: '线路电阻 R', en: 'Line R' }, unit: 'Ω', min: 2, max: 40, step: 2 },
    ],
    primaryLabel: { zh: '输电效率 η', en: 'Grid Efficiency η' },
    primaryUnit: '%',
    secondaryLabel: { zh: '线路损耗 P_loss', en: 'Line Loss' },
    secondaryUnit: 'MW',
    defaultInitial: { a: 120, b: 20, c: 36 },
  },
  rlc_resonance: {
    formulaText: 'f₀ = 1 / (2π√(L·C))   ·   Q-Resonance @ f = f₀',
    controls: [
      { key: 'a', label: { zh: '电感 L', en: 'Inductance L' }, unit: 'mH', min: 1, max: 100, step: 1 },
      { key: 'b', label: { zh: '电容 C', en: 'Capacitance C' }, unit: 'μF', min: 1, max: 100, step: 1 },
      { key: 'c', label: { zh: '激励频率 f', en: 'Drive Freq f' }, unit: 'Hz', min: 10, max: 1000, step: 10 },
    ],
    primaryLabel: { zh: '谐振频率 f₀', en: 'Resonant f₀' },
    primaryUnit: 'Hz',
    secondaryLabel: { zh: '谐振响应度', en: 'Resonance Gain' },
    secondaryUnit: '%',
    defaultInitial: { a: 90, b: 90, c: 950 },
  },
  buck_pwm: {
    formulaText: 'V_out = D · V_in   ·   P_out = V_out² / R',
    controls: [
      { key: 'a', label: { zh: '输入直流 V_in', en: 'Input V_in' }, unit: 'V', min: 5, max: 48, step: 1 },
      { key: 'b', label: { zh: 'PWM 占空比 D', en: 'Duty Cycle D' }, unit: '%', min: 5, max: 95, step: 5 },
      { key: 'c', label: { zh: '负载电阻 R', en: 'Load R' }, unit: 'Ω', min: 2, max: 50, step: 2 },
    ],
    primaryLabel: { zh: '输出电压 V_out', en: 'Output V_out' },
    primaryUnit: 'V',
    secondaryLabel: { zh: '输出功率 P_out', en: 'Output Power' },
    secondaryUnit: 'W',
    defaultInitial: { a: 6, b: 10, c: 48 },
  },
  solar_mppt: {
    formulaText: 'P_pv = U_op · I(G, T, U_op)   ·   MPPT追踪峰值',
    controls: [
      { key: 'a', label: { zh: '光照强度 G', en: 'Irradiance G' }, unit: 'W/m²', min: 200, max: 1000, step: 50 },
      { key: 'b', label: { zh: '工作电压 U_op', en: 'Operating U_op' }, unit: 'V', min: 4, max: 40, step: 1 },
      { key: 'c', label: { zh: '电池温度 T', en: 'Cell Temp T' }, unit: '°C', min: 15, max: 75, step: 5 },
    ],
    primaryLabel: { zh: '发电功率 P_pv', en: 'PV Power P_pv' },
    primaryUnit: 'W',
    secondaryLabel: { zh: 'MPPT 追踪率', en: 'MPPT Ratio' },
    secondaryUnit: '%',
    defaultInitial: { a: 250, b: 5, c: 70 },
  },
  rc_transient: {
    formulaText: 'τ = R · C   ·   u_C(t) = U₀·(1 - e^(-t/τ))',
    controls: [
      { key: 'a', label: { zh: '电阻 R', en: 'Resistance R' }, unit: 'kΩ', min: 1, max: 50, step: 1 },
      { key: 'b', label: { zh: '电容 C', en: 'Capacitance C' }, unit: 'μF', min: 1, max: 100, step: 1 },
      { key: 'c', label: { zh: '观测时刻 t', en: 'Time t' }, unit: 'ms', min: 5, max: 1000, step: 5 },
    ],
    primaryLabel: { zh: '时间常数 τ', en: 'Time Constant τ' },
    primaryUnit: 'ms',
    secondaryLabel: { zh: '充电百分比', en: 'Charge Level' },
    secondaryUnit: '%',
    defaultInitial: { a: 45, b: 95, c: 10 },
  },
  opamp_gain: {
    formulaText: 'A_v = R_f / R_in   ·   V_out = A_v · V_in (≤12V)',
    controls: [
      { key: 'a', label: { zh: '反馈电阻 R_f', en: 'Feedback R_f' }, unit: 'kΩ', min: 1, max: 100, step: 1 },
      { key: 'b', label: { zh: '输入电阻 R_in', en: 'Input R_in' }, unit: 'kΩ', min: 1, max: 25, step: 1 },
      { key: 'c', label: { zh: '输入信号 V_in', en: 'Input V_in' }, unit: 'V', min: 0.2, max: 4.0, step: 0.2 },
    ],
    primaryLabel: { zh: '输出电压 V_out', en: 'Output V_out' },
    primaryUnit: 'V',
    secondaryLabel: { zh: '电压增益 A_v', en: 'Voltage Gain A_v' },
    secondaryUnit: '×',
    defaultInitial: { a: 1, b: 24, c: 0.2 },
  },
  nyquist_sample: {
    formulaText: 'f_s ≥ 2·f_max (奈奎斯特)   ·   SNR ≈ 6.02·N + 1.76 dB',
    controls: [
      { key: 'a', label: { zh: '信号频率 f_sig', en: 'Signal f_sig' }, unit: 'kHz', min: 1, max: 25, step: 1 },
      { key: 'b', label: { zh: '采样率 f_s', en: 'Sample Rate f_s' }, unit: 'kHz', min: 2, max: 120, step: 2 },
      { key: 'c', label: { zh: 'ADC 位深 N', en: 'ADC Bits N' }, unit: 'bit', min: 4, max: 16, step: 1 },
    ],
    primaryLabel: { zh: '过采样比 f_s/f', en: 'Oversample Ratio' },
    primaryUnit: '×',
    secondaryLabel: { zh: '量化信噪比 SNR', en: 'Quantization SNR' },
    secondaryUnit: 'dB',
    defaultInitial: { a: 24, b: 6, c: 4 },
  },
  sensor_bridge: {
    formulaText: 'V_out = V_cc · R_ref / (R_ref + R_sens)',
    controls: [
      { key: 'a', label: { zh: '环境激励量', en: 'Env Stimulus' }, unit: '%', min: 10, max: 100, step: 5 },
      { key: 'b', label: { zh: '参考电阻 R_ref', en: 'Ref R_ref' }, unit: 'kΩ', min: 1, max: 20, step: 0.5 },
      { key: 'c', label: { zh: '供电电压 V_cc', en: 'Supply V_cc' }, unit: 'V', min: 3, max: 12, step: 0.5 },
    ],
    primaryLabel: { zh: '电桥输出 V_out', en: 'Bridge V_out' },
    primaryUnit: 'V',
    secondaryLabel: { zh: '传感器阻值 R_s', en: 'Sensor R_s' },
    secondaryUnit: 'kΩ',
    defaultInitial: { a: 10, b: 1, c: 3 },
  },
  cmos_power: {
    formulaText: 'P_dyn = ½·C·V_dd²·f   ·   延迟 ∝ C·V/(V-V_th)²',
    controls: [
      { key: 'a', label: { zh: '核心电压 V_dd', en: 'Core V_dd' }, unit: 'V', min: 0.6, max: 3.3, step: 0.1 },
      { key: 'b', label: { zh: '主频 f_clk', en: 'Clock f_clk' }, unit: 'MHz', min: 50, max: 1000, step: 50 },
      { key: 'c', label: { zh: '负载电容 C_L', en: 'Load Cap C_L' }, unit: 'pF', min: 1, max: 20, step: 1 },
    ],
    primaryLabel: { zh: '动态功耗 P_dyn', en: 'Dynamic Power' },
    primaryUnit: 'mW',
    secondaryLabel: { zh: '门延迟 t_pd', en: 'Gate Delay' },
    secondaryUnit: 'ns',
    defaultInitial: { a: 3.3, b: 1000, c: 20 },
  },
  photon_quantum: {
    formulaText: 'λ = 1240 / E_g (nm)   ·   低温相干/超导量子态',
    controls: [
      { key: 'a', label: { zh: '能隙/光子能 E_g', en: 'Bandgap E_g' }, unit: 'eV', min: 1.2, max: 3.6, step: 0.1 },
      { key: 'b', label: { zh: '环境温度 T', en: 'Temp T' }, unit: 'K', min: 4, max: 300, step: 4 },
      { key: 'c', label: { zh: '激发强度', en: 'Drive Level' }, unit: '×', min: 1, max: 10, step: 1 },
    ],
    primaryLabel: { zh: '发射波长 λ', en: 'Wavelength λ' },
    primaryUnit: 'nm',
    secondaryLabel: { zh: '量子相干效率', en: 'Coherence Eff' },
    secondaryUnit: '%',
    defaultInitial: { a: 1.2, b: 296, c: 1 },
  },
};

/* ----------------------------------------------------------------------------
 * 210 Authentic Concepts across 14 Districts (15 Concepts × 14 Districts = 210)
 * Each Concept spawns 4 Academic Tiers (T1 小学 / T2 初中 / T3 高中 / T4 大学)
 * => 840 Unique Parametric Simulation Labs!
 * -------------------------------------------------------------------------- */
export interface ConceptBlueprint {
  id: string;
  districtId: DistrictId;
  name: BiText;
  formulaKind: ParametricFormulaKind;
  phenomenon: BiText;
  // Distinct reference solution states for T1..T4 (chosen cleanly on exact slider steps!)
  solutions: [ParametricLabState, ParametricLabState, ParametricLabState, ParametricLabState];
}

// Helper to craft varied, clean, physically meaningful target points per concept index
function buildConceptSolutions(
  kind: ParametricFormulaKind,
  seed: number
): [ParametricLabState, ParametricLabState, ParametricLabState, ParametricLabState] {
  const tpl = FORMULA_TEMPLATES[kind];
  const [cA, cB, cC] = tpl.controls;

  const snap = (spec: ParametricControlSpec, frac: number) => {
    const raw = spec.min + (spec.max - spec.min) * Math.max(0.08, Math.min(0.92, frac));
    const stepped = Math.round((raw - spec.min) / spec.step) * spec.step + spec.min;
    return Number(Math.max(spec.min, Math.min(spec.max, stepped)).toFixed(3));
  };

  // Spread solutions cleanly away from defaultInitial so initial state NEVER accidentally passes
  const baseFrac = (idx: number, offset: number) =>
    0.25 + (((seed * 7 + idx * 11 + offset * 5) % 13) / 13) * 0.55;

  const makePoint = (tierIdx: number): ParametricLabState => {
    if (kind === 'hv_transmission') {
      // High efficiency transmission: high voltage b, moderate power a, small R c
      return {
        a: snap(cA, 0.35 + ((seed + tierIdx) % 5) * 0.1),
        b: snap(cB, 0.58 + tierIdx * 0.08),
        c: snap(cC, 0.15 + ((seed + tierIdx) % 4) * 0.08),
      };
    }
    if (kind === 'opamp_gain') {
      // Avoid 12V saturation rail cleanly: keep V_out strictly inside 2.5..9.5V linear region
      const rin = snap(cB, 0.25 + ((seed + tierIdx) % 4) * 0.12);
      const vin = snap(cC, 0.12 + ((seed + tierIdx) % 4) * 0.08);
      const desiredGain = 2.2 + ((seed + tierIdx * 2) % 5) * 0.9;
      const safeGain = Math.min(desiredGain, 9.5 / Math.max(0.2, vin));
      const rfRaw = Math.round((rin * safeGain) / cA.step) * cA.step;
      const rf = Math.min(cA.max, Math.max(cA.min, rfRaw));
      return { a: rf, b: rin, c: vin };
    }
    if (kind === 'ohm_dc') {
      // Avoid 15A fuse trip cleanly: moderate V, safe R
      return {
        a: snap(cA, 0.38 + ((seed + tierIdx) % 5) * 0.1),
        b: snap(cB, 0.18 + ((seed + tierIdx * 2) % 5) * 0.1),
        c: snap(cC, 0.12 + (tierIdx % 3) * 0.15),
      };
    }
    if (kind === 'rlc_resonance') {
      // Tune c (drive frequency) right near exact resonant f0(a, b)!
      const a = snap(cA, 0.18 + ((seed + tierIdx * 3) % 6) * 0.11);
      const b = snap(cB, 0.15 + ((seed * 2 + tierIdx) % 6) * 0.11);
      const f0 = 1 / (2 * Math.PI * Math.sqrt(a * 1e-3 * b * 1e-6));
      const fClamped = Math.max(cC.min, Math.min(cC.max, Math.round(f0 / cC.step) * cC.step));
      return { a, b, c: fClamped };
    }
    if (kind === 'solar_mppt') {
      // Match operating voltage b right near V_mp(T)
      const a = snap(cA, 0.45 + ((seed + tierIdx) % 5) * 0.11);
      const c = snap(cC, 0.2 + ((seed + tierIdx) % 4) * 0.15);
      const vMp = Math.round(30 - 0.12 * (c - 25));
      return { a, b: vMp, c };
    }
    if (kind === 'nyquist_sample') {
      // Clean oversampling ratio (2.5x to 6x) with good bit depth
      const a = snap(cA, 0.2 + ((seed + tierIdx) % 5) * 0.12);
      const mult = 2.6 + tierIdx * 0.65;
      const b = Math.min(cB.max, Math.max(cB.min, Math.round((a * mult) / cB.step) * cB.step));
      const c = Math.min(cC.max, 8 + tierIdx * 2);
      return { a, b, c };
    }
    if (kind === 'cmos_power') {
      // Low/balanced Vdd (0.9..1.8V) for safe dynamic power & fast delay
      return {
        a: snap(cA, 0.15 + ((seed + tierIdx) % 4) * 0.12),
        b: snap(cB, 0.25 + ((seed + tierIdx * 2) % 5) * 0.12),
        c: snap(cC, 0.2 + ((seed + tierIdx) % 4) * 0.12),
      };
    }
    if (kind === 'photon_quantum') {
      return {
        a: snap(cA, 0.25 + ((seed + tierIdx * 2) % 6) * 0.11),
        b: snap(cB, 0.08 + ((seed + tierIdx) % 4) * 0.15),
        c: snap(cC, 0.45 + tierIdx * 0.12),
      };
    }
    return {
      a: snap(cA, baseFrac(tierIdx, 1)),
      b: snap(cB, baseFrac(tierIdx, 2)),
      c: snap(cC, baseFrac(tierIdx, 3)),
    };
  };

  return [makePoint(0), makePoint(1), makePoint(2), makePoint(3)];
}

// Compact declarative table: 14 Districts × 15 Authentic Concepts = 210 Concepts (× 4 Tiers = 840 Stages!)
const RAW_CONCEPT_TABLE: Array<[DistrictId, string, string, ParametricFormulaKind, string, string]> = [
  /* ---------- P00 电是什么 (15 concepts) ---------- */
  ['p00_what_is_electricity', '导体与绝缘体电导', 'Conductors & Insulators', 'resistivity_wire', '让铜线把电流顺畅送到小灯泡', 'Guide current smoothly through copper'],
  ['p00_what_is_electricity', '自由电子定向漂移', 'Free Electron Drift', 'ohm_dc', '让自由电子排成队伍流过灯丝', 'Stream free electrons through the filament'],
  ['p00_what_is_electricity', '电势差与电压水压', 'Voltage & Potential Drop', 'ohm_dc', '调高电池“电水压”让小灯更亮', 'Raise battery pressure to brighten the lamp'],
  ['p00_what_is_electricity', '电荷守恒与元电荷', 'Charge Conservation', 'coulomb_force', '平衡电荷量让测力计指向目标', 'Balance charges to hit target force'],
  ['p00_what_is_electricity', '金属能带与温度散射', 'Metallic Band Scattering', 'resistivity_wire', '降温减少晶格碰撞提升导电率', 'Cool the lattice to reduce resistance'],
  ['p00_what_is_electricity', '常规电流与电子逆流', 'Conventional vs Electron Flow', 'ohm_dc', '观测电流方向与电子漂移速率', 'Observe current vs electron drift'],
  ['p00_what_is_electricity', '能量守恒与电功转化', 'Electrical Work & Energy', 'ohm_dc', '把电池化学能精准转为灯丝光热', 'Convert electrical energy cleanly'],
  ['p00_what_is_electricity', '导体截面积与载流量', 'Wire Gauge & Ampacity', 'resistivity_wire', '加粗导线降低发热量', 'Widen wire cross-section to cut heat'],
  ['p00_what_is_electricity', '电场建立速度与漂移', 'Field Speed vs Drift Speed', 'coulomb_force', '调节电场强度驱动远端电荷', 'Drive distant charge via field strength'],
  ['p00_what_is_electricity', '半导体的温度导通性', 'Thermal Semiconductor Shift', 'sensor_bridge', '加热硅片唤醒更多载流子', 'Warm silicon to awaken carriers'],
  ['p00_what_is_electricity', '离子液体导电实验', 'Electrolyte Ion Conduction', 'electrochem_cell', '让盐水中的正负离子搬运电荷', 'Carry charge via ions in solution'],
  ['p00_what_is_electricity', '接地与零电势参考面', 'Earth Ground Reference', 'ohm_dc', '建立稳定零电位基准点', 'Establish stable 0V reference'],
  ['p00_what_is_electricity', '超纯水与绝缘击穿', 'Dielectric Breakdown Limit', 'capacitor_geo', '调整间距防止介质击穿', 'Adjust gap to prevent breakdown'],
  ['p00_what_is_electricity', '电势梯度与均匀电场', 'Uniform Field Gradient', 'coulomb_force', '调节间距构建目标均匀场强', 'Tune spacing for target field'],
  ['p00_what_is_electricity', '微观漂移到宏观电路', 'Micro Drift to Macro Law', 'resistivity_wire', '将材料电阻率映射为宏观阻值', 'Bridge microscopic ρ to macro R'],

  /* ---------- P01 静电与电荷 (15 concepts) ---------- */
  ['p01_static_charge', '摩擦起电与电子转移', 'Triboelectric Charging', 'coulomb_force', '摩擦气球吸起轻小纸屑', 'Charge balloons to lift paper bits'],
  ['p01_static_charge', '同性相斥与异性相吸', 'Attraction & Repulsion', 'coulomb_force', '调节两球电荷让静电力刚好达标', 'Balance attraction between spheres'],
  ['p01_static_charge', '验电器金箔张角实验', 'Gold-Leaf Electroscope', 'coulomb_force', '控制带电量让验电器箔片张开', 'Spread the electroscope gold leaves'],
  ['p01_static_charge', '富兰克林风筝与避雷针', 'Lightning Rod & Discharge', 'coulomb_force', '调节场强安全泄放雷云静电', 'Safely bleed cloud static charge'],
  ['p01_static_charge', '感应起电与起电机', 'Electrostatic Induction', 'coulomb_force', '靠近带电体感应出目标电荷', 'Induce target charge by proximity'],
  ['p01_static_charge', '法拉第笼静电屏蔽', 'Faraday Cage Shielding', 'capacitor_geo', '调节金属屏蔽腔保持内部零场', 'Shield interior space from static'],
  ['p01_static_charge', '平行板电容器构造', 'Parallel-Plate Capacitor', 'capacitor_geo', '放大极板面积储存更多电荷', 'Enlarge plates to store more charge'],
  ['p01_static_charge', '电介质极化与电容倍增', 'Dielectric Polarization', 'capacitor_geo', '插入陶瓷介质让电容量飙升', 'Insert dielectric to boost C'],
  ['p01_static_charge', '静电储能与闪光灯能量', 'Electrostatic Energy ½CV²', 'capacitor_geo', '为相机闪光电容充入精准能量', 'Charge flash capacitor energy'],
  ['p01_static_charge', '尖端放电与电晕效应', 'Corona & Tip Discharge', 'coulomb_force', '控制高曲率尖端局部场强', 'Control high-curvature tip field'],
  ['p01_static_charge', '静电除尘工业净化塔', 'Electrostatic Precipitator', 'coulomb_force', '用电静力吸附烟道微粒粉尘', 'Capture dust with static field'],
  ['p01_static_charge', '静电喷涂均匀附着', 'Electrostatic Spray Coating', 'coulomb_force', '令带电漆雾均匀吸附金属壳', 'Coat metal evenly via static force'],
  ['p01_static_charge', '芯片防静电 ESD 保护', 'ESD Chip Protection', 'capacitor_geo', '限制人体静电电容防止击穿芯片', 'Limit ESD capacitance to save ICs'],
  ['p01_static_charge', '可变电容空气调谐器', 'Variable Tuning Capacitor', 'capacitor_geo', '微调极板重合面积锁定电台电容', 'Tune air capacitor plate overlap'],
  ['p01_static_charge', '高斯定理与电场通量', 'Gauss Law & Electric Flux', 'coulomb_force', '校准电荷分布锁定高斯面场强', 'Calibrate Gaussian surface flux'],

  /* ---------- P02 直流电路 (15 concepts) ---------- */
  ['p02_dc_circuits', '完整闭合回路与开关', 'Closed Loop & Switch', 'ohm_dc', '闭合开关让小灯平稳发光', 'Close loop for steady lamp glow'],
  ['p02_dc_circuits', '串联分压与等流定律', 'Series Voltage Divider', 'ohm_dc', '串联分压让两盏灯亮度柔和', 'Split voltage evenly in series'],
  ['p02_dc_circuits', '并联分流与独立支路', 'Parallel Current Branches', 'ohm_dc', '并联支路各自保持额定电流', 'Keep parallel branches steady'],
  ['p02_dc_circuits', '滑动变阻器调光台灯', 'Rheostat Dimmer Lamp', 'ohm_dc', '滑动变阻器调出护眼亮度', 'Slide rheostat to comfy glow'],
  ['p02_dc_circuits', '电阻定律与合金丝选择', 'Resistivity Law R=ρL/S', 'resistivity_wire', '选配长度与粗细绕制标准电阻', 'Wind exact wire resistance'],
  ['p02_dc_circuits', '电功率与钨丝额定亮度', 'Electric Power P=UI', 'ohm_dc', '将灯泡功率校准到额定瓦数', 'Dial lamp to rated wattage'],
  ['p02_dc_circuits', '焦耳定律与电热水壶', 'Joule Heating Kettle', 'ohm_dc', '设定安全发热功率快速烧水', 'Set safe kettle heating power'],
  ['p02_dc_circuits', '短路故障与保险丝熔断', 'Short Circuit & Fuse', 'ohm_dc', '避免电流超限保护保险丝不断', 'Prevent overcurrent fuse trip'],
  ['p02_dc_circuits', '家庭三孔插座与配电安全', 'Home Breaker & Grounding', 'ohm_dc', '规划总电流不超空气开关上限', 'Keep home load under breaker'],
  ['p02_dc_circuits', '伏安法测未知电阻', 'Volt-Ampere R Measurement', 'ohm_dc', '校准表计读数反推精准阻值', 'Read V and I to deduce R'],
  ['p02_dc_circuits', '非理想电源内阻压降', 'Non-Ideal Source Drop', 'electrochem_cell', '评估内阻带来的路端电压跌落', 'Account for internal voltage drop'],
  ['p02_dc_circuits', '戴维南等效电路建模', 'Thevenin Equivalent Model', 'electrochem_cell', '化简复杂网络求负载端口电压', 'Simplify network via Thevenin'],
  ['p02_dc_circuits', '最大功率传输定理', 'Max Power Transfer R_L=r', 'electrochem_cell', '令负载与内阻匹配榨取最大功率', 'Match R_L = r for peak power'],
  ['p02_dc_circuits', '惠斯通电桥精密测阻', 'Wheatstone Bridge Precision', 'sensor_bridge', '微调桥臂电阻使输出精准归位', 'Balance bridge arms cleanly'],
  ['p02_dc_circuits', '长距离直流压降估算', 'DC Feeder Voltage Drop', 'resistivity_wire', '加粗母线减少线路压降损失', 'Size DC feeder to cut drop'],

  /* ---------- P03 电化学与电源 (15 concepts) ---------- */
  ['p03_electrochem_power', '柠檬水果原电池点灯', 'Lemon Fruit Cell', 'electrochem_cell', '插上铜片锌片点亮微型 LED', 'Power an LED with copper & zinc'],
  ['p03_electrochem_power', '碳锌干电池与碱性电池', 'Alkaline vs Carbon Cell', 'electrochem_cell', '对比内阻更低的碱性电池输出', 'Compare low-r alkaline output'],
  ['p03_electrochem_power', '电池串联升压与并联扩流', 'Series & Parallel Packs', 'electrochem_cell', '串接多节电芯获得目标端电压', 'Stack cells for target voltage'],
  ['p03_electrochem_power', '锂离子电池充放电平台', 'Li-Ion Discharge Plateau', 'electrochem_cell', '将锂电组稳定在 3.7V 黄金区', 'Hold Li-ion pack in sweet spot'],
  ['p03_electrochem_power', 'BMS 保护板与过流截止', 'Battery BMS Protection', 'ohm_dc', '控制放电电流避免触发过流保护', 'Keep discharge inside BMS limit'],
  ['p03_electrochem_power', '电解水制氢氧小闪电', 'Water Electrolysis H₂/O₂', 'ohm_dc', '调控电解电流平稳析出氢气', 'Control steady hydrogen bubbles'],
  ['p03_electrochem_power', '法拉第电解与电镀铜币', 'Faraday Electroplating', 'ohm_dc', '精准控制电流均匀镀上亮铜层', 'Plate smooth copper onto coin'],
  ['p03_electrochem_power', '氢燃料电池绿色供能', 'Hydrogen Fuel Cell', 'electrochem_cell', '调节燃料电池带载效率与电压', 'Tune fuel cell load efficiency'],
  ['p03_electrochem_power', '伏安法测量电池内阻', 'Measuring Cell Internal r', 'electrochem_cell', '改变负载测算电池真实内阻 r', 'Measure internal r under load'],
  ['p03_electrochem_power', '低温锂电池内阻暴增', 'Cold-Weather Battery Drop', 'electrochem_cell', '应对低温内阻升高保住输出电压', 'Manage cold-weather voltage sag'],
  ['p03_electrochem_power', '超级电容高倍率爆发', 'Supercapacitor High Power', 'capacitor_geo', '增大有效极板面积实现大电容', 'Maximize supercap capacitance'],
  ['p03_electrochem_power', '铅酸蓄电池启动大电流', 'Lead-Acid Cranking Pack', 'electrochem_cell', '极低内阻支撑汽车启动瞬间输出', 'Deliver cranking voltage cleanly'],
  ['p03_electrochem_power', '电池 SOC 荷电状态曲线', 'Battery SOC Curve', 'electrochem_cell', '根据端电压与内阻估算剩余电量', 'Estimate SOC from terminal V'],
  ['p03_electrochem_power', '工业氯碱与炼铝电解槽', 'Industrial Smelting Cell', 'ohm_dc', '控制低电压大电流提升电解能效', 'Optimize smelting cell current'],
  ['p03_electrochem_power', '储能电池簇均衡调度', 'BESS Rack Balancing', 'electrochem_cell', '协调负载与内阻达成高效率输出', 'Maximize BESS pack efficiency'],

  /* ---------- P04 磁与电磁 (15 concepts) ---------- */
  ['p04_magnetism', '永磁体磁极与同斥异吸', 'Permanent Magnet Poles', 'coulomb_force', '调节磁极间距感受磁力变化', 'Tune magnet gap and force'],
  ['p04_magnetism', '奥斯特通电导线偏磁针', 'Oersted Compass Deflection', 'ohm_dc', '通入合适电流让指南针稳定偏转', 'Deflect compass with steady DC'],
  ['p04_magnetism', '通电螺线管与右手定则', 'Solenoid Right-Hand Rule', 'faraday_emf', '增加匝数强化螺线管磁场', 'Add turns to boost solenoid flux'],
  ['p04_magnetism', '电磁起重机吸力调校', 'Electromagnet Crane', 'faraday_emf', '调节线圈参数稳稳吸起废钢', 'Energize crane to lift steel'],
  ['p04_magnetism', '安培力与通电导体受推', 'Ampère Force F=BIL', 'motor_drive', '让磁场中的导体棒精准加速', 'Push current bar in magnetic field'],
  ['p04_magnetism', '洛伦兹力与粒子回旋', 'Lorentz Force Cyclotron', 'faraday_emf', '调节磁场强度控制粒子偏转', 'Steer beam with magnetic field'],
  ['p04_magnetism', '手摇发电机点亮应急灯', 'Hand-Crank Generator', 'faraday_emf', '摇动转子切割磁感线点亮灯泡', 'Spin rotor to light the lamp'],
  ['p04_magnetism', '法拉第定律与磁通变化率', 'Faraday Flux Rate dΦ/dt', 'faraday_emf', '提高转速与匝数倍增感应电动势', 'Boost EMF via speed and turns'],
  ['p04_magnetism', '楞次定律与电磁阻尼', 'Lenz Law & Eddy Damping', 'faraday_emf', '感应电流阻碍相对运动平稳制动', 'Brake motion via eddy currents'],
  ['p04_magnetism', '理想变压器升压实验', 'Step-Up Transformer', 'transformer_ac', '增加副边匝数将低压升为高压', 'Raise N₂ to step voltage up'],
  ['p04_magnetism', '理想变压器降压适配器', 'Step-Down Power Adapter', 'transformer_ac', '减少副边匝数降至安全低电压', 'Lower N₂ for safe low voltage'],
  ['p04_magnetism', '无线充电耦合线圈', 'Inductive Wireless Pad', 'transformer_ac', '校准收发匝比向手机隔空传能', 'Couple energy wirelessly to phone'],
  ['p04_magnetism', '电磁炉涡流加热原理', 'Induction Cooktop Eddy Heat', 'faraday_emf', '高频交变磁场激发锅底涡流发热', 'Heat steel pan with AC flux'],
  ['p04_magnetism', '互感与电感磁能储存', 'Inductor Magnetic Energy', 'rlc_resonance', '调节电感量与频率锁定谐振态', 'Tune inductance to resonance'],
  ['p04_magnetism', '硅钢片叠片与磁滞减损', 'Silicon Steel Core Loss', 'transformer_ac', '优化原副边匝数实现高效变压', 'Optimize core turns ratio'],

  /* ---------- P05 电机与拖动 (15 concepts) ---------- */
  ['p05_motors', '直流小风扇转动起来', 'DC Mini Fan Startup', 'motor_drive', '通电让桌面小风扇迎风转动', 'Spin up the desktop mini fan'],
  ['p05_motors', '直流电机换向器与调速', 'Brushed DC Speed Control', 'motor_drive', '调节电枢电压控制风扇快慢', 'Vary voltage to control RPM'],
  ['p05_motors', '反电动势与电机平衡转速', 'Back-EMF Equilibrium', 'motor_drive', '平衡输入电压与负载转矩稳速', 'Balance voltage and load torque'],
  ['p05_motors', '弱磁调速与高速巡航', 'Field-Weakening Cruise', 'motor_drive', '适度减小磁通常数提升最高转速', 'Weaken flux for higher RPM'],
  ['p05_motors', '重载爬坡扭矩与机械功率', 'High-Torque Hill Climb', 'motor_drive', '克服大转矩负载保持稳定转速', 'Hold speed under heavy torque'],
  ['p05_motors', '交流同步发电机并网', 'Synchronous AC Generator', 'faraday_emf', '稳住转速输出标准频率交流电', 'Hold RPM for grid frequency'],
  ['p05_motors', '电磁继电器弱电控强电', 'Relay Weak-to-Strong', 'ohm_dc', '用小电流精准吸合主电机回路', 'Trigger relay with low current'],
  ['p05_motors', '接触器与三相电机启停', 'Contactor Motor Starter', 'motor_drive', '安全启动工业传送带主电机', 'Start industrial conveyor motor'],
  ['p05_motors', '步进电机脉冲走格子', 'Stepper Motor Stepping', 'motor_drive', '控制转速让机械臂精准步进', 'Step robotic arm smoothly'],
  ['p05_motors', '闭环伺服电机精准定位', 'Closed-Loop Servo Drive', 'motor_drive', '带载下快速收敛至目标转速', 'Lock servo speed under load'],
  ['p05_motors', '三相无刷电机 BLDC 调速', 'BLDC Drone Propulsion', 'motor_drive', '驱动无人机旋翼达到悬停转速', 'Spin drone rotor to hover RPM'],
  ['p05_motors', '永磁同步电机 PMSM 驱车', 'EV PMSM Traction Drive', 'motor_drive', '调节电车电机输出高效机械功率', 'Deliver EV traction power'],
  ['p05_motors', '交流异步感应电机转差', 'Induction Motor Slip', 'motor_drive', '工厂鼓风机稳定运行在额定转差', 'Run factory blower at rated RPM'],
  ['p05_motors', '变频器 V/f 恒磁通调速', 'VFD Variable Frequency', 'buck_pwm', '用 PWM 调制驱动电压平滑变速', 'Smoothly vary drive via PWM'],
  ['p05_motors', '再生制动能量回收系统', 'Regenerative Braking', 'faraday_emf', '下坡时切换发电机模式回收电能', 'Harvest braking energy as EMF'],

  /* ---------- P06 交流与电网 (15 concepts) ---------- */
  ['p06_ac_grid', '交流电与直流电波形差异', 'AC vs DC Waveforms', 'faraday_emf', '观察周期往复变化的正弦交流电', 'Generate alternating sine wave'],
  ['p06_ac_grid', '交流有效值 RMS 与峰值', 'AC RMS vs Peak Voltage', 'faraday_emf', '校准峰值使有效值达标 220V 缩放', 'Align peak to target RMS value'],
  ['p06_ac_grid', '家庭电能表与一度电计算', 'kWh Energy Meter', 'ohm_dc', '控制家电功率估算每日耗电量', 'Manage appliance power draw'],
  ['p06_ac_grid', '远距离为何必须高压输电', 'Why High-Voltage Grid?', 'hv_transmission', '升高输电电压大幅削减线路发热', 'Raise voltage to slash heat loss'],
  ['p06_ac_grid', '特高压直流 HVDC 跨省干线', 'UHVDC Trunk Efficiency', 'hv_transmission', '调校干线电压让送电效率超 95%', 'Achieve >95% HVDC efficiency'],
  ['p06_ac_grid', '升压变电站到小区降压变', 'Grid Substation Cascade', 'transformer_ac', '匹配匝比把高压安全降入千家万户', 'Step down grid voltage safely'],
  ['p06_ac_grid', '空气开关与短路保护整定', 'Circuit Breaker Trip Curve', 'ohm_dc', '保证支路电流留足安全裕量', 'Keep circuit safely below trip'],
  ['p06_ac_grid', '三相交流电 120° 对称运行', '3-Phase Balanced Power', 'faraday_emf', '维持三相平衡稳定工业动力源', 'Balance 3-phase generator'],
  ['p06_ac_grid', 'RLC 串联谐振选频峰', 'RLC Series Resonance', 'rlc_resonance', '令激励频率精准命中谐振点 f₀', 'Hit exact RLC resonance peak'],
  ['p06_ac_grid', '无功补偿与功率因数提升', 'Power Factor Correction', 'rlc_resonance', '配平电容电感提升电网功率因数', 'Compensate reactive power'],
  ['p06_ac_grid', '电网负荷峰谷与削峰填谷', 'Peak Shaving & Dispatch', 'hv_transmission', '高峰期提高输送效率降低网损', 'Minimize peak-hour grid loss'],
  ['p06_ac_grid', '联络线潮流与线阻优化', 'Tie-Line Loss Analysis', 'hv_transmission', '控制送电功率与线阻平衡损耗', 'Balance tie-line power & loss'],
  ['p06_ac_grid', '孤岛微电网独立稳频', 'Islanded Microgrid Freq', 'faraday_emf', '稳住微电网 50Hz 基准频率', 'Hold 50Hz microgrid frequency'],
  ['p06_ac_grid', '电力系统谐波陷波治理', 'Harmonic Trap Filter', 'rlc_resonance', '调谐 LC 滤波器精准吸收谐波', 'Trap grid harmonics via LC'],
  ['p06_ac_grid', '继电保护与故障隔离', 'Relay Grid Protection', 'hv_transmission', '异常重载下保持干线安全运行', 'Maintain safe trunk operation'],

  /* ---------- P07 电力电子与新能源 (15 concepts) ---------- */
  ['p07_power_electronics', '二极管单向导电电流阀', 'Diode One-Way Valve', 'ohm_dc', '正向导通让指示灯亮起', 'Forward-bias diode to light LED'],
  ['p07_power_electronics', '半波整流与桥式全波整流', 'Bridge Rectifier Stage', 'buck_pwm', '将脉动交流平整化为直流电压', 'Rectify AC into steady DC'],
  ['p07_power_electronics', '整流滤波电容与纹波抑制', 'Filter Cap Ripple Control', 'rc_transient', '选配足够时间常数 τ 抹平纹波', 'Size RC time constant for smooth DC'],
  ['p07_power_electronics', '线性稳压器 7805 稳压源', 'Linear Regulator LDO', 'electrochem_cell', '在负载变化下维持 5V 稳定输出', 'Hold steady regulated voltage'],
  ['p07_power_electronics', 'Buck 降压开关电源设计', 'Buck DC-DC Converter', 'buck_pwm', '调节占空比 D 把 24V 无损降压', 'Step DC down via PWM duty D'],
  ['p07_power_electronics', 'Boost 升压与 LED 背光驱动', 'Boost Converter Stage', 'buck_pwm', '精准调制占空比输出目标电压', 'Modulate duty for target output'],
  ['p07_power_electronics', 'PWM 脉宽调制无损调光', 'PWM Dimming & Motor Speed', 'buck_pwm', '用方波占空比精准控制平均功率', 'Control average power with PWM'],
  ['p07_power_electronics', '直流变交流逆变器拓扑', 'DC-to-AC Inverter Bridge', 'faraday_emf', '逆变合成纯净 50Hz 正弦交流电', 'Synthesize clean AC sine wave'],
  ['p07_power_electronics', '太阳能光伏板光照发电', 'Solar PV Irradiance', 'solar_mppt', '在阳光下调出最高光伏发电瓦数', 'Harvest peak sunlight wattage'],
  ['p07_power_electronics', '光伏最大功率点追踪 MPPT', 'Solar MPPT Hill Climbing', 'solar_mppt', '把工作电压精准锁在功率山顶', 'Lock V_op onto the MPPT peak'],
  ['p07_power_electronics', '高温阴影下的光伏降额', 'Hot Panel MPPT Shift', 'solar_mppt', '面板升温后重新追踪漂移峰值点', 'Re-track shifted MPPT at high T'],
  ['p07_power_electronics', '风力发电机风速功率曲线', 'Wind Turbine Generation', 'faraday_emf', '随风速变桨调节发电机稳态输出', 'Regulate wind generator EMF'],
  ['p07_power_electronics', '电动汽车 800V 超充架构', '800V EV Fast Charger', 'buck_pwm', '高电压大功率精准快充动力电池', 'Deliver fast EV charge power'],
  ['p07_power_electronics', 'SiC / GaN 氮化镓快充头', 'GaN Compact Fast Charger', 'buck_pwm', '高频高效变换输出手机快充档位', 'Output GaN USB-PD rail'],
  ['p07_power_electronics', '光储充一体化微站调度', 'Solar-Storage-Charge Hub', 'solar_mppt', '协同光照与电压达成满功率发电', 'Maximize solar hub output'],

  /* ---------- P08 模拟电子 (15 concepts) ---------- */
  ['p08_analog_electronics', '电容像小水库：渐亮渐灭', 'Capacitor Water-Tank Glow', 'rc_transient', '调节 R 和 C 让灯慢慢亮起来', 'Tune RC for smooth fade-in'],
  ['p08_analog_electronics', 'RC 一阶充放电时间常数 τ', 'RC Time Constant τ=RC', 'rc_transient', '让电路恰好在 1τ 时刻充到 63%', 'Hit 63.2% charge at t = τ'],
  ['p08_analog_electronics', 'RL 电感阻碍电流突变', 'RL Inductive Lag', 'rlc_resonance', '调节电感量平滑电流响应', 'Smooth response via inductance'],
  ['p08_analog_electronics', '二阶 RLC 阻尼响应分析', 'Second-Order RLC Tuning', 'rlc_resonance', '调谐 RLC 参数命中精准谐振峰', 'Tune 2nd-order RLC resonance'],
  ['p08_analog_electronics', 'NPN 三极管电子开关', 'NPN Transistor Switch', 'opamp_gain', '用微小输入控制大信号输出', 'Drive output cleanly via gain'],
  ['p08_analog_electronics', '共射极单管电压放大器', 'Common-Emitter Amplifier', 'opamp_gain', '不削波前提下放大麦克风信号', 'Amplify mic signal cleanly'],
  ['p08_analog_electronics', '静态工作点 Q 与防削波', 'Q-Point & Anti-Clipping', 'opamp_gain', '避免触顶 12V 供电轨产生失真', 'Avoid 12V rail clipping'],
  ['p08_analog_electronics', '运放反相比例放大电路', 'Inverting Op-Amp Stage', 'opamp_gain', '精确配比 Rf / Rin 获得目标增益', 'Set exact Rf/Rin ratio'],
  ['p08_analog_electronics', '运放同相放大与电压跟随', 'Non-Inverting Buffer Amp', 'opamp_gain', '高阻输入精准放大微弱传感信号', 'Buffer & amplify weak signal'],
  ['p08_analog_electronics', '运放电压比较器与报警灯', 'Op-Amp Threshold Comparator', 'sensor_bridge', '调校分压阈值触发越限指示', 'Set comparator trip threshold'],
  ['p08_analog_electronics', '555 定时器彩灯闪烁频率', '555 Timer Blinker', 'rc_transient', '调配 RC 常数设定彩灯闪烁节拍', 'Set blinker period with RC'],
  ['p08_analog_electronics', '负反馈恒温箱自动控温', 'Negative-Feedback Thermostat', 'sensor_bridge', '利用热敏反馈稳定输出电压', 'Stabilize thermal feedback loop'],
  ['p08_analog_electronics', '有源低通滤波器截止点', 'Active Low-Pass Filter', 'rc_transient', '设定 RC 时间常数滤除高频毛刺', 'Cut high-frequency noise via RC'],
  ['p08_analog_electronics', 'Bode 频率响应与 -3dB 带宽', 'Bode Plot -3dB Bandwidth', 'rlc_resonance', '调校选频中心与谐振锐度', 'Center Bode resonant peak'],
  ['p08_analog_electronics', '音频功放与音箱阻抗匹配', 'Audio Power Amp Stage', 'opamp_gain', '在不失真下输出饱满音频幅度', 'Drive clean audio amplitude'],

  /* ---------- P09 信号、测量与通信 (15 concepts) ---------- */
  ['p09_signals_comms', '万用表电压电流电阻三档', 'Multimeter 3-Mode Lab', 'ohm_dc', '用表笔校准回路电流至精准刻度', 'Calibrate meter reading'],
  ['p09_signals_comms', '示波器观测周期与幅度', 'Oscilloscope Time & Amp', 'faraday_emf', '调校信号源输出标准正弦波形', 'Dial clean sine wave on scope'],
  ['p09_signals_comms', '模拟声音变数字 PCM 采样', 'Analog-to-Digital PCM', 'nyquist_sample', '提高采样率清晰还原声音波形', 'Sample audio without distortion'],
  ['p09_signals_comms', '奈奎斯特采样定理防混叠', 'Nyquist Anti-Aliasing', 'nyquist_sample', '保持 f_s ≥ 2·f_max 杜绝频谱混叠', 'Keep f_s ≥ 2·f_max to stop aliasing'],
  ['p09_signals_comms', 'ADC 量化位深与信噪比', 'ADC Bit Depth & SNR', 'nyquist_sample', '提升 ADC 比特数获得高保真 SNR', 'Boost ADC bits for crisp SNR'],
  ['p09_signals_comms', 'RC 低通高通滤波分频器', 'RC Crossover Filter', 'rc_transient', '精准设定时间常数分离高低音', 'Separate bass/treble via RC'],
  ['p09_signals_comms', 'AM 调幅广播收音机选台', 'AM Radio Receiver Tuning', 'rlc_resonance', '调谐 LC 谐振回路锁定广播频点', 'Tune LC tank to radio station'],
  ['p09_signals_comms', 'FM 调频抗噪通信通道', 'FM Anti-Noise Channel', 'rlc_resonance', '锁定中心载波频率提高接收增益', 'Lock carrier for crisp FM'],
  ['p09_signals_comms', '数字调制 ASK / FSK / PSK', 'Digital Modulation Link', 'nyquist_sample', '配置过采样率可靠解调数字码元', 'Oversample digital symbols cleanly'],
  ['p09_signals_comms', '香农信道容量与抗噪极限', 'Shannon Channel Limit', 'nyquist_sample', '权衡带宽与信噪比保障无错传输', 'Balance rate & SNR cleanly'],
  ['p09_signals_comms', '同轴电缆 50Ω 特性阻抗', '50Ω Coax Impedance', 'resistivity_wire', '匹配馈线参数防止高频信号反射', 'Match feedline parameters'],
  ['p09_signals_comms', '天线谐振与驻波比优化', 'Antenna Resonance VSWR', 'rlc_resonance', '令天线在工作频点达成满谐振', 'Resonate antenna at target f'],
  ['p09_signals_comms', '四端开尔文法测毫欧电阻', '4-Wire Kelvin Sensing', 'resistivity_wire', '消除引线误差精确测出低阻值', 'Eliminate lead resistance error'],
  ['p09_signals_comms', 'EMI 滤波与电磁兼容屏蔽', 'EMC Shielding & EMI Filter', 'rc_transient', '加入 EMI 滤波常数抑制开关干扰', 'Suppress EMI spikes with RC'],
  ['p09_signals_comms', '高速差分线眼图与信号完整性', 'High-Speed Signal Integrity', 'cmos_power', '降低负载电容压缩高速跳变延迟', 'Cut C_L for crisp eye diagram'],

  /* ---------- P10 电子器件与传感 (15 concepts) ---------- */
  ['p10_sensors_actuators', '上拉下拉电阻与按键稳定', 'Pull-Up / Pull-Down Keys', 'sensor_bridge', '配平参考电阻消除引脚悬空抖动', 'Eliminate floating pin noise'],
  ['p10_sensors_actuators', 'RC 硬件按键消抖滤波器', 'RC Key Debounce Filter', 'rc_transient', '设置 20~50ms 时间常数滤除机械抖动', 'Filter mechanical bounce via RC'],
  ['p10_sensors_actuators', '光敏电阻 LDR 自动夜灯', 'LDR Auto Night-Light', 'sensor_bridge', '天黑光照降低时输出越过亮灯阈值', 'Trigger night-light as lux drops'],
  ['p10_sensors_actuators', '热敏电阻 NTC 电子温度计', 'NTC Thermistor Thermometer', 'sensor_bridge', '匹配分压电阻线性读出环境温度', 'Linearize NTC temperature bridge'],
  ['p10_sensors_actuators', '声控拍手灯与驻极体麦', 'Clap-Activated Mic Switch', 'opamp_gain', '放大拍手微弱电信号触发走廊灯', 'Amplify clap pulse to trigger'],
  ['p10_sensors_actuators', '霍尔磁传感器无触点测速', 'Hall Magnetic RPM Sensor', 'sensor_bridge', '感知磁极掠过输出干净方波电平', 'Sense passing magnet cleanly'],
  ['p10_sensors_actuators', '应变片电桥电子秤测重', 'Strain-Gauge Weight Scale', 'sensor_bridge', '微小形变经分压电桥输出重量电压', 'Convert strain to weight V'],
  ['p10_sensors_actuators', '气压与 MEMS 加速度接口', 'MEMS Sensor Interface', 'sensor_bridge', '为微机电传感芯片匹配精密供电', 'Interface precision MEMS output'],
  ['p10_sensors_actuators', '红外光电对管障碍检测', 'IR Optical Obstacle Gate', 'sensor_bridge', '光束遮挡时输出电压精准翻转', 'Detect beam break cleanly'],
  ['p10_sensors_actuators', '超声波测距回波放大级', 'Ultrasonic Echo Amp', 'opamp_gain', '放大微弱回波脉冲避免噪声淹没', 'Amplify ultrasonic echo pulse'],
  ['p10_sensors_actuators', '压电蜂鸣器共振发声驱动', 'Piezo Buzzer Resonance', 'rlc_resonance', '匹配谐振频点让蜂鸣器清脆响亮', 'Drive buzzer at resonant peak'],
  ['p10_sensors_actuators', '继电器续流二极管防反压', 'Relay Flyback Protection', 'ohm_dc', '控制线圈电流实现安全吸合释放', 'Drive relay coil safely'],
  ['p10_sensors_actuators', '舵机 PWM 角度位置控制', 'Servo PWM Angle Control', 'buck_pwm', '调节占空比让机械爪转向指定角度', 'Steer servo arm via PWM'],
  ['p10_sensors_actuators', '多传感器采集 ADC 量化', 'Multi-Sensor ADC Front-End', 'nyquist_sample', '高位数采样精准记录传感器曲线', 'Digitize sensor curves cleanly'],
  ['p10_sensors_actuators', '温室大棚自动灌溉执行器', 'Smart Greenhouse Actuator', 'sensor_bridge', '湿度传感器联动水泵供电输出', 'Trigger irrigation via bridge'],

  /* ---------- P11 数字逻辑与计算机 (15 concepts + 116 Handcrafted Stages!) ---------- */
  ['p11_digital_computers', '高低电平噪声容限设计', 'Logic Noise Margin', 'cmos_power', '选定稳定供电电压分清 0 与 1', 'Keep 0 and 1 crisp with V_dd'],
  ['p11_digital_computers', '门电路扇出与电容负载', 'Gate Fan-Out & Load Cap', 'cmos_power', '控制后级电容负载确保快速翻转', 'Limit fan-out capacitance'],
  ['p11_digital_computers', '关键路径延迟与最高主频', 'Critical Path & F_max', 'cmos_power', '权衡电压与频率稳定运行 CPU', 'Balance V_dd and clock speed'],
  ['p11_digital_computers', '数字时钟同步与建立时间', 'Clock Sync & Setup Time', 'nyquist_sample', '用高速时钟可靠采样同步信号', 'Sample digital bus cleanly'],
  ['p11_digital_computers', '动态电压频率调节 DVFS', 'CPU DVFS Power Scaling', 'cmos_power', '轻载降压降频大幅节省笔记本电量', 'Scale V & f to save CPU power'],
  ['p11_digital_computers', 'ADC/DAC 数模混合桥接', 'Mixed-Signal ADC/DAC', 'nyquist_sample', '把物理世界电压精准编码为比特', 'Encode analog volts into bits'],
  ['p11_digital_computers', '处理器热设计功耗 TDP', 'Processor Thermal TDP', 'cmos_power', '限制动态功耗在散热器 TDP 以内', 'Keep CPU power inside TDP'],
  ['p11_digital_computers', '总线终端匹配与防反射', 'Bus Termination Matching', 'resistivity_wire', '匹配主板数据总线阻值防误码', 'Terminate data bus cleanly'],
  ['p11_digital_computers', '去耦电容与芯片电源稳压', 'Chip Decoupling Capacitor', 'capacitor_geo', '紧贴芯片引脚配置足够去耦电容', 'Place decoupling cap near die'],
  ['p11_digital_computers', '嵌入式 PWM 外设定时器', 'MCU Hardware PWM Timer', 'buck_pwm', '用单片机定时器精准输出占空比', 'Generate MCU PWM output'],
  ['p11_digital_computers', '中断消抖与外部 GPIO 感知', 'GPIO Interrupt Filtering', 'rc_transient', '滤除按键毛刺防止误触发 CPU 中断', 'Clean GPIO interrupt pulses'],
  ['p11_digital_computers', 'UART/SPI 串口波特率采样', 'Serial Baud Oversampling', 'nyquist_sample', '高倍过采样锁定串口数据中心位', 'Oversample UART bits cleanly'],
  ['p11_digital_computers', '算术流水线吞吐与能耗比', 'Pipeline Energy Efficiency', 'cmos_power', '优化每瓦算力打造高效计算核心', 'Optimize compute perf/watt'],
  ['p11_digital_computers', '内存刷新周期与电容保持', 'DRAM Refresh Retention', 'rc_transient', '保证存储电容在电荷漏完前刷新', 'Refresh DRAM before decay'],
  ['p11_digital_computers', '图灵机到现代 SoC 架构', 'Turing to Modern SoC', 'cmos_power', '平衡十亿晶体管 SoC 频率与功耗', 'Balance billion-gate SoC'],

  /* ---------- P12 微电子与集成电路 (15 concepts) ---------- */
  ['p12_microelectronics', '单晶硅晶圆与本征载流子', 'Silicon Wafer Carriers', 'sensor_bridge', '观察半导体电阻随激励灵敏变化', 'Observe semiconductor shift'],
  ['p12_microelectronics', 'MOSFET 栅极氧化层电容', 'MOSFET Gate Oxide Cap', 'capacitor_geo', '减薄二氧化硅栅氧层增强控制力', 'Thin gate oxide to boost C_ox'],
  ['p12_microelectronics', 'CMOS 反相器动态功耗', 'CMOS Inverter Power', 'cmos_power', '利用 V² 平方律精准压低芯片功耗', 'Cut CMOS power via V_dd²'],
  ['p12_microelectronics', '登纳德缩放与工艺微缩', 'Dennard Scaling Law', 'cmos_power', '缩小特征电容同时提升芯片主频', 'Shrink C_L to boost clock'],
  ['p12_microelectronics', '亚阈值漏电与低功耗休眠', 'Subthreshold Leakage', 'cmos_power', '降低待机核心电压延长续航', 'Lower standby V_dd for sleep'],
  ['p12_microelectronics', 'SRAM 6T 静态高速缓存', '6T SRAM Cache Cell', 'cmos_power', '以极低门延迟支撑 L1 缓存读写', 'Hit fast L1 SRAM latency'],
  ['p12_microelectronics', 'DRAM 1T1C 沟槽电容单元', 'DRAM 1T1C Cell Cap', 'capacitor_geo', '在微米面积内构造足够存储电容', 'Maximize 1T1C cell capacitance'],
  ['p12_microelectronics', 'NAND Flash 浮栅电荷存储', 'Flash Floating-Gate Charge', 'capacitor_geo', '用高介电层牢牢锁住浮栅电子', 'Trap charge in floating gate'],
  ['p12_microelectronics', 'DUV / EUV 极紫外光刻波长', 'EUV Lithography Wavelength', 'photon_quantum', '提高光子能量缩短光刻波长刻画纳米线', 'Shorten λ for finer features'],
  ['p12_microelectronics', '芯片金属互连 RC 延迟瓶颈', 'Interconnect RC Delay', 'rc_transient', '采用铜互连与低 k 介质压缩 RC 延迟', 'Shrink interconnect RC tau'],
  ['p12_microelectronics', '芯片片上 LDO 供电分配', 'On-Chip Power Delivery', 'electrochem_cell', '降低配电网络内阻抑制 IR 压降', 'Suppress on-die IR drop'],
  ['p12_microelectronics', '混合信号 SoC 模拟前端', 'Mixed-Signal Analog Front', 'opamp_gain', '在片上实现低噪精准信号放大', 'Amplify on-chip analog signal'],
  ['p12_microelectronics', '高速 SerDes 射频收发核', 'High-Speed SerDes PHY', 'nyquist_sample', '高采样精度恢复吉比特串行流', 'Recover gigabit serial stream'],
  ['p12_microelectronics', '第三代宽禁带 SiC/GaN 器件', 'Wide-Bandgap SiC & GaN', 'photon_quantum', '3.3eV 宽禁带支撑高温高压击穿', 'Leverage wide bandgap E_g'],
  ['p12_microelectronics', '晶圆良率与先进 3D 封装', 'Wafer Yield & 3D Packaging', 'cmos_power', '协同芯粒功耗与延迟完成流片签核', 'Sign off chiplet power/delay'],

  /* ---------- P13 前沿与交叉 (15 concepts) ---------- */
  ['p13_frontiers', '红绿蓝 LED 发光能隙光谱', 'RGB LED Bandgap Spectrum', 'photon_quantum', '调节半导体禁带宽度点亮目标色光', 'Tune bandgap E_g to pick color'],
  ['p13_frontiers', '半导体激光器 LD 受激辐射', 'Semiconductor Laser Diode', 'photon_quantum', '高相干激发发射精准波长激光', 'Emit coherent laser wavelength'],
  ['p13_frontiers', '爱因斯坦光电效应阈值', 'Photoelectric Threshold', 'photon_quantum', '提高光子能量打出光电子', 'Exceed photon work function'],
  ['p13_frontiers', '钙钛矿叠层高效太阳能', 'Perovskite Tandem Solar', 'solar_mppt', '追踪叠层电池超高效率发电点', 'Track tandem solar MPPT peak'],
  ['p13_frontiers', '心电图 ECG 微弱生物电', 'ECG Bio-Potential Amp', 'opamp_gain', '高增益放大毫伏级心脏电脉冲', 'Amplify millivolt ECG signal'],
  ['p13_frontiers', '脑机接口 BCI 神经信号采集', 'Brain-Computer Interface', 'nyquist_sample', '高信噪比采样解码神经元电波', 'Sample neural spikes cleanly'],
  ['p13_frontiers', '神经元动作电位脉冲传播', 'Neuron Action Potential', 'rc_transient', '模拟细胞膜 RC 充放电激发神经脉冲', 'Model membrane RC spike'],
  ['p13_frontiers', '超导零电阻与迈斯纳悬浮', 'Superconductor Meissner', 'photon_quantum', '降至液氦超低温解锁超高量子相干', 'Cool below T_c for coherence'],
  ['p13_frontiers', '超导磁悬浮列车直线驱动', 'Maglev Superconducting Drive', 'motor_drive', '无摩擦电磁推力加速至高速巡航', 'Accelerate maglev smoothly'],
  ['p13_frontiers', '约瑟夫森结与超导量子比特', 'Josephson Qubit Coherence', 'photon_quantum', '极低温下维持量子比特高相干度', 'Preserve superconducting qubit'],
  ['p13_frontiers', '医用核磁共振 MRI 超强磁场', 'Medical MRI Super-Magnet', 'faraday_emf', '构建稳定强磁场与射频共振信号', 'Build strong MRI magnetic field'],
  ['p13_frontiers', '无线光通信 Li-Fi 与光芯片', 'Optical Computing & Li-Fi', 'photon_quantum', '用光子波长承载高速无干扰信号', 'Encode data on optical λ'],
  ['p13_frontiers', '空间太阳能电站微波传能', 'Space Solar Power Beam', 'hv_transmission', '远距高效率传输清洁太空电力', 'Beam orbital solar cleanly'],
  ['p13_frontiers', '可控核聚变托卡马克磁约束', 'Tokamak Magnetic Fusion', 'faraday_emf', '强环形磁场约束亿度等离子体', 'Confine plasma with huge B'],
  ['p13_frontiers', '碳中和新型电力系统蓝图', 'Net-Zero Smart Grid', 'hv_transmission', '风光储特高压协同达成极致能效', 'Optimize net-zero grid flow'],
];

export const PLAY_MODE_META: Record<
  ParametricPlayMode,
  {
    shortZh: string;
    shortEn: string;
    titleZh: string;
    titleEn: string;
    badgeCls: string;
  }
> = {
  direct_explore: {
    shortZh: '直操',
    shortEn: 'Direct',
    titleZh: '装置直操',
    titleEn: 'Direct Manipulation',
    badgeCls: 'bg-[#0c2635] text-[#7dd3fc] border-[#38bdf8]/45',
  },
  fault_diagnosis: {
    shortZh: '排障',
    shortEn: 'Fault',
    titleZh: '硬件排障',
    titleEn: 'Fault Diagnosis',
    badgeCls: 'bg-[#3b1214] text-[#fca5a5] border-[#ef4444]/55',
  },
  blind_probe: {
    shortZh: '盲测',
    shortEn: 'Blind',
    titleZh: '盲测反推',
    titleEn: 'Blind Probe',
    badgeCls: 'bg-[#332208] text-[#fde68a] border-[#f59e0b]/55',
  },
  dual_constraint: {
    shortZh: '双约束',
    shortEn: 'Dual',
    titleZh: '工程双约束',
    titleEn: 'Dual Engineering',
    badgeCls: 'bg-[#26123b] text-[#d8b4fe] border-[#a855f7]/55',
  },
};

const FORMULA_FAULT_LABELS: Record<ParametricFormulaKind, BiText> = {
  ohm_dc: { zh: '主保险丝熔断', en: 'Main Fuse Blown' },
  capacitor_geo: { zh: '极板引线虚焊', en: 'Plate Lead Cold Joint' },
  coulomb_force: { zh: '绝缘支柱漏电', en: 'Insulator Leakage' },
  resistivity_wire: { zh: '接线柱氧化断路', en: 'Oxidized Terminal' },
  electrochem_cell: { zh: '极片硫化高阻', en: 'Sulfated Electrode' },
  faraday_emf: { zh: '电刷接触不良', en: 'Loose Commutator Brush' },
  transformer_ac: { zh: '原边分接头脱扣', en: 'Primary Tap Open' },
  motor_drive: { zh: '热继电器跳闸', en: 'Thermal Relay Tripped' },
  hv_transmission: { zh: '隔离开关跳闸', en: 'HV Isolator Tripped' },
  rlc_resonance: { zh: '谐振电容击穿保护', en: 'Tank Cap Breaker Open' },
  buck_pwm: { zh: 'MOSFET 驱动锁死', en: 'Gate Driver Latched' },
  solar_mppt: { zh: '旁路二极管跳脱', en: 'Bypass Diode Tripped' },
  rc_transient: { zh: '泄放开关卡滞', en: 'Bleed Switch Jammed' },
  opamp_gain: { zh: '反馈环路开路', en: 'Feedback Loop Open' },
  nyquist_sample: { zh: '时钟锁相失锁', en: 'PLL Clock Unlocked' },
  sensor_bridge: { zh: '桥臂激励电源断开', en: 'Bridge Excitation Cut' },
  cmos_power: { zh: 'PMIC 过流关断', en: 'PMIC Overcurrent Cutoff' },
  photon_quantum: { zh: '低温腔联锁断开', en: 'Cryo Interlock Open' },
};

const TIER_TOLERANCE: Record<AcademicTier, number> = {
  1: 0.18, // Elementary: generous ±18%
  2: 0.11, // Middle: ±11%
  3: 0.06, // High: ±6%
  4: 0.035, // University: tight ±3.5% + secondary constraint
};

export interface ConceptRecord {
  id: string;
  districtId: DistrictId;
  name: BiText;
  phenomenon: BiText;
  formulaKind: ParametricFormulaKind;
  tierLevelIds: Record<AcademicTier, string>;
  tierModes: Record<AcademicTier, ParametricPlayMode>;
}

function buildElectricKingdomData(): {
  levels: GameLevel[];
  concepts: ConceptRecord[];
} {
  const levels: GameLevel[] = [];
  const concepts: ConceptRecord[] = [];
  const districtMap = new Map(ELECTRIC_DISTRICTS.map((d) => [d.id, d]));

  // Track concept index within each district (01..15)
  const districtCounters = new Map<DistrictId, number>();

  RAW_CONCEPT_TABLE.forEach((row, globalIdx) => {
    const [districtId, nameZh, nameEn, formulaKind, phenZh, phenEn] = row;
    const dMeta = districtMap.get(districtId)!;
    const localNum = (districtCounters.get(districtId) ?? 0) + 1;
    districtCounters.set(districtId, localNum);

    const numStr = String(localNum).padStart(2, '0');
    const conceptId = `${dMeta.code.toLowerCase()}_${numStr}`;
    const tpl = FORMULA_TEMPLATES[formulaKind];
    const solutions = buildConceptSolutions(formulaKind, globalIdx + 1);

    const tierLevelIds = {} as Record<AcademicTier, string>;
    const tierModes = {} as Record<AcademicTier, ParametricPlayMode>;

    ([1, 2, 3, 4] as AcademicTier[]).forEach((tier, tIdx) => {
      const playMode: ParametricPlayMode =
        tier === 1
          ? 'direct_explore'
          : tier === 2
            ? globalIdx % 2 === 0
              ? 'fault_diagnosis'
              : 'direct_explore'
            : tier === 3
              ? globalIdx % 2 === 0
                ? 'blind_probe'
                : 'fault_diagnosis'
              : 'dual_constraint';
      tierModes[tier] = playMode;

      const blindControlKey: 'a' | 'b' | 'c' | undefined =
        playMode === 'blind_probe'
          ? (['a', 'b', 'c'] as const)[globalIdx % 3]
          : undefined;
      const faultLabel =
        playMode === 'fault_diagnosis' ? FORMULA_FAULT_LABELS[formulaKind] : undefined;

      const solState: ParametricLabState = {
        ...solutions[tIdx],
        ...(playMode === 'fault_diagnosis' ? { faultCleared: true } : {}),
      };
      let initState: ParametricLabState = {
        ...tpl.defaultInitial,
        ...(playMode === 'fault_diagnosis' ? { faultCleared: false } : {}),
      };

      // Temporarily evaluate solution to derive exact SI target band
      const probeSpec: ParametricLabSpec = {
        districtId,
        formulaKind,
        formulaText: tpl.formulaText,
        phenomenonGoal: { zh: phenZh, en: phenEn },
        controls: tpl.controls,
        primaryLabel: tpl.primaryLabel,
        primaryUnit: tpl.primaryUnit,
        targetMin: -1e9,
        targetMax: 1e9,
        secondaryLabel: tpl.secondaryLabel,
        secondaryUnit: tpl.secondaryUnit,
        accentHex: dMeta.accentHex,
        playMode,
        faultLabel,
        blindControlKey,
      };
      const solEval = evaluateParametricPhysics(probeSpec, solState);
      const tol = TIER_TOLERANCE[tier];
      const pVal = solEval.primaryValue;
      const halfSpan = Math.max(0.08, Math.abs(pVal) * tol);
      const rawMin = Math.max(0, pVal - halfSpan);
      const rawMax =
        tpl.primaryUnit === '%' ? Math.min(100, pVal + halfSpan) : pVal + halfSpan;
      const targetMin = Number(rawMin.toFixed(2));
      const targetMax = Number(rawMax.toFixed(2));

      // Tier 4 adds a realistic engineering secondary constraint
      let secondaryMin: number | undefined;
      let secondaryMax: number | undefined;
      if (tier === 4) {
        const sVal = solEval.secondaryValue;
        const sSpan = Math.max(0.2, Math.abs(sVal) * 0.14);
        const sRawMin = Math.max(0, sVal - sSpan);
        const sRawMax =
          tpl.secondaryUnit === '%' ? Math.min(100, sVal + sSpan) : sVal + sSpan;
        secondaryMin = Number(sRawMin.toFixed(2));
        secondaryMax = Number(sRawMax.toFixed(2));
      }

      const baseFinalSpec: ParametricLabSpec = {
        ...probeSpec,
        targetMin,
        targetMax,
        secondaryMin,
        secondaryMax,
      };
      const seedIdx = globalIdx * 4 + tIdx;
      const conceptBi: BiText = { zh: nameZh, en: nameEn };
      const finalSpec: ParametricLabSpec = {
        ...baseFinalSpec,
        prediction: buildPredictionForStage({
          spec: baseFinalSpec,
          solutionState: solState,
          conceptName: conceptBi,
          tier,
          seedIdx,
        }),
        fieldChallenge: buildFieldChallengeForStage({
          baseSpec: baseFinalSpec,
          calibrateSolution: solState,
          tier,
          seedIdx,
        }),
        takeaway: getFormulaTakeaway(formulaKind, conceptBi),
      };

      // Guarantee initialState does NOT accidentally pass (shift away cleanly if ever inside band)
      if (evaluateParametricPhysics(finalSpec, initState).passed) {
        const [cA, cB, cC] = tpl.controls;
        const altCandidates: ParametricLabState[] = [
          { a: cA.min, b: cB.max, c: cC.min },
          { a: cA.max, b: cB.min, c: cC.max },
          { a: cA.min, b: cB.min, c: cC.max },
          { a: cA.max, b: cB.max, c: cC.min },
        ];
        for (const cand of altCandidates) {
          const withFault: ParametricLabState = {
            ...cand,
            ...(playMode === 'fault_diagnosis' ? { faultCleared: false } : {}),
          };
          if (!evaluateParametricPhysics(finalSpec, withFault).passed) {
            initState = withFault;
            break;
          }
        }
      }

      const id = `ek-${conceptId}-t${tier}`;
      tierLevelIds[tier] = id;
      const tierInfo = TIER_META[tier];

      const taskZh =
        playMode === 'fault_diagnosis'
          ? `【${tierInfo.schoolZh} · 硬件排障】装置突发「${faultLabel?.zh ?? '断路故障'}」！请先在画布点击闪烁故障点修复设备，再调节参数使${tpl.primaryLabel.zh}稳定在 ${targetMin}～${targetMax} ${tpl.primaryUnit}！`
          : playMode === 'blind_probe'
            ? `【${tierInfo.schoolZh} · 盲测反推】仪表刻度已被遮蔽（???）！请结合公式 ${tpl.formulaText} 与实时读数反推隐藏参数，令${tpl.primaryLabel.zh}命中 ${targetMin}～${targetMax} ${tpl.primaryUnit}！`
            : tier === 1
              ? `【小学启蒙 · 装置直操】${phenZh}！直接拖拽实验画布或滑块，让${tpl.primaryLabel.zh}落入绿色欢呼区（${targetMin}～${targetMax} ${tpl.primaryUnit}）！`
              : tier === 2
                ? `【初中探索 · 装置直操】在画布中直接拖拽或调节仪表，使${tpl.primaryLabel.zh}稳定在 ${targetMin}～${targetMax} ${tpl.primaryUnit}！`
                : `【大学深造 · 工程双约束】在满足${tpl.primaryLabel.zh} ∈ [${targetMin}, ${targetMax}] ${tpl.primaryUnit} 的同时，协同约束${tpl.secondaryLabel.zh} ∈ [${secondaryMin}, ${secondaryMax}] ${tpl.secondaryUnit}！`;

      const taskEn =
        playMode === 'fault_diagnosis'
          ? `[${tierInfo.schoolEn} · Fault Diagnosis] "${faultLabel?.en ?? 'Hardware Fault'}" detected! Click the pulsing fault on the canvas to repair it, then tune ${tpl.primaryLabel.en} into ${targetMin}–${targetMax} ${tpl.primaryUnit}.`
          : playMode === 'blind_probe'
            ? `[${tierInfo.schoolEn} · Blind Probe] One knob readout is masked (???)! Use ${tpl.formulaText} and live meters to deduce it and hit ${tpl.primaryLabel.en} ∈ [${targetMin}, ${targetMax}] ${tpl.primaryUnit}.`
            : tier === 1
              ? `[Elementary · Direct Lab] ${phenEn}! Drag directly on the canvas or sliders so ${tpl.primaryLabel.en} lands in ${targetMin}–${targetMax} ${tpl.primaryUnit}!`
              : tier === 2
                ? `[Middle · Direct Lab] Drag the apparatus or tune controls to keep ${tpl.primaryLabel.en} in ${targetMin}–${targetMax} ${tpl.primaryUnit}.`
                : `[University · Dual Constraint] Jointly satisfy ${tpl.primaryLabel.en} ∈ [${targetMin}, ${targetMax}] ${tpl.primaryUnit} and ${tpl.secondaryLabel.en} ∈ [${secondaryMin}, ${secondaryMax}] ${tpl.secondaryUnit}.`;

      levels.push({
        id,
        code: `${dMeta.code}-${numStr}·T${tier}`,
        chapterId: 100 + dMeta.index, // Dedicated Electric Kingdom chapter bucket
        districtId,
        conceptId,
        conceptName: { zh: nameZh, en: nameEn },
        tier,
        era: dMeta.era,
        engine: 'parametric',
        isBoss: localNum === 15 && tier === 4,
        title: {
          zh: `${nameZh}（${tierInfo.zh}）`,
          en: `${nameEn} (${tierInfo.en})`,
        },
        subtitle: {
          zh: `${dMeta.street.zh} · ${PLAY_MODE_META[playMode].titleZh} · 引导员：${dMeta.guideName.zh}`,
          en: `${dMeta.street.en} · ${PLAY_MODE_META[playMode].titleEn} · Guide: ${dMeta.guideName.en}`,
        },
        conceptTag: {
          zh: `${dMeta.name.zh} · ${PLAY_MODE_META[playMode].titleZh}`,
          en: `${dMeta.name.en} · ${PLAY_MODE_META[playMode].titleEn}`,
        },
        storyBrief: {
          zh: `【${dMeta.street.zh} · ${dMeta.guideName.zh}】欢迎来到「${nameZh}」实验站！点亮这颗${tierInfo.schoolZh}${tierInfo.zh}星，让电力之城的这一片街区恢复光明！`,
          en: `[${dMeta.street.en} · ${dMeta.guideName.en}] Welcome to the ${nameEn} station! Light up this ${tierInfo.schoolEn} star to restore power to the district!`,
        },
        taskPrompt: { zh: taskZh, en: taskEn },
        parametricSpec: finalSpec,
        initialParametric: initState,
        solutionParametric: solState,
        objective: { kind: 'parametric_physics' },
        hints: [
          {
            title: { zh: 'L1 · 直观规律', en: 'L1 · Intuition' },
            body: {
              zh: `${phenZh}。观察画布动画和实时读数变化，先把「${tpl.controls[0].label.zh}」往目标方向移动！`,
              en: `${phenEn}. Watch live animations and start by adjusting ${tpl.controls[0].label.en}.`,
            },
          },
          {
            title: { zh: 'L2 · 参考参数坐标', en: 'L2 · Reference Settings' },
            body: {
              zh: `尝试配置：${tpl.controls[0].label.zh} ≈ ${solState.a}${tpl.controls[0].unit}，${tpl.controls[1].label.zh} ≈ ${solState.b}${tpl.controls[1].unit}，${tpl.controls[2].label.zh} ≈ ${solState.c}${tpl.controls[2].unit}。`,
              en: `Try ${tpl.controls[0].label.en} ≈ ${solState.a}${tpl.controls[0].unit}, ${tpl.controls[1].label.en} ≈ ${solState.b}${tpl.controls[1].unit}, ${tpl.controls[2].label.en} ≈ ${solState.c}${tpl.controls[2].unit}.`,
            },
          },
          {
            title: { zh: 'L3 · 一键示范', en: 'L3 · Demo Solution' },
            body: {
              zh: `点击下方按钮直接加载「${nameZh}（${tierInfo.zh}）」标准示范参数！`,
              en: `Click below to load the verified reference parameters for ${nameEn} (${tierInfo.en}).`,
            },
          },
        ],
        benchmarkCost: 3,
        benchmarkMetric: Math.max(1, Math.round(Math.abs(pVal) * 10)),
      });
    });

    concepts.push({
      id: conceptId,
      districtId,
      name: { zh: nameZh, en: nameEn },
      phenomenon: { zh: phenZh, en: phenEn },
      formulaKind,
      tierLevelIds,
      tierModes,
    });
  });

  return { levels, concepts };
}

const BUILT_KINGDOM = buildElectricKingdomData();

/** All 840 data-driven parametric simulation stages (14 Districts × 15 Concepts × 4 Tiers) */
export const ELECTRIC_KINGDOM_LEVELS: GameLevel[] = BUILT_KINGDOM.levels;

/** All 210 concept cards (each carrying 4 tier stars T1..T4) */
export const ELECTRIC_KINGDOM_CONCEPTS: ConceptRecord[] = BUILT_KINGDOM.concepts;
