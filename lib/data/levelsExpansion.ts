import { GameLevel } from '../sim/types';

/**
 * 16 additional handcrafted campaign levels spanning Chapters 1 through 7,
 * including Chapter 6 ARC-8 Hardware CPU Wiring (Opcode Decoder & Programmable ALU).
 */
export const EXPANSION_LEVELS: Record<string, GameLevel> = {
  /* ======================= CHAPTER 1 EXPANSION ======================= */
  '1-03': {
    id: '1-03',
    code: '1-03',
    chapterId: 1,
    era: 'workbench',
    engine: 'analog',
    title: { zh: '圣诞树串灯', en: 'String of Series Lamps' },
    subtitle: { zh: '串联电路电流相等与一断全灭特性', en: 'Series Current & Shared Voltage' },
    conceptTag: { zh: '串联电路 · I₁ = I₂ = I₃', en: 'Series Circuit · Equal Current' },
    storyBrief: {
      zh: '休眠舱走廊需要用一根主线串联起 3 盏 10Ω 应急指示灯，方便一把总开关一键全控。',
      en: 'Wire three 10Ω corridor lamps in a single series ring controlled by one master switch.',
    },
    taskPrompt: {
      zh: '将 3 盏灯泡首尾相接串联在 12V 电池与总开关 S1 之间，合上开关让三盏灯均匀点亮。',
      en: 'Connect all 3 bulbs end-to-end in series with the 12V cell and S1, then close S1 so all three glow evenly.',
    },
    allowedAnalog: ['switch', 'bulb', 'ammeter', 'voltmeter'],
    initialAnalog: {
      components: [
        { id: 'bat1', type: 'battery', x: 3, y: 7, voltage: 12, internalResistance: 0.1, locked: true, label: '12V' },
        { id: 'sw1', type: 'switch', x: 7, y: 3, closed: false, locked: true, label: 'S1' },
        { id: 'l1', type: 'bulb', x: 12, y: 3, resistance: 10, ratedCurrent: 0.4, maxCurrent: 0.9, locked: true, label: 'L1' },
        { id: 'l2', type: 'bulb', x: 17, y: 3, resistance: 10, ratedCurrent: 0.4, maxCurrent: 0.9, locked: true, label: 'L2' },
        { id: 'l3', type: 'bulb', x: 17, y: 9, resistance: 10, ratedCurrent: 0.4, maxCurrent: 0.9, locked: true, label: 'L3' },
      ],
      wires: [
        { id: 'w1', fromComp: 'bat1', fromPin: 0, toComp: 'sw1', toPin: 0 },
        { id: 'w2', fromComp: 'sw1', fromPin: 1, toComp: 'l1', toPin: 0 },
      ],
    },
    solutionAnalog: {
      components: [
        { id: 'bat1', type: 'battery', x: 3, y: 7, voltage: 12, internalResistance: 0.1, locked: true, label: '12V' },
        { id: 'sw1', type: 'switch', x: 7, y: 3, closed: true, locked: true, label: 'S1' },
        { id: 'l1', type: 'bulb', x: 12, y: 3, resistance: 10, ratedCurrent: 0.4, maxCurrent: 0.9, locked: true, label: 'L1' },
        { id: 'l2', type: 'bulb', x: 17, y: 3, resistance: 10, ratedCurrent: 0.4, maxCurrent: 0.9, locked: true, label: 'L2' },
        { id: 'l3', type: 'bulb', x: 17, y: 9, resistance: 10, ratedCurrent: 0.4, maxCurrent: 0.9, locked: true, label: 'L3' },
      ],
      wires: [
        { id: 'w1', fromComp: 'bat1', fromPin: 0, toComp: 'sw1', toPin: 0 },
        { id: 'w2', fromComp: 'sw1', fromPin: 1, toComp: 'l1', toPin: 0 },
        { id: 'w3', fromComp: 'l1', fromPin: 1, toComp: 'l2', toPin: 0 },
        { id: 'w4', fromComp: 'l2', fromPin: 1, toComp: 'l3', toPin: 0 },
        { id: 'w5', fromComp: 'l3', fromPin: 1, toComp: 'bat1', toPin: 1 },
      ],
    },
    objective: { kind: 'analog_series_bulbs', targetCount: 3 },
    hints: [
      {
        title: { zh: '第 1 级：串联特性', en: 'Hint 1: Series Chain' },
        body: {
          zh: '串联电路只有一条电流通道，3 盏 10Ω 灯泡共分摊 12V（每盏 4V），流过它们的电流处处相等（0.40A）。',
          en: 'A series loop has one single current path: L1 → L2 → L3 back to battery (-), sharing 0.40A.',
        },
      },
      {
        title: { zh: '第 2 级：补齐 3 根线', en: 'Hint 2: 3 Missing Wires' },
        body: {
          zh: '连接 L1(右)→L2(左)、L2(右)→L3(左)、L3(右)→电池(-)，最后单击合上 S1。',
          en: 'Connect L1→L2, L2→L3, L3→Battery(-), and click S1 closed.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Circuit' },
        body: { zh: '加载 3 盏串联灯参考电路。', en: 'Load the 3-bulb series reference circuit.' },
      },
    ],
    benchmarkCost: 5,
    benchmarkMetric: 48,
  },

  '1-04': {
    id: '1-04',
    code: '1-04',
    chapterId: 1,
    era: 'workbench',
    engine: 'analog',
    title: { zh: '家庭照明网', en: 'Home Parallel Lighting' },
    subtitle: { zh: '并联支路独立控制，互不干扰', en: 'Independent Parallel Branches' },
    conceptTag: { zh: '并联电路 · U₁ = U₂ · 互不影响', en: 'Parallel Circuit · Independent Loads' },
    storyBrief: {
      zh: '串联灯只要坏一盏全舱漆黑！驾驶室与实验室需要两路独立并联照明：关掉一盏，另一盏照常明亮。',
      en: 'Series lamps go dark if one breaks. Wire two independent parallel lighting branches so each switch controls only its own lamp.',
    },
    taskPrompt: {
      zh: '搭建两路并联电路：开关 S1 单独控制 L1，开关 S2 单独控制 L2，任意开关切换互不干扰。',
      en: 'Wire S1+L1 and S2+L2 as two parallel branches across the 6V battery so each switch toggles only its own bulb.',
    },
    allowedAnalog: ['switch', 'bulb', 'voltmeter'],
    initialAnalog: {
      components: [
        { id: 'bat1', type: 'battery', x: 4, y: 6, voltage: 6, internalResistance: 0.1, locked: true, label: '6V' },
        { id: 's1', type: 'switch', x: 10, y: 3, closed: true, locked: true, label: 'S1' },
        { id: 'l1', type: 'bulb', x: 17, y: 3, resistance: 10, ratedCurrent: 0.5, maxCurrent: 1.0, locked: true, label: 'L1' },
        { id: 's2', type: 'switch', x: 10, y: 9, closed: false, locked: true, label: 'S2' },
        { id: 'l2', type: 'bulb', x: 17, y: 9, resistance: 10, ratedCurrent: 0.5, maxCurrent: 1.0, locked: true, label: 'L2' },
      ],
      wires: [
        { id: 'w1', fromComp: 'bat1', fromPin: 0, toComp: 's1', toPin: 0 },
        { id: 'w2', fromComp: 's1', fromPin: 1, toComp: 'l1', toPin: 0 },
        { id: 'w3', fromComp: 'l1', fromPin: 1, toComp: 'bat1', toPin: 1 },
      ],
    },
    solutionAnalog: {
      components: [
        { id: 'bat1', type: 'battery', x: 4, y: 6, voltage: 6, internalResistance: 0.1, locked: true, label: '6V' },
        { id: 's1', type: 'switch', x: 10, y: 3, closed: true, locked: true, label: 'S1' },
        { id: 'l1', type: 'bulb', x: 17, y: 3, resistance: 10, ratedCurrent: 0.5, maxCurrent: 1.0, locked: true, label: 'L1' },
        { id: 's2', type: 'switch', x: 10, y: 9, closed: true, locked: true, label: 'S2' },
        { id: 'l2', type: 'bulb', x: 17, y: 9, resistance: 10, ratedCurrent: 0.5, maxCurrent: 1.0, locked: true, label: 'L2' },
      ],
      wires: [
        { id: 'w1', fromComp: 'bat1', fromPin: 0, toComp: 's1', toPin: 0 },
        { id: 'w2', fromComp: 's1', fromPin: 1, toComp: 'l1', toPin: 0 },
        { id: 'w3', fromComp: 'l1', fromPin: 1, toComp: 'bat1', toPin: 1 },
        { id: 'w4', fromComp: 'bat1', fromPin: 0, toComp: 's2', toPin: 0 },
        { id: 'w5', fromComp: 's2', fromPin: 1, toComp: 'l2', toPin: 0 },
        { id: 'w6', fromComp: 'l2', fromPin: 1, toComp: 'bat1', toPin: 1 },
      ],
    },
    objective: { kind: 'analog_parallel_independent' },
    hints: [
      {
        title: { zh: '第 1 级：并联结构', en: 'Hint 1: Parallel Branches' },
        body: {
          zh: '上方 S1+L1 已经接好。把下方 S2 与 L2 也串联成第二条支路，两端直接并接到电池 (+) 和 (-) 上！',
          en: 'Upper branch S1+L1 is wired. Connect Battery(+) → S2 → L2 → Battery(-) as a parallel second branch.',
        },
      },
      {
        title: { zh: '第 2 级：3 条连线', en: 'Hint 2: 3 Wires' },
        body: {
          zh: '连接 6V(+)→S2(左)、S2(右)→L2(左)、L2(右)→6V(-)，系统会自动测试全部 4 种开关组合！',
          en: 'Wire 6V(+)→S2, S2→L2, and L2→6V(-), then click Verify.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Circuit' },
        body: { zh: '加载双路独立并联照明网参考电路。', en: 'Load the 2-branch parallel lighting reference circuit.' },
      },
    ],
    benchmarkCost: 5,
    benchmarkMetric: 71,
  },

  '1-07': {
    id: '1-07',
    code: '1-07',
    chapterId: 1,
    era: 'workbench',
    engine: 'analog',
    title: { zh: '电阻的叠加', en: 'Equivalent Resistance' },
    subtitle: { zh: '仅用 10Ω 标准电阻拼出 15Ω 等效阻值', en: 'Compose 15Ω Using Only 10Ω Resistors' },
    conceptTag: { zh: '串并联等效电阻 · R串 = R₁+R₂ · R并 = R/2', en: 'Series-Parallel Resistance Math' },
    storyBrief: {
      zh: '仪器校准需要 15Ω 负载电阻使 15V 电源输出精准 1.00A 电流，但仓库里只有标准 10Ω 电阻！',
      en: 'Calibration demands 15Ω so a 15V source draws 1.00A—but we only have three fixed 10Ω resistors!',
    },
    taskPrompt: {
      zh: '将 3 颗锁定的 10Ω 电阻进行混联（串联+并联），使电流表 A 读数精准落在 0.94A ～ 1.06A（等效 15Ω）！',
      en: 'Combine all three 10Ω resistors in series-parallel so Ammeter A reads 0.94A–1.06A (15Ω equivalent).',
    },
    allowedAnalog: ['voltmeter'],
    initialAnalog: {
      components: [
        { id: 'bat1', type: 'battery', x: 3, y: 7, voltage: 15, internalResistance: 0.1, locked: true, label: '15V' },
        { id: 'amm1', type: 'ammeter', x: 8, y: 3, locked: true, label: 'A' },
        { id: 'r1', type: 'resistor', x: 13, y: 3, resistance: 10, locked: true, label: '10Ω' },
        { id: 'r2', type: 'resistor', x: 18, y: 5, resistance: 10, locked: true, label: '10Ω' },
        { id: 'r3', type: 'resistor', x: 18, y: 9, resistance: 10, locked: true, label: '10Ω' },
      ],
      wires: [
        { id: 'w1', fromComp: 'bat1', fromPin: 0, toComp: 'amm1', toPin: 0 },
        { id: 'w2', fromComp: 'amm1', fromPin: 1, toComp: 'r1', toPin: 0 },
      ],
    },
    solutionAnalog: {
      components: [
        { id: 'bat1', type: 'battery', x: 3, y: 7, voltage: 15, internalResistance: 0.1, locked: true, label: '15V' },
        { id: 'amm1', type: 'ammeter', x: 8, y: 3, locked: true, label: 'A' },
        { id: 'r1', type: 'resistor', x: 13, y: 3, resistance: 10, locked: true, label: '10Ω' },
        { id: 'r2', type: 'resistor', x: 18, y: 5, resistance: 10, locked: true, label: '10Ω' },
        { id: 'r3', type: 'resistor', x: 18, y: 9, resistance: 10, locked: true, label: '10Ω' },
      ],
      wires: [
        { id: 'w1', fromComp: 'bat1', fromPin: 0, toComp: 'amm1', toPin: 0 },
        { id: 'w2', fromComp: 'amm1', fromPin: 1, toComp: 'r1', toPin: 0 },
        { id: 'w3', fromComp: 'r1', fromPin: 1, toComp: 'r2', toPin: 0 },
        { id: 'w4', fromComp: 'r1', fromPin: 1, toComp: 'r3', toPin: 0 },
        { id: 'w5', fromComp: 'r2', fromPin: 1, toComp: 'bat1', toPin: 1 },
        { id: 'w6', fromComp: 'r3', fromPin: 1, toComp: 'bat1', toPin: 1 },
      ],
    },
    objective: { kind: 'analog_equiv_resistance', targetMin: 0.94, targetMax: 1.06 },
    hints: [
      {
        title: { zh: '第 1 级：数学拆解', en: 'Hint 1: Resistance Formula' },
        body: {
          zh: '两颗 10Ω 电阻并联等效为 5Ω；再与第三颗 10Ω 串联，总电阻正好是 10Ω + 5Ω = 15Ω！',
          en: 'Two 10Ω resistors in parallel equal 5Ω. Put that pair in series with the third 10Ω resistor for 15Ω!',
        },
      },
      {
        title: { zh: '第 2 级：接线方式', en: 'Hint 2: Exact Connections' },
        body: {
          zh: '把上方 R1 的右端同时连到 R2(左) 和 R3(左)，再把 R2(右) 和 R3(右) 都连回 15V(-)。',
          en: 'Wire R1 right pin to both R2 left and R3 left, then wire both R2 right and R3 right to 15V(-).',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Circuit' },
        body: { zh: '加载 15Ω 混联电阻参考电路（电流表显示 0.99A）。', en: 'Load the 15Ω series-parallel circuit (0.99A).' },
      },
    ],
    benchmarkCost: 5,
    benchmarkMetric: 99,
  },

  /* ======================= CHAPTER 2 EXPANSION ======================= */
  '2-10': {
    id: '2-10',
    code: '2-10',
    chapterId: 2,
    era: 'breadboard',
    engine: 'analog',
    title: { zh: '单行道电子阀', en: 'One-Way Electronic Valve' },
    subtitle: { zh: '半导体二极管单向导电与防反接保护', en: 'PN Diode & Reverse-Polarity Protection' },
    conceptTag: { zh: '二极管 · 正向导通 (0.65V) · 反向截止', en: 'PN Diode · Unidirectional Flow' },
    storyBrief: {
      zh: '精密探测灯严禁反向通电！在电路中串联一颗硅二极管，确保电池正接时正常亮灯，电池反接时彻底截断电流。',
      en: 'Protect the delicate lamp from accidental battery reversal by wiring a silicon diode in series.',
    },
    taskPrompt: {
      zh: '断开直连导线，将二极管 D1 正向串联在 6V(+) 与灯泡之间（A(+)朝正极，K(-)朝灯泡），通过正反向双态防反接测试！',
      en: 'Remove the bypass wire and wire Diode D1 in series (Anode A+ toward 6V+, Cathode K- toward bulb) to pass forward & reverse tests.',
    },
    allowedAnalog: ['diode', 'resistor', 'voltmeter'],
    initialAnalog: {
      components: [
        { id: 'bat1', type: 'battery', x: 4, y: 6, voltage: 6, internalResistance: 0.1, locked: true, label: '6V' },
        { id: 'd1', type: 'diode', x: 11, y: 3, locked: true, label: 'D1' },
        { id: 'bulb1', type: 'bulb', x: 18, y: 6, resistance: 10, ratedCurrent: 0.5, maxCurrent: 1.0, locked: true, label: 'L1' },
      ],
      wires: [
        { id: 'w_bypass', fromComp: 'bat1', fromPin: 0, toComp: 'bulb1', toPin: 0 },
        { id: 'w2', fromComp: 'bulb1', fromPin: 1, toComp: 'bat1', toPin: 1 },
      ],
    },
    solutionAnalog: {
      components: [
        { id: 'bat1', type: 'battery', x: 4, y: 6, voltage: 6, internalResistance: 0.1, locked: true, label: '6V' },
        { id: 'd1', type: 'diode', x: 11, y: 3, locked: true, label: 'D1' },
        { id: 'bulb1', type: 'bulb', x: 18, y: 6, resistance: 10, ratedCurrent: 0.5, maxCurrent: 1.0, locked: true, label: 'L1' },
      ],
      wires: [
        { id: 'w1', fromComp: 'bat1', fromPin: 0, toComp: 'd1', toPin: 0 },
        { id: 'w3', fromComp: 'd1', fromPin: 1, toComp: 'bulb1', toPin: 0 },
        { id: 'w2', fromComp: 'bulb1', fromPin: 1, toComp: 'bat1', toPin: 1 },
      ],
    },
    objective: { kind: 'analog_diode_valve' },
    hints: [
      {
        title: { zh: '第 1 级：为何现在失败？', en: 'Hint 1: Remove Bypass' },
        body: {
          zh: '电池正极目前直接连着灯泡，一旦反接电池就会反向导通。必须先剪断直连导线，让所有电流都经过二极管！',
          en: 'Right-click the direct wire from 6V(+) to L1 so current is forced through the diode.',
        },
      },
      {
        title: { zh: '第 2 级：箭头方向', en: 'Hint 2: Diode Polarity' },
        body: {
          zh: '连接 6V(+) → D1 左端 A(+)，再连接 D1 右端 K(-) → 灯泡左端。',
          en: 'Wire 6V(+) → D1 left pin A(+), and D1 right pin K(-) → L1 left pin.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Circuit' },
        body: { zh: '加载串联二极管防反接保护电路。', en: 'Load the series diode protection reference circuit.' },
      },
    ],
    benchmarkCost: 3,
    benchmarkMetric: 27,
  },

  '2-14': {
    id: '2-14',
    code: '2-14',
    chapterId: 2,
    era: 'breadboard',
    engine: 'analog',
    title: { zh: '咔哒作响的逻辑：机械非门', en: 'Clicking Logic: Relay NOT Gate' },
    subtitle: { zh: '晶体管诞生前夜 · 用常闭电磁继电器搭出第一个逻辑门', en: 'Build a Mechanical NOT Gate with an NC Relay' },
    conceptTag: { zh: '常闭继电器 (NC) · 机械逻辑反转', en: 'Normally-Closed Relay · Pre-Silicon NOT' },
    storyBrief: {
      zh: '在硅芯片问世前，早期计算机（如 Zuse Z3）用会“咔哒”作响的电磁继电器实现逻辑运算！常闭继电器在断电时导通，通电吸合反而断开。',
      en: 'Before transistors, early computers computed with clicking electromagnetic relays! A normally-closed (NC) relay conducts when idle and opens when energized.',
    },
    taskPrompt: {
      zh: '用输入 A 驱动常闭继电器线圈（C+接A，C-接GND），触点 S2 接 OUT 与 100Ω 下拉电阻，实现 0V→5V、5V→0V 机械非门！',
      en: 'Wire Input A to NC relay coil (C+ to A, C- to GND), and wire contact S2 to OUT and the 100Ω pull-down resistor to invert 0V↔5V!',
    },
    allowedAnalog: ['resistor', 'gnd'],
    initialAnalog: {
      components: [
        { id: 'vdd', type: 'battery', x: 3, y: 6, voltage: 5, internalResistance: 0, locked: true, label: '+5V' },
        { id: 'gnd1', type: 'gnd', x: 3, y: 10, locked: true, label: 'GND' },
        { id: 'inA', type: 'probe_in', x: 7, y: 8, voltage: 0, locked: true, label: 'A' },
        { id: 'rel1', type: 'relay', x: 13, y: 6, normallyClosed: true, thresholdCurrent: 0.05, locked: true, label: 'NC-RELAY' },
        { id: 'rpd', type: 'resistor', x: 17, y: 9, resistance: 100, rotation: 90, locked: true, label: '100Ω PD' },
        { id: 'out1', type: 'probe_out', x: 20, y: 5, locked: true, label: 'OUT' },
      ],
      wires: [
        { id: 'w0', fromComp: 'vdd', fromPin: 1, toComp: 'gnd1', toPin: 0 },
        { id: 'w1', fromComp: 'vdd', fromPin: 0, toComp: 'rel1', toPin: 2 },
        { id: 'w2', fromComp: 'rpd', fromPin: 1, toComp: 'gnd1', toPin: 0 },
      ],
    },
    solutionAnalog: {
      components: [
        { id: 'vdd', type: 'battery', x: 3, y: 6, voltage: 5, internalResistance: 0, locked: true, label: '+5V' },
        { id: 'gnd1', type: 'gnd', x: 3, y: 10, locked: true, label: 'GND' },
        { id: 'inA', type: 'probe_in', x: 7, y: 8, voltage: 0, locked: true, label: 'A' },
        { id: 'rel1', type: 'relay', x: 13, y: 6, normallyClosed: true, thresholdCurrent: 0.05, locked: true, label: 'NC-RELAY' },
        { id: 'rpd', type: 'resistor', x: 17, y: 9, resistance: 100, rotation: 90, locked: true, label: '100Ω PD' },
        { id: 'out1', type: 'probe_out', x: 20, y: 5, locked: true, label: 'OUT' },
      ],
      wires: [
        { id: 'w0', fromComp: 'vdd', fromPin: 1, toComp: 'gnd1', toPin: 0 },
        { id: 'w1', fromComp: 'vdd', fromPin: 0, toComp: 'rel1', toPin: 2 },
        { id: 'w2', fromComp: 'rpd', fromPin: 1, toComp: 'gnd1', toPin: 0 },
        { id: 'w3', fromComp: 'inA', fromPin: 0, toComp: 'rel1', toPin: 0 },
        { id: 'w4', fromComp: 'rel1', fromPin: 1, toComp: 'gnd1', toPin: 0 },
        { id: 'w5', fromComp: 'rel1', fromPin: 3, toComp: 'out1', toPin: 0 },
        { id: 'w6', fromComp: 'rel1', fromPin: 3, toComp: 'rpd', toPin: 0 },
      ],
    },
    objective: { kind: 'analog_relay_not' },
    hints: [
      {
        title: { zh: '第 1 级：常闭反转机制', en: 'Hint 1: NC Inversion' },
        body: {
          zh: '输入 A=0V 时线圈无电流，常闭触点保持闭合把 +5V 送至 OUT；A=5V 时电磁铁吸合拉开触点，下拉电阻把 OUT 拉回 0V！',
          en: 'At A=0V, NC contacts stay closed (OUT=5V). At A=5V, coil pulls contacts open and 100Ω pulls OUT to 0V!',
        },
      },
      {
        title: { zh: '第 2 级：补齐 4 条导线', en: 'Hint 2: 4 Wires' },
        body: {
          zh: 'A → C+，C- → GND，S2 → OUT，S2 → 100Ω 上端。注意观察它在输出 0V 时消耗高达 833mW 功耗（对比下一关零功耗 CMOS！）。',
          en: 'Connect A→C+, C-→GND, S2→OUT, and S2→100Ω top pin.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Circuit' },
        body: { zh: '加载完整电磁继电器机械非门电路。', en: 'Load the electromagnetic relay NOT reference circuit.' },
      },
    ],
    benchmarkCost: 6,
    benchmarkMetric: 833,
  },

  /* ======================= CHAPTER 3 EXPANSION ======================= */
  '3-07': {
    id: '3-07',
    code: '3-07',
    chapterId: 3,
    era: 'pcb',
    engine: 'digital',
    title: { zh: '或门 (OR Gate)', en: 'OR Gate' },
    subtitle: { zh: '德摩根定律实战：仅用 NAND 与 NOT 构造 OR', en: 'De Morgan’s Law: Build OR from NAND & NOT' },
    conceptTag: { zh: '德摩根定律 · A OR B = NAND(¬A, ¬B)', en: 'De Morgan · OR = NAND(¬A, ¬B)' },
    storyBrief: {
      zh: '应急警报需要只要传感器 A 或传感器 B 任意一个触发（1），警报就响起。利用德摩根定律仅靠 NAND 和 NOT 造出或门！',
      en: 'Sound the alarm whenever Sensor A OR Sensor B triggers (1). Apply De Morgan’s Law using only NOT and NAND gates.',
    },
    taskPrompt: {
      zh: '仅使用 NOT 与 NAND 门搭出 OR 门：只要 A=1 或 B=1（或全为 1），OUT 输出 1。',
      en: 'Using only NOT and NAND gates, build an OR gate: output 1 whenever A=1 or B=1.',
    },
    allowedDigital: ['nand', 'not'],
    initialDigital: {
      components: [
        { id: 'inA', type: 'in_bit', x: 4, y: 4, value: 0, locked: true, label: 'A' },
        { id: 'inB', type: 'in_bit', x: 4, y: 8, value: 1, locked: true, label: 'B' },
        { id: 'outQ', type: 'out_bit', x: 20, y: 6, locked: true, label: 'OUT' },
      ],
      wires: [],
    },
    solutionDigital: {
      components: [
        { id: 'inA', type: 'in_bit', x: 4, y: 4, value: 0, locked: true, label: 'A' },
        { id: 'inB', type: 'in_bit', x: 4, y: 8, value: 1, locked: true, label: 'B' },
        { id: 'nA', type: 'not', x: 9, y: 4 },
        { id: 'nB', type: 'not', x: 9, y: 8 },
        { id: 'g1', type: 'nand', x: 15, y: 6 },
        { id: 'outQ', type: 'out_bit', x: 20, y: 6, locked: true, label: 'OUT' },
      ],
      wires: [
        { id: 'w1', fromComp: 'inA', fromPin: 0, toComp: 'nA', toPin: 0 },
        { id: 'w2', fromComp: 'inB', fromPin: 0, toComp: 'nB', toPin: 0 },
        { id: 'w3', fromComp: 'nA', fromPin: 1, toComp: 'g1', toPin: 0 },
        { id: 'w4', fromComp: 'nB', fromPin: 1, toComp: 'g1', toPin: 1 },
        { id: 'w5', fromComp: 'g1', fromPin: 2, toComp: 'outQ', toPin: 0 },
      ],
    },
    objective: {
      kind: 'digital_truth_table',
      truthTable: [
        { inputs: { A: 0, B: 0 }, expected: { OUT: 0 } },
        { inputs: { A: 0, B: 1 }, expected: { OUT: 1 } },
        { inputs: { A: 1, B: 0 }, expected: { OUT: 1 } },
        { inputs: { A: 1, B: 1 }, expected: { OUT: 1 } },
      ],
    },
    hints: [
      {
        title: { zh: '第 1 级：德摩根定理', en: 'Hint 1: De Morgan’s Theorem' },
        body: {
          zh: '先把 A 和 B 各自取反，再送进 NAND 门：NAND(¬A, ¬B) = ¬(¬A · ¬B) = A + B（即 A OR B）！',
          en: 'Invert both A and B first, then feed them into a NAND gate: NAND(¬A, ¬B) = A OR B!',
        },
      },
      {
        title: { zh: '第 2 级：三门布局', en: 'Hint 2: 3-Gate Wiring' },
        body: {
          zh: '放置 2 个 NOT 门分别接 A 与 B，再把两个 NOT 的输出接到 1 个 NAND 门，输出连到 OUT。',
          en: 'Place two NOT gates on A and B, feed both outputs into one NAND gate, and wire Q to OUT.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Circuit' },
        body: { zh: '加载德摩根定律 OR 门参考电路。', en: 'Load the De Morgan OR gate reference circuit.' },
      },
    ],
    benchmarkCost: 6,
    benchmarkMetric: 3,
  },

  '3-08': {
    id: '3-08',
    code: '3-08',
    chapterId: 3,
    era: 'pcb',
    engine: 'digital',
    title: { zh: '或非门 (NOR Gate)', en: 'NOR Gate' },
    subtitle: { zh: '全零检测器（另一大万能门）', en: 'All-Zero Detector (Dual Universal Gate)' },
    conceptTag: { zh: 'NOR = NOT(OR) · 阿波罗飞船基石', en: 'NOR Gate · Apollo AGC Foundation' },
    storyBrief: {
      zh: '历史上阿波罗登月制导计算机完全由 3 输入 NOR 门建成！当且仅当所有故障标志位全为 0 时，绿灯才放行。',
      en: 'The historic Apollo Guidance Computer was built purely from NOR gates! Output 1 only when both fault flags are 0.',
    },
    taskPrompt: {
      zh: '使用 OR 与 NOT（或纯 NAND）搭出 NOR 门：仅当 A=0 且 B=0 时输出 1。',
      en: 'Build a NOR gate: output 1 if and only if both A=0 and B=0.',
    },
    allowedDigital: ['or', 'not', 'nand'],
    initialDigital: {
      components: [
        { id: 'inA', type: 'in_bit', x: 4, y: 4, value: 0, locked: true, label: 'A' },
        { id: 'inB', type: 'in_bit', x: 4, y: 8, value: 0, locked: true, label: 'B' },
        { id: 'outQ', type: 'out_bit', x: 19, y: 6, locked: true, label: 'OUT' },
      ],
      wires: [],
    },
    solutionDigital: {
      components: [
        { id: 'inA', type: 'in_bit', x: 4, y: 4, value: 0, locked: true, label: 'A' },
        { id: 'inB', type: 'in_bit', x: 4, y: 8, value: 0, locked: true, label: 'B' },
        { id: 'g1', type: 'or', x: 10, y: 6 },
        { id: 'g2', type: 'not', x: 15, y: 6 },
        { id: 'outQ', type: 'out_bit', x: 19, y: 6, locked: true, label: 'OUT' },
      ],
      wires: [
        { id: 'w1', fromComp: 'inA', fromPin: 0, toComp: 'g1', toPin: 0 },
        { id: 'w2', fromComp: 'inB', fromPin: 0, toComp: 'g1', toPin: 1 },
        { id: 'w3', fromComp: 'g1', fromPin: 2, toComp: 'g2', toPin: 0 },
        { id: 'w4', fromComp: 'g2', fromPin: 1, toComp: 'outQ', toPin: 0 },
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
        title: { zh: '第 1 级：字面含义', en: 'Hint 1: NOT-OR' },
        body: { zh: 'NOR 就是 OR 的结果再取反：先用 OR 合并 A 与 B，再接一个 NOT 门！', en: 'NOR is simply NOT(A OR B).' },
      },
      {
        title: { zh: '第 2 级：串联两门', en: 'Hint 2: Chain 2 Gates' },
        body: { zh: 'A, B → OR → NOT → OUT。', en: 'Wire A, B → OR → NOT → OUT.' },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Circuit' },
        body: { zh: '加载标准 NOR 门参考电路。', en: 'Load the NOR gate reference circuit.' },
      },
    ],
    benchmarkCost: 5,
    benchmarkMetric: 4,
  },

  '3-10': {
    id: '3-10',
    code: '3-10',
    chapterId: 3,
    era: 'pcb',
    engine: 'digital',
    title: { zh: '同或门：1 位相等比较器', en: 'XNOR: 1-Bit Equality Comparator' },
    subtitle: { zh: '判断两位二进制数是否完全一致（A == B）', en: 'Check Whether Bit A Equals Bit B' },
    conceptTag: { zh: 'XNOR = NOT(XOR) · 条件判断基石', en: 'XNOR · Equality Comparison' },
    storyBrief: {
      zh: '要让 CPU 支持条件跳转（如 JEQ 相等则跳转），必须先教电路判断两个比特是否相等！',
      en: 'For a CPU to execute conditional branches like JEQ, circuits must detect whether two bits are equal.',
    },
    taskPrompt: {
      zh: '搭建同或门（XNOR）：当 A 与 B 相等（同为 0 或同为 1）时输出 1，不等时输出 0。',
      en: 'Build an XNOR gate: output 1 when A equals B (00 or 11), and 0 when they differ.',
    },
    allowedDigital: ['xor', 'not', 'and', 'or', 'nand'],
    initialDigital: {
      components: [
        { id: 'inA', type: 'in_bit', x: 4, y: 4, value: 1, locked: true, label: 'A' },
        { id: 'inB', type: 'in_bit', x: 4, y: 8, value: 1, locked: true, label: 'B' },
        { id: 'outQ', type: 'out_bit', x: 19, y: 6, locked: true, label: 'OUT' },
      ],
      wires: [],
    },
    solutionDigital: {
      components: [
        { id: 'inA', type: 'in_bit', x: 4, y: 4, value: 1, locked: true, label: 'A' },
        { id: 'inB', type: 'in_bit', x: 4, y: 8, value: 1, locked: true, label: 'B' },
        { id: 'g1', type: 'xor', x: 10, y: 6 },
        { id: 'g2', type: 'not', x: 15, y: 6 },
        { id: 'outQ', type: 'out_bit', x: 19, y: 6, locked: true, label: 'OUT' },
      ],
      wires: [
        { id: 'w1', fromComp: 'inA', fromPin: 0, toComp: 'g1', toPin: 0 },
        { id: 'w2', fromComp: 'inB', fromPin: 0, toComp: 'g1', toPin: 1 },
        { id: 'w3', fromComp: 'g1', fromPin: 2, toComp: 'g2', toPin: 0 },
        { id: 'w4', fromComp: 'g2', fromPin: 1, toComp: 'outQ', toPin: 0 },
      ],
    },
    objective: {
      kind: 'digital_truth_table',
      truthTable: [
        { inputs: { A: 0, B: 0 }, expected: { OUT: 1 } },
        { inputs: { A: 0, B: 1 }, expected: { OUT: 0 } },
        { inputs: { A: 1, B: 0 }, expected: { OUT: 0 } },
        { inputs: { A: 1, B: 1 }, expected: { OUT: 1 } },
      ],
    },
    hints: [
      {
        title: { zh: '第 1 级：与 XOR 互补', en: 'Hint 1: Complement of XOR' },
        body: { zh: 'XOR 检测“不相等”，在 XOR 后面接一个 NOT 就变成检测“相等”的 XNOR！', en: 'XOR checks inequality; inverting XOR with NOT yields XNOR (equality)!' },
      },
      {
        title: { zh: '第 2 级：接线', en: 'Hint 2: Wiring' },
        body: { zh: 'A, B → XOR → NOT → OUT。', en: 'Wire A, B → XOR → NOT → OUT.' },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Circuit' },
        body: { zh: '加载 1 位相等比较器参考电路。', en: 'Load the XNOR reference circuit.' },
      },
    ],
    benchmarkCost: 7,
    benchmarkMetric: 5,
  },

  /* ======================= CHAPTER 4 EXPANSION ======================= */
  '4-05': {
    id: '4-05',
    code: '4-05',
    chapterId: 4,
    era: 'pcb',
    engine: 'digital',
    title: { zh: '二选一数据选择器 (2:1 MUX)', en: '2-to-1 Multiplexer (MUX)' },
    subtitle: { zh: '数字铁路道岔：用 SEL 控制数据通路切换', en: 'Digital Railroad Switch Controlled by SEL' },
    conceptTag: { zh: 'MUX · Q = (¬SEL·D0) + (SEL·D1)', en: '2:1 MUX · Datapath Routing' },
    storyBrief: {
      zh: '在 CPU 中，无数条数据总线需要按指令切换来源。用基础逻辑门亲手造出 2 选 1 多路选择器（MUX）！',
      en: 'CPUs constantly route signals between buses. Build a 2-to-1 Multiplexer from basic AND, OR, and NOT gates!',
    },
    taskPrompt: {
      zh: '用 NOT、AND、OR 门实现：当 SEL=0 时 OUT 输出 D0；当 SEL=1 时 OUT 输出 D1。',
      en: 'Using NOT, AND, and OR gates, output D0 when SEL=0, and output D1 when SEL=1.',
    },
    allowedDigital: ['not', 'and', 'or'],
    initialDigital: {
      components: [
        { id: 'inSel', type: 'in_bit', x: 3, y: 3, value: 0, locked: true, label: 'SEL' },
        { id: 'inD0', type: 'in_bit', x: 3, y: 6, value: 1, locked: true, label: 'D0' },
        { id: 'inD1', type: 'in_bit', x: 3, y: 9, value: 0, locked: true, label: 'D1' },
        { id: 'outQ', type: 'out_bit', x: 20, y: 6, locked: true, label: 'OUT' },
      ],
      wires: [],
    },
    solutionDigital: {
      components: [
        { id: 'inSel', type: 'in_bit', x: 3, y: 3, value: 0, locked: true, label: 'SEL' },
        { id: 'inD0', type: 'in_bit', x: 3, y: 6, value: 1, locked: true, label: 'D0' },
        { id: 'inD1', type: 'in_bit', x: 3, y: 9, value: 0, locked: true, label: 'D1' },
        { id: 'nSel', type: 'not', x: 8, y: 3 },
        { id: 'a0', type: 'and', x: 13, y: 4 },
        { id: 'a1', type: 'and', x: 13, y: 8 },
        { id: 'o1', type: 'or', x: 17, y: 6 },
        { id: 'outQ', type: 'out_bit', x: 20, y: 6, locked: true, label: 'OUT' },
      ],
      wires: [
        { id: 'w1', fromComp: 'inSel', fromPin: 0, toComp: 'nSel', toPin: 0 },
        { id: 'w2', fromComp: 'nSel', fromPin: 1, toComp: 'a0', toPin: 0 },
        { id: 'w3', fromComp: 'inD0', fromPin: 0, toComp: 'a0', toPin: 1 },
        { id: 'w4', fromComp: 'inSel', fromPin: 0, toComp: 'a1', toPin: 0 },
        { id: 'w5', fromComp: 'inD1', fromPin: 0, toComp: 'a1', toPin: 1 },
        { id: 'w6', fromComp: 'a0', fromPin: 2, toComp: 'o1', toPin: 0 },
        { id: 'w7', fromComp: 'a1', fromPin: 2, toComp: 'o1', toPin: 1 },
        { id: 'w8', fromComp: 'o1', fromPin: 2, toComp: 'outQ', toPin: 0 },
      ],
    },
    objective: {
      kind: 'digital_truth_table',
      truthTable: [
        { inputs: { SEL: 0, D0: 0, D1: 0 }, expected: { OUT: 0 } },
        { inputs: { SEL: 0, D0: 0, D1: 1 }, expected: { OUT: 0 } },
        { inputs: { SEL: 0, D0: 1, D1: 0 }, expected: { OUT: 1 } },
        { inputs: { SEL: 0, D0: 1, D1: 1 }, expected: { OUT: 1 } },
        { inputs: { SEL: 1, D0: 0, D1: 0 }, expected: { OUT: 0 } },
        { inputs: { SEL: 1, D0: 0, D1: 1 }, expected: { OUT: 1 } },
        { inputs: { SEL: 1, D0: 1, D1: 0 }, expected: { OUT: 0 } },
        { inputs: { SEL: 1, D0: 1, D1: 1 }, expected: { OUT: 1 } },
      ],
    },
    hints: [
      {
        title: { zh: '第 1 级：双闸门放行', en: 'Hint 1: Two AND Gates' },
        body: {
          zh: '用两个 AND 门当作开关：上面的 AND 门接收 ¬SEL 与 D0，下面的 AND 门接收 SEL 与 D1，最后用 OR 门汇合！',
          en: 'Gate D0 with AND(NOT SEL, D0), gate D1 with AND(SEL, D1), and merge both with OR!',
        },
      },
      {
        title: { zh: '第 2 级：4 门结构', en: 'Hint 2: 4-Gate Structure' },
        body: {
          zh: '1 个 NOT + 2 个 AND + 1 个 OR 即可完成全部 8 行真值表。',
          en: 'Use 1 NOT, 2 ANDs, and 1 OR gate to satisfy all 8 rows.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Circuit' },
        body: { zh: '加载 2:1 数据选择器参考电路。', en: 'Load the 2:1 MUX reference circuit.' },
      },
    ],
    benchmarkCost: 11,
    benchmarkMetric: 7,
  },

  '4-11': {
    id: '4-11',
    code: '4-11',
    chapterId: 4,
    era: 'pcb',
    engine: 'digital',
    title: { zh: '2 位行波进位加法器', en: '2-Bit Ripple-Carry Adder' },
    subtitle: { zh: '将进位逐级传递：从单比特迈向多位算术运算', en: 'Chaining Carry Across Multiple Binary Digits' },
    conceptTag: { zh: '行波进位 · (A1A0)₂ + (B1B0)₂ = (Cout S1 S0)₂', en: 'Ripple-Carry Addition' },
    storyBrief: {
      zh: '单个全加器只能算 1 位，把低位进位连到高位就能算任意位宽的整数！先来挑战 2 位加法器（0~3 相加，最大输出 6）！',
      en: 'Chain carry from bit 0 into bit 1 to build a multi-bit adder capable of adding two 2-bit numbers (up to 3 + 3 = 6)!',
    },
    taskPrompt: {
      zh: '用半加器（HA）与或门（OR）实现 2 位加法器：输入低位 (A0, B0) 与高位 (A1, B1)，输出 S0、S1 与总进位 Cout。',
      en: 'Wire Half Adders and an OR gate to add 2-bit numbers A1A0 + B1B0, outputting S0, S1, and Cout.',
    },
    allowedDigital: ['half_adder', 'or'],
    initialDigital: {
      components: [
        { id: 'inA0', type: 'in_bit', x: 3, y: 2, value: 1, locked: true, label: 'A0' },
        { id: 'inB0', type: 'in_bit', x: 3, y: 5, value: 1, locked: true, label: 'B0' },
        { id: 'inA1', type: 'in_bit', x: 3, y: 8, value: 1, locked: true, label: 'A1' },
        { id: 'inB1', type: 'in_bit', x: 3, y: 11, value: 0, locked: true, label: 'B1' },
        { id: 'outS0', type: 'out_bit', x: 21, y: 3, locked: true, label: 'S0' },
        { id: 'outS1', type: 'out_bit', x: 21, y: 7, locked: true, label: 'S1' },
        { id: 'outC', type: 'out_bit', x: 21, y: 11, locked: true, label: 'Cout' },
      ],
      wires: [],
    },
    solutionDigital: {
      components: [
        { id: 'inA0', type: 'in_bit', x: 3, y: 2, value: 1, locked: true, label: 'A0' },
        { id: 'inB0', type: 'in_bit', x: 3, y: 5, value: 1, locked: true, label: 'B0' },
        { id: 'inA1', type: 'in_bit', x: 3, y: 8, value: 1, locked: true, label: 'A1' },
        { id: 'inB1', type: 'in_bit', x: 3, y: 11, value: 0, locked: true, label: 'B1' },
        { id: 'ha0', type: 'half_adder', x: 9, y: 3 },
        { id: 'ha1', type: 'half_adder', x: 9, y: 9 },
        { id: 'ha2', type: 'half_adder', x: 15, y: 7 },
        { id: 'or1', type: 'or', x: 16, y: 11 },
        { id: 'outS0', type: 'out_bit', x: 21, y: 3, locked: true, label: 'S0' },
        { id: 'outS1', type: 'out_bit', x: 21, y: 7, locked: true, label: 'S1' },
        { id: 'outC', type: 'out_bit', x: 21, y: 11, locked: true, label: 'Cout' },
      ],
      wires: [
        { id: 'w1', fromComp: 'inA0', fromPin: 0, toComp: 'ha0', toPin: 0 },
        { id: 'w2', fromComp: 'inB0', fromPin: 0, toComp: 'ha0', toPin: 1 },
        { id: 'w3', fromComp: 'ha0', fromPin: 2, toComp: 'outS0', toPin: 0 },
        { id: 'w4', fromComp: 'inA1', fromPin: 0, toComp: 'ha1', toPin: 0 },
        { id: 'w5', fromComp: 'inB1', fromPin: 0, toComp: 'ha1', toPin: 1 },
        { id: 'w6', fromComp: 'ha1', fromPin: 2, toComp: 'ha2', toPin: 0 },
        { id: 'w7', fromComp: 'ha0', fromPin: 3, toComp: 'ha2', toPin: 1 },
        { id: 'w8', fromComp: 'ha2', fromPin: 2, toComp: 'outS1', toPin: 0 },
        { id: 'w9', fromComp: 'ha1', fromPin: 3, toComp: 'or1', toPin: 0 },
        { id: 'w10', fromComp: 'ha2', fromPin: 3, toComp: 'or1', toPin: 1 },
        { id: 'w11', fromComp: 'or1', fromPin: 2, toComp: 'outC', toPin: 0 },
      ],
    },
    objective: {
      kind: 'digital_truth_table',
      truthTable: [
        { inputs: { A1: 0, A0: 0, B1: 0, B0: 0 }, expected: { Cout: 0, S1: 0, S0: 0 } },
        { inputs: { A1: 0, A0: 1, B1: 0, B0: 1 }, expected: { Cout: 0, S1: 1, S0: 0 } },
        { inputs: { A1: 1, A0: 0, B1: 0, B0: 1 }, expected: { Cout: 0, S1: 1, S0: 1 } },
        { inputs: { A1: 1, A0: 1, B1: 0, B0: 1 }, expected: { Cout: 1, S1: 0, S0: 0 } },
        { inputs: { A1: 1, A0: 0, B1: 1, B0: 0 }, expected: { Cout: 1, S1: 0, S0: 0 } },
        { inputs: { A1: 1, A0: 1, B1: 1, B0: 0 }, expected: { Cout: 1, S1: 0, S0: 1 } },
        { inputs: { A1: 1, A0: 1, B1: 1, B0: 1 }, expected: { Cout: 1, S1: 1, S0: 0 } },
        { inputs: { A1: 0, A0: 1, B1: 1, B0: 0 }, expected: { Cout: 0, S1: 1, S0: 1 } },
      ],
    },
    hints: [
      {
        title: { zh: '第 1 级：低位半加，高位全加', en: 'Hint 1: Half Adder + Full Adder' },
        body: {
          zh: '低位 A0+B0 没有进位输入，只需 1 个半加器（SUM→S0）；高位 A1+B1+低位进位 则需要上一关学过的全加器（2 个半加器 + 1 个 OR）！',
          en: 'Bit 0 uses 1 Half Adder (SUM→S0, CARRY→Bit 1). Bit 1 is a Full Adder (2 Half Adders + OR)!',
        },
      },
      {
        title: { zh: '第 2 级：3 个半加器 + 1 个 OR', en: 'Hint 2: 3 HAs + 1 OR' },
        body: {
          zh: 'HA0 算 A0+B0；HA1 算 A1+B1；HA2 把 HA1.SUM 与 HA0.CARRY 相加输出 S1；OR 合并 HA1.CARRY 与 HA2.CARRY 输出 Cout。',
          en: 'HA0 adds A0+B0; HA1 adds A1+B1; HA2 adds HA1.SUM + HA0.CARRY (→S1); OR merges HA1.CARRY & HA2.CARRY (→Cout).',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Circuit' },
        body: { zh: '加载 2 位行波进位加法器参考电路。', en: 'Load the 2-bit ripple-carry adder reference circuit.' },
      },
    ],
    benchmarkCost: 24,
    benchmarkMetric: 13,
  },

  /* ======================= CHAPTER 5 EXPANSION ======================= */
  '5-10': {
    id: '5-10',
    code: '5-10',
    chapterId: 5,
    era: 'pcb',
    engine: 'digital',
    title: { zh: '二进制翻转计数器', en: 'Binary Toggle Counter (T-FF)' },
    subtitle: { zh: '程序计数器（PC）的雏形：每拍自动 0↔1 交替翻转', en: 'Seed of the Program Counter: Toggle Every Tick' },
    conceptTag: { zh: '时序反馈 · Q(t+1) = ¬Q(t)', en: 'T-Flip-Flop · Frequency Divider' },
    storyBrief: {
      zh: 'CPU 需要程序计数器（PC）在每个时钟节拍自动递增地址！从最基础的 1 位二进制翻转器（二分频器）开始搭建。',
      en: 'A CPU Program Counter advances automatically every tick. Start by building a 1-bit toggle flip-flop that flips 0 → 1 → 0 → 1!',
    },
    taskPrompt: {
      zh: '使用 DELAY 延迟线与 NOT 非门构成时序反馈，使 OUT 在连续时钟节拍中自动交替输出 0 → 1 → 0 → 1 → 0！',
      en: 'Wire a DELAY line and a NOT gate in a clocked loop so OUT alternates 0 → 1 → 0 → 1 → 0 across clock ticks!',
    },
    allowedDigital: ['delay', 'not'],
    initialDigital: {
      components: [
        { id: 'outQ', type: 'out_bit', x: 19, y: 6, locked: true, label: 'OUT' },
      ],
      wires: [],
    },
    solutionDigital: {
      components: [
        { id: 'd1', type: 'delay', x: 9, y: 6 },
        { id: 'n1', type: 'not', x: 14, y: 9 },
        { id: 'outQ', type: 'out_bit', x: 19, y: 6, locked: true, label: 'OUT' },
      ],
      wires: [
        { id: 'w1', fromComp: 'd1', fromPin: 1, toComp: 'outQ', toPin: 0 },
        { id: 'w2', fromComp: 'd1', fromPin: 1, toComp: 'n1', toPin: 0 },
        { id: 'w3', fromComp: 'n1', fromPin: 1, toComp: 'd1', toPin: 0 },
      ],
    },
    objective: { kind: 'digital_toggle_counter' },
    hints: [
      {
        title: { zh: '第 1 级：延迟取反反馈', en: 'Hint 1: Delayed Inversion' },
        body: {
          zh: '如果把 NOT 直接连回自己会导致组合死循环；只要在环路里插一颗 DELAY，每个时钟拍输出就会优雅翻转一次！',
          en: 'Inserting a DELAY line breaks the combinational cycle and flips the output cleanly on every clock tick.',
        },
      },
      {
        title: { zh: '第 2 级：3 根连线', en: 'Hint 2: 3 Wires' },
        body: {
          zh: 'DELAY(Q) → OUT，DELAY(Q) → NOT(A)，NOT(Q) → DELAY(D)。点击顶部“单步时钟”可实时观察翻转！',
          en: 'Wire DELAY(Q) → OUT, DELAY(Q) → NOT(A), and NOT(Q) → DELAY(D).',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Circuit' },
        body: { zh: '加载 1 位翻转计数器参考电路。', en: 'Load the toggle counter reference circuit.' },
      },
    ],
    benchmarkCost: 6,
    benchmarkMetric: 0,
  },

  /* ======================= CHAPTER 6: ARC-8 CPU HARDWARE WIRING ======================= */
  '6-01': {
    id: '6-01',
    code: '6-01',
    chapterId: 6,
    era: 'pcb',
    engine: 'digital',
    title: { zh: 'ARC-8 指令译码器 (2-to-4)', en: 'ARC-8 Opcode Decoder (2-to-4)' },
    subtitle: { zh: '亲手搭建 CPU 控制核心：把高 2 位操作码译码为 4 大指令通道', en: 'Decode Top 2 Opcode Bits into IMM / ALU / MOV / JMP' },
    conceptTag: { zh: '2-4 译码器 · 00:IMM · 01:ALU · 10:MOV · 11:JMP', en: '2-to-4 Decoder · ARC-8 Control Unit' },
    storyBrief: {
      zh: '正式开始组装 ARC-8 处理器硬件！ARC-8 每条 8 位机器指令的高 2 位 [OP1, OP0] 决定了指令大类：00=立即数，01=ALU运算，10=数据搬运，11=条件跳转。',
      en: 'Time to wire the ARC-8 CPU hardware! The top 2 bits [OP1, OP0] of every ARC-8 instruction select IMM (00), ALU (01), MOV (10), or JMP (11).',
    },
    taskPrompt: {
      zh: '用 NOT 和 AND 门搭建 2-4 译码器：00→点亮 IMM，01→点亮 ALU，10→点亮 MOV，11→点亮 JMP（独热输出）。',
      en: 'Build a 2-to-4 Decoder using NOT and AND gates so 00→IMM, 01→ALU, 10→MOV, and 11→JMP (one-hot).',
    },
    allowedDigital: ['not', 'and'],
    initialDigital: {
      components: [
        { id: 'inOp1', type: 'in_bit', x: 3, y: 4, value: 0, locked: true, label: 'OP1' },
        { id: 'inOp0', type: 'in_bit', x: 3, y: 9, value: 0, locked: true, label: 'OP0' },
        { id: 'outImm', type: 'out_bit', x: 21, y: 2, locked: true, label: 'IMM' },
        { id: 'outAlu', type: 'out_bit', x: 21, y: 5, locked: true, label: 'ALU' },
        { id: 'outMov', type: 'out_bit', x: 21, y: 8, locked: true, label: 'MOV' },
        { id: 'outJmp', type: 'out_bit', x: 21, y: 11, locked: true, label: 'JMP' },
      ],
      wires: [],
    },
    solutionDigital: {
      components: [
        { id: 'inOp1', type: 'in_bit', x: 3, y: 4, value: 0, locked: true, label: 'OP1' },
        { id: 'inOp0', type: 'in_bit', x: 3, y: 9, value: 0, locked: true, label: 'OP0' },
        { id: 'n1', type: 'not', x: 8, y: 2 },
        { id: 'n0', type: 'not', x: 8, y: 11 },
        { id: 'aImm', type: 'and', x: 15, y: 2 },
        { id: 'aAlu', type: 'and', x: 15, y: 5 },
        { id: 'aMov', type: 'and', x: 15, y: 8 },
        { id: 'aJmp', type: 'and', x: 15, y: 11 },
        { id: 'outImm', type: 'out_bit', x: 21, y: 2, locked: true, label: 'IMM' },
        { id: 'outAlu', type: 'out_bit', x: 21, y: 5, locked: true, label: 'ALU' },
        { id: 'outMov', type: 'out_bit', x: 21, y: 8, locked: true, label: 'MOV' },
        { id: 'outJmp', type: 'out_bit', x: 21, y: 11, locked: true, label: 'JMP' },
      ],
      wires: [
        { id: 'w1', fromComp: 'inOp1', fromPin: 0, toComp: 'n1', toPin: 0 },
        { id: 'w2', fromComp: 'inOp0', fromPin: 0, toComp: 'n0', toPin: 0 },
        // IMM = !OP1 & !OP0
        { id: 'w3', fromComp: 'n1', fromPin: 1, toComp: 'aImm', toPin: 0 },
        { id: 'w4', fromComp: 'n0', fromPin: 1, toComp: 'aImm', toPin: 1 },
        { id: 'w5', fromComp: 'aImm', fromPin: 2, toComp: 'outImm', toPin: 0 },
        // ALU = !OP1 & OP0
        { id: 'w6', fromComp: 'n1', fromPin: 1, toComp: 'aAlu', toPin: 0 },
        { id: 'w7', fromComp: 'inOp0', fromPin: 0, toComp: 'aAlu', toPin: 1 },
        { id: 'w8', fromComp: 'aAlu', fromPin: 2, toComp: 'outAlu', toPin: 0 },
        // MOV = OP1 & !OP0
        { id: 'w9', fromComp: 'inOp1', fromPin: 0, toComp: 'aMov', toPin: 0 },
        { id: 'w10', fromComp: 'n0', fromPin: 1, toComp: 'aMov', toPin: 1 },
        { id: 'w11', fromComp: 'aMov', fromPin: 2, toComp: 'outMov', toPin: 0 },
        // JMP = OP1 & OP0
        { id: 'w12', fromComp: 'inOp1', fromPin: 0, toComp: 'aJmp', toPin: 0 },
        { id: 'w13', fromComp: 'inOp0', fromPin: 0, toComp: 'aJmp', toPin: 1 },
        { id: 'w14', fromComp: 'aJmp', fromPin: 2, toComp: 'outJmp', toPin: 0 },
      ],
    },
    objective: {
      kind: 'digital_truth_table',
      truthTable: [
        { inputs: { OP1: 0, OP0: 0 }, expected: { IMM: 1, ALU: 0, MOV: 0, JMP: 0 } },
        { inputs: { OP1: 0, OP0: 1 }, expected: { IMM: 0, ALU: 1, MOV: 0, JMP: 0 } },
        { inputs: { OP1: 1, OP0: 0 }, expected: { IMM: 0, ALU: 0, MOV: 1, JMP: 0 } },
        { inputs: { OP1: 1, OP0: 1 }, expected: { IMM: 0, ALU: 0, MOV: 0, JMP: 1 } },
      ],
    },
    hints: [
      {
        title: { zh: '第 1 级：四条最小项', en: 'Hint 1: Four Minterms' },
        body: {
          zh: '先用 2 个 NOT 门得到 ¬OP1 和 ¬OP0，再用 4 个 AND 门分别匹配 (¬OP1·¬OP0)、(¬OP1·OP0)、(OP1·¬OP0)、(OP1·OP0)！',
          en: 'Generate ¬OP1 and ¬OP0 with 2 NOT gates, then wire 4 AND gates for the four binary combinations.',
        },
      },
      {
        title: { zh: '第 2 级：门配置', en: 'Hint 2: Gate Count' },
        body: {
          zh: '共需 2 个 NOT 门和 4 个 AND 门，分别连到 IMM、ALU、MOV、JMP 四个输出灯。',
          en: 'Use 2 NOT gates and 4 AND gates feeding IMM, ALU, MOV, and JMP.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Circuit' },
        body: { zh: '加载 ARC-8 2-4 指令译码器完整参考硬件。', en: 'Load the ARC-8 2-to-4 Opcode Decoder reference circuit.' },
      },
    ],
    benchmarkCost: 16,
    benchmarkMetric: 4,
  },

  '6-04': {
    id: '6-04',
    code: '6-04',
    chapterId: 6,
    era: 'pcb',
    engine: 'digital',
    isBoss: true,
    title: { zh: 'ARC-8 可编程 ALU 切片', en: 'ARC-8 Programmable ALU Slice' },
    subtitle: { zh: '第六篇里程碑：用操作码实时切换逻辑运算与算术运算！', en: 'Chapter 6 Milestone: Switch Operations with Opcode OP' },
    conceptTag: { zh: '可编程 ALU · OP=0→AND · OP=1→XOR', en: 'Programmable ALU · MUX Dispatch' },
    storyBrief: {
      zh: '有了译码器，现在组装 ARC-8 的算术逻辑心脏——可编程 ALU！同一对输入 A、B，通过控制信号 OP 实时决定输出 AND 还是 XOR 结果！',
      en: 'Wire the beating heart of ARC-8: a Programmable ALU Slice that dynamically selects AND (OP=0) or XOR (OP=1) on inputs A and B!',
    },
    taskPrompt: {
      zh: '组合 AND、XOR 与 MUX 数据选择器：当控制位 OP=0 时 OUT = A AND B；当 OP=1 时 OUT = A XOR B。',
      en: 'Combine AND, XOR, and a MUX so OP=0 outputs (A AND B) and OP=1 outputs (A XOR B).',
    },
    allowedDigital: ['and', 'xor', 'mux', 'or', 'not'],
    initialDigital: {
      components: [
        { id: 'inOp', type: 'in_bit', x: 3, y: 2, value: 1, locked: true, label: 'OP' },
        { id: 'inA', type: 'in_bit', x: 3, y: 6, value: 1, locked: true, label: 'A' },
        { id: 'inB', type: 'in_bit', x: 3, y: 10, value: 0, locked: true, label: 'B' },
        { id: 'outQ', type: 'out_bit', x: 20, y: 6, locked: true, label: 'OUT' },
      ],
      wires: [],
    },
    solutionDigital: {
      components: [
        { id: 'inOp', type: 'in_bit', x: 3, y: 2, value: 1, locked: true, label: 'OP' },
        { id: 'inA', type: 'in_bit', x: 3, y: 6, value: 1, locked: true, label: 'A' },
        { id: 'inB', type: 'in_bit', x: 3, y: 10, value: 0, locked: true, label: 'B' },
        { id: 'gAnd', type: 'and', x: 10, y: 5 },
        { id: 'gXor', type: 'xor', x: 10, y: 9 },
        { id: 'm1', type: 'mux', x: 16, y: 6 },
        { id: 'outQ', type: 'out_bit', x: 20, y: 6, locked: true, label: 'OUT' },
      ],
      wires: [
        { id: 'w1', fromComp: 'inA', fromPin: 0, toComp: 'gAnd', toPin: 0 },
        { id: 'w2', fromComp: 'inB', fromPin: 0, toComp: 'gAnd', toPin: 1 },
        { id: 'w3', fromComp: 'inA', fromPin: 0, toComp: 'gXor', toPin: 0 },
        { id: 'w4', fromComp: 'inB', fromPin: 0, toComp: 'gXor', toPin: 1 },
        { id: 'w5', fromComp: 'inOp', fromPin: 0, toComp: 'm1', toPin: 0 },
        { id: 'w6', fromComp: 'gAnd', fromPin: 2, toComp: 'm1', toPin: 1 },
        { id: 'w7', fromComp: 'gXor', fromPin: 2, toComp: 'm1', toPin: 2 },
        { id: 'w8', fromComp: 'm1', fromPin: 3, toComp: 'outQ', toPin: 0 },
      ],
    },
    objective: {
      kind: 'digital_truth_table',
      truthTable: [
        { inputs: { OP: 0, A: 0, B: 0 }, expected: { OUT: 0 } },
        { inputs: { OP: 0, A: 0, B: 1 }, expected: { OUT: 0 } },
        { inputs: { OP: 0, A: 1, B: 0 }, expected: { OUT: 0 } },
        { inputs: { OP: 0, A: 1, B: 1 }, expected: { OUT: 1 } },
        { inputs: { OP: 1, A: 0, B: 0 }, expected: { OUT: 0 } },
        { inputs: { OP: 1, A: 0, B: 1 }, expected: { OUT: 1 } },
        { inputs: { OP: 1, A: 1, B: 0 }, expected: { OUT: 1 } },
        { inputs: { OP: 1, A: 1, B: 1 }, expected: { OUT: 0 } },
      ],
    },
    hints: [
      {
        title: { zh: '第 1 级：并行计算，按需挑选', en: 'Hint 1: Compute Both, Select One' },
        body: {
          zh: '现代 CPU 的 ALU 会同时并行算出 AND 与 XOR 结果，再由 MUX（SEL 接 OP）瞬间挑选所需通道输出！',
          en: 'Compute AND and XOR in parallel, then feed them into MUX D0 and D1 controlled by SEL=OP.',
        },
      },
      {
        title: { zh: '第 2 级：接线对照', en: 'Hint 2: Pin Connections' },
        body: {
          zh: 'A,B→AND→MUX(D0)；A,B→XOR→MUX(D1)；OP→MUX(SEL)；MUX(Q)→OUT。',
          en: 'Wire A,B→AND→MUX(D0), A,B→XOR→MUX(D1), OP→MUX(SEL), and MUX(Q)→OUT.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Circuit' },
        body: { zh: '加载 ARC-8 可编程 ALU 切片参考电路。', en: 'Load the Programmable ALU Slice reference circuit.' },
      },
    ],
    benchmarkCost: 14,
    benchmarkMetric: 8,
  },

  /* ======================= CHAPTER 7–10 ASSEMBLY EXPANSION ======================= */
  '7-02': {
    id: '7-02',
    code: '7-02',
    chapterId: 7,
    era: 'pcb',
    engine: 'assembly',
    title: { zh: '巅峰对决：取较大值', en: 'Branching: Max of Two' },
    subtitle: { zh: '掌握减法比较与条件跳转（SUB + JGE）', en: 'Conditional Branching with SUB & JGE' },
    conceptTag: { zh: '条件分支 · SUB · JGE · 有符号比较', en: 'Conditional Branch · SUB & JGE' },
    storyBrief: {
      zh: '双核反应堆传来两组温度读数 A 与 B，主控程序必须挑出较高的温度值送往冷却系统！',
      en: 'Two reactor sensors send readings A and B. Compare them using SUB and JGE, and output the larger value!',
    },
    taskPrompt: {
      zh: '依次从 IN 读取两个整数 A 和 B，输出两者中的较大值 max(A, B) 到 OUT。',
      en: 'Read two numbers A and B from IN, and send max(A, B) to OUT.',
    },
    starterAssembly: `; 任务：读取两个数 A、B，输出较大的那一个
; 提示：SUB 计算 R3 = R1 - R2；若 R3 >= 0 (A >= B)，JGE 会跳转！
MOV IN, R1
MOV IN, R2
SUB
; 在下方添加 JGE 跳转逻辑并输出 R1 或 R2：
`,
    solutionAssembly: `; 取较大值参考解法
MOV IN, R1
MOV IN, R2
SUB
JGE out_a
MOV R2, OUT
JMP done
out_a:
MOV R1, OUT
done:`,
    objective: {
      kind: 'assembly_io',
      ioTests: [
        { inputs: [3, 9], expectedOutputs: [9] },
        { inputs: [15, 4], expectedOutputs: [15] },
        { inputs: [7, 7], expectedOutputs: [7] },
        { inputs: [0, 25], expectedOutputs: [25] },
      ],
    },
    hints: [
      {
        title: { zh: '第 1 级：差值判断大小', en: 'Hint 1: Compare by Subtraction' },
        body: {
          zh: '执行 SUB 后 R3 = A - B。如果 R3 >= 0 说明 A 较大（用 JGE 跳到输出 R1 的标签）；否则直接输出 R2 并跳过后面！',
          en: 'After SUB, R3 = A - B. Use JGE out_a to jump if A >= B; otherwise output R2 and JMP done.',
        },
      },
      {
        title: { zh: '第 2 级：防止穿透执行', en: 'Hint 2: Don’t Fall Through' },
        body: {
          zh: '输出 R2 后记得加一句 JMP done 跳过 out_a: 分支，否则会把两个数都输出出去！',
          en: 'Add JMP done after MOV R2, OUT so execution doesn’t fall through into out_a:.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Code' },
        body: { zh: '加载条件分支取较大值参考代码。', en: 'Load the conditional max(A, B) solution.' },
      },
    ],
    benchmarkCost: 9,
    benchmarkMetric: 28,
  },

  '7-04': {
    id: '7-04',
    code: '7-04',
    chapterId: 7,
    era: 'pcb',
    engine: 'assembly',
    title: { zh: '软件循环乘法器', en: 'Software Multiplier' },
    subtitle: { zh: '没有硬件乘法指令？用加法与循环构造乘法算法！', en: 'Build Multiplication from Addition & Loops' },
    conceptTag: { zh: '循环累加 · 寄存器调度 · 算法思维', en: 'Loop Accumulation · Register Allocation' },
    storyBrief: {
      zh: 'ARC-8 的极简 ALU 没有内置硬件乘法器，但凭借图灵完备性，只要把 A 连续累加 B 次，软件照样能算出任意乘积！',
      en: 'ARC-8 has no hardware MUL instruction—yet being Turing-complete, you can multiply A × B by looping addition B times!',
    },
    taskPrompt: {
      zh: '从 IN 读取两个非负整数 A 和 B，计算乘积 A × B 并写入 OUT（支持 B = 0 边界情况）。',
      en: 'Read A and B from IN, compute A × B via repeated addition, and output the product to OUT.',
    },
    starterAssembly: `; 软件乘法：计算 A × B
; R1 = A, R5 = 剩余次数 B, R4 = 累加结果 acc
MOV IN, R1
MOV IN, R5
IMM 0
MOV R0, R4        ; acc = 0
loop:
  MOV R5, R3      ; 检查计数器 B 是否归零
  JEQ done
  MOV R4, R2
  ADD             ; R3 = A + acc
  MOV R3, R4      ; acc = R3
  ; TODO: 将计数器 R5 减 1（注意保护 R1 中的 A），然后 JMP loop
done:
  MOV R4, OUT`,
    solutionAssembly: `; ARC-8 软件循环乘法器完整解法
MOV IN, R1
MOV IN, R5
IMM 0
MOV R0, R4        ; R4 = acc = 0
loop:
  MOV R5, R3      ; 把计数器 B 拷入 R3 供 JEQ 判断
  JEQ done        ; B == 0 则跳出循环
  MOV R4, R2      ; R2 = acc
  ADD             ; R3 = A + acc
  MOV R3, R4      ; 更新 acc
  IMM 1
  MOV R0, R2      ; R2 = 1
  MOV R1, R0      ; 暂存 A 到 R0
  MOV R5, R1      ; R1 = B
  SUB             ; R3 = B - 1
  MOV R3, R5      ; B = B - 1
  MOV R0, R1      ; 还原 A 到 R1
  JMP loop
done:
  MOV R4, OUT`,
    objective: {
      kind: 'assembly_io',
      ioTests: [
        { inputs: [3, 4], expectedOutputs: [12] },
        { inputs: [7, 6], expectedOutputs: [42] },
        { inputs: [9, 0], expectedOutputs: [0] },
        { inputs: [5, 5], expectedOutputs: [25] },
      ],
    },
    hints: [
      {
        title: { zh: '第 1 级：保护被乘数 A', en: 'Hint 1: Preserve A in R0' },
        body: {
          zh: '做 B = B - 1 时需要借用 R1 和 R2。先 IMM 1 再 MOV R0, R2 把 1 放入 R2，此时 R0 空闲，正好临时保存 R1(A)！',
          en: 'Load 1 into R2 via IMM 1 / MOV R0, R2, then temporarily stash R1 (A) into R0 while subtracting 1 from R5!',
        },
      },
      {
        title: { zh: '第 2 级：递减序列', en: 'Hint 2: Decrement Snippet' },
        body: {
          zh: '依次写：IMM 1 / MOV R0, R2 / MOV R1, R0 / MOV R5, R1 / SUB / MOV R3, R5 / MOV R0, R1 / JMP loop。',
          en: 'Add: IMM 1, MOV R0, R2, MOV R1, R0, MOV R5, R1, SUB, MOV R3, R5, MOV R0, R1, JMP loop.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Code' },
        body: { zh: '加载完整软件乘法器汇编代码。', en: 'Load the full software multiplier assembly.' },
      },
    ],
    benchmarkCost: 20,
    benchmarkMetric: 240,
  },

  '7-05': {
    id: '7-05',
    code: '8-05',
    chapterId: 8,
    era: 'pcb',
    engine: 'assembly',
    title: { zh: '斐波那契星图序列', en: 'Fibonacci Starmap Stream' },
    subtitle: { zh: '递推算法：连续输出自然界最著名的黄金数列', en: 'Generate the Fibonacci Sequence via Register Shifting' },
    conceptTag: { zh: '递推序列 · 寄存器轮换 · f(n) = f(n-1) + f(n-2)', en: 'Recurrence · Register Rotation' },
    storyBrief: {
      zh: '星际跃迁信标需要一段斐波那契校验码（1, 1, 2, 3, 5, 8, 13）来同步跃迁频率。用最简洁的寄存器轮换写出生成器！',
      en: 'The jump beacon expects a Fibonacci sync stream (1, 1, 2, 3, 5, 8, 13). Generate it cleanly by shifting R1, R2, and R3!',
    },
    taskPrompt: {
      zh: '无需读取输入，连续向 OUT 输出斐波那契数列的前 7 项：1, 1, 2, 3, 5, 8, 13。',
      en: 'Continuously output the first 7 Fibonacci numbers to OUT: 1, 1, 2, 3, 5, 8, 13.',
    },
    starterAssembly: `; 输出斐波那契数列：1, 1, 2, 3, 5, 8, 13
; 提示：R1 保存前一项 a，R2 保存当前项 b
IMM 0
MOV R0, R1        ; a = 0
IMM 1
MOV R0, R2        ; b = 1
MOV R2, OUT       ; 输出第 1 项：1
loop:
  ; TODO: 计算 R3 = R1 + R2，输出 R3，再把 R2→R1、R3→R2，跳回 loop！
`,
    solutionAssembly: `; 斐波那契数列参考解法
IMM 0
MOV R0, R1        ; a = 0
IMM 1
MOV R0, R2        ; b = 1
MOV R2, OUT       ; 输出 1
loop:
  ADD             ; R3 = a + b
  MOV R3, OUT     ; 输出下一项
  MOV R2, R1      ; a = b
  MOV R3, R2      ; b = next
  JMP loop`,
    objective: {
      kind: 'assembly_io',
      ioTests: [{ inputs: [], expectedOutputs: [1, 1, 2, 3, 5, 8, 13] }],
    },
    hints: [
      {
        title: { zh: '第 1 级：滑动窗口', en: 'Hint 1: Sliding Pair' },
        body: {
          zh: '每次 ADD 算出新项 R3 = R1 + R2 并输出后，只要把旧 b 移给 a（MOV R2, R1），再把新项移给 b（MOV R3, R2）即可！',
          en: 'After ADD and MOV R3, OUT, shift the window: MOV R2, R1 then MOV R3, R2, and JMP loop!',
        },
      },
      {
        title: { zh: '第 2 级：注意赋值顺序', en: 'Hint 2: Order Matters' },
        body: {
          zh: '必须先执行 MOV R2, R1，再执行 MOV R3, R2，否则旧的 R2 会被提前覆盖掉。',
          en: 'Always copy R2 into R1 BEFORE overwriting R2 with R3.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Code' },
        body: { zh: '加载 11 行斐波那契生成器参考代码。', en: 'Load the 11-instruction Fibonacci solution.' },
      },
    ],
    benchmarkCost: 11,
    benchmarkMetric: 42,
  },
};
