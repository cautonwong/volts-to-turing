import { GameLevel } from '../sim/types';

/**
 * Wave 3 Expansion Campaign Levels (21 handcrafted milestones).
 * - Chapter 2: +4 (KCL Branching, Max Power Transfer, 12V Dual-Lamp Safety, Diode Logic AND)
 * - Chapter 3: +3 (Double Inversion, 3-Input OR, De Morgan's Law -> 12/12 100% Complete!)
 * - Chapter 4: +4 (1-Bit Equality, 4-to-2 Priority Encoder, 2-Bit 2's Complement Negator, Add/Sub Slice)
 * - Chapter 5: +3 (Falling-Edge Detector, Dual-Edge Detector, 2-Bit Binary Up-Counter)
 * - Chapter 6: +2 (ARC-8 Branch Condition Unit, 4-to-1 Register Bus MUX)
 * - Chapter 9: +5 (Signed abs(x), Modulo A%B, Power 2^N, Streaming Max of N, Dual Min-Max Sorter)
 */
export const EXPANSION_LEVELS_W3: Record<string, GameLevel> = {
  /* ======================= CHAPTER 2 EXPANSION (14/16) ======================= */
  '2-04': {
    id: '2-04',
    code: '2-04',
    chapterId: 2,
    era: 'breadboard',
    engine: 'analog',
    title: { zh: '基尔霍夫电流定律 (KCL)', en: 'Kirchhoff’s Current Law (KCL)' },
    subtitle: { zh: '并联节点分流规律：I总 = I₁ + I₂', en: 'Node Current Conservation: I_total = I₁ + I₂' },
    conceptTag: { zh: 'KCL 节点定律 · 1.50A = 1.00A + 0.50A', en: 'KCL · Parallel Current Divider' },
    storyBrief: {
      zh: '流入任意电路节点的电流总和必然等于流出该节点的电流总和！两条并联支路分别接有 12Ω 和 24Ω 电阻，用三只电流表亲自验证分流比例！',
      en: 'Current entering a node always equals current leaving it! Wire two parallel branches (12Ω and 24Ω) across 12V and observe I_total = I₁ + I₂.',
    },
    taskPrompt: {
      zh: '将 12Ω 与 24Ω 两条支路分别串联支路电流表 A1、A2 后并联到主路电流表 A总 之后，验证 A总 ≈ 1.50A、A1 ≈ 1.00A、A2 ≈ 0.50A！',
      en: 'Wire both parallel branches (A1→12Ω and A2→24Ω) downstream of main ammeter A_tot so readings reach 1.50A = 1.00A + 0.50A.',
    },
    allowedAnalog: ['ammeter', 'resistor'],
    initialAnalog: {
      components: [
        { id: 'bat1', type: 'battery', x: 3, y: 7, voltage: 12, internalResistance: 0, rotation: 90, locked: true, label: '12V' },
        { id: 'ammMain', type: 'ammeter', x: 7, y: 3, locked: true, label: 'A总' },
        { id: 'amm1', type: 'ammeter', x: 12, y: 4, locked: true, label: 'A1' },
        { id: 'r1', type: 'resistor', x: 14, y: 8, resistance: 12, rotation: 90, locked: true, label: '12Ω' },
        { id: 'amm2', type: 'ammeter', x: 17, y: 4, locked: true, label: 'A2' },
        { id: 'r2', type: 'resistor', x: 19, y: 8, resistance: 24, rotation: 90, locked: true, label: '24Ω' },
      ],
      wires: [
        { id: 'w1', fromComp: 'bat1', fromPin: 0, toComp: 'ammMain', toPin: 0 },
        { id: 'w2', fromComp: 'ammMain', fromPin: 1, toComp: 'amm1', toPin: 0 },
        { id: 'w3', fromComp: 'amm1', fromPin: 1, toComp: 'r1', toPin: 0 },
        { id: 'w4', fromComp: 'r1', fromPin: 1, toComp: 'bat1', toPin: 1 },
      ],
    },
    solutionAnalog: {
      components: [
        { id: 'bat1', type: 'battery', x: 3, y: 7, voltage: 12, internalResistance: 0, rotation: 90, locked: true, label: '12V' },
        { id: 'ammMain', type: 'ammeter', x: 7, y: 3, locked: true, label: 'A总' },
        { id: 'amm1', type: 'ammeter', x: 12, y: 4, locked: true, label: 'A1' },
        { id: 'r1', type: 'resistor', x: 14, y: 8, resistance: 12, rotation: 90, locked: true, label: '12Ω' },
        { id: 'amm2', type: 'ammeter', x: 17, y: 4, locked: true, label: 'A2' },
        { id: 'r2', type: 'resistor', x: 19, y: 8, resistance: 24, rotation: 90, locked: true, label: '24Ω' },
      ],
      wires: [
        { id: 'w1', fromComp: 'bat1', fromPin: 0, toComp: 'ammMain', toPin: 0 },
        { id: 'w2', fromComp: 'ammMain', fromPin: 1, toComp: 'amm1', toPin: 0 },
        { id: 'w3', fromComp: 'amm1', fromPin: 1, toComp: 'r1', toPin: 0 },
        { id: 'w4', fromComp: 'r1', fromPin: 1, toComp: 'bat1', toPin: 1 },
        { id: 'w5', fromComp: 'ammMain', fromPin: 1, toComp: 'amm2', toPin: 0 },
        { id: 'w6', fromComp: 'amm2', fromPin: 1, toComp: 'r2', toPin: 0 },
        { id: 'w7', fromComp: 'r2', fromPin: 1, toComp: 'r1', toPin: 1 },
      ],
    },
    objective: { kind: 'analog_kcl_branch' },
    hints: [
      {
        title: { zh: '第 1 级：并联分流计算', en: 'Hint 1: Parallel Current Split' },
        body: {
          zh: '第一条支路 12V/12Ω = 1.00A；接入第二条支路 12V/24Ω = 0.50A 后，干路总电流正好叠加为 1.50A！',
          en: 'Branch 1 draws 12V/12Ω = 1.00A; wiring Branch 2 (12V/24Ω = 0.50A) raises total current to 1.50A!',
        },
      },
      {
        title: { zh: '第 2 级：补齐第二支路 3 条线', en: 'Hint 2: 3 Wires for Branch 2' },
        body: {
          zh: 'A总右端 → A2左端，A2右端 → 24Ω上端，24Ω下端 → 12Ω下端（共用负极回流）。',
          en: 'Connect A_tot(right)→A2(left), A2(right)→24Ω(top), and 24Ω(bottom)→12Ω(bottom).',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Circuit' },
        body: { zh: '加载 KCL 双支路并联验证电路。', en: 'Load the KCL dual-branch reference circuit.' },
      },
    ],
    benchmarkCost: 6,
    benchmarkMetric: 150,
  },

  '2-06': {
    id: '2-06',
    code: '2-06',
    chapterId: 2,
    era: 'breadboard',
    engine: 'analog',
    title: { zh: '最大输出功率定理', en: 'Maximum Power Transfer' },
    subtitle: { zh: '阻抗匹配黄金法则：何时外电路能榨取最大功率？', en: 'Impedance Matching: Peak Load Power at R = r' },
    conceptTag: { zh: '最大功率传输 · R外 = r内 · P_max = E²/4r', en: 'Max Power · R_load = r_internal' },
    storyBrief: {
      zh: '应急射频发射器内阻高达 r = 6Ω（E = 12V）。外电阻太小，电流大但路端电压低；外电阻太大，电压高但电流微弱！调节负载电阻 R外，找出功率峰值点！',
      en: 'This 12V transmitter has internal resistance r = 6Ω. Too small or too large a load wastes power—tune R_load to find the exact peak!',
    },
    taskPrompt: {
      zh: '点击可调负载电阻 R外 并调节阻值，使负载电阻消耗的电功率达到 ≥ 5.85W（理论峰值 6.00W）！',
      en: 'Click the load resistor R_load and adjust its Ω value so load power reaches ≥ 5.85W (theoretical peak 6.00W)!',
    },
    allowedAnalog: ['resistor', 'ammeter', 'voltmeter'],
    initialAnalog: {
      components: [
        { id: 'bat1', type: 'battery', x: 4, y: 6, voltage: 12, internalResistance: 6, rotation: 90, locked: true, label: 'E=12V r=6Ω' },
        { id: 'amm1', type: 'ammeter', x: 9, y: 3, locked: true, label: 'A' },
        { id: 'r1', type: 'resistor', x: 13, y: 6, resistance: 2, rotation: 90, locked: false, label: 'R外=2Ω' },
        { id: 'vm1', type: 'voltmeter', x: 18, y: 6, locked: true, label: 'V' },
      ],
      wires: [
        { id: 'w1', fromComp: 'bat1', fromPin: 0, toComp: 'amm1', toPin: 0 },
        { id: 'w2', fromComp: 'amm1', fromPin: 1, toComp: 'r1', toPin: 0 },
        { id: 'w3', fromComp: 'r1', fromPin: 1, toComp: 'bat1', toPin: 1 },
        { id: 'w4', fromComp: 'r1', fromPin: 0, toComp: 'vm1', toPin: 0 },
        { id: 'w5', fromComp: 'r1', fromPin: 1, toComp: 'vm1', toPin: 1 },
      ],
    },
    solutionAnalog: {
      components: [
        { id: 'bat1', type: 'battery', x: 4, y: 6, voltage: 12, internalResistance: 6, rotation: 90, locked: true, label: 'E=12V r=6Ω' },
        { id: 'amm1', type: 'ammeter', x: 9, y: 3, locked: true, label: 'A' },
        { id: 'r1', type: 'resistor', x: 13, y: 6, resistance: 6, rotation: 90, locked: false, label: 'R外=6Ω' },
        { id: 'vm1', type: 'voltmeter', x: 18, y: 6, locked: true, label: 'V' },
      ],
      wires: [
        { id: 'w1', fromComp: 'bat1', fromPin: 0, toComp: 'amm1', toPin: 0 },
        { id: 'w2', fromComp: 'amm1', fromPin: 1, toComp: 'r1', toPin: 0 },
        { id: 'w3', fromComp: 'r1', fromPin: 1, toComp: 'bat1', toPin: 1 },
        { id: 'w4', fromComp: 'r1', fromPin: 0, toComp: 'vm1', toPin: 0 },
        { id: 'w5', fromComp: 'r1', fromPin: 1, toComp: 'vm1', toPin: 1 },
      ],
    },
    objective: { kind: 'analog_max_power', targetMin: 5.85 },
    hints: [
      {
        title: { zh: '第 1 级：均值不等式极值', en: 'Hint 1: Matching Condition' },
        body: {
          zh: 'P = E²R / (R + r)²。由均值不等式可知，当且仅当外电阻 R 严格等于电源内阻 r（6Ω）时，输出功率达到极大值 6.00W！',
          en: 'By calculus or AM-GM inequality, P = E²R / (R+r)² peaks precisely when R = r = 6Ω (giving 6.00W)!',
        },
      },
      {
        title: { zh: '第 2 级：观察功率变化', en: 'Hint 2: Tune to 6Ω' },
        body: {
          zh: '点击 R外，将滑块从 2Ω 往右拉，看右侧功率读数在 6Ω 时达到 6.00W，继续增大反而会下降！',
          en: 'Click R_load and slide it to 6Ω while watching live power climb to 6.00W.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Circuit' },
        body: { zh: '加载 R = r = 6Ω 阻抗匹配最佳点。', en: 'Load the impedance-matched R = 6Ω circuit.' },
      },
    ],
    benchmarkCost: 4,
    benchmarkMetric: 60,
  },

  '2-08': {
    id: '2-08',
    code: '2-08',
    chapterId: 2,
    era: 'breadboard',
    engine: 'analog',
    title: { zh: '串联均压救灯行动', en: '12V Dual-Lamp Voltage Split' },
    subtitle: { zh: '工程急救：用 12V 电源安全点亮两盏 6V 额定灯泡', en: 'Safety Retrofit: Run Two 6V Lamps Safely on 12V' },
    conceptTag: { zh: '串联均压 · 过流烧毁防护', en: 'Series Voltage Sharing · Burnout Prevention' },
    storyBrief: {
      zh: '应急舱电源升级到了 12V，但原有两盏 6V/10Ω 照明灯被并联接在母线上，每盏承受 1.2A 严重过载烧毁！请重新布线让两盏灯同时安全点亮！',
      en: 'Two 6V/10Ω lamps are wired in parallel across 12V, burning both filaments at 1.2A (>0.75A max)! Rewire them to share voltage safely.',
    },
    taskPrompt: {
      zh: '右键拆掉错误并联导线，将两盏 10Ω 灯泡改为串联接入 12V 电源，让两盏灯各自均分 6V、安全稳定点亮！',
      en: 'Cut the faulty parallel wires and rewire both 10Ω lamps in series across 12V so each receives 6V (0.60A) safely!',
    },
    allowedAnalog: ['bulb'],
    initialAnalog: {
      components: [
        { id: 'bat1', type: 'battery', x: 4, y: 6, voltage: 12, internalResistance: 0.1, rotation: 90, locked: true, label: '12V' },
        { id: 'bulb1', type: 'bulb', x: 10, y: 4, resistance: 10, ratedCurrent: 0.5, maxCurrent: 0.75, locked: true, label: '6V L1' },
        { id: 'bulb2', type: 'bulb', x: 16, y: 4, resistance: 10, ratedCurrent: 0.5, maxCurrent: 0.75, locked: true, label: '6V L2' },
      ],
      wires: [
        { id: 'w1', fromComp: 'bat1', fromPin: 0, toComp: 'bulb1', toPin: 0 },
        { id: 'w2', fromComp: 'bat1', fromPin: 0, toComp: 'bulb2', toPin: 0 },
        { id: 'w3', fromComp: 'bulb1', fromPin: 1, toComp: 'bat1', toPin: 1 },
        { id: 'w4', fromComp: 'bulb2', fromPin: 1, toComp: 'bat1', toPin: 1 },
      ],
    },
    solutionAnalog: {
      components: [
        { id: 'bat1', type: 'battery', x: 4, y: 6, voltage: 12, internalResistance: 0.1, rotation: 90, locked: true, label: '12V' },
        { id: 'bulb1', type: 'bulb', x: 10, y: 4, resistance: 10, ratedCurrent: 0.5, maxCurrent: 0.75, locked: true, label: '6V L1' },
        { id: 'bulb2', type: 'bulb', x: 16, y: 4, resistance: 10, ratedCurrent: 0.5, maxCurrent: 0.75, locked: true, label: '6V L2' },
      ],
      wires: [
        { id: 'w1', fromComp: 'bat1', fromPin: 0, toComp: 'bulb1', toPin: 0 },
        { id: 'w2', fromComp: 'bulb1', fromPin: 1, toComp: 'bulb2', toPin: 0 },
        { id: 'w4', fromComp: 'bulb2', fromPin: 1, toComp: 'bat1', toPin: 1 },
      ],
    },
    objective: { kind: 'analog_bulb_lit', targetCount: 2 },
    hints: [
      {
        title: { zh: '第 1 级：串联平分电压', en: 'Hint 1: Series Voltage Division' },
        body: {
          zh: '两盏完全相同的 10Ω 灯泡串联接在 12V 上，总电阻 20Ω，电流仅 0.60A（小于 0.75A 熔断阈值），每盏正好分得 6V！',
          en: 'In series, R_total = 20Ω so current drops to 0.60A (< 0.75A burnout limit) and each lamp gets exactly 6V!',
        },
      },
      {
        title: { zh: '第 2 级：改线步骤', en: 'Hint 2: Rewiring Steps' },
        body: {
          zh: '右键删掉 12V(+)→L2左端 和 L1右端→12V(-) 两根导线，改为连接 L1右端 → L2左端！',
          en: 'Right-click to cut 12V(+)→L2(left) and L1(right)→12V(-), then wire L1(right) → L2(left).',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Circuit' },
        body: { zh: '加载双灯串联均压安全电路。', en: 'Load the safe series dual-lamp circuit.' },
      },
    ],
    benchmarkCost: 3,
    benchmarkMetric: 72,
  },

  '2-12': {
    id: '2-12',
    code: '2-12',
    chapterId: 2,
    era: 'breadboard',
    engine: 'analog',
    title: { zh: '二极管逻辑与门', en: 'Diode Logic AND Gate' },
    subtitle: { zh: '上拉电阻 + 反向钳位二极管构成 DL-AND', en: 'Pull-Up Resistor + Clamping Diodes = DL-AND' },
    conceptTag: { zh: '二极管逻辑 · DL-AND · 上拉钳位', en: 'Diode Logic · Pull-Up Clamping' },
    storyBrief: {
      zh: '上一关我们用下拉电阻与正向二极管造出了 OR 门。如果换成“+5V 上拉电阻 + 朝向输入端的钳位二极管”，只要任一输入为 0V 就会把 OUT 拽低——这就是二极管与门！',
      en: 'Flip the topology! Tie OUT to +5V through a 100Ω pull-up resistor, and point diodes from OUT toward A and B: any 0V input clamps OUT low!',
    },
    taskPrompt: {
      zh: '把上拉电阻右端、两颗二极管正极（A+）与输出 OUT 相连，两颗二极管负极（K-）分别接输入 A、B，通过四态真值测试！',
      en: 'Wire Pull-Up right pin to OUT and both Diode Anodes (A+), and wire Diode Cathodes (K-) to A and B to pass all 4 AND states!',
    },
    allowedAnalog: ['diode', 'resistor', 'gnd'],
    initialAnalog: {
      components: [
        { id: 'vdd', type: 'battery', x: 3, y: 5, voltage: 5, internalResistance: 0, rotation: 90, locked: true, label: '+5V' },
        { id: 'gnd1', type: 'gnd', x: 3, y: 10, locked: true, label: 'GND' },
        { id: 'rpu', type: 'resistor', x: 10, y: 3, resistance: 100, locked: true, label: '100Ω 上拉' },
        { id: 'inA', type: 'probe_in', x: 6, y: 6, voltage: 5, locked: true, label: 'A' },
        { id: 'inB', type: 'probe_in', x: 6, y: 10, voltage: 5, locked: true, label: 'B' },
        { id: 'd1', type: 'diode', x: 12, y: 6, rotation: 180, locked: true, label: 'D1' },
        { id: 'd2', type: 'diode', x: 12, y: 10, rotation: 180, locked: true, label: 'D2' },
        { id: 'out1', type: 'probe_out', x: 19, y: 3, locked: true, label: 'OUT' },
      ],
      wires: [
        { id: 'w0', fromComp: 'vdd', fromPin: 1, toComp: 'gnd1', toPin: 0 },
        { id: 'w1', fromComp: 'vdd', fromPin: 0, toComp: 'rpu', toPin: 0 },
        { id: 'w2', fromComp: 'rpu', fromPin: 1, toComp: 'out1', toPin: 0 },
      ],
    },
    solutionAnalog: {
      components: [
        { id: 'vdd', type: 'battery', x: 3, y: 5, voltage: 5, internalResistance: 0, rotation: 90, locked: true, label: '+5V' },
        { id: 'gnd1', type: 'gnd', x: 3, y: 10, locked: true, label: 'GND' },
        { id: 'rpu', type: 'resistor', x: 10, y: 3, resistance: 100, locked: true, label: '100Ω 上拉' },
        { id: 'inA', type: 'probe_in', x: 6, y: 6, voltage: 5, locked: true, label: 'A' },
        { id: 'inB', type: 'probe_in', x: 6, y: 10, voltage: 5, locked: true, label: 'B' },
        { id: 'd1', type: 'diode', x: 12, y: 6, rotation: 180, locked: true, label: 'D1' },
        { id: 'd2', type: 'diode', x: 12, y: 10, rotation: 180, locked: true, label: 'D2' },
        { id: 'out1', type: 'probe_out', x: 19, y: 3, locked: true, label: 'OUT' },
      ],
      wires: [
        { id: 'w0', fromComp: 'vdd', fromPin: 1, toComp: 'gnd1', toPin: 0 },
        { id: 'w1', fromComp: 'vdd', fromPin: 0, toComp: 'rpu', toPin: 0 },
        { id: 'w2', fromComp: 'rpu', fromPin: 1, toComp: 'out1', toPin: 0 },
        { id: 'w3', fromComp: 'rpu', fromPin: 1, toComp: 'd1', toPin: 0 },
        { id: 'w4', fromComp: 'rpu', fromPin: 1, toComp: 'd2', toPin: 0 },
        { id: 'w5', fromComp: 'd1', fromPin: 1, toComp: 'inA', toPin: 0 },
        { id: 'w6', fromComp: 'd2', fromPin: 1, toComp: 'inB', toPin: 0 },
      ],
    },
    objective: { kind: 'analog_diode_and' },
    hints: [
      {
        title: { zh: '第 1 级：低电平钳位原理', en: 'Hint 1: Low-Level Clamping' },
        body: {
          zh: '只要 A 或 B 有一个是 0V，对应二极管就会正向导通，把 OUT 钳位在约 0.68V（逻辑 0）；只有 A=5V 且 B=5V 时，两管均截止，OUT 被上拉到 5.0V！',
          en: 'If A or B is 0V, its diode conducts and clamps OUT to ~0.68V (Logic 0); only when A=B=5V do both block, letting OUT rise to 5.0V!',
        },
      },
      {
        title: { zh: '第 2 级：4 条关键连线', en: 'Hint 2: 4 Missing Wires' },
        body: {
          zh: '上拉电阻右端分别接 D1(A+) 与 D2(A+)；D1(K-) 接 A，D2(K-) 接 B。',
          en: 'Wire Pull-Up(right)→D1(A+) and D2(A+); wire D1(K-)→A and D2(K-)→B.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Circuit' },
        body: { zh: '加载二极管逻辑与门参考电路。', en: 'Load the Diode Logic AND reference circuit.' },
      },
    ],
    benchmarkCost: 8,
    benchmarkMetric: 215,
  },

  /* ======================= CHAPTER 3 COMPLETION (12/12 = 100%!) ======================= */
  '3-02': {
    id: '3-02',
    code: '3-02',
    chapterId: 3,
    era: 'pcb',
    engine: 'digital',
    title: { zh: '信号中继缓冲器 (Buffer)', en: 'Signal Buffer (Double Inversion)' },
    subtitle: { zh: '负负得正：用两级 NOT 门重塑衰减信号', en: 'Double Negation: NOT(NOT(A)) = A' },
    conceptTag: { zh: '双重否定 · ¬(¬A) = A · 信号再生', en: 'Double Inversion · Buffer Gate' },
    storyBrief: {
      zh: '在真实芯片的长导线中，微弱信号需要经过两级反相器（缓冲器 Buffer）整形放大！逻辑上负负得正：输出与输入完全一致。',
      en: 'Long silicon wires weaken signals! Passing a bit through two NOT gates regenerates its crisp voltage while preserving A → A.',
    },
    taskPrompt: {
      zh: '将两个 NOT 门串联在输入 A 与输出 OUT 之间，实现恒等缓冲输出（0→0, 1→1）。',
      en: 'Chain two NOT gates between A and OUT to build a signal buffer (0→0, 1→1).',
    },
    allowedDigital: ['not'],
    initialDigital: {
      components: [
        { id: 'inA', type: 'in_bit', x: 4, y: 6, value: 1, locked: true, label: 'A' },
        { id: 'outQ', type: 'out_bit', x: 20, y: 6, locked: true, label: 'OUT' },
      ],
      wires: [],
    },
    solutionDigital: {
      components: [
        { id: 'inA', type: 'in_bit', x: 4, y: 6, value: 1, locked: true, label: 'A' },
        { id: 'n1', type: 'not', x: 10, y: 6 },
        { id: 'n2', type: 'not', x: 15, y: 6 },
        { id: 'outQ', type: 'out_bit', x: 20, y: 6, locked: true, label: 'OUT' },
      ],
      wires: [
        { id: 'w1', fromComp: 'inA', fromPin: 0, toComp: 'n1', toPin: 0 },
        { id: 'w2', fromComp: 'n1', fromPin: 1, toComp: 'n2', toPin: 0 },
        { id: 'w3', fromComp: 'n2', fromPin: 1, toComp: 'outQ', toPin: 0 },
      ],
    },
    objective: {
      kind: 'digital_truth_table',
      truthTable: [
        { inputs: { A: 0 }, expected: { OUT: 0 } },
        { inputs: { A: 1 }, expected: { OUT: 1 } },
      ],
    },
    hints: [
      {
        title: { zh: '第 1 级：双重否定定律', en: 'Hint 1: Involution Law' },
        body: {
          zh: '对任意逻辑位取反两次，都会还原为自身：NOT(NOT(A)) = A。',
          en: 'Inverting a signal twice restores its original logic value.',
        },
      },
      {
        title: { zh: '第 2 级：串联两颗 NOT', en: 'Hint 2: Chain 2 NOT Gates' },
        body: {
          zh: '连接 A → NOT1 → NOT2 → OUT。',
          en: 'Wire A → NOT1 → NOT2 → OUT.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Circuit' },
        body: { zh: '加载双反相缓冲器参考电路。', en: 'Load the buffer reference circuit.' },
      },
    ],
    benchmarkCost: 4,
    benchmarkMetric: 2,
  },

  '3-05': {
    id: '3-05',
    code: '3-05',
    chapterId: 3,
    era: 'pcb',
    engine: 'digital',
    title: { zh: '三输入或门 (3-Input OR)', en: '3-Input OR Gate' },
    subtitle: { zh: '多路告警汇总：任意一路触发即拉响警报', en: 'Multi-Channel Alarm: Trigger on Any Input' },
    conceptTag: { zh: '多输入或门 · (A + B) + C', en: '3-Input OR · Alarm Aggregation' },
    storyBrief: {
      zh: '舰舱三个区域（A、B、C）安装了失压传感器，只要任意一个传感器输出 1，总告警灯 OUT 就必须立刻点亮！',
      en: 'Three hull sensors A, B, and C monitor pressure. Light the master alarm OUT whenever ANY of the three inputs is 1!',
    },
    taskPrompt: {
      zh: '用两颗 OR 门级联搭建三输入或门：只要 A、B、C 中至少有一个为 1，OUT 即为 1。',
      en: 'Cascade two OR gates so OUT = 1 whenever A, B, or C is 1.',
    },
    allowedDigital: ['or', 'nand', 'not'],
    initialDigital: {
      components: [
        { id: 'inA', type: 'in_bit', x: 4, y: 3, value: 0, locked: true, label: 'A' },
        { id: 'inB', type: 'in_bit', x: 4, y: 6, value: 0, locked: true, label: 'B' },
        { id: 'inC', type: 'in_bit', x: 4, y: 9, value: 1, locked: true, label: 'C' },
        { id: 'outQ', type: 'out_bit', x: 20, y: 6, locked: true, label: 'OUT' },
      ],
      wires: [],
    },
    solutionDigital: {
      components: [
        { id: 'inA', type: 'in_bit', x: 4, y: 3, value: 0, locked: true, label: 'A' },
        { id: 'inB', type: 'in_bit', x: 4, y: 6, value: 0, locked: true, label: 'B' },
        { id: 'inC', type: 'in_bit', x: 4, y: 9, value: 1, locked: true, label: 'C' },
        { id: 'o1', type: 'or', x: 10, y: 4 },
        { id: 'o2', type: 'or', x: 15, y: 6 },
        { id: 'outQ', type: 'out_bit', x: 20, y: 6, locked: true, label: 'OUT' },
      ],
      wires: [
        { id: 'w1', fromComp: 'inA', fromPin: 0, toComp: 'o1', toPin: 0 },
        { id: 'w2', fromComp: 'inB', fromPin: 0, toComp: 'o1', toPin: 1 },
        { id: 'w3', fromComp: 'o1', fromPin: 2, toComp: 'o2', toPin: 0 },
        { id: 'w4', fromComp: 'inC', fromPin: 0, toComp: 'o2', toPin: 1 },
        { id: 'w5', fromComp: 'o2', fromPin: 2, toComp: 'outQ', toPin: 0 },
      ],
    },
    objective: {
      kind: 'digital_truth_table',
      truthTable: [
        { inputs: { A: 0, B: 0, C: 0 }, expected: { OUT: 0 } },
        { inputs: { A: 0, B: 0, C: 1 }, expected: { OUT: 1 } },
        { inputs: { A: 0, B: 1, C: 0 }, expected: { OUT: 1 } },
        { inputs: { A: 0, B: 1, C: 1 }, expected: { OUT: 1 } },
        { inputs: { A: 1, B: 0, C: 0 }, expected: { OUT: 1 } },
        { inputs: { A: 1, B: 0, C: 1 }, expected: { OUT: 1 } },
        { inputs: { A: 1, B: 1, C: 0 }, expected: { OUT: 1 } },
        { inputs: { A: 1, B: 1, C: 1 }, expected: { OUT: 1 } },
      ],
    },
    hints: [
      {
        title: { zh: '第 1 级：或运算结合律', en: 'Hint 1: OR Associativity' },
        body: {
          zh: '先算 A OR B，再把结果和 C 一起送入第二个 OR 门即可！',
          en: 'Compute (A OR B) with OR1, then feed OR1 and C into OR2.',
        },
      },
      {
        title: { zh: '第 2 级：仅需 2 颗 OR 门', en: 'Hint 2: 2 OR Gates' },
        body: {
          zh: 'A, B → OR1；OR1, C → OR2 → OUT。',
          en: 'Wire A, B → OR1, then OR1, C → OR2 → OUT.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Circuit' },
        body: { zh: '加载 3 输入或门参考电路。', en: 'Load the 3-input OR reference circuit.' },
      },
    ],
    benchmarkCost: 6,
    benchmarkMetric: 6,
  },

  '3-12': {
    id: '3-12',
    code: '3-12',
    chapterId: 3,
    era: 'pcb',
    engine: 'digital',
    isBoss: true,
    title: { zh: '德摩根定律实证 (第三篇终章)', en: 'De Morgan’s Law (Ch. 3 Finale)' },
    subtitle: { zh: '只用 NOT 与 AND 构造或非门 NOR：¬(A+B) = (¬A)·(¬B)', en: 'Build NOR Purely from NOT + AND Gates' },
    conceptTag: { zh: '德摩根定理 · ¬(A OR B) = (¬A) AND (¬B)', en: 'De Morgan’s Theorem · Dual Equivalence' },
    storyBrief: {
      zh: '第三篇收官之战！布尔代数最优雅的对称定律——德摩根定律指出：“既非 A 又非 B”等价于“A 或 B 的否定”。不借助 OR/NOR，仅用 NOT 和 AND 造出 NOR 门！',
      en: 'Chapter 3 finale! Prove De Morgan’s Theorem in silicon: build a NOR gate using ONLY NOT and AND gates!',
    },
    taskPrompt: {
      zh: '仅使用 NOT 和 AND 门，实现或非门（NOR）真值表：当且仅当 A=0 且 B=0 时输出 OUT = 1！',
      en: 'Using ONLY NOT and AND gates, implement NOR: OUT = 1 if and only if A=0 and B=0.',
    },
    allowedDigital: ['not', 'and'],
    initialDigital: {
      components: [
        { id: 'inA', type: 'in_bit', x: 4, y: 4, value: 0, locked: true, label: 'A' },
        { id: 'inB', type: 'in_bit', x: 4, y: 8, value: 0, locked: true, label: 'B' },
        { id: 'outQ', type: 'out_bit', x: 20, y: 6, locked: true, label: 'OUT' },
      ],
      wires: [],
    },
    solutionDigital: {
      components: [
        { id: 'inA', type: 'in_bit', x: 4, y: 4, value: 0, locked: true, label: 'A' },
        { id: 'inB', type: 'in_bit', x: 4, y: 8, value: 0, locked: true, label: 'B' },
        { id: 'n1', type: 'not', x: 9, y: 4 },
        { id: 'n2', type: 'not', x: 9, y: 8 },
        { id: 'a1', type: 'and', x: 15, y: 6 },
        { id: 'outQ', type: 'out_bit', x: 20, y: 6, locked: true, label: 'OUT' },
      ],
      wires: [
        { id: 'w1', fromComp: 'inA', fromPin: 0, toComp: 'n1', toPin: 0 },
        { id: 'w2', fromComp: 'inB', fromPin: 0, toComp: 'n2', toPin: 0 },
        { id: 'w3', fromComp: 'n1', fromPin: 1, toComp: 'a1', toPin: 0 },
        { id: 'w4', fromComp: 'n2', fromPin: 1, toComp: 'a1', toPin: 1 },
        { id: 'w5', fromComp: 'a1', fromPin: 2, toComp: 'outQ', toPin: 0 },
      ],
    },
    objective: {
      kind: 'digital_truth_table',
      truthTable: [
        { inputs: { A: 0, B: 0 }, expected: { OUT: 1 } },
        { inputs: { A: 0, B: 1 }, expected: { OUT: 0 } },
        { inputs: { A: 1, B: 0 }, expected: { OUT: 0 } },
        { inputs: { A: 1, B: 1 }, expected: { OUT: 0 } },
      ],
    },
    hints: [
      {
        title: { zh: '第 1 级：德摩根恒等式', en: 'Hint 1: De Morgan’s Identity' },
        body: {
          zh: 'NOR(A, B) = NOT(A OR B) = (NOT A) AND (NOT B)！先分别取反，再相与！',
          en: 'Invert A and B separately, then combine both inverted signals with an AND gate.',
        },
      },
      {
        title: { zh: '第 2 级：三门结构', en: 'Hint 2: 3 Gates' },
        body: {
          zh: 'A→NOT1，B→NOT2，NOT1 与 NOT2 连入 AND → OUT。',
          en: 'Wire A→NOT1, B→NOT2, and (NOT1, NOT2)→AND→OUT.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Circuit' },
        body: { zh: '加载德摩根等价 NOR 门电路，完结第三篇！', en: 'Load the De Morgan NOR reference circuit!' },
      },
    ],
    benchmarkCost: 7,
    benchmarkMetric: 4,
  },

  /* ======================= CHAPTER 4 EXPANSION (11/15) ======================= */
  '4-01': {
    id: '4-01',
    code: '4-01',
    chapterId: 4,
    era: 'pcb',
    engine: 'digital',
    title: { zh: '2位总线判等器 (A == B)', en: '2-Bit Equality Checker' },
    subtitle: { zh: '比较两位二进制数是否完全一致', en: 'Check if Two 2-Bit Numbers Match Bit-for-Bit' },
    conceptTag: { zh: '按位同或 · XNOR(A1,B1) AND XNOR(A0,B0)', en: 'Bitwise Equality · 2×XNOR + AND' },
    storyBrief: {
      zh: '要实现 `JEQ` 相等判断，电路需要同时核对高位与低位：只有当 A1==B1 且 A0==B0 时，EQ 才输出 1！',
      en: 'Verify whether two 2-bit numbers A=[A1,A0] and B=[B1,B0] are identical by checking both bit positions in parallel.',
    },
    taskPrompt: {
      zh: '使用 XNOR 和 AND 门搭建 2 位判等器：当 A1==B1 且 A0==B0 时输出 EQ = 1！',
      en: 'Wire XNOR and AND gates so EQ = 1 iff A1==B1 AND A0==B0.',
    },
    allowedDigital: ['xnor', 'xor', 'not', 'and'],
    initialDigital: {
      components: [
        { id: 'inA1', type: 'in_bit', x: 3, y: 2, value: 1, locked: true, label: 'A1' },
        { id: 'inB1', type: 'in_bit', x: 3, y: 5, value: 1, locked: true, label: 'B1' },
        { id: 'inA0', type: 'in_bit', x: 3, y: 8, value: 0, locked: true, label: 'A0' },
        { id: 'inB0', type: 'in_bit', x: 3, y: 11, value: 0, locked: true, label: 'B0' },
        { id: 'outEq', type: 'out_bit', x: 20, y: 6, locked: true, label: 'EQ' },
      ],
      wires: [],
    },
    solutionDigital: {
      components: [
        { id: 'inA1', type: 'in_bit', x: 3, y: 2, value: 1, locked: true, label: 'A1' },
        { id: 'inB1', type: 'in_bit', x: 3, y: 5, value: 1, locked: true, label: 'B1' },
        { id: 'inA0', type: 'in_bit', x: 3, y: 8, value: 0, locked: true, label: 'A0' },
        { id: 'inB0', type: 'in_bit', x: 3, y: 11, value: 0, locked: true, label: 'B0' },
        { id: 'e1', type: 'xnor', x: 10, y: 4 },
        { id: 'e0', type: 'xnor', x: 10, y: 9 },
        { id: 'a1', type: 'and', x: 15, y: 6 },
        { id: 'outEq', type: 'out_bit', x: 20, y: 6, locked: true, label: 'EQ' },
      ],
      wires: [
        { id: 'w1', fromComp: 'inA1', fromPin: 0, toComp: 'e1', toPin: 0 },
        { id: 'w2', fromComp: 'inB1', fromPin: 0, toComp: 'e1', toPin: 1 },
        { id: 'w3', fromComp: 'inA0', fromPin: 0, toComp: 'e0', toPin: 0 },
        { id: 'w4', fromComp: 'inB0', fromPin: 0, toComp: 'e0', toPin: 1 },
        { id: 'w5', fromComp: 'e1', fromPin: 2, toComp: 'a1', toPin: 0 },
        { id: 'w6', fromComp: 'e0', fromPin: 2, toComp: 'a1', toPin: 1 },
        { id: 'w7', fromComp: 'a1', fromPin: 2, toComp: 'outEq', toPin: 0 },
      ],
    },
    objective: {
      kind: 'digital_truth_table',
      truthTable: [
        { inputs: { A1: 0, B1: 0, A0: 0, B0: 0 }, expected: { EQ: 1 } },
        { inputs: { A1: 0, B1: 0, A0: 0, B0: 1 }, expected: { EQ: 0 } },
        { inputs: { A1: 0, B1: 0, A0: 1, B0: 1 }, expected: { EQ: 1 } },
        { inputs: { A1: 0, B1: 1, A0: 0, B0: 0 }, expected: { EQ: 0 } },
        { inputs: { A1: 1, B1: 0, A0: 1, B0: 1 }, expected: { EQ: 0 } },
        { inputs: { A1: 1, B1: 1, A0: 0, B0: 0 }, expected: { EQ: 1 } },
        { inputs: { A1: 1, B1: 1, A0: 1, B0: 0 }, expected: { EQ: 0 } },
        { inputs: { A1: 1, B1: 1, A0: 1, B0: 1 }, expected: { EQ: 1 } },
      ],
    },
    hints: [
      {
        title: { zh: '第 1 级：逐位同或', en: 'Hint 1: Bitwise XNOR' },
        body: {
          zh: '用两颗 XNOR 门分别检验 (A1, B1) 和 (A0, B0) 是否相等，再用 1 颗 AND 门汇总结果！',
          en: 'Compare (A1, B1) with XNOR1 and (A0, B0) with XNOR2, then AND both outputs.',
        },
      },
      {
        title: { zh: '第 2 级：仅需 3 颗门', en: 'Hint 2: 3 Gates' },
        body: {
          zh: '2 颗 XNOR + 1 颗 AND 直接连向 EQ。',
          en: '2 XNOR gates feeding 1 AND gate → EQ.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Circuit' },
        body: { zh: '加载 2 位总线判等器参考电路。', en: 'Load the 2-bit equality checker circuit.' },
      },
    ],
    benchmarkCost: 13,
    benchmarkMetric: 8,
  },

  '4-03': {
    id: '4-03',
    code: '4-03',
    chapterId: 4,
    era: 'pcb',
    engine: 'digital',
    title: { zh: '优先编码器 (4-to-2 Priority)', en: '4-to-2 Priority Encoder' },
    subtitle: { zh: '中断控制器核心：多个请求同时到达时响应最高优先级！', en: 'Interrupt Controller: Encode Highest Active Request' },
    conceptTag: { zh: '优先编码 · Y1 = D3+D2 · Y0 = D3 + (¬D2·D1)', en: 'Priority Encoder · Interrupt Arbitration' },
    storyBrief: {
      zh: '飞船有 3 个高优先级告警通道 D3（最高）、D2（中）、D1（低）。如果同时响起，编码器必须只输出最高编号的 2 位二进制码 [Y1, Y0]！',
      en: 'Three interrupt lines arrive (D3 highest, D2 middle, D1 lowest). Output the 2-bit binary index [Y1, Y0] of the highest active line!',
    },
    taskPrompt: {
      zh: '搭建优先编码器：D3=1→输出 11；否则 D2=1→输出 10；否则 D1=1→输出 01；全 0→输出 00！',
      en: 'Encode priority: D3=1→(1,1), else D2=1→(1,0), else D1=1→(0,1), else (0,0).',
    },
    allowedDigital: ['not', 'and', 'or'],
    initialDigital: {
      components: [
        { id: 'inD3', type: 'in_bit', x: 3, y: 3, value: 0, locked: true, label: 'D3' },
        { id: 'inD2', type: 'in_bit', x: 3, y: 6, value: 1, locked: true, label: 'D2' },
        { id: 'inD1', type: 'in_bit', x: 3, y: 9, value: 1, locked: true, label: 'D1' },
        { id: 'outY1', type: 'out_bit', x: 20, y: 4, locked: true, label: 'Y1' },
        { id: 'outY0', type: 'out_bit', x: 20, y: 8, locked: true, label: 'Y0' },
      ],
      wires: [],
    },
    solutionDigital: {
      components: [
        { id: 'inD3', type: 'in_bit', x: 3, y: 3, value: 0, locked: true, label: 'D3' },
        { id: 'inD2', type: 'in_bit', x: 3, y: 6, value: 1, locked: true, label: 'D2' },
        { id: 'inD1', type: 'in_bit', x: 3, y: 9, value: 1, locked: true, label: 'D1' },
        { id: 'oY1', type: 'or', x: 13, y: 3 },
        { id: 'nD2', type: 'not', x: 8, y: 7 },
        { id: 'aLow', type: 'and', x: 12, y: 9 },
        { id: 'oY0', type: 'or', x: 16, y: 8 },
        { id: 'outY1', type: 'out_bit', x: 20, y: 4, locked: true, label: 'Y1' },
        { id: 'outY0', type: 'out_bit', x: 20, y: 8, locked: true, label: 'Y0' },
      ],
      wires: [
        { id: 'w1', fromComp: 'inD3', fromPin: 0, toComp: 'oY1', toPin: 0 },
        { id: 'w2', fromComp: 'inD2', fromPin: 0, toComp: 'oY1', toPin: 1 },
        { id: 'w3', fromComp: 'oY1', fromPin: 2, toComp: 'outY1', toPin: 0 },
        { id: 'w4', fromComp: 'inD2', fromPin: 0, toComp: 'nD2', toPin: 0 },
        { id: 'w5', fromComp: 'nD2', fromPin: 1, toComp: 'aLow', toPin: 0 },
        { id: 'w6', fromComp: 'inD1', fromPin: 0, toComp: 'aLow', toPin: 1 },
        { id: 'w7', fromComp: 'inD3', fromPin: 0, toComp: 'oY0', toPin: 0 },
        { id: 'w8', fromComp: 'aLow', fromPin: 2, toComp: 'oY0', toPin: 1 },
        { id: 'w9', fromComp: 'oY0', fromPin: 2, toComp: 'outY0', toPin: 0 },
      ],
    },
    objective: {
      kind: 'digital_truth_table',
      truthTable: [
        { inputs: { D3: 0, D2: 0, D1: 0 }, expected: { Y1: 0, Y0: 0 } },
        { inputs: { D3: 0, D2: 0, D1: 1 }, expected: { Y1: 0, Y0: 1 } },
        { inputs: { D3: 0, D2: 1, D1: 0 }, expected: { Y1: 1, Y0: 0 } },
        { inputs: { D3: 0, D2: 1, D1: 1 }, expected: { Y1: 1, Y0: 0 } },
        { inputs: { D3: 1, D2: 0, D1: 0 }, expected: { Y1: 1, Y0: 1 } },
        { inputs: { D3: 1, D2: 0, D1: 1 }, expected: { Y1: 1, Y0: 1 } },
        { inputs: { D3: 1, D2: 1, D1: 0 }, expected: { Y1: 1, Y0: 1 } },
        { inputs: { D3: 1, D2: 1, D1: 1 }, expected: { Y1: 1, Y0: 1 } },
      ],
    },
    hints: [
      {
        title: { zh: '第 1 级：最简布尔表达式', en: 'Hint 1: Minimal Boolean Form' },
        body: {
          zh: '观察真值表即可化简：Y1 = D3 OR D2；而 Y0 = D3 OR ((NOT D2) AND D1)！',
          en: 'Simplify from the table: Y1 = D3 OR D2, and Y0 = D3 OR (NOT(D2) AND D1)!',
        },
      },
      {
        title: { zh: '第 2 级：4 门精简版', en: 'Hint 2: 4 Gates Total' },
        body: {
          zh: '仅需 1 个 NOT、1 个 AND 和 2 个 OR 门就能完美处理所有 8 种优先级冲突！',
          en: '1 NOT + 1 AND + 2 OR gates handle all 8 combinations.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Circuit' },
        body: { zh: '加载 4-to-2 优先编码器参考电路。', en: 'Load the priority encoder reference circuit.' },
      },
    ],
    benchmarkCost: 11,
    benchmarkMetric: 7,
  },

  '4-07': {
    id: '4-07',
    code: '4-07',
    chapterId: 4,
    era: 'pcb',
    engine: 'digital',
    title: { zh: '2位二进制补码取反器 (-A)', en: '2-Bit Two’s Complement Negator' },
    subtitle: { zh: '计算机如何表示负数？按位取反再加一！', en: 'How CPUs Represent Negatives: Invert + 1' },
    conceptTag: { zh: '二进制补码 · N1 = A1 ⊕ A0 · N0 = A0', en: 'Two’s Complement · Hardware Negation' },
    storyBrief: {
      zh: '计算机用“补码”把减法变成加法！对 2 位数 [A1, A0] 求负（按位取反再加 1）：00→00，01(+1)→11(-1)，10(-2)→10(-2)，11(-1)→01(+1)！',
      en: 'Compute two’s complement negation (-A) on a 2-bit signed number [A1, A0]: 00→00, 01→11, 10→10, 11→01!',
    },
    taskPrompt: {
      zh: '搭建 2 位补码取反器：输入 [A1, A0]，输出其 2 位补码相反数 [N1, N0]（仅需 1 颗门！）。',
      en: 'Build a 2-bit negator mapping [A1, A0] → [N1, N0] = -A in two’s complement (solvable with just 1 gate!).',
    },
    allowedDigital: ['xor', 'not', 'and', 'or', 'half_adder'],
    initialDigital: {
      components: [
        { id: 'inA1', type: 'in_bit', x: 4, y: 4, value: 0, locked: true, label: 'A1' },
        { id: 'inA0', type: 'in_bit', x: 4, y: 8, value: 1, locked: true, label: 'A0' },
        { id: 'outN1', type: 'out_bit', x: 20, y: 4, locked: true, label: 'N1' },
        { id: 'outN0', type: 'out_bit', x: 20, y: 8, locked: true, label: 'N0' },
      ],
      wires: [],
    },
    solutionDigital: {
      components: [
        { id: 'inA1', type: 'in_bit', x: 4, y: 4, value: 0, locked: true, label: 'A1' },
        { id: 'inA0', type: 'in_bit', x: 4, y: 8, value: 1, locked: true, label: 'A0' },
        { id: 'x1', type: 'xor', x: 12, y: 4 },
        { id: 'outN1', type: 'out_bit', x: 20, y: 4, locked: true, label: 'N1' },
        { id: 'outN0', type: 'out_bit', x: 20, y: 8, locked: true, label: 'N0' },
      ],
      wires: [
        { id: 'w1', fromComp: 'inA1', fromPin: 0, toComp: 'x1', toPin: 0 },
        { id: 'w2', fromComp: 'inA0', fromPin: 0, toComp: 'x1', toPin: 1 },
        { id: 'w3', fromComp: 'x1', fromPin: 2, toComp: 'outN1', toPin: 0 },
        { id: 'w4', fromComp: 'inA0', fromPin: 0, toComp: 'outN0', toPin: 0 },
      ],
    },
    objective: {
      kind: 'digital_truth_table',
      truthTable: [
        { inputs: { A1: 0, A0: 0 }, expected: { N1: 0, N0: 0 } },
        { inputs: { A1: 0, A0: 1 }, expected: { N1: 1, N0: 1 } },
        { inputs: { A1: 1, A0: 0 }, expected: { N1: 1, N0: 0 } },
        { inputs: { A1: 1, A0: 1 }, expected: { N1: 0, N0: 1 } },
      ],
    },
    hints: [
      {
        title: { zh: '第 1 级：补码速算法则', en: 'Hint 1: Two’s Complement Shortcut' },
        body: {
          zh: '二进制补码取反有个神奇规律：从右往左遇到第一个 1 之前（含该位）保持不变，其左边所有位全部翻转！所以 N0 = A0，N1 = A1 XOR A0！',
          en: 'Keep bits up to the rightmost 1 unchanged, and flip bits to its left: N0 = A0 and N1 = A1 XOR A0!',
        },
      },
      {
        title: { zh: '第 2 级：极简连线', en: 'Hint 2: Just 1 XOR Gate' },
        body: {
          zh: '把 A0 直接连到 N0；把 A1 和 A0 连入一颗 XOR 门输出到 N1！',
          en: 'Wire A0 directly to N0, and XOR(A1, A0) to N1.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Circuit' },
        body: { zh: '加载极简 1 门补码取反器。', en: 'Load the 1-gate two’s complement negator.' },
      },
    ],
    benchmarkCost: 5,
    benchmarkMetric: 4,
  },

  '4-10': {
    id: '4-10',
    code: '4-10',
    chapterId: 4,
    era: 'pcb',
    engine: 'digital',
    title: { zh: '可控加减法器切片 (Add/Sub)', en: 'Controlled Adder-Subtractor Slice' },
    subtitle: { zh: '一颗 XOR 门让加法器瞬间变身减法器！', en: 'One XOR Gate Turns Addition into Subtraction!' },
    conceptTag: { zh: '可控反相 · SUB=0→A+B · SUB=1→A+¬B+1', en: 'Adder/Subtractor · XOR Inversion' },
    storyBrief: {
      zh: '为什么 CPU 不需要单独造一套减法电路？因为把 B 先经过一颗受控 XOR(B, SUB) 门，再把 SUB 自己作为低位进位 Cin 送进全加器，SUB=1 时就自动算出 A - B！',
      en: 'CPUs reuse the adder for subtraction! Feed B XOR SUB and Cin = SUB into a Full Adder: SUB=0 computes A + B, while SUB=1 computes A + (!B) + 1 = A - B!',
    },
    taskPrompt: {
      zh: '组合 XOR、半加器（HA）与 OR 门：SUB=0 时算 A + B；SUB=1 时算 A + (¬B) + 1，输出 SUM 与 Cout！',
      en: 'Wire XOR(B, SUB) and Cin=SUB into a Full Adder (2 HA + OR) so SUB toggles between A+B and A-B!',
    },
    allowedDigital: ['xor', 'half_adder', 'or'],
    initialDigital: {
      components: [
        { id: 'inSub', type: 'in_bit', x: 3, y: 2, value: 1, locked: true, label: 'SUB' },
        { id: 'inA', type: 'in_bit', x: 3, y: 6, value: 1, locked: true, label: 'A' },
        { id: 'inB', type: 'in_bit', x: 3, y: 10, value: 1, locked: true, label: 'B' },
        { id: 'outS', type: 'out_bit', x: 21, y: 4, locked: true, label: 'SUM' },
        { id: 'outC', type: 'out_bit', x: 21, y: 9, locked: true, label: 'Cout' },
      ],
      wires: [],
    },
    solutionDigital: {
      components: [
        { id: 'inSub', type: 'in_bit', x: 3, y: 2, value: 1, locked: true, label: 'SUB' },
        { id: 'inA', type: 'in_bit', x: 3, y: 6, value: 1, locked: true, label: 'A' },
        { id: 'inB', type: 'in_bit', x: 3, y: 10, value: 1, locked: true, label: 'B' },
        { id: 'xB', type: 'xor', x: 8, y: 9 },
        { id: 'ha1', type: 'half_adder', x: 12, y: 6 },
        { id: 'ha2', type: 'half_adder', x: 16, y: 4 },
        { id: 'o1', type: 'or', x: 17, y: 9 },
        { id: 'outS', type: 'out_bit', x: 21, y: 4, locked: true, label: 'SUM' },
        { id: 'outC', type: 'out_bit', x: 21, y: 9, locked: true, label: 'Cout' },
      ],
      wires: [
        { id: 'w1', fromComp: 'inB', fromPin: 0, toComp: 'xB', toPin: 0 },
        { id: 'w2', fromComp: 'inSub', fromPin: 0, toComp: 'xB', toPin: 1 },
        { id: 'w3', fromComp: 'inA', fromPin: 0, toComp: 'ha1', toPin: 0 },
        { id: 'w4', fromComp: 'xB', fromPin: 2, toComp: 'ha1', toPin: 1 },
        { id: 'w5', fromComp: 'ha1', fromPin: 2, toComp: 'ha2', toPin: 0 },
        { id: 'w6', fromComp: 'inSub', fromPin: 0, toComp: 'ha2', toPin: 1 },
        { id: 'w7', fromComp: 'ha2', fromPin: 2, toComp: 'outS', toPin: 0 },
        { id: 'w8', fromComp: 'ha1', fromPin: 3, toComp: 'o1', toPin: 0 },
        { id: 'w9', fromComp: 'ha2', fromPin: 3, toComp: 'o1', toPin: 1 },
        { id: 'w10', fromComp: 'o1', fromPin: 2, toComp: 'outC', toPin: 0 },
      ],
    },
    objective: {
      kind: 'digital_truth_table',
      truthTable: [
        { inputs: { SUB: 0, A: 0, B: 0 }, expected: { SUM: 0, Cout: 0 } },
        { inputs: { SUB: 0, A: 0, B: 1 }, expected: { SUM: 1, Cout: 0 } },
        { inputs: { SUB: 0, A: 1, B: 0 }, expected: { SUM: 1, Cout: 0 } },
        { inputs: { SUB: 0, A: 1, B: 1 }, expected: { SUM: 0, Cout: 1 } },
        { inputs: { SUB: 1, A: 0, B: 0 }, expected: { SUM: 0, Cout: 1 } },
        { inputs: { SUB: 1, A: 0, B: 1 }, expected: { SUM: 1, Cout: 0 } },
        { inputs: { SUB: 1, A: 1, B: 0 }, expected: { SUM: 1, Cout: 1 } },
        { inputs: { SUB: 1, A: 1, B: 1 }, expected: { SUM: 0, Cout: 1 } },
      ],
    },
    hints: [
      {
        title: { zh: '第 1 级：可控反相器', en: 'Hint 1: Controlled Inverter' },
        body: {
          zh: 'XOR(B, SUB) 在 SUB=0 时输出 B，在 SUB=1 时输出 ¬B！再把 SUB 接到第二个半加器当 Cin（完成补码 +1）。',
          en: 'XOR(B, SUB) outputs B when SUB=0 and !B when SUB=1. Feed that and A into HA1, then add SUB as Cin in HA2!',
        },
      },
      {
        title: { zh: '第 2 级：合并进位', en: 'Hint 2: Combine Carries' },
        body: {
          zh: '和 4-09 全加器一样，用一颗 OR 门合并 HA1 与 HA2 的 CARRY 输出到 Cout！',
          en: 'OR both Half Adder CARRY pins together into Cout.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Circuit' },
        body: { zh: '加载可控加减法器切片电路。', en: 'Load the Adder-Subtractor reference circuit.' },
      },
    ],
    benchmarkCost: 22,
    benchmarkMetric: 17,
  },

  /* ======================= CHAPTER 5 EXPANSION (7/11) ======================= */
  '5-05': {
    id: '5-05',
    code: '5-05',
    chapterId: 5,
    era: 'pcb',
    engine: 'digital',
    title: { zh: '下降沿脉冲检测器', en: 'Falling-Edge Detector' },
    subtitle: { zh: '捕获按钮松开瞬间：仅在 1→0 跳变发射脉冲', en: 'Detect 1→0 Signal Release Transitions' },
    conceptTag: { zh: '下降沿 · NOT(IN) AND DELAY(IN)', en: 'Falling Edge · NOT(IN) & Prev' },
    storyBrief: {
      zh: '应急舱门需要在传感器由 1 跌落回 0 的瞬间触发锁定脉冲！把上一关的上升沿电路反过来思考即可！',
      en: 'Trigger a 1-tick lock pulse ONLY on the exact tick when IN drops from 1 back to 0.',
    },
    taskPrompt: {
      zh: '用 DELAY、NOT 与 AND 搭建下降沿检测器：仅当上一拍 IN=1 且当前拍 IN=0 时输出 OUT = 1！',
      en: 'Wire DELAY, NOT, and AND so OUT = 1 only when DELAY(IN)=1 and current IN=0.',
    },
    allowedDigital: ['delay', 'not', 'and'],
    initialDigital: {
      components: [
        { id: 'inSig', type: 'in_bit', x: 4, y: 6, value: 0, locked: true, label: 'IN' },
        { id: 'outQ', type: 'out_bit', x: 20, y: 6, locked: true, label: 'OUT' },
      ],
      wires: [],
    },
    solutionDigital: {
      components: [
        { id: 'inSig', type: 'in_bit', x: 4, y: 6, value: 0, locked: true, label: 'IN' },
        { id: 'n1', type: 'not', x: 10, y: 4 },
        { id: 'd1', type: 'delay', x: 10, y: 8 },
        { id: 'a1', type: 'and', x: 16, y: 6 },
        { id: 'outQ', type: 'out_bit', x: 20, y: 6, locked: true, label: 'OUT' },
      ],
      wires: [
        { id: 'w1', fromComp: 'inSig', fromPin: 0, toComp: 'n1', toPin: 0 },
        { id: 'w2', fromComp: 'inSig', fromPin: 0, toComp: 'd1', toPin: 0 },
        { id: 'w3', fromComp: 'n1', fromPin: 1, toComp: 'a1', toPin: 0 },
        { id: 'w4', fromComp: 'd1', fromPin: 1, toComp: 'a1', toPin: 1 },
        { id: 'w5', fromComp: 'a1', fromPin: 2, toComp: 'outQ', toPin: 0 },
      ],
    },
    objective: { kind: 'digital_falling_edge' },
    hints: [
      {
        title: { zh: '第 1 级：1→0 条件', en: 'Hint 1: 1→0 Condition' },
        body: {
          zh: '“刚从 1 变成 0” = “现在是 0（NOT(IN)）” 且 “上一拍是 1（DELAY(IN)）”！',
          en: 'Falling edge equals NOT(IN) AND DELAY(IN).',
        },
      },
      {
        title: { zh: '第 2 级：三元件接法', en: 'Hint 2: 3 Parts' },
        body: {
          zh: 'IN→NOT→AND(in0)，IN→DELAY→AND(in1)，AND→OUT。',
          en: 'Wire IN→NOT→AND(in0), IN→DELAY→AND(in1), and AND→OUT.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Circuit' },
        body: { zh: '加载下降沿脉冲检测器电路。', en: 'Load the Falling-Edge Detector reference circuit.' },
      },
    ],
    benchmarkCost: 9,
    benchmarkMetric: 4,
  },

  '5-06': {
    id: '5-06',
    code: '5-06',
    chapterId: 5,
    era: 'pcb',
    engine: 'digital',
    title: { zh: '双边沿变化检测器', en: 'Dual-Edge Change Detector' },
    subtitle: { zh: '一颗 XOR + 一颗 DELAY 捕获任意电平跳变！', en: 'Detect Any State Change (0→1 or 1→0) with XOR' },
    conceptTag: { zh: '变化检测 · IN XOR DELAY(IN)', en: 'Change Detector · IN ⊕ Prev' },
    storyBrief: {
      zh: '无论是 0 变 1 还是 1 变 0，只要传感器状态与上一拍不同，就需要立刻唤醒休眠中的主控芯片！',
      en: 'Wake the processor whenever IN changes from its previous tick—whether rising (0→1) or falling (1→0)!',
    },
    taskPrompt: {
      zh: '用 DELAY 和 XOR 门搭建双边沿检测器：每当本拍 IN 与上一拍不同时输出 OUT = 1！',
      en: 'Wire DELAY and XOR so OUT = 1 whenever current IN differs from DELAY(IN).',
    },
    allowedDigital: ['delay', 'xor'],
    initialDigital: {
      components: [
        { id: 'inSig', type: 'in_bit', x: 4, y: 6, value: 0, locked: true, label: 'IN' },
        { id: 'outQ', type: 'out_bit', x: 20, y: 6, locked: true, label: 'OUT' },
      ],
      wires: [],
    },
    solutionDigital: {
      components: [
        { id: 'inSig', type: 'in_bit', x: 4, y: 6, value: 0, locked: true, label: 'IN' },
        { id: 'd1', type: 'delay', x: 10, y: 8 },
        { id: 'x1', type: 'xor', x: 15, y: 6 },
        { id: 'outQ', type: 'out_bit', x: 20, y: 6, locked: true, label: 'OUT' },
      ],
      wires: [
        { id: 'w1', fromComp: 'inSig', fromPin: 0, toComp: 'x1', toPin: 0 },
        { id: 'w2', fromComp: 'inSig', fromPin: 0, toComp: 'd1', toPin: 0 },
        { id: 'w3', fromComp: 'd1', fromPin: 1, toComp: 'x1', toPin: 1 },
        { id: 'w4', fromComp: 'x1', fromPin: 2, toComp: 'outQ', toPin: 0 },
      ],
    },
    objective: { kind: 'digital_both_edges' },
    hints: [
      {
        title: { zh: '第 1 级：异或即“不等”', en: 'Hint 1: XOR Means Different' },
        body: {
          zh: 'XOR 在两输入不同时输出 1！直接把当前 IN 和上一拍 DELAY(IN) 送进 XOR 即可！',
          en: 'Feed current IN and DELAY(IN) straight into an XOR gate.',
        },
      },
      {
        title: { zh: '第 2 级：仅需 2 个元件', en: 'Hint 2: Only 2 Parts' },
        body: {
          zh: 'IN 一路直连 XOR，另一路经 DELAY 连入 XOR，输出接 OUT。',
          en: 'Wire IN directly and through DELAY into XOR → OUT.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Circuit' },
        body: { zh: '加载双边沿变化检测器电路。', en: 'Load the Dual-Edge Detector reference circuit.' },
      },
    ],
    benchmarkCost: 9,
    benchmarkMetric: 4,
  },

  '5-11': {
    id: '5-11',
    code: '5-11',
    chapterId: 5,
    era: 'pcb',
    engine: 'digital',
    isBoss: true,
    title: { zh: '2位二进制递增计数器', en: '2-Bit Binary Up-Counter' },
    subtitle: { zh: '第五篇里程碑：真正的 CPU 程序计数器（PC）原型！', en: 'Ch. 5 Milestone: True Program Counter (PC) Core!' },
    conceptTag: { zh: '同步二进制计数 · 00→01→10→11→00', en: '2-Bit Synchronous Counter · PC Seed' },
    storyBrief: {
      zh: 'CPU 每执行完一条指令，程序计数器（PC）就会自动加 1：0 → 1 → 2 → 3 → 0 循环推进！用两颗延迟线打造你的第一台多位二进制计数器！',
      en: 'A CPU Program Counter automatically increments 0 → 1 → 2 → 3 → 0 every clock tick! Build a 2-bit synchronous counter using 2 Delay Lines.',
    },
    taskPrompt: {
      zh: '使用 DELAY、NOT 与 XOR 搭建 2 位计数器，让 [C1, C0] 在时钟步进下精准输出 00 → 01 → 10 → 11 → 00！',
      en: 'Wire DELAY, NOT, and XOR so [C1, C0] counts cleanly 00 → 01 → 10 → 11 → 00 on consecutive clock ticks!',
    },
    allowedDigital: ['delay', 'not', 'xor', 'half_adder'],
    initialDigital: {
      components: [
        { id: 'outC1', type: 'out_bit', x: 20, y: 4, locked: true, label: 'C1' },
        { id: 'outC0', type: 'out_bit', x: 20, y: 9, locked: true, label: 'C0' },
      ],
      wires: [],
    },
    solutionDigital: {
      components: [
        { id: 'x1', type: 'xor', x: 8, y: 4 },
        { id: 'd1', type: 'delay', x: 14, y: 4 },
        { id: 'n0', type: 'not', x: 8, y: 9 },
        { id: 'd0', type: 'delay', x: 14, y: 9 },
        { id: 'outC1', type: 'out_bit', x: 20, y: 4, locked: true, label: 'C1' },
        { id: 'outC0', type: 'out_bit', x: 20, y: 9, locked: true, label: 'C0' },
      ],
      wires: [
        // C0 toggles every tick: d0 -> n0 -> d0
        { id: 'w1', fromComp: 'd0', fromPin: 1, toComp: 'outC0', toPin: 0 },
        { id: 'w2', fromComp: 'd0', fromPin: 1, toComp: 'n0', toPin: 0 },
        { id: 'w3', fromComp: 'n0', fromPin: 1, toComp: 'd0', toPin: 0 },
        // C1 toggles when C0 == 1: d1_next = d1 XOR d0
        { id: 'w4', fromComp: 'd1', fromPin: 1, toComp: 'outC1', toPin: 0 },
        { id: 'w5', fromComp: 'd1', fromPin: 1, toComp: 'x1', toPin: 0 },
        { id: 'w6', fromComp: 'd0', fromPin: 1, toComp: 'x1', toPin: 1 },
        { id: 'w7', fromComp: 'x1', fromPin: 2, toComp: 'd1', toPin: 0 },
      ],
    },
    objective: { kind: 'digital_counter_2bit' },
    hints: [
      {
        title: { zh: '第 1 级：二进制进位规律', en: 'Hint 1: Binary Increment Rule' },
        body: {
          zh: '最低位 C0 每拍必翻转（C0_next = NOT C0）；高位 C1 只在 C0=1 产生进位时才翻转（C1_next = C1 XOR C0）！',
          en: 'Low bit C0 flips every tick (NOT C0); high bit C1 flips whenever C0=1 (C1 XOR C0)!',
        },
      },
      {
        title: { zh: '第 2 级：4 元件优雅结构', en: 'Hint 2: 4-Part Structure' },
        body: {
          zh: '下路：D0(Q)→C0 且 D0(Q)→NOT→D0(D)；上路：D1(Q)→C1，XOR(D1.Q, D0.Q)→D1(D)！',
          en: 'Bottom: D0(Q)→C0 & NOT→D0(D). Top: D1(Q)→C1 & XOR(D1.Q, D0.Q)→D1(D).',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Circuit' },
        body: { zh: '加载 2 位二进制递增计数器，点击顶部“单步时钟”观看 00→01→10→11！', en: 'Load the 2-bit binary counter reference circuit.' },
      },
    ],
    benchmarkCost: 15,
    benchmarkMetric: 0,
  },

  /* ======================= CHAPTER 6 EXPANSION (6 Hardware Modules) ======================= */
  '6-05': {
    id: '6-05',
    code: '6-05',
    chapterId: 6,
    era: 'pcb',
    engine: 'digital',
    title: { zh: 'ARC-8 条件跳转判定单元', en: 'ARC-8 Branch Condition Unit' },
    subtitle: { zh: '用条件码控制 PC 跳转：JEQ / JNE / JLT / JGE 的硬件大脑', en: 'Hardware Control Behind JEQ / JLT / JGE' },
    conceptTag: { zh: '分支控制 · SEL=0→JEQ(ZERO) · SEL=1→JLT(NEG)', en: 'Branch Unit · Flag Dispatch' },
    storyBrief: {
      zh: 'ARC-8 执行条件跳转时，硬件根据指令位选择检查哪个标志位：当 INV=0、SEL=0 时判等（ZERO），当 SEL=1 时判负（NEG）；而 INV=1 可将条件取反变身 JNE 与 JGE！',
      en: 'Wire the branch controller of ARC-8! SEL picks ZERO (0) or NEG (1) via a MUX, and INV XORs the result to support JEQ, JNE, JLT, and JGE!',
    },
    taskPrompt: {
      zh: '用 1 颗 MUX 和 1 颗 XOR 门搭建分支判定器：先按 SEL 选出 ZERO(0) 或 NEG(1)，再与 INV 做 XOR 输出 JUMP！',
      en: 'Use 1 MUX and 1 XOR gate: select ZERO (SEL=0) or NEG (SEL=1), then XOR with INV to drive JUMP!',
    },
    allowedDigital: ['mux', 'xor', 'not', 'and', 'or'],
    initialDigital: {
      components: [
        { id: 'inSel', type: 'in_bit', x: 3, y: 2, value: 0, locked: true, label: 'SEL' },
        { id: 'inInv', type: 'in_bit', x: 3, y: 5, value: 0, locked: true, label: 'INV' },
        { id: 'inZero', type: 'in_bit', x: 3, y: 8, value: 1, locked: true, label: 'ZERO' },
        { id: 'inNeg', type: 'in_bit', x: 3, y: 11, value: 0, locked: true, label: 'NEG' },
        { id: 'outJmp', type: 'out_bit', x: 20, y: 6, locked: true, label: 'JUMP' },
      ],
      wires: [],
    },
    solutionDigital: {
      components: [
        { id: 'inSel', type: 'in_bit', x: 3, y: 2, value: 0, locked: true, label: 'SEL' },
        { id: 'inInv', type: 'in_bit', x: 3, y: 5, value: 0, locked: true, label: 'INV' },
        { id: 'inZero', type: 'in_bit', x: 3, y: 8, value: 1, locked: true, label: 'ZERO' },
        { id: 'inNeg', type: 'in_bit', x: 3, y: 11, value: 0, locked: true, label: 'NEG' },
        { id: 'm1', type: 'mux', x: 10, y: 8 },
        { id: 'x1', type: 'xor', x: 15, y: 6 },
        { id: 'outJmp', type: 'out_bit', x: 20, y: 6, locked: true, label: 'JUMP' },
      ],
      wires: [
        { id: 'w1', fromComp: 'inSel', fromPin: 0, toComp: 'm1', toPin: 0 },
        { id: 'w2', fromComp: 'inZero', fromPin: 0, toComp: 'm1', toPin: 1 },
        { id: 'w3', fromComp: 'inNeg', fromPin: 0, toComp: 'm1', toPin: 2 },
        { id: 'w4', fromComp: 'inInv', fromPin: 0, toComp: 'x1', toPin: 0 },
        { id: 'w5', fromComp: 'm1', fromPin: 3, toComp: 'x1', toPin: 1 },
        { id: 'w6', fromComp: 'x1', fromPin: 2, toComp: 'outJmp', toPin: 0 },
      ],
    },
    objective: {
      kind: 'digital_truth_table',
      truthTable: [
        { inputs: { SEL: 0, INV: 0, ZERO: 0, NEG: 1 }, expected: { JUMP: 0 } },
        { inputs: { SEL: 0, INV: 0, ZERO: 1, NEG: 0 }, expected: { JUMP: 1 } },
        { inputs: { SEL: 0, INV: 1, ZERO: 0, NEG: 0 }, expected: { JUMP: 1 } },
        { inputs: { SEL: 0, INV: 1, ZERO: 1, NEG: 0 }, expected: { JUMP: 0 } },
        { inputs: { SEL: 1, INV: 0, ZERO: 1, NEG: 0 }, expected: { JUMP: 0 } },
        { inputs: { SEL: 1, INV: 0, ZERO: 0, NEG: 1 }, expected: { JUMP: 1 } },
        { inputs: { SEL: 1, INV: 1, ZERO: 0, NEG: 0 }, expected: { JUMP: 1 } },
        { inputs: { SEL: 1, INV: 1, ZERO: 0, NEG: 1 }, expected: { JUMP: 0 } },
      ],
    },
    hints: [
      {
        title: { zh: '第 1 级：两步合成四大跳转', en: 'Hint 1: 4 Jumps in 2 Parts' },
        body: {
          zh: '第一步用 MUX（SEL 控制）在 D0=ZERO 和 D1=NEG 之间二选一；第二步把结果与 INV 送入 XOR，瞬间解锁 JEQ/JNE/JLT/JGE！',
          en: 'Pick ZERO (D0) or NEG (D1) with a MUX controlled by SEL, then XOR the MUX output with INV!',
        },
      },
      {
        title: { zh: '第 2 级：6 根连线', en: 'Hint 2: 6 Wires' },
        body: {
          zh: 'SEL→MUX(SEL)，ZERO→MUX(D0)，NEG→MUX(D1)，MUX(Q)与INV→XOR→JUMP。',
          en: 'Wire SEL→MUX(SEL), ZERO→MUX(D0), NEG→MUX(D1), and (MUX.Q, INV)→XOR→JUMP.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Circuit' },
        body: { zh: '加载 ARC-8 条件跳转判定单元。', en: 'Load the Branch Condition Unit circuit.' },
      },
    ],
    benchmarkCost: 11,
    benchmarkMetric: 8,
  },

  '6-06': {
    id: '6-06',
    code: '6-06',
    chapterId: 6,
    era: 'pcb',
    engine: 'digital',
    title: { zh: 'ARC-8 四选一寄存器总线 (4-to-1 MUX)', en: 'ARC-8 4-to-1 Register Bus MUX' },
    subtitle: { zh: 'MOV 指令的数据高速公路：按 2 位地址挑选 R0–R3', en: 'MOV Instruction Highway: Select R0–R3 via [S1, S0]' },
    conceptTag: { zh: '4:1 多路复用 · 二叉树级联 3 × MUX', en: '4-to-1 MUX Tree · Register Read Port' },
    storyBrief: {
      zh: '执行 `MOV Rx, OUT` 时，CPU 如何从多个寄存器中精准挑出第 Rx 路送上总线？用 3 颗 2:1 MUX 搭成二叉树，即可用 2 位地址 [S1, S0] 在 D0～D3 中任选一路！',
      en: 'Build a 4-to-1 Register Bus Selector using three 2:1 MUX blocks so address [S1, S0] routes D0 (00), D1 (01), D2 (10), or D3 (11) to BUS!',
    },
    taskPrompt: {
      zh: '级联 3 颗 MUX 构成 4 选 1 数据选择器：[S1, S0] = 00→D0，01→D1，10→D2，11→D3 输出到 BUS！',
      en: 'Cascade 3 MUX gates into a 4-to-1 selector routing D0/D1/D2/D3 to BUS according to [S1, S0].',
    },
    allowedDigital: ['mux'],
    initialDigital: {
      components: [
        { id: 'inS1', type: 'in_bit', x: 3, y: 1, value: 0, locked: true, label: 'S1' },
        { id: 'inS0', type: 'in_bit', x: 3, y: 3, value: 1, locked: true, label: 'S0' },
        { id: 'inD0', type: 'in_bit', x: 3, y: 5, value: 0, locked: true, label: 'D0' },
        { id: 'inD1', type: 'in_bit', x: 3, y: 7, value: 1, locked: true, label: 'D1' },
        { id: 'inD2', type: 'in_bit', x: 3, y: 9, value: 0, locked: true, label: 'D2' },
        { id: 'inD3', type: 'in_bit', x: 3, y: 11, value: 0, locked: true, label: 'D3' },
        { id: 'outBus', type: 'out_bit', x: 21, y: 7, locked: true, label: 'BUS' },
      ],
      wires: [],
    },
    solutionDigital: {
      components: [
        { id: 'inS1', type: 'in_bit', x: 3, y: 1, value: 0, locked: true, label: 'S1' },
        { id: 'inS0', type: 'in_bit', x: 3, y: 3, value: 1, locked: true, label: 'S0' },
        { id: 'inD0', type: 'in_bit', x: 3, y: 5, value: 0, locked: true, label: 'D0' },
        { id: 'inD1', type: 'in_bit', x: 3, y: 7, value: 1, locked: true, label: 'D1' },
        { id: 'inD2', type: 'in_bit', x: 3, y: 9, value: 0, locked: true, label: 'D2' },
        { id: 'inD3', type: 'in_bit', x: 3, y: 11, value: 0, locked: true, label: 'D3' },
        { id: 'mLo', type: 'mux', x: 10, y: 5 },
        { id: 'mHi', type: 'mux', x: 10, y: 10 },
        { id: 'mTop', type: 'mux', x: 16, y: 7 },
        { id: 'outBus', type: 'out_bit', x: 21, y: 7, locked: true, label: 'BUS' },
      ],
      wires: [
        { id: 'w1', fromComp: 'inS0', fromPin: 0, toComp: 'mLo', toPin: 0 },
        { id: 'w2', fromComp: 'inD0', fromPin: 0, toComp: 'mLo', toPin: 1 },
        { id: 'w3', fromComp: 'inD1', fromPin: 0, toComp: 'mLo', toPin: 2 },
        { id: 'w4', fromComp: 'inS0', fromPin: 0, toComp: 'mHi', toPin: 0 },
        { id: 'w5', fromComp: 'inD2', fromPin: 0, toComp: 'mHi', toPin: 1 },
        { id: 'w6', fromComp: 'inD3', fromPin: 0, toComp: 'mHi', toPin: 2 },
        { id: 'w7', fromComp: 'inS1', fromPin: 0, toComp: 'mTop', toPin: 0 },
        { id: 'w8', fromComp: 'mLo', fromPin: 3, toComp: 'mTop', toPin: 1 },
        { id: 'w9', fromComp: 'mHi', fromPin: 3, toComp: 'mTop', toPin: 2 },
        { id: 'w10', fromComp: 'mTop', fromPin: 3, toComp: 'outBus', toPin: 0 },
      ],
    },
    objective: {
      kind: 'digital_truth_table',
      truthTable: [
        { inputs: { S1: 0, S0: 0, D0: 1, D1: 0, D2: 0, D3: 0 }, expected: { BUS: 1 } },
        { inputs: { S1: 0, S0: 0, D0: 0, D1: 1, D2: 1, D3: 1 }, expected: { BUS: 0 } },
        { inputs: { S1: 0, S0: 1, D0: 0, D1: 1, D2: 0, D3: 0 }, expected: { BUS: 1 } },
        { inputs: { S1: 0, S0: 1, D0: 1, D1: 0, D2: 1, D3: 1 }, expected: { BUS: 0 } },
        { inputs: { S1: 1, S0: 0, D0: 0, D1: 0, D2: 1, D3: 0 }, expected: { BUS: 1 } },
        { inputs: { S1: 1, S0: 0, D0: 1, D1: 1, D2: 0, D3: 1 }, expected: { BUS: 0 } },
        { inputs: { S1: 1, S0: 1, D0: 0, D1: 0, D2: 0, D3: 1 }, expected: { BUS: 1 } },
        { inputs: { S1: 1, S0: 1, D0: 1, D1: 1, D2: 1, D3: 0 }, expected: { BUS: 0 } },
      ],
    },
    hints: [
      {
        title: { zh: '第 1 级：两层淘汰赛', en: 'Hint 1: Two-Round Bracket' },
        body: {
          zh: '第一层用 S0 控制两颗 MUX，分别在 (D0, D1) 和 (D2, D3) 中各选胜者；第二层用 S1 控制第三颗 MUX 决出最终冠军！',
          en: 'Round 1 uses S0 on two MUXes for (D0,D1) and (D2,D3); Round 2 uses S1 on a third MUX to pick the winner!',
        },
      },
      {
        title: { zh: '第 2 级：注意高低位顺序', en: 'Hint 2: S0 First, S1 Second' },
        body: {
          zh: 'S0 接左侧两颗 MUX 的 SEL；S1 接右侧汇总 MUX 的 SEL，输出连向 BUS。',
          en: 'Connect S0 to both stage-1 MUXes and S1 to the stage-2 MUX → BUS.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Circuit' },
        body: { zh: '加载 ARC-8 4-to-1 寄存器总线选择器。', en: 'Load the 4-to-1 MUX tree reference circuit.' },
      },
    ],
    benchmarkCost: 18,
    benchmarkMetric: 8,
  },

  /* ======================= CHAPTER 9: DATA STRUCTURES & ALGORITHMS ======================= */
  '9-01': {
    id: '9-01',
    code: '9-01',
    chapterId: 9,
    era: 'pcb',
    engine: 'assembly',
    title: { zh: '有符号绝对值 |x|', en: 'Signed Absolute Value |x|' },
    subtitle: { zh: '8 位补码实战：用 0 - x 将负数翻转为正数', en: '8-Bit Two’s Complement: Negate Negative Inputs via 0 - x' },
    conceptTag: { zh: '有符号补码 · JGE · 0 - x 取反', en: 'Signed Arithmetic · abs(x)' },
    storyBrief: {
      zh: '姿态陀螺仪发回的 8 位偏航角是有符号补码（例如 251 代表 -5°，246 代表 -10°）。写出高效程序计算偏航角的绝对值 |x|！',
      en: 'Gyroscope readings arrive as signed 8-bit numbers (e.g., 251 = -5, 246 = -10). Output the absolute magnitude |x|!',
    },
    taskPrompt: {
      zh: '从 IN 读取一个 8 位有符号整数 x：若 x ≥ 0 直接输出；若 x < 0 则计算 0 - x 后输出到 OUT！',
      en: 'Read signed 8-bit x from IN: output x directly if x ≥ 0, or compute 0 - x if x < 0.',
    },
    starterAssembly: `; 有符号绝对值：计算 |x|
; 提示：ARC-8 的 JGE 判断 R3 的有符号值 >= 0（0..127）
MOV IN, R3
JGE out_val       ; 非负数直接输出
; TODO: 对负数 R3 计算 0 - R3 存入 R3
out_val:
MOV R3, OUT`,
    solutionAssembly: `; 有符号绝对值参考解法
MOV IN, R3
JGE out_val       ; 非负数直接输出
MOV R3, R2        ; R2 = x
IMM 0
MOV R0, R1        ; R1 = 0
SUB               ; R3 = (0 - x) & 0xff = |x|
out_val:
MOV R3, OUT`,
    objective: {
      kind: 'assembly_io',
      ioTests: [
        { inputs: [5], expectedOutputs: [5] },
        { inputs: [0], expectedOutputs: [0] },
        { inputs: [251], expectedOutputs: [5] }, // -5
        { inputs: [246], expectedOutputs: [10] }, // -10
        { inputs: [200], expectedOutputs: [56] }, // -56
      ],
    },
    hints: [
      {
        title: { zh: '第 1 级：补码相反数', en: 'Hint 1: Negation via Zero' },
        body: {
          zh: '在 8 位模 256 运算中，(0 - 251) & 0xff = 5！只要把 0 放进 R1、x 放进 R2 再执行 SUB 即可！',
          en: 'In 8-bit wrap-around arithmetic, (0 - x) & 0xff gives the exact magnitude of any negative number!',
        },
      },
      {
        title: { zh: '第 2 级：4 行补全', en: 'Hint 2: 4 Lines' },
        body: {
          zh: '在 JGE out_val 下方写：MOV R3, R2 / IMM 0 / MOV R0, R1 / SUB。',
          en: 'Add: MOV R3, R2, IMM 0, MOV R0, R1, SUB.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Code' },
        body: { zh: '加载 8 指令绝对值参考汇编。', en: 'Load the abs(x) reference assembly.' },
      },
    ],
    benchmarkCost: 8,
    benchmarkMetric: 32,
  },

  '9-02': {
    id: '9-02',
    code: '9-02',
    chapterId: 9,
    era: 'pcb',
    engine: 'assembly',
    title: { zh: '取模余数器 (A mod B)', en: 'Modulo Remainder (A % B)' },
    subtitle: { zh: '哈希与循环缓冲区的核心算子', en: 'Core Operator of Hashing & Ring Buffers' },
    conceptTag: { zh: '取模运算 · 循环减法 · 边界停止', en: 'Modulo · Repeated Subtraction' },
    storyBrief: {
      zh: '环形日志缓冲区需要将偏移量 A 对缓冲大小 B 取余（A mod B）。不断从 A 中减去 B，直到不够减为止，剩下的正是余数！',
      en: 'Compute A mod B for the ship’s ring buffer! Subtract B from A in a loop until A < B, then output the remainder A.',
    },
    taskPrompt: {
      zh: '从 IN 读取非负整数 A 和正整数 B，计算余数 A % B 并写入 OUT。',
      en: 'Read A and B (B > 0) from IN and output the remainder A % B to OUT.',
    },
    starterAssembly: `; 取模运算：计算 A % B
MOV IN, R4        ; R4 = A
MOV IN, R2        ; R2 = B
loop:
  MOV R4, R1
  SUB             ; R3 = A - B
  ; TODO: 若 A < B (JLT done) 则退出；否则更新 R4 = R3 并跳回 loop
done:
  MOV R4, OUT`,
    solutionAssembly: `; 取模运算参考解法
MOV IN, R4        ; R4 = A
MOV IN, R2        ; R2 = B
loop:
  MOV R4, R1
  SUB             ; R3 = A - B
  JLT done        ; 若 R3 < 0 说明 A < B，R4 即为余数
  MOV R3, R4      ; A = A - B
  JMP loop
done:
  MOV R4, OUT`,
    objective: {
      kind: 'assembly_io',
      ioTests: [
        { inputs: [17, 5], expectedOutputs: [2] },
        { inputs: [24, 6], expectedOutputs: [0] },
        { inputs: [4, 7], expectedOutputs: [4] },
        { inputs: [35, 8], expectedOutputs: [3] },
      ],
    },
    hints: [
      {
        title: { zh: '第 1 级：何时停止减法', en: 'Hint 1: Loop Termination' },
        body: {
          zh: '当 SUB 算出的 R3 = A - B < 0 时（JLT done），说明 R4 里剩下的数已经严格小于 B，直接输出 R4！',
          en: 'When SUB produces R3 < 0 (JLT done), R4 holds the exact remainder < B!',
        },
      },
      {
        title: { zh: '第 2 级：3 行补齐', en: 'Hint 2: 3 Lines' },
        body: {
          zh: '填入 JLT done / MOV R3, R4 / JMP loop 即可！',
          en: 'Add JLT done, MOV R3, R4, and JMP loop.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Code' },
        body: { zh: '加载 10 指令取模参考汇编。', en: 'Load the modulo reference assembly.' },
      },
    ],
    benchmarkCost: 10,
    benchmarkMetric: 90,
  },

  '9-03': {
    id: '9-03',
    code: '9-03',
    chapterId: 9,
    era: 'pcb',
    engine: 'assembly',
    title: { zh: '位权生成器 (2 的 N 次幂)', en: 'Power of Two (2^N)' },
    subtitle: { zh: '用左移循环生成动态位掩码 1 << N', en: 'Generate Dynamic Bitmasks (1 << N) with SHL' },
    conceptTag: { zh: '左移幂运算 · SHL 循环 · 动态掩码', en: 'Bit-Shift Exponentiation · 1 << N' },
    storyBrief: {
      zh: '要精准点亮 8 位状态寄存器的第 N 号指示灯（0 ≤ N ≤ 7），需要先算出对应的二进制位权 2^N = 1 << N！',
      en: 'To activate bit N (0..7) of a hardware control register, compute its bitmask 2^N = 1 << N by shifting 1 left N times!',
    },
    taskPrompt: {
      zh: '从 IN 读取整数 N（0～7），计算 2^N 并输出到 OUT（例如 0→1，3→8，7→128）。',
      en: 'Read N (0..7) from IN and output 2^N to OUT (e.g., 0→1, 3→8, 7→128).',
    },
    starterAssembly: `; 位权生成器：计算 2^N (1 << N)
MOV IN, R5        ; R5 = 剩余移位次数 N
IMM 1
MOV R0, R4        ; R4 = 结果 acc = 1
loop:
  MOV R5, R3
  JEQ done        ; N == 0 -> 输出 acc
  ; TODO: 将 R4 左移 1 位 (SHL)，将 R5 减 1，然后 JMP loop
done:
  MOV R4, OUT`,
    solutionAssembly: `; 位权生成器参考解法
MOV IN, R5        ; R5 = N
IMM 1
MOV R0, R4        ; R4 = 1
loop:
  MOV R5, R3
  JEQ done        ; N == 0 -> 结束
  MOV R4, R1
  SHL             ; R3 = R4 << 1
  MOV R3, R4
  MOV R5, R1
  IMM 1
  MOV R0, R2
  SUB             ; N = N - 1
  MOV R3, R5
  JMP loop
done:
  MOV R4, OUT`,
    objective: {
      kind: 'assembly_io',
      ioTests: [
        { inputs: [0], expectedOutputs: [1] },
        { inputs: [3], expectedOutputs: [8] },
        { inputs: [5], expectedOutputs: [32] },
        { inputs: [7], expectedOutputs: [128] },
      ],
    },
    hints: [
      {
        title: { zh: '第 1 级：左移即乘 2', en: 'Hint 1: Shift Left = ×2' },
        body: {
          zh: '把 R4 拷入 R1，执行 SHL 后存回 R4，即可实现乘以 2；再把计数器 R5 减 1，循环直到 R5 归零！',
          en: 'Move R4 to R1, run SHL, store R3 back to R4; then decrement R5 by 1 and jump back to loop.',
        },
      },
      {
        title: { zh: '第 2 级：循环体指令', en: 'Hint 2: Loop Body' },
        body: {
          zh: 'MOV R4, R1 / SHL / MOV R3, R4 / MOV R5, R1 / IMM 1 / MOV R0, R2 / SUB / MOV R3, R5 / JMP loop。',
          en: 'Use MOV R4,R1 / SHL / MOV R3,R4 / MOV R5,R1 / IMM 1 / MOV R0,R2 / SUB / MOV R3,R5 / JMP loop.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Code' },
        body: { zh: '加载 2^N 位权生成器参考代码。', en: 'Load the 2^N power generator solution.' },
      },
    ],
    benchmarkCost: 17,
    benchmarkMetric: 210,
  },

  '9-04': {
    id: '9-04',
    code: '9-04',
    chapterId: 9,
    era: 'pcb',
    engine: 'assembly',
    title: { zh: '数列最大值流 (Stream Max)', en: 'Streaming Maximum of N' },
    subtitle: { zh: '数组遍历算法：在任意长度数据流中找出峰值', en: 'Array Traversal: Track Running Peak Over N Inputs' },
    conceptTag: { zh: '流式算法 · 计数循环 · 动态峰值更新', en: 'Streaming Max · Counted Loop' },
    storyBrief: {
      zh: '雷达会先发送本次扫描的样本数量 N（N ≥ 1），随后连续发来 N 个信号强度值。用流式遍历找出整批数据的最大值！',
      en: 'Radar first sends sample count N (N ≥ 1), followed by N readings. Track and output the maximum value across the stream!',
    },
    taskPrompt: {
      zh: '先读取数量 N，再依次读取 N 个整数，输出这 N 个数中的最大值到 OUT！',
      en: 'Read N, then read N integers from IN and output the single maximum value to OUT.',
    },
    starterAssembly: `; 数列最大值流：输入 N 及后续 N 个数，输出最大值
MOV IN, R5        ; R5 = 样本数 N
MOV IN, R4        ; R4 = 当前最大值 best = 第 1 个数
loop:
  MOV R5, R1
  IMM 1
  MOV R0, R2
  SUB             ; R3 = 剩余个数 - 1
  JEQ done        ; 全部读完！
  MOV R3, R5
  ; TODO: 读取下一个数到 R1，与 R4 (best) 比较，若更大则更新 R4，再 JMP loop
done:
  MOV R4, OUT`,
    solutionAssembly: `; 数列最大值流参考解法
MOV IN, R5        ; R5 = N
MOV IN, R4        ; R4 = best (首元素)
loop:
  MOV R5, R1
  IMM 1
  MOV R0, R2
  SUB             ; R3 = N - 1
  JEQ done        ; 所有 N 个数已处理完毕
  MOV R3, R5      ; 更新剩余计数
  MOV IN, R1      ; 读取下一个数 cur
  MOV R4, R2      ; R2 = best
  SUB             ; R3 = cur - best
  JLE loop        ; 若 cur <= best 则保持原值
  MOV R1, R4      ; 发现更大值！更新 best = cur
  JMP loop
done:
  MOV R4, OUT`,
    objective: {
      kind: 'assembly_io',
      ioTests: [
        { inputs: [4, 12, 45, 7, 33], expectedOutputs: [45] },
        { inputs: [3, 99, 10, 50], expectedOutputs: [99] },
        { inputs: [5, 1, 2, 3, 4, 5], expectedOutputs: [5] },
        { inputs: [1, 42], expectedOutputs: [42] },
      ],
    },
    hints: [
      {
        title: { zh: '第 1 级：首元素初始化', en: 'Hint 1: Seed with First Value' },
        body: {
          zh: '先把第 1 个数直接当作当前最大值 best，接下来只需再循环 N-1 次逐个打擂台！',
          en: 'Initialize best = first element, then compare the remaining N-1 elements one by one.',
        },
      },
      {
        title: { zh: '第 2 级：擂台比较代码', en: 'Hint 2: Compare & Update' },
        body: {
          zh: 'MOV IN, R1 / MOV R4, R2 / SUB / JLE loop / MOV R1, R4 / JMP loop。',
          en: 'Write: MOV IN, R1, MOV R4, R2, SUB, JLE loop, MOV R1, R4, JMP loop.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Code' },
        body: { zh: '加载流式最大值算法参考代码。', en: 'Load the Streaming Max reference solution.' },
      },
    ],
    benchmarkCost: 17,
    benchmarkMetric: 190,
  },

  '9-05': {
    id: '9-05',
    code: '9-05',
    chapterId: 9,
    era: 'pcb',
    engine: 'assembly',
    title: { zh: '双数升序排序器 (Sort Pair)', en: 'Ascending Pair Sorter (Min, Max)' },
    subtitle: { zh: '排序网络最小原子：比较并按升序输出 (min, max)', en: 'Atomic Compare-Swap: Output (min, max)' },
    conceptTag: { zh: '比较交换 · Compare-Swap · 排序基础', en: 'Compare-Swap · Sorting Primitive' },
    storyBrief: {
      zh: '所有排序算法（冒泡、归并、双调排序网络）的最基本原子操作都是“比较并交换”（Compare-Swap）！读取两个数 A 和 B，按从小到大依次输出！',
      en: 'Every sorting algorithm is built from Compare-Swap! Read two numbers A and B, and output them in ascending order: min first, then max!',
    },
    taskPrompt: {
      zh: '从 IN 读取两个整数 A 和 B，先输出较小值 min(A, B)，再输出较大值 max(A, B) 到 OUT！',
      en: 'Read A and B from IN, then output min(A, B) followed by max(A, B) to OUT.',
    },
    starterAssembly: `; 双数升序排序：先输出 min(A, B)，再输出 max(A, B)
MOV IN, R1        ; A
MOV IN, R2        ; B
SUB               ; R3 = A - B
; TODO: 若 A > B (JGT swap) 则先输出 B 再输出 A；否则先输出 A 再输出 B
`,
    solutionAssembly: `; 双数升序排序参考解法
MOV IN, R1        ; A
MOV IN, R2        ; B
SUB               ; R3 = A - B
JGT swap          ; A > B -> 交换输出顺序
MOV R1, OUT
MOV R2, OUT
JMP done
swap:
MOV R2, OUT
MOV R1, OUT
done:`,
    objective: {
      kind: 'assembly_io',
      ioTests: [
        { inputs: [9, 3], expectedOutputs: [3, 9] },
        { inputs: [4, 15], expectedOutputs: [4, 15] },
        { inputs: [7, 7], expectedOutputs: [7, 7] },
        { inputs: [50, 12], expectedOutputs: [12, 50] },
      ],
    },
    hints: [
      {
        title: { zh: '第 1 级：JGT 判定逆序', en: 'Hint 1: Detect Out-of-Order' },
        body: {
          zh: 'SUB 后 R3 = A - B。如果 R3 > 0（JGT swap）说明 A 比 B 大，应先输出 R2 再输出 R1！',
          en: 'If A - B > 0 (JGT swap), jump to output R2 then R1; otherwise output R1 then R2 and JMP done.',
        },
      },
      {
        title: { zh: '第 2 级：避免分支穿透', en: 'Hint 2: Jump Over Swap' },
        body: {
          zh: '正常顺序输出 R1、R2 后记得加 JMP done 跳过 swap 分支！',
          en: 'Add JMP done after outputting R1 and R2 so execution doesn’t fall into swap:.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Code' },
        body: { zh: '加载 10 指令双数排序参考代码。', en: 'Load the pair sorter reference solution.' },
      },
    ],
    benchmarkCost: 11,
    benchmarkMetric: 36,
  },
};
