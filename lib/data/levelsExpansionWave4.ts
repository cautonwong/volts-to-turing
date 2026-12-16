import { GameLevel } from '../sim/types';

/**
 * Wave 4 Expansion Pack — 23 Handcrafted Levels across Chapters 2, 4, 5, 6, 7, 8 & 9:
 * - Completes Chapter 2 to 16/16 (100%): 2-03, 2-09
 * - Completes Chapter 4 to 15/15 (100%): 4-04, 4-13, 4-14, 4-15
 * - Completes Chapter 5 to 11/11 (100%): 5-01, 5-02, 5-03, 5-07
 * - Expands Chapter 6 (ARC-8 Hardware) to 10 levels: 6-07, 6-08, 6-09, 6-10
 * - Expands Chapter 7 (ARC-8 Assembly Basics) to 8 levels: 7-07..7-10
 * - Expands Chapter 8 (Classic Algorithms) to 8 levels: 8-06..8-08
 * - Expands Chapter 9 (Data Structures & Escape) to 8 levels: 9-07, 9-08 (+ 9-08 Maze Boss)
 * Brings total playable campaign levels to 100 (+ 2 Sandboxes = 102 stages).
 */
export const EXPANSION_LEVELS_W4: Record<string, GameLevel> = {
  /* ==================== CHAPTER 2 COMPLETION (16/16 = 100%) ==================== */
  '2-03': {
    id: '2-03',
    code: '2-03',
    chapterId: 2,
    era: 'breadboard',
    engine: 'analog',
    title: { zh: '基尔霍夫电压定律 (KVL)', en: 'Kirchhoff’s Voltage Law (KVL)' },
    subtitle: { zh: '串联三电阻分压链实证', en: 'Three-Resistor Series Voltage Divider' },
    conceptTag: { zh: 'KVL · ΣU = E · 串联按阻值分压', en: 'KVL · Series Voltage Division' },
    storyBrief: {
      zh: '在闭合回路中，沿任意方向绕行一周，各元件压降之和恒等于电源电动势（基尔霍夫电压定律 KVL）。',
      en: 'Around any closed loop, the sum of voltage drops equals the supply EMF (Kirchhoff’s Voltage Law).',
    },
    taskPrompt: {
      zh: '12V 电源串联 20Ω、40Ω、60Ω 三颗电阻（总阻 120Ω）。补全串联回路并将电压表 V1 并联测出中间 40Ω 电阻两端的精准分压（4.0V）！',
      en: 'Complete the 12V series loop through 20Ω, 40Ω, and 60Ω resistors, then wire voltmeter V1 across the middle 40Ω resistor to verify 4.0V!',
    },
    allowedAnalog: ['resistor', 'voltmeter'],
    initialAnalog: {
      components: [
        { id: 'bat1', type: 'battery', x: 4, y: 6, voltage: 12, internalResistance: 0, rotation: 90, locked: true, label: '12V' },
        { id: 'r1', type: 'resistor', x: 9, y: 3, resistance: 20, locked: true, label: '20Ω' },
        { id: 'r2', type: 'resistor', x: 15, y: 3, resistance: 40, locked: true, label: '40Ω' },
        { id: 'r3', type: 'resistor', x: 15, y: 9, resistance: 60, locked: true, label: '60Ω' },
        { id: 'vm1', type: 'voltmeter', x: 15, y: 6, locked: true, label: 'V1' },
      ],
      wires: [
        { id: 'w1', fromComp: 'bat1', fromPin: 0, toComp: 'r1', toPin: 0 },
        { id: 'w2', fromComp: 'r1', fromPin: 1, toComp: 'r2', toPin: 0 },
        { id: 'w3', fromComp: 'r3', fromPin: 0, toComp: 'bat1', toPin: 1 },
      ],
    },
    solutionAnalog: {
      components: [
        { id: 'bat1', type: 'battery', x: 4, y: 6, voltage: 12, internalResistance: 0, rotation: 90, locked: true, label: '12V' },
        { id: 'r1', type: 'resistor', x: 9, y: 3, resistance: 20, locked: true, label: '20Ω' },
        { id: 'r2', type: 'resistor', x: 15, y: 3, resistance: 40, locked: true, label: '40Ω' },
        { id: 'r3', type: 'resistor', x: 15, y: 9, resistance: 60, locked: true, label: '60Ω' },
        { id: 'vm1', type: 'voltmeter', x: 15, y: 6, locked: true, label: 'V1' },
      ],
      wires: [
        { id: 'w1', fromComp: 'bat1', fromPin: 0, toComp: 'r1', toPin: 0 },
        { id: 'w2', fromComp: 'r1', fromPin: 1, toComp: 'r2', toPin: 0 },
        { id: 'w3', fromComp: 'r3', fromPin: 0, toComp: 'bat1', toPin: 1 },
        { id: 'w4', fromComp: 'r2', fromPin: 1, toComp: 'r3', toPin: 1 },
        { id: 'w5', fromComp: 'vm1', fromPin: 0, toComp: 'r2', toPin: 0 },
        { id: 'w6', fromComp: 'vm1', fromPin: 1, toComp: 'r2', toPin: 1 },
      ],
    },
    objective: { kind: 'analog_kvl_loop', targetMin: 3.8, targetMax: 4.2 },
    hints: [
      {
        title: { zh: '第 1 级：KVL 分压公式', en: 'Hint 1: KVL Ratio' },
        body: {
          zh: '总电阻 R = 20 + 40 + 60 = 120Ω，电流 I = 0.1A。三段压降依次为 2V、4V、6V，总和恰好 12V！',
          en: 'Total R = 120Ω, I = 0.1A. Drops are 2V, 4V, and 6V, summing cleanly to 12V.',
        },
      },
      {
        title: { zh: '第 2 级：补全串联与并表', en: 'Hint 2: Wire R2→R3 & Voltmeter' },
        body: {
          zh: '把 R2 右端连到 R3 右端闭合回路，再把 V1 的左右两端分别并联到 R2 的左右两端！',
          en: 'Connect R2 right pin to R3 right pin to close the loop, then connect V1 pins across R2.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Circuit' },
        body: { zh: '加载 KVL 三电阻分压实证电路。', en: 'Load the KVL divider reference circuit.' },
      },
    ],
    benchmarkCost: 5,
    benchmarkMetric: 40,
  },

  '2-09': {
    id: '2-09',
    code: '2-09',
    chapterId: 2,
    era: 'breadboard',
    engine: 'analog',
    title: { zh: 'RC 放电缓灭曲线', en: 'RC Exponential Discharge' },
    subtitle: { zh: '预充电容经泄放电阻平滑衰减', en: 'Pre-Charged Capacitor Decay Through Bleed Resistor' },
    conceptTag: { zh: 'RC 放电 · V(t) = V₀ · e^(-t/RC)', en: 'RC Decay · τ = R·C' },
    storyBrief: {
      zh: '断电瞬间，大电容中储存的电荷会经泄放电阻缓慢释放，这正是电梯灯缓灭与电源关机安全泄放的原理。',
      en: 'When power disconnects, a charged capacitor bleeds energy smoothly through a discharge resistor.',
    },
    taskPrompt: {
      zh: '预充至 5V 的 5mF 电容已接地。请把电容上端经开关 S1 与 100Ω 泄放电阻接至地（GND），并将 OUT 探针接在电容/开关节点验证指数放电！',
      en: 'Wire the pre-charged 5mF capacitor top → switch S1 → 100Ω bleed resistor → GND, tap OUT, and close S1 to verify exponential decay!',
    },
    allowedAnalog: ['resistor', 'capacitor', 'switch', 'gnd'],
    initialAnalog: {
      components: [
        { id: 'c1', type: 'capacitor', x: 6, y: 7, capacitance: 0.005, rotation: 90, locked: true, label: '5mF' },
        { id: 'gnd1', type: 'gnd', x: 6, y: 11, locked: true, label: 'GND' },
        { id: 'sw1', type: 'switch', x: 11, y: 4, closed: false, locked: true, label: 'BLEED' },
        { id: 'r1', type: 'resistor', x: 16, y: 7, resistance: 100, rotation: 90, locked: true, label: '100Ω' },
        { id: 'gnd2', type: 'gnd', x: 16, y: 11, locked: true, label: 'GND' },
        { id: 'out1', type: 'probe_out', x: 19, y: 4, locked: true, label: 'OUT' },
      ],
      wires: [
        { id: 'w1', fromComp: 'c1', fromPin: 1, toComp: 'gnd1', toPin: 0 },
        { id: 'w2', fromComp: 'r1', fromPin: 1, toComp: 'gnd2', toPin: 0 },
      ],
    },
    solutionAnalog: {
      components: [
        { id: 'c1', type: 'capacitor', x: 6, y: 7, capacitance: 0.005, rotation: 90, locked: true, label: '5mF' },
        { id: 'gnd1', type: 'gnd', x: 6, y: 11, locked: true, label: 'GND' },
        { id: 'sw1', type: 'switch', x: 11, y: 4, closed: true, locked: true, label: 'BLEED' },
        { id: 'r1', type: 'resistor', x: 16, y: 7, resistance: 100, rotation: 90, locked: true, label: '100Ω' },
        { id: 'gnd2', type: 'gnd', x: 16, y: 11, locked: true, label: 'GND' },
        { id: 'out1', type: 'probe_out', x: 19, y: 4, locked: true, label: 'OUT' },
      ],
      wires: [
        { id: 'w1', fromComp: 'c1', fromPin: 1, toComp: 'gnd1', toPin: 0 },
        { id: 'w2', fromComp: 'r1', fromPin: 1, toComp: 'gnd2', toPin: 0 },
        { id: 'w3', fromComp: 'c1', fromPin: 0, toComp: 'sw1', toPin: 0 },
        { id: 'w4', fromComp: 'sw1', fromPin: 1, toComp: 'r1', toPin: 0 },
        { id: 'w5', fromComp: 'r1', fromPin: 0, toComp: 'out1', toPin: 0 },
      ],
    },
    objective: { kind: 'analog_rc_discharge', targetMax: 1.5 },
    hints: [
      {
        title: { zh: '第 1 级：泄放通道', en: 'Hint 1: Discharge Path' },
        body: {
          zh: '电容底端与电阻底端均已接地，只需用开关把电容上端连向电阻上端即可构成闭合泄放环。',
          en: 'Connect capacitor top → switch → resistor top so stored charge can bleed to GND.',
        },
      },
      {
        title: { zh: '第 2 级：监测波形', en: 'Hint 2: Connect OUT Probe' },
        body: {
          zh: '将 OUT 探针接到电阻上端并合上 BLEED 开关，点击“验证测试”系统会自动预充 5V 并追踪指数衰减！',
          en: 'Wire OUT to the top of the resistor and close BLEED, then click Verify to test the 5V decay curve!',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Circuit' },
        body: { zh: '加载标准 RC 放电回路。', en: 'Load the RC discharge reference circuit.' },
      },
    ],
    benchmarkCost: 6,
    benchmarkMetric: 42,
  },

  /* ==================== CHAPTER 4 COMPLETION (15/15 = 100%) ==================== */
  '4-04': {
    id: '4-04',
    code: '4-04',
    chapterId: 4,
    era: 'pcb',
    engine: 'digital',
    title: { zh: '1-to-2 数据分配器 (DEMUX)', en: '1-to-2 Demultiplexer (DEMUX)' },
    subtitle: { zh: '多路选择器的逆操作：单路输入定向分流', en: 'Route One Input Signal to Channel Y0 or Y1' },
    conceptTag: { zh: '数据路由 · Y0=IN·¬S · Y1=IN·S', en: 'DEMUX · Signal Routing' },
    storyBrief: {
      zh: 'MUX 把多路数据汇聚成一路，而 DEMUX 恰好相反——根据选择位 SEL 把单个数据精准投递到 Y0 或 Y1 两条通道！',
      en: 'The inverse of a MUX: steer input bit IN onto Y0 when SEL=0, or onto Y1 when SEL=1.',
    },
    taskPrompt: {
      zh: '当 SEL=0 时，Y0 = IN 且 Y1 = 0；当 SEL=1 时，Y0 = 0 且 Y1 = IN。',
      en: 'Output Y0 = IN (Y1 = 0) when SEL=0, and Y1 = IN (Y0 = 0) when SEL=1.',
    },
    allowedDigital: ['and', 'not', 'nand'],
    initialDigital: {
      components: [
        { id: 'inD', type: 'in_bit', x: 4, y: 4, value: 1, locked: true, label: 'IN' },
        { id: 'inS', type: 'in_bit', x: 4, y: 8, value: 0, locked: true, label: 'SEL' },
        { id: 'out0', type: 'out_bit', x: 19, y: 4, locked: true, label: 'Y0' },
        { id: 'out1', type: 'out_bit', x: 19, y: 8, locked: true, label: 'Y1' },
      ],
      wires: [],
    },
    solutionDigital: {
      components: [
        { id: 'inD', type: 'in_bit', x: 4, y: 4, value: 1, locked: true, label: 'IN' },
        { id: 'inS', type: 'in_bit', x: 4, y: 8, value: 0, locked: true, label: 'SEL' },
        { id: 'n1', type: 'not', x: 9, y: 6 },
        { id: 'a0', type: 'and', x: 14, y: 4 },
        { id: 'a1', type: 'and', x: 14, y: 8 },
        { id: 'out0', type: 'out_bit', x: 19, y: 4, locked: true, label: 'Y0' },
        { id: 'out1', type: 'out_bit', x: 19, y: 8, locked: true, label: 'Y1' },
      ],
      wires: [
        { id: 'w1', fromComp: 'inS', fromPin: 0, toComp: 'n1', toPin: 0 },
        { id: 'w2', fromComp: 'inD', fromPin: 0, toComp: 'a0', toPin: 0 },
        { id: 'w3', fromComp: 'n1', fromPin: 1, toComp: 'a0', toPin: 1 },
        { id: 'w4', fromComp: 'inD', fromPin: 0, toComp: 'a1', toPin: 0 },
        { id: 'w5', fromComp: 'inS', fromPin: 0, toComp: 'a1', toPin: 1 },
        { id: 'w6', fromComp: 'a0', fromPin: 2, toComp: 'out0', toPin: 0 },
        { id: 'w7', fromComp: 'a1', fromPin: 2, toComp: 'out1', toPin: 0 },
      ],
    },
    objective: {
      kind: 'digital_truth_table',
      truthTable: [
        { inputs: { IN: 0, SEL: 0 }, expected: { Y0: 0, Y1: 0 } },
        { inputs: { IN: 0, SEL: 1 }, expected: { Y0: 0, Y1: 0 } },
        { inputs: { IN: 1, SEL: 0 }, expected: { Y0: 1, Y1: 0 } },
        { inputs: { IN: 1, SEL: 1 }, expected: { Y0: 0, Y1: 1 } },
      ],
    },
    hints: [
      {
        title: { zh: '第 1 级：门控选通', en: 'Hint 1: Gated Channels' },
        body: {
          zh: '两个输出分别对应：Y0 = IN AND NOT(SEL)，Y1 = IN AND SEL。',
          en: 'Use two AND gates: Y0 = IN AND NOT(SEL), Y1 = IN AND SEL.',
        },
      },
      {
        title: { zh: '第 2 级：元件清单', en: 'Hint 2: Parts Needed' },
        body: {
          zh: '1 个 NOT 门反相 SEL，加上 2 个 AND 门分别驱动 Y0 和 Y1。',
          en: 'Place 1 NOT gate for SEL and 2 AND gates feeding Y0 and Y1.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Circuit' },
        body: { zh: '加载 1-to-2 数据分配器方案。', en: 'Load the 1-to-2 DEMUX reference circuit.' },
      },
    ],
    benchmarkCost: 8,
    benchmarkMetric: 4,
  },

  '4-13': {
    id: '4-13',
    code: '4-13',
    chapterId: 4,
    era: 'pcb',
    engine: 'digital',
    title: { zh: '2位二进制递增器 (+1)', en: '2-Bit Binary Incrementer (+1)' },
    subtitle: { zh: 'CPU 程序计数器 PC+1 的专用高速算术单元', en: 'Dedicated +1 Adder Behind CPU Program Counters' },
    conceptTag: { zh: '算术优化 · [S1,S0,C] = A + 1', en: 'Incrementer · A + 1' },
    storyBrief: {
      zh: '每执行完一条指令，CPU 都需要把指令地址加 1。比起完整的加法器，专用的 +1 递增器只需 3 颗逻辑门！',
      en: 'CPUs increment the Program Counter every cycle. A dedicated +1 incrementer takes only 3 gates!',
    },
    taskPrompt: {
      zh: '计算 2 位无符号数 [A1, A0] + 1，输出结果 [S1, S0] 以及溢出进位 Cout（例如 11 + 1 → S1=0, S0=0, Cout=1）。',
      en: 'Compute [A1, A0] + 1, outputting [S1, S0] and overflow carry Cout.',
    },
    allowedDigital: ['not', 'xor', 'and', 'half_adder'],
    initialDigital: {
      components: [
        { id: 'inA1', type: 'in_bit', x: 4, y: 4, value: 1, locked: true, label: 'A1' },
        { id: 'inA0', type: 'in_bit', x: 4, y: 8, value: 1, locked: true, label: 'A0' },
        { id: 'outS1', type: 'out_bit', x: 19, y: 3, locked: true, label: 'S1' },
        { id: 'outS0', type: 'out_bit', x: 19, y: 6, locked: true, label: 'S0' },
        { id: 'outC', type: 'out_bit', x: 19, y: 9, locked: true, label: 'Cout' },
      ],
      wires: [],
    },
    solutionDigital: {
      components: [
        { id: 'inA1', type: 'in_bit', x: 4, y: 4, value: 1, locked: true, label: 'A1' },
        { id: 'inA0', type: 'in_bit', x: 4, y: 8, value: 1, locked: true, label: 'A0' },
        { id: 'x1', type: 'xor', x: 11, y: 3 },
        { id: 'n0', type: 'not', x: 11, y: 6 },
        { id: 'a1', type: 'and', x: 11, y: 9 },
        { id: 'outS1', type: 'out_bit', x: 19, y: 3, locked: true, label: 'S1' },
        { id: 'outS0', type: 'out_bit', x: 19, y: 6, locked: true, label: 'S0' },
        { id: 'outC', type: 'out_bit', x: 19, y: 9, locked: true, label: 'Cout' },
      ],
      wires: [
        { id: 'w1', fromComp: 'inA1', fromPin: 0, toComp: 'x1', toPin: 0 },
        { id: 'w2', fromComp: 'inA0', fromPin: 0, toComp: 'x1', toPin: 1 },
        { id: 'w3', fromComp: 'inA0', fromPin: 0, toComp: 'n0', toPin: 0 },
        { id: 'w4', fromComp: 'inA1', fromPin: 0, toComp: 'a1', toPin: 0 },
        { id: 'w5', fromComp: 'inA0', fromPin: 0, toComp: 'a1', toPin: 1 },
        { id: 'w6', fromComp: 'x1', fromPin: 2, toComp: 'outS1', toPin: 0 },
        { id: 'w7', fromComp: 'n0', fromPin: 1, toComp: 'outS0', toPin: 0 },
        { id: 'w8', fromComp: 'a1', fromPin: 2, toComp: 'outC', toPin: 0 },
      ],
    },
    objective: {
      kind: 'digital_truth_table',
      truthTable: [
        { inputs: { A1: 0, A0: 0 }, expected: { S1: 0, S0: 1, Cout: 0 } },
        { inputs: { A1: 0, A0: 1 }, expected: { S1: 1, S0: 0, Cout: 0 } },
        { inputs: { A1: 1, A0: 0 }, expected: { S1: 1, S0: 1, Cout: 0 } },
        { inputs: { A1: 1, A0: 1 }, expected: { S1: 0, S0: 0, Cout: 1 } },
      ],
    },
    hints: [
      {
        title: { zh: '第 1 级：低位必翻转', en: 'Hint 1: Low Bit Always Flips' },
        body: {
          zh: '加 1 后最低位必然取反：S0 = NOT(A0)，且低位仅当 A0=1 时向高位进位。',
          en: 'Adding 1 always flips A0 (S0 = NOT(A0)) and carries to bit 1 iff A0=1.',
        },
      },
      {
        title: { zh: '第 2 级：三门组合', en: 'Hint 2: Three-Gate Formula' },
        body: {
          zh: 'S0 = NOT(A0)，S1 = A1 XOR A0，Cout = A1 AND A0！',
          en: 'Wire S0 = NOT(A0), S1 = A1 XOR A0, and Cout = A1 AND A0!',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Circuit' },
        body: { zh: '加载 2 位递增器参考电路。', en: 'Load the 2-bit incrementer circuit.' },
      },
    ],
    benchmarkCost: 10,
    benchmarkMetric: 4,
  },

  '4-14': {
    id: '4-14',
    code: '4-14',
    chapterId: 4,
    era: 'pcb',
    engine: 'digital',
    title: { zh: '2位数值比较器 (A > B)', en: '2-Bit Magnitude Comparator (A > B)' },
    subtitle: { zh: '判断两位无符号二进制数的大小关系', en: 'Compare Two 2-Bit Unsigned Numbers' },
    conceptTag: { zh: '高位优先 · A1>B1 或 (A1=B1 且 A0>B0)', en: 'MSB Priority Comparison' },
    storyBrief: {
      zh: '要让计算机执行 if (A > B)，硬件必须从最高位开始逐位比大小：高位已分胜负则直接定论，高位相等再比低位！',
      en: 'Hardware compares numbers MSB-first: A > B if bit 1 wins, or bit 1 ties and bit 0 wins!',
    },
    taskPrompt: {
      zh: '比较两位无符号数 A=[A1,A0] 与 B=[B1,B0]：仅当 A > B 时输出 GT = 1，否则输出 0。',
      en: 'Output GT = 1 strictly when unsigned 2-bit number [A1,A0] > [B1,B0].',
    },
    allowedDigital: ['not', 'and', 'or', 'xnor', 'xor'],
    initialDigital: {
      components: [
        { id: 'inA1', type: 'in_bit', x: 3, y: 2, value: 1, locked: true, label: 'A1' },
        { id: 'inB1', type: 'in_bit', x: 3, y: 5, value: 0, locked: true, label: 'B1' },
        { id: 'inA0', type: 'in_bit', x: 3, y: 8, value: 0, locked: true, label: 'A0' },
        { id: 'inB0', type: 'in_bit', x: 3, y: 11, value: 1, locked: true, label: 'B0' },
        { id: 'outGT', type: 'out_bit', x: 20, y: 6, locked: true, label: 'GT' },
      ],
      wires: [],
    },
    solutionDigital: {
      components: [
        { id: 'inA1', type: 'in_bit', x: 3, y: 2, value: 1, locked: true, label: 'A1' },
        { id: 'inB1', type: 'in_bit', x: 3, y: 5, value: 0, locked: true, label: 'B1' },
        { id: 'inA0', type: 'in_bit', x: 3, y: 8, value: 0, locked: true, label: 'A0' },
        { id: 'inB0', type: 'in_bit', x: 3, y: 11, value: 1, locked: true, label: 'B0' },
        { id: 'nb1', type: 'not', x: 7, y: 5 },
        { id: 'nb0', type: 'not', x: 7, y: 11 },
        { id: 'gt1', type: 'and', x: 11, y: 3 },
        { id: 'eq1', type: 'xnor', x: 11, y: 6 },
        { id: 'gt0', type: 'and', x: 11, y: 10 },
        { id: 'tie_gt0', type: 'and', x: 15, y: 8 },
        { id: 'or_out', type: 'or', x: 17, y: 5 },
        { id: 'outGT', type: 'out_bit', x: 20, y: 6, locked: true, label: 'GT' },
      ],
      wires: [
        { id: 'w1', fromComp: 'inB1', fromPin: 0, toComp: 'nb1', toPin: 0 },
        { id: 'w2', fromComp: 'inB0', fromPin: 0, toComp: 'nb0', toPin: 0 },
        { id: 'w3', fromComp: 'inA1', fromPin: 0, toComp: 'gt1', toPin: 0 },
        { id: 'w4', fromComp: 'nb1', fromPin: 1, toComp: 'gt1', toPin: 1 },
        { id: 'w5', fromComp: 'inA1', fromPin: 0, toComp: 'eq1', toPin: 0 },
        { id: 'w6', fromComp: 'inB1', fromPin: 0, toComp: 'eq1', toPin: 1 },
        { id: 'w7', fromComp: 'inA0', fromPin: 0, toComp: 'gt0', toPin: 0 },
        { id: 'w8', fromComp: 'nb0', fromPin: 1, toComp: 'gt0', toPin: 1 },
        { id: 'w9', fromComp: 'eq1', fromPin: 2, toComp: 'tie_gt0', toPin: 0 },
        { id: 'w10', fromComp: 'gt0', fromPin: 2, toComp: 'tie_gt0', toPin: 1 },
        { id: 'w11', fromComp: 'gt1', fromPin: 2, toComp: 'or_out', toPin: 0 },
        { id: 'w12', fromComp: 'tie_gt0', fromPin: 2, toComp: 'or_out', toPin: 1 },
        { id: 'w13', fromComp: 'or_out', fromPin: 2, toComp: 'outGT', toPin: 0 },
      ],
    },
    objective: {
      kind: 'digital_truth_table',
      truthTable: [
        { inputs: { A1: 0, A0: 0, B1: 0, B0: 0 }, expected: { GT: 0 } },
        { inputs: { A1: 0, A0: 0, B1: 0, B0: 1 }, expected: { GT: 0 } },
        { inputs: { A1: 0, A0: 0, B1: 1, B0: 0 }, expected: { GT: 0 } },
        { inputs: { A1: 0, A0: 0, B1: 1, B0: 1 }, expected: { GT: 0 } },
        { inputs: { A1: 0, A0: 1, B1: 0, B0: 0 }, expected: { GT: 1 } },
        { inputs: { A1: 0, A0: 1, B1: 0, B0: 1 }, expected: { GT: 0 } },
        { inputs: { A1: 0, A0: 1, B1: 1, B0: 0 }, expected: { GT: 0 } },
        { inputs: { A1: 0, A0: 1, B1: 1, B0: 1 }, expected: { GT: 0 } },
        { inputs: { A1: 1, A0: 0, B1: 0, B0: 0 }, expected: { GT: 1 } },
        { inputs: { A1: 1, A0: 0, B1: 0, B0: 1 }, expected: { GT: 1 } },
        { inputs: { A1: 1, A0: 0, B1: 1, B0: 0 }, expected: { GT: 0 } },
        { inputs: { A1: 1, A0: 0, B1: 1, B0: 1 }, expected: { GT: 0 } },
        { inputs: { A1: 1, A0: 1, B1: 0, B0: 0 }, expected: { GT: 1 } },
        { inputs: { A1: 1, A0: 1, B1: 0, B0: 1 }, expected: { GT: 1 } },
        { inputs: { A1: 1, A0: 1, B1: 1, B0: 0 }, expected: { GT: 1 } },
        { inputs: { A1: 1, A0: 1, B1: 1, B0: 1 }, expected: { GT: 0 } },
      ],
    },
    hints: [
      {
        title: { zh: '第 1 级：布尔分解', en: 'Hint 1: Boolean Decomposition' },
        body: {
          zh: '单比特 A > B 等价于 A AND NOT(B)；高位相等等价于 XNOR(A1, B1)。',
          en: 'Single-bit A > B is (A AND NOT B); MSB tie is XNOR(A1, B1).',
        },
      },
      {
        title: { zh: '第 2 级：汇总公式', en: 'Hint 2: Combined Expression' },
        body: {
          zh: 'GT = (A1 AND NOT B1) OR (XNOR(A1, B1) AND A0 AND NOT B0)。',
          en: 'Wire GT = (A1·¬B1) OR (XNOR(A1,B1)·A0·¬B0).',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Circuit' },
        body: { zh: '加载 2 位数值比较器参考电路。', en: 'Load the 2-bit comparator circuit.' },
      },
    ],
    benchmarkCost: 21,
    benchmarkMetric: 10,
  },

  '4-15': {
    id: '4-15',
    code: '4-15',
    chapterId: 4,
    era: 'pcb',
    engine: 'digital',
    isBoss: true,
    title: { zh: '2位二进制减法器 (Boss)', en: '2-Bit Binary Subtractor (Boss)' },
    subtitle: { zh: '第四篇收官之战：带借位标志的完整减法运算', en: 'Chapter 4 Finale: 2-Bit Subtraction with Borrow Flag' },
    conceptTag: { zh: '算术终极试炼 · D = A - B · BORROW', en: '2-Bit Subtractor · Borrow Chain' },
    storyBrief: {
      zh: '有了加法、比较与减法，我们的二进制算术篇章便彻底圆满！搭建带借位（BORROW）输出的 2 位减法器。',
      en: 'Complete Chapter 4 by forging a full 2-bit subtractor with Borrow-Out (BORROW = 1 iff A < B)!',
    },
    taskPrompt: {
      zh: '计算 A - B（模 4）输出差值 [D1, D0]，并在 A < B 发生借位时置 BORROW = 1。',
      en: 'Compute [D1, D0] = (A - B) mod 4 and assert BORROW = 1 whenever A < B.',
    },
    allowedDigital: ['xor', 'xnor', 'and', 'or', 'not'],
    initialDigital: {
      components: [
        { id: 'inA1', type: 'in_bit', x: 3, y: 2, value: 1, locked: true, label: 'A1' },
        { id: 'inB1', type: 'in_bit', x: 3, y: 5, value: 1, locked: true, label: 'B1' },
        { id: 'inA0', type: 'in_bit', x: 3, y: 8, value: 0, locked: true, label: 'A0' },
        { id: 'inB0', type: 'in_bit', x: 3, y: 11, value: 1, locked: true, label: 'B0' },
        { id: 'outD1', type: 'out_bit', x: 20, y: 3, locked: true, label: 'D1' },
        { id: 'outD0', type: 'out_bit', x: 20, y: 7, locked: true, label: 'D0' },
        { id: 'outBr', type: 'out_bit', x: 20, y: 11, locked: true, label: 'BORROW' },
      ],
      wires: [],
    },
    solutionDigital: {
      components: [
        { id: 'inA1', type: 'in_bit', x: 3, y: 2, value: 1, locked: true, label: 'A1' },
        { id: 'inB1', type: 'in_bit', x: 3, y: 5, value: 1, locked: true, label: 'B1' },
        { id: 'inA0', type: 'in_bit', x: 3, y: 8, value: 0, locked: true, label: 'A0' },
        { id: 'inB0', type: 'in_bit', x: 3, y: 11, value: 1, locked: true, label: 'B0' },
        { id: 'na1', type: 'not', x: 7, y: 2 },
        { id: 'na0', type: 'not', x: 7, y: 8 },
        { id: 'x1', type: 'xor', x: 11, y: 3 },
        { id: 'eq1', type: 'xnor', x: 11, y: 6 },
        { id: 'x0', type: 'xor', x: 11, y: 8 },
        { id: 'bl', type: 'and', x: 11, y: 11 },
        { id: 'd1', type: 'xor', x: 15, y: 3 },
        { id: 'bh1', type: 'and', x: 15, y: 10 },
        { id: 'bh2', type: 'and', x: 15, y: 6 },
        { id: 'bor', type: 'or', x: 17, y: 11 },
        { id: 'outD1', type: 'out_bit', x: 20, y: 3, locked: true, label: 'D1' },
        { id: 'outD0', type: 'out_bit', x: 20, y: 7, locked: true, label: 'D0' },
        { id: 'outBr', type: 'out_bit', x: 20, y: 11, locked: true, label: 'BORROW' },
      ],
      wires: [
        { id: 'w1', fromComp: 'inA1', fromPin: 0, toComp: 'na1', toPin: 0 },
        { id: 'w2', fromComp: 'inA0', fromPin: 0, toComp: 'na0', toPin: 0 },
        { id: 'w3', fromComp: 'inA1', fromPin: 0, toComp: 'x1', toPin: 0 },
        { id: 'w4', fromComp: 'inB1', fromPin: 0, toComp: 'x1', toPin: 1 },
        { id: 'w5', fromComp: 'inA1', fromPin: 0, toComp: 'eq1', toPin: 0 },
        { id: 'w6', fromComp: 'inB1', fromPin: 0, toComp: 'eq1', toPin: 1 },
        { id: 'w7', fromComp: 'inA0', fromPin: 0, toComp: 'x0', toPin: 0 },
        { id: 'w8', fromComp: 'inB0', fromPin: 0, toComp: 'x0', toPin: 1 },
        { id: 'w9', fromComp: 'na0', fromPin: 1, toComp: 'bl', toPin: 0 },
        { id: 'w10', fromComp: 'inB0', fromPin: 0, toComp: 'bl', toPin: 1 },
        { id: 'w11', fromComp: 'x1', fromPin: 2, toComp: 'd1', toPin: 0 },
        { id: 'w12', fromComp: 'bl', fromPin: 2, toComp: 'd1', toPin: 1 },
        { id: 'w13', fromComp: 'na1', fromPin: 1, toComp: 'bh1', toPin: 0 },
        { id: 'w14', fromComp: 'inB1', fromPin: 0, toComp: 'bh1', toPin: 1 },
        { id: 'w15', fromComp: 'eq1', fromPin: 2, toComp: 'bh2', toPin: 0 },
        { id: 'w16', fromComp: 'bl', fromPin: 2, toComp: 'bh2', toPin: 1 },
        { id: 'w17', fromComp: 'bh1', fromPin: 2, toComp: 'bor', toPin: 0 },
        { id: 'w18', fromComp: 'bh2', fromPin: 2, toComp: 'bor', toPin: 1 },
        { id: 'w19', fromComp: 'd1', fromPin: 2, toComp: 'outD1', toPin: 0 },
        { id: 'w20', fromComp: 'x0', fromPin: 2, toComp: 'outD0', toPin: 0 },
        { id: 'w21', fromComp: 'bor', fromPin: 2, toComp: 'outBr', toPin: 0 },
      ],
    },
    objective: {
      kind: 'digital_truth_table',
      truthTable: [
        { inputs: { A1: 0, A0: 0, B1: 0, B0: 0 }, expected: { D1: 0, D0: 0, BORROW: 0 } },
        { inputs: { A1: 0, A0: 0, B1: 0, B0: 1 }, expected: { D1: 1, D0: 1, BORROW: 1 } },
        { inputs: { A1: 0, A0: 0, B1: 1, B0: 0 }, expected: { D1: 1, D0: 0, BORROW: 1 } },
        { inputs: { A1: 0, A0: 0, B1: 1, B0: 1 }, expected: { D1: 0, D0: 1, BORROW: 1 } },
        { inputs: { A1: 0, A0: 1, B1: 0, B0: 0 }, expected: { D1: 0, D0: 1, BORROW: 0 } },
        { inputs: { A1: 0, A0: 1, B1: 0, B0: 1 }, expected: { D1: 0, D0: 0, BORROW: 0 } },
        { inputs: { A1: 0, A0: 1, B1: 1, B0: 0 }, expected: { D1: 1, D0: 1, BORROW: 1 } },
        { inputs: { A1: 0, A0: 1, B1: 1, B0: 1 }, expected: { D1: 1, D0: 0, BORROW: 1 } },
        { inputs: { A1: 1, A0: 0, B1: 0, B0: 0 }, expected: { D1: 1, D0: 0, BORROW: 0 } },
        { inputs: { A1: 1, A0: 0, B1: 0, B0: 1 }, expected: { D1: 0, D0: 1, BORROW: 0 } },
        { inputs: { A1: 1, A0: 0, B1: 1, B0: 0 }, expected: { D1: 0, D0: 0, BORROW: 0 } },
        { inputs: { A1: 1, A0: 0, B1: 1, B0: 1 }, expected: { D1: 1, D0: 1, BORROW: 1 } },
        { inputs: { A1: 1, A0: 1, B1: 0, B0: 0 }, expected: { D1: 1, D0: 1, BORROW: 0 } },
        { inputs: { A1: 1, A0: 1, B1: 0, B0: 1 }, expected: { D1: 1, D0: 0, BORROW: 0 } },
        { inputs: { A1: 1, A0: 1, B1: 1, B0: 0 }, expected: { D1: 0, D0: 1, BORROW: 0 } },
        { inputs: { A1: 1, A0: 1, B1: 1, B0: 1 }, expected: { D1: 0, D0: 0, BORROW: 0 } },
      ],
    },
    hints: [
      {
        title: { zh: '第 1 级：低位半减器', en: 'Hint 1: Low-Bit Half Subtractor' },
        body: {
          zh: '低位差 D0 = A0 XOR B0；低位借位 b0 = NOT(A0) AND B0（0 减 1 才需要向高位借位）。',
          en: 'Low diff D0 = A0 XOR B0; low borrow b0 = NOT(A0) AND B0.',
        },
      },
      {
        title: { zh: '第 2 级：高位全减器', en: 'Hint 2: High-Bit Full Subtractor' },
        body: {
          zh: '高位差 D1 = A1 XOR B1 XOR b0；总借位 BORROW = (NOT(A1) AND B1) OR (XNOR(A1,B1) AND b0)。',
          en: 'D1 = A1 XOR B1 XOR b0; BORROW = (¬A1·B1) OR (XNOR(A1,B1)·b0).',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Circuit' },
        body: { zh: '加载 2 位二进制减法器完整电路。', en: 'Load the 2-bit subtractor circuit.' },
      },
    ],
    benchmarkCost: 36,
    benchmarkMetric: 10,
  },

  /* ==================== CHAPTER 5 COMPLETION (11/11 = 100%) ==================== */
  '5-01': {
    id: '5-01',
    code: '5-01',
    chapterId: 5,
    era: 'pcb',
    engine: 'digital',
    title: { zh: '时钟脉冲延迟线', en: '1-Tick Signal Pipeline' },
    subtitle: { zh: '初识时序元件 DELAY：赋予电路时间维度', en: 'Meet the 1-Tick DELAY Line' },
    conceptTag: { zh: '时序启蒙 · OUT(t) = IN(t-1)', en: 'Sequential Intro · 1-Tick Delay' },
    storyBrief: {
      zh: '纯组合逻辑只在“当下”瞬间响应，毫无记忆。接入 1-Tick 延迟线（DELAY）后，信号会在下一个时钟节拍准时送达！',
      en: 'Combinational gates live only in the present. Insert a 1-Tick DELAY line so bits arrive cleanly one clock cycle later!',
    },
    taskPrompt: {
      zh: '在 IN 与 OUT 之间串联 1 个 DELAY 元件，使 OUT 始终输出上一拍的输入值。',
      en: 'Place a single DELAY component between IN and OUT so OUT(t) = IN(t-1).',
    },
    allowedDigital: ['delay'],
    initialDigital: {
      components: [
        { id: 'in1', type: 'in_bit', x: 5, y: 6, value: 1, locked: true, label: 'IN' },
        { id: 'out1', type: 'out_bit', x: 18, y: 6, locked: true, label: 'OUT' },
      ],
      wires: [],
    },
    solutionDigital: {
      components: [
        { id: 'in1', type: 'in_bit', x: 5, y: 6, value: 1, locked: true, label: 'IN' },
        { id: 'd1', type: 'delay', x: 11, y: 6 },
        { id: 'out1', type: 'out_bit', x: 18, y: 6, locked: true, label: 'OUT' },
      ],
      wires: [
        { id: 'w1', fromComp: 'in1', fromPin: 0, toComp: 'd1', toPin: 0 },
        { id: 'w2', fromComp: 'd1', fromPin: 1, toComp: 'out1', toPin: 0 },
      ],
    },
    objective: { kind: 'digital_delay_1tick' },
    hints: [
      {
        title: { zh: '第 1 级：延迟线工作原理', en: 'Hint 1: How DELAY Works' },
        body: {
          zh: '每个时钟节拍到来时，DELAY 会把输入端 D 的值锁存并在下一拍从 Q 端送出。',
          en: 'On each clock tick, DELAY captures input D and outputs it at Q on the next tick.',
        },
      },
      {
        title: { zh: '第 2 级：单线串联', en: 'Hint 2: Wire IN → DELAY → OUT' },
        body: {
          zh: '放置 1 个延迟线，连接 IN → DELAY.D，再连接 DELAY.Q → OUT。',
          en: 'Drop 1 DELAY gate and wire IN → D, Q → OUT.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Circuit' },
        body: { zh: '加载 1-Tick 流水线电路。', en: 'Load the 1-tick delay pipeline.' },
      },
    ],
    benchmarkCost: 4,
    benchmarkMetric: 0,
  },

  '5-02': {
    id: '5-02',
    code: '5-02',
    chapterId: 5,
    era: 'pcb',
    engine: 'digital',
    title: { zh: '2拍脉冲展宽器', en: '2-Tick Pulse Stretcher' },
    subtitle: { zh: '将瞬态 1 拍高电平延长为稳定的 2 拍信号', en: 'Extend Brief 1-Tick Spikes to 2 Clock Cycles' },
    conceptTag: { zh: '脉冲整形 · OUT = IN OR DELAY(IN)', en: 'Pulse Stretching · OR + DELAY' },
    storyBrief: {
      zh: '某些传感器触发脉冲太短，下游模块来不及采样。将当前信号与延迟一拍的信号做“或运算”，即可把脉冲展宽一倍！',
      en: 'Fast sensor pulses can be too brief for downstream circuits. OR the current bit with its 1-tick delayed twin to stretch pulses!',
    },
    taskPrompt: {
      zh: '当 IN 在本拍或上一拍为 1 时，输出 OUT = 1；仅当连续两拍均为 0 时输出 0。',
      en: 'Output OUT = 1 if IN is 1 now OR was 1 on the previous clock tick.',
    },
    allowedDigital: ['delay', 'or'],
    initialDigital: {
      components: [
        { id: 'in1', type: 'in_bit', x: 4, y: 6, value: 1, locked: true, label: 'IN' },
        { id: 'out1', type: 'out_bit', x: 19, y: 6, locked: true, label: 'OUT' },
      ],
      wires: [],
    },
    solutionDigital: {
      components: [
        { id: 'in1', type: 'in_bit', x: 4, y: 6, value: 1, locked: true, label: 'IN' },
        { id: 'd1', type: 'delay', x: 10, y: 8 },
        { id: 'or1', type: 'or', x: 15, y: 6 },
        { id: 'out1', type: 'out_bit', x: 19, y: 6, locked: true, label: 'OUT' },
      ],
      wires: [
        { id: 'w1', fromComp: 'in1', fromPin: 0, toComp: 'or1', toPin: 0 },
        { id: 'w2', fromComp: 'in1', fromPin: 0, toComp: 'd1', toPin: 0 },
        { id: 'w3', fromComp: 'd1', fromPin: 1, toComp: 'or1', toPin: 1 },
        { id: 'w4', fromComp: 'or1', fromPin: 2, toComp: 'out1', toPin: 0 },
      ],
    },
    objective: { kind: 'digital_pulse_stretch' },
    hints: [
      {
        title: { zh: '第 1 级：当前与过去求或', en: 'Hint 1: Present OR Past' },
        body: {
          zh: 'IN 代表“本拍”，DELAY(IN) 代表“上一拍”。两者任意一个为 1 就输出 1！',
          en: 'IN is the current bit; DELAY(IN) is the previous bit. OR them together.',
        },
      },
      {
        title: { zh: '第 2 级：接线方式', en: 'Hint 2: Wiring' },
        body: {
          zh: '将 IN 一路直连 OR.A，另一路经 DELAY 连到 OR.B，OR 输出接 OUT。',
          en: 'Wire IN directly to OR.A and via DELAY to OR.B, then OR.Q to OUT.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Circuit' },
        body: { zh: '加载 2 拍脉冲展宽器方案。', en: 'Load the pulse stretcher reference circuit.' },
      },
    ],
    benchmarkCost: 7,
    benchmarkMetric: 3,
  },

  '5-03': {
    id: '5-03',
    code: '5-03',
    chapterId: 5,
    era: 'pcb',
    engine: 'digital',
    title: { zh: '毛刺滤波器 (连续双高检测)', en: 'Glitch Filter (Consecutive-1s)' },
    subtitle: { zh: '滤除单拍电磁干扰，仅确认连续稳定高电平', en: 'Reject 1-Tick Noise Spikes via Hardware Debounce' },
    conceptTag: { zh: '硬件消抖 · OUT = IN AND DELAY(IN)', en: 'Debouncer · AND + DELAY' },
    storyBrief: {
      zh: '方舟舱门按钮容易受电磁干扰产生 1 拍误触发。要求信号必须连续保持 2 拍高电平才视为有效指令！',
      en: 'Reject single-tick noise spikes by requiring IN to stay HIGH for two consecutive clock ticks!',
    },
    taskPrompt: {
      zh: '仅当本拍 IN=1 且上一拍 IN 也为 1 时输出 OUT=1，滤除一切单拍孤立毛刺。',
      en: 'Output OUT = 1 only when IN is 1 on both the current tick and the previous tick.',
    },
    allowedDigital: ['delay', 'and'],
    initialDigital: {
      components: [
        { id: 'in1', type: 'in_bit', x: 4, y: 6, value: 1, locked: true, label: 'IN' },
        { id: 'out1', type: 'out_bit', x: 19, y: 6, locked: true, label: 'OUT' },
      ],
      wires: [],
    },
    solutionDigital: {
      components: [
        { id: 'in1', type: 'in_bit', x: 4, y: 6, value: 1, locked: true, label: 'IN' },
        { id: 'd1', type: 'delay', x: 10, y: 8 },
        { id: 'a1', type: 'and', x: 15, y: 6 },
        { id: 'out1', type: 'out_bit', x: 19, y: 6, locked: true, label: 'OUT' },
      ],
      wires: [
        { id: 'w1', fromComp: 'in1', fromPin: 0, toComp: 'a1', toPin: 0 },
        { id: 'w2', fromComp: 'in1', fromPin: 0, toComp: 'd1', toPin: 0 },
        { id: 'w3', fromComp: 'd1', fromPin: 1, toComp: 'a1', toPin: 1 },
        { id: 'w4', fromComp: 'a1', fromPin: 2, toComp: 'out1', toPin: 0 },
      ],
    },
    objective: { kind: 'digital_consec_ones' },
    hints: [
      {
        title: { zh: '第 1 级：两拍同时为 1', en: 'Hint 1: Present AND Past' },
        body: {
          zh: '把脉冲展宽器的 OR 换成 AND：OUT = IN AND DELAY(IN)！',
          en: 'Replace the OR gate from 5-02 with AND: OUT = IN AND DELAY(IN).',
        },
      },
      {
        title: { zh: '第 2 级：接线方式', en: 'Hint 2: Wiring' },
        body: {
          zh: 'IN 分别直连 AND.A 以及经 DELAY 连到 AND.B，AND 输出接 OUT。',
          en: 'Wire IN to AND.A and via DELAY to AND.B, then AND.Q to OUT.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Circuit' },
        body: { zh: '加载连续双高毛刺滤波器方案。', en: 'Load the glitch filter reference circuit.' },
      },
    ],
    benchmarkCost: 7,
    benchmarkMetric: 3,
  },

  '5-07': {
    id: '5-07',
    code: '5-07',
    chapterId: 5,
    era: 'pcb',
    engine: 'digital',
    title: { zh: 'SR 置位/复位锁存器', en: 'Priority-Reset SR Latch' },
    subtitle: { zh: '用反馈环实现“按下锁定、复位清零”经典记忆单元', en: 'Classic Set-Reset Memory Latch with Reset Priority' },
    conceptTag: { zh: '反馈记忆 · Q_next = ¬RST · (SET + Q)', en: 'SR Latch · Self-Holding Loop' },
    storyBrief: {
      zh: '进入真正的状态存储世界！在 SR 锁存器中，给一次 SET 脉冲便永久锁存 1，直到 RST 信号到来将其强制清零。',
      en: 'Enter true state memory! Pulse SET to latch Q=1 indefinitely until RST clears it back to 0.',
    },
    taskPrompt: {
      zh: '搭建复位优先型 SR 锁存器：SET=1 置位为 1，SET=0/RST=0 保持原状态，RST=1 时强制清零（即使 SET 同时为 1）。',
      en: 'Build a reset-dominant SR Latch: SET latches 1, idle holds Q, and RST=1 always clears Q to 0.',
    },
    allowedDigital: ['delay', 'or', 'and', 'not'],
    initialDigital: {
      components: [
        { id: 'inS', type: 'in_bit', x: 3, y: 4, value: 1, locked: true, label: 'SET' },
        { id: 'inR', type: 'in_bit', x: 3, y: 9, value: 0, locked: true, label: 'RST' },
        { id: 'outQ', type: 'out_bit', x: 20, y: 6, locked: true, label: 'Q' },
      ],
      wires: [],
    },
    solutionDigital: {
      components: [
        { id: 'inS', type: 'in_bit', x: 3, y: 4, value: 1, locked: true, label: 'SET' },
        { id: 'inR', type: 'in_bit', x: 3, y: 9, value: 0, locked: true, label: 'RST' },
        { id: 'or1', type: 'or', x: 8, y: 5 },
        { id: 'nr', type: 'not', x: 8, y: 9 },
        { id: 'and1', type: 'and', x: 12, y: 6 },
        { id: 'd1', type: 'delay', x: 16, y: 6 },
        { id: 'outQ', type: 'out_bit', x: 20, y: 6, locked: true, label: 'Q' },
      ],
      wires: [
        { id: 'w1', fromComp: 'inS', fromPin: 0, toComp: 'or1', toPin: 0 },
        { id: 'w2', fromComp: 'd1', fromPin: 1, toComp: 'or1', toPin: 1 },
        { id: 'w3', fromComp: 'inR', fromPin: 0, toComp: 'nr', toPin: 0 },
        { id: 'w4', fromComp: 'or1', fromPin: 2, toComp: 'and1', toPin: 0 },
        { id: 'w5', fromComp: 'nr', fromPin: 1, toComp: 'and1', toPin: 1 },
        { id: 'w6', fromComp: 'and1', fromPin: 2, toComp: 'd1', toPin: 0 },
        { id: 'w7', fromComp: 'd1', fromPin: 1, toComp: 'outQ', toPin: 0 },
      ],
    },
    objective: { kind: 'digital_sr_latch' },
    hints: [
      {
        title: { zh: '第 1 级：自锁保持环', en: 'Hint 1: Self-Holding Loop' },
        body: {
          zh: '把 DELAY.Q 反馈到 OR 门与 SET 相或，就能在 SET 变为 0 后继续靠自身维持高电平！',
          en: 'Feed DELAY.Q back into an OR gate with SET so once latched to 1 it holds itself high.',
        },
      },
      {
        title: { zh: '第 2 级：复位门控', en: 'Hint 2: Priority Reset Gate' },
        body: {
          zh: '在 OR 输出进入 DELAY.D 之前串一个 AND 门，另一端接 NOT(RST)，这样 RST=1 时必定归零！',
          en: 'Gate the OR output with AND(NOT(RST)) before feeding DELAY.D so RST always forces 0.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Circuit' },
        body: { zh: '加载复位优先 SR 锁存器电路。', en: 'Load the SR latch reference circuit.' },
      },
    ],
    benchmarkCost: 12,
    benchmarkMetric: 0,
  },

  /* ==================== CHAPTER 6 EXPANSION (10 LEVELS) ==================== */
  '6-07': {
    id: '6-07',
    code: '6-07',
    chapterId: 6,
    era: 'pcb',
    engine: 'digital',
    title: { zh: 'ARC-8 零标志检测器 (Zero Flag)', en: 'ARC-8 Zero Flag Detector (3-Bit NOR)' },
    subtitle: { zh: '为条件跳转 JEQ/JNE 提供零值状态标志位', en: 'Assert Z=1 When All ALU Output Bits Are Zero' },
    conceptTag: { zh: 'CPU 标志位 · Z = ¬(R2 | R1 | R0)', en: 'ALU Zero Flag · Multi-Bit NOR' },
    storyBrief: {
      zh: '每当 ARC-8 的 ALU 执行完 SUB 减法，零标志检测电路都会立刻扫描所有结果位：若全为 0，则点亮 Zero Flag 触发 JEQ 跳转！',
      en: 'Whenever ARC-8’s ALU computes a result, the Zero Flag detector checks if all bits equal 0 to drive JEQ!',
    },
    taskPrompt: {
      zh: '检查 3 位总线 [R2, R1, R0]：仅当 R2=0 且 R1=0 且 R0=0 时输出 Z=1，否则输出 0。',
      en: 'Output Z = 1 if and only if R2 = 0, R1 = 0, and R0 = 0.',
    },
    allowedDigital: ['or', 'nor', 'not', 'and', 'nand'],
    initialDigital: {
      components: [
        { id: 'in2', type: 'in_bit', x: 4, y: 3, value: 0, locked: true, label: 'R2' },
        { id: 'in1', type: 'in_bit', x: 4, y: 6, value: 0, locked: true, label: 'R1' },
        { id: 'in0', type: 'in_bit', x: 4, y: 9, value: 0, locked: true, label: 'R0' },
        { id: 'outZ', type: 'out_bit', x: 19, y: 6, locked: true, label: 'Z' },
      ],
      wires: [],
    },
    solutionDigital: {
      components: [
        { id: 'in2', type: 'in_bit', x: 4, y: 3, value: 0, locked: true, label: 'R2' },
        { id: 'in1', type: 'in_bit', x: 4, y: 6, value: 0, locked: true, label: 'R1' },
        { id: 'in0', type: 'in_bit', x: 4, y: 9, value: 0, locked: true, label: 'R0' },
        { id: 'or1', type: 'or', x: 10, y: 4 },
        { id: 'nor1', type: 'nor', x: 15, y: 6 },
        { id: 'outZ', type: 'out_bit', x: 19, y: 6, locked: true, label: 'Z' },
      ],
      wires: [
        { id: 'w1', fromComp: 'in2', fromPin: 0, toComp: 'or1', toPin: 0 },
        { id: 'w2', fromComp: 'in1', fromPin: 0, toComp: 'or1', toPin: 1 },
        { id: 'w3', fromComp: 'or1', fromPin: 2, toComp: 'nor1', toPin: 0 },
        { id: 'w4', fromComp: 'in0', fromPin: 0, toComp: 'nor1', toPin: 1 },
        { id: 'w5', fromComp: 'nor1', fromPin: 2, toComp: 'outZ', toPin: 0 },
      ],
    },
    objective: {
      kind: 'digital_truth_table',
      truthTable: [
        { inputs: { R2: 0, R1: 0, R0: 0 }, expected: { Z: 1 } },
        { inputs: { R2: 0, R1: 0, R0: 1 }, expected: { Z: 0 } },
        { inputs: { R2: 0, R1: 1, R0: 0 }, expected: { Z: 0 } },
        { inputs: { R2: 0, R1: 1, R0: 1 }, expected: { Z: 0 } },
        { inputs: { R2: 1, R1: 0, R0: 0 }, expected: { Z: 0 } },
        { inputs: { R2: 1, R1: 0, R0: 1 }, expected: { Z: 0 } },
        { inputs: { R2: 1, R1: 1, R0: 0 }, expected: { Z: 0 } },
        { inputs: { R2: 1, R1: 1, R0: 1 }, expected: { Z: 0 } },
      ],
    },
    hints: [
      {
        title: { zh: '第 1 级：全零即“非或”', en: 'Hint 1: All-Zero = Wide NOR' },
        body: {
          zh: '只要任意一位是 1，结果就不是零。先用 OR 合并 R2 和 R1，再用 NOR 合并 R0 即可！',
          en: 'Combine R2 and R1 with OR, then NOR that result with R0.',
        },
      },
      {
        title: { zh: '第 2 级：仅需 2 门', en: 'Hint 2: Just 2 Gates' },
        body: {
          zh: 'Z = NOR(OR(R2, R1), R0)。',
          en: 'Wire Z = NOR(OR(R2, R1), R0).',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Circuit' },
        body: { zh: '加载 3 位零标志检测器电路。', en: 'Load the Zero Flag detector circuit.' },
      },
    ],
    benchmarkCost: 6,
    benchmarkMetric: 6,
  },

  '6-08': {
    id: '6-08',
    code: '6-08',
    chapterId: 6,
    era: 'pcb',
    engine: 'digital',
    title: { zh: '2位总线使能选通门', en: '2-Bit Bus Output Enable Gate' },
    subtitle: { zh: '防止多个寄存器同时向 CPU 公共数据总线冲突写入', en: 'Gate Register Outputs onto the Shared CPU Bus' },
    conceptTag: { zh: '数据总线隔离 · B = EN ? D : 00', en: 'Bus Isolation · Output Enable' },
    storyBrief: {
      zh: 'CPU 内所有寄存器共享一条数据总线。只有收到“读使能（EN=1）”信号的寄存器才允许把数据送上总线，其余必须保持静默 00！',
      en: 'Registers share one common CPU bus. Only the register with Output Enable EN=1 may drive its bits onto the bus!',
    },
    taskPrompt: {
      zh: '当 EN=1 时输出 [B1, B0] = [D1, D0]；当 EN=0 时强制输出 [0, 0] 释放总线。',
      en: 'Pass [D1, D0] to [B1, B0] when EN=1; output [0, 0] whenever EN=0.',
    },
    allowedDigital: ['and', 'nand', 'not'],
    initialDigital: {
      components: [
        { id: 'inEN', type: 'in_bit', x: 4, y: 2, value: 1, locked: true, label: 'EN' },
        { id: 'inD1', type: 'in_bit', x: 4, y: 6, value: 1, locked: true, label: 'D1' },
        { id: 'inD0', type: 'in_bit', x: 4, y: 10, value: 1, locked: true, label: 'D0' },
        { id: 'outB1', type: 'out_bit', x: 19, y: 5, locked: true, label: 'B1' },
        { id: 'outB0', type: 'out_bit', x: 19, y: 9, locked: true, label: 'B0' },
      ],
      wires: [],
    },
    solutionDigital: {
      components: [
        { id: 'inEN', type: 'in_bit', x: 4, y: 2, value: 1, locked: true, label: 'EN' },
        { id: 'inD1', type: 'in_bit', x: 4, y: 6, value: 1, locked: true, label: 'D1' },
        { id: 'inD0', type: 'in_bit', x: 4, y: 10, value: 1, locked: true, label: 'D0' },
        { id: 'a1', type: 'and', x: 12, y: 5 },
        { id: 'a0', type: 'and', x: 12, y: 9 },
        { id: 'outB1', type: 'out_bit', x: 19, y: 5, locked: true, label: 'B1' },
        { id: 'outB0', type: 'out_bit', x: 19, y: 9, locked: true, label: 'B0' },
      ],
      wires: [
        { id: 'w1', fromComp: 'inEN', fromPin: 0, toComp: 'a1', toPin: 0 },
        { id: 'w2', fromComp: 'inD1', fromPin: 0, toComp: 'a1', toPin: 1 },
        { id: 'w3', fromComp: 'inEN', fromPin: 0, toComp: 'a0', toPin: 0 },
        { id: 'w4', fromComp: 'inD0', fromPin: 0, toComp: 'a0', toPin: 1 },
        { id: 'w5', fromComp: 'a1', fromPin: 2, toComp: 'outB1', toPin: 0 },
        { id: 'w6', fromComp: 'a0', fromPin: 2, toComp: 'outB0', toPin: 0 },
      ],
    },
    objective: {
      kind: 'digital_truth_table',
      truthTable: [
        { inputs: { EN: 0, D1: 0, D0: 0 }, expected: { B1: 0, B0: 0 } },
        { inputs: { EN: 0, D1: 0, D0: 1 }, expected: { B1: 0, B0: 0 } },
        { inputs: { EN: 0, D1: 1, D0: 0 }, expected: { B1: 0, B0: 0 } },
        { inputs: { EN: 0, D1: 1, D0: 1 }, expected: { B1: 0, B0: 0 } },
        { inputs: { EN: 1, D1: 0, D0: 0 }, expected: { B1: 0, B0: 0 } },
        { inputs: { EN: 1, D1: 0, D0: 1 }, expected: { B1: 0, B0: 1 } },
        { inputs: { EN: 1, D1: 1, D0: 0 }, expected: { B1: 1, B0: 0 } },
        { inputs: { EN: 1, D1: 1, D0: 1 }, expected: { B1: 1, B0: 1 } },
      ],
    },
    hints: [
      {
        title: { zh: '第 1 级：AND 掩码开关', en: 'Hint 1: AND Bus Mask' },
        body: {
          zh: '把使能线 EN 分别与每一位数据相与（AND）：EN=0 时全部清零，EN=1 时原样放行！',
          en: 'AND each data bit with EN so EN=0 zeroes the bus and EN=1 passes D.',
        },
      },
      {
        title: { zh: '第 2 级：双 AND 门', en: 'Hint 2: Two AND Gates' },
        body: {
          zh: 'B1 = EN AND D1，B0 = EN AND D0。',
          en: 'Wire B1 = EN AND D1 and B0 = EN AND D0.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Circuit' },
        body: { zh: '加载 2 位总线使能门电路。', en: 'Load the bus enable reference circuit.' },
      },
    ],
    benchmarkCost: 6,
    benchmarkMetric: 3,
  },

  '6-09': {
    id: '6-09',
    code: '6-09',
    chapterId: 6,
    era: 'pcb',
    engine: 'digital',
    title: { zh: '可复位 2位程序计数器 (PC)', en: 'Resettable 2-Bit Program Counter' },
    subtitle: { zh: '支持一键同步重启（RST）的完整指令地址计数器', en: 'Program Counter with Synchronous Reset' },
    conceptTag: { zh: '程序计数器 · PC+1 与 RST 清零', en: 'CPU PC · Increment & Reset' },
    storyBrief: {
      zh: '在第五篇我们造出了自由递增计数器。但真正的 CPU 必须支持“重启归零（Reset）”——按下 RST 按钮，程序计数器立刻回到地址 00！',
      en: 'Real CPUs need a Reset line! Upgrade your 2-bit counter so RST=1 synchronously resets [P1, P0] back to 00!',
    },
    taskPrompt: {
      zh: '当 RST=0 时，每拍 [P1, P0] 自动加 1（00→01→10→11→00）；当 RST=1 时，下一拍立刻复位回 00！',
      en: 'Increment [P1, P0] each tick while RST=0, and synchronously reset to 00 on any tick where RST=1.',
    },
    allowedDigital: ['delay', 'not', 'xor', 'and'],
    initialDigital: {
      components: [
        { id: 'inR', type: 'in_bit', x: 3, y: 6, value: 0, locked: true, label: 'RST' },
        { id: 'outP1', type: 'out_bit', x: 20, y: 3, locked: true, label: 'P1' },
        { id: 'outP0', type: 'out_bit', x: 20, y: 9, locked: true, label: 'P0' },
      ],
      wires: [],
    },
    solutionDigital: {
      components: [
        { id: 'inR', type: 'in_bit', x: 3, y: 6, value: 0, locked: true, label: 'RST' },
        { id: 'nr', type: 'not', x: 7, y: 6 },
        { id: 'x1', type: 'xor', x: 9, y: 3 },
        { id: 'n0', type: 'not', x: 9, y: 9 },
        { id: 'a1', type: 'and', x: 13, y: 3 },
        { id: 'a0', type: 'and', x: 13, y: 9 },
        { id: 'd1', type: 'delay', x: 17, y: 3 },
        { id: 'd0', type: 'delay', x: 17, y: 9 },
        { id: 'outP1', type: 'out_bit', x: 20, y: 3, locked: true, label: 'P1' },
        { id: 'outP0', type: 'out_bit', x: 20, y: 9, locked: true, label: 'P0' },
      ],
      wires: [
        { id: 'w1', fromComp: 'inR', fromPin: 0, toComp: 'nr', toPin: 0 },
        { id: 'w2', fromComp: 'd1', fromPin: 1, toComp: 'x1', toPin: 0 },
        { id: 'w3', fromComp: 'd0', fromPin: 1, toComp: 'x1', toPin: 1 },
        { id: 'w4', fromComp: 'd0', fromPin: 1, toComp: 'n0', toPin: 0 },
        { id: 'w5', fromComp: 'x1', fromPin: 2, toComp: 'a1', toPin: 0 },
        { id: 'w6', fromComp: 'nr', fromPin: 1, toComp: 'a1', toPin: 1 },
        { id: 'w7', fromComp: 'n0', fromPin: 1, toComp: 'a0', toPin: 0 },
        { id: 'w8', fromComp: 'nr', fromPin: 1, toComp: 'a0', toPin: 1 },
        { id: 'w9', fromComp: 'a1', fromPin: 2, toComp: 'd1', toPin: 0 },
        { id: 'w10', fromComp: 'a0', fromPin: 2, toComp: 'd0', toPin: 0 },
        { id: 'w11', fromComp: 'd1', fromPin: 1, toComp: 'outP1', toPin: 0 },
        { id: 'w12', fromComp: 'd0', fromPin: 1, toComp: 'outP0', toPin: 0 },
      ],
    },
    objective: { kind: 'digital_pc_reset' },
    hints: [
      {
        title: { zh: '第 1 级：复用 2 位计数器', en: 'Hint 1: Reuse 2-Bit Counter' },
        body: {
          zh: '正常递增逻辑仍是 next_P0 = NOT(P0)，next_P1 = P1 XOR P0。',
          en: 'Normal next-state logic stays next_P0 = NOT(P0), next_P1 = P1 XOR P0.',
        },
      },
      {
        title: { zh: '第 2 级：串联复位门控', en: 'Hint 2: Gate with NOT(RST)' },
        body: {
          zh: '在送入两颗 DELAY 前，分别与 NOT(RST) 做一次 AND，即可在 RST=1 时将两位同步清零！',
          en: 'AND both next-state signals with NOT(RST) before entering DELAY.D!',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Circuit' },
        body: { zh: '加载可复位 2 位程序计数器电路。', en: 'Load the resettable PC reference circuit.' },
      },
    ],
    benchmarkCost: 23,
    benchmarkMetric: 0,
  },

  '6-10': {
    id: '6-10',
    code: '6-10',
    chapterId: 6,
    era: 'pcb',
    engine: 'digital',
    isBoss: true,
    title: { zh: '2位可控累加器 (Boss)', en: '2-Bit Controlled Accumulator (Boss)' },
    subtitle: { zh: 'ALU 与寄存器闭环合体：现代 CPU 运算核心雏形！', en: 'ALU + Register Feedback Datapath Core' },
    conceptTag: { zh: 'CPU 闭环 · Q_next = EN ? (Q+A) : Q', en: 'Accumulator Datapath' },
    storyBrief: {
      zh: '第六篇硬件终极试炼！把加法器与 2 位可写寄存器连成闭环：只要打开使能 EN，每一拍就把输入 [A1,A0] 累加到当前寄存器值 [Q1,Q0] 上！',
      en: 'Hardware datapath capstone! Wire an adder into a 2-bit loadable register so EN=1 accumulates Q ← (Q + A) mod 4!',
    },
    taskPrompt: {
      zh: '当 EN=1 时，下一拍 [Q1,Q0] = ([Q1,Q0] + [A1,A0]) mod 4；当 EN=0 时，[Q1,Q0] 保持不变。',
      en: 'When EN=1, latch [Q1,Q0] ← ([Q1,Q0] + [A1,A0]) mod 4; when EN=0, hold [Q1,Q0].',
    },
    allowedDigital: ['half_adder', 'xor', 'mux', 'delay'],
    initialDigital: {
      components: [
        { id: 'inEN', type: 'in_bit', x: 2, y: 2, value: 1, locked: true, label: 'EN' },
        { id: 'inA1', type: 'in_bit', x: 2, y: 6, value: 0, locked: true, label: 'A1' },
        { id: 'inA0', type: 'in_bit', x: 2, y: 10, value: 1, locked: true, label: 'A0' },
        { id: 'outQ1', type: 'out_bit', x: 21, y: 4, locked: true, label: 'Q1' },
        { id: 'outQ0', type: 'out_bit', x: 21, y: 10, locked: true, label: 'Q0' },
      ],
      wires: [],
    },
    solutionDigital: {
      components: [
        { id: 'inEN', type: 'in_bit', x: 2, y: 2, value: 1, locked: true, label: 'EN' },
        { id: 'inA1', type: 'in_bit', x: 2, y: 6, value: 0, locked: true, label: 'A1' },
        { id: 'inA0', type: 'in_bit', x: 2, y: 10, value: 1, locked: true, label: 'A0' },
        { id: 'x1', type: 'xor', x: 7, y: 5 },
        { id: 'ha0', type: 'half_adder', x: 7, y: 10 },
        { id: 'x2', type: 'xor', x: 11, y: 6 },
        { id: 'm1', type: 'mux', x: 15, y: 4 },
        { id: 'm0', type: 'mux', x: 15, y: 10 },
        { id: 'd1', type: 'delay', x: 18, y: 4 },
        { id: 'd0', type: 'delay', x: 18, y: 10 },
        { id: 'outQ1', type: 'out_bit', x: 21, y: 4, locked: true, label: 'Q1' },
        { id: 'outQ0', type: 'out_bit', x: 21, y: 10, locked: true, label: 'Q0' },
      ],
      wires: [
        // Low bit: ha0 = half_adder(Q0, A0)
        { id: 'w1', fromComp: 'd0', fromPin: 1, toComp: 'ha0', toPin: 0 },
        { id: 'w2', fromComp: 'inA0', fromPin: 0, toComp: 'ha0', toPin: 1 },
        // High bit: sum1 = (Q1 XOR A1) XOR ha0.CARRY
        { id: 'w3', fromComp: 'd1', fromPin: 1, toComp: 'x1', toPin: 0 },
        { id: 'w4', fromComp: 'inA1', fromPin: 0, toComp: 'x1', toPin: 1 },
        { id: 'w5', fromComp: 'x1', fromPin: 2, toComp: 'x2', toPin: 0 },
        { id: 'w6', fromComp: 'ha0', fromPin: 3, toComp: 'x2', toPin: 1 },
        // EN-gated MUXes feeding DELAY registers
        { id: 'w7', fromComp: 'inEN', fromPin: 0, toComp: 'm1', toPin: 0 },
        { id: 'w8', fromComp: 'd1', fromPin: 1, toComp: 'm1', toPin: 1 },
        { id: 'w9', fromComp: 'x2', fromPin: 2, toComp: 'm1', toPin: 2 },
        { id: 'w10', fromComp: 'inEN', fromPin: 0, toComp: 'm0', toPin: 0 },
        { id: 'w11', fromComp: 'd0', fromPin: 1, toComp: 'm0', toPin: 1 },
        { id: 'w12', fromComp: 'ha0', fromPin: 2, toComp: 'm0', toPin: 2 },
        { id: 'w13', fromComp: 'm1', fromPin: 3, toComp: 'd1', toPin: 0 },
        { id: 'w14', fromComp: 'm0', fromPin: 3, toComp: 'd0', toPin: 0 },
        { id: 'w15', fromComp: 'd1', fromPin: 1, toComp: 'outQ1', toPin: 0 },
        { id: 'w16', fromComp: 'd0', fromPin: 1, toComp: 'outQ0', toPin: 0 },
      ],
    },
    objective: { kind: 'digital_accum_2bit' },
    hints: [
      {
        title: { zh: '第 1 级：2 位模 4 加法', en: 'Hint 1: 2-Bit Mod-4 Adder' },
        body: {
          zh: '用半加器算 Q0 + A0 得 sum0 和 carry0；高位只需两个 XOR 算 sum1 = Q1 XOR A1 XOR carry0！',
          en: 'Use a Half Adder for Q0 + A0 -> (sum0, carry0), and two XORs for sum1 = Q1 XOR A1 XOR carry0.',
        },
      },
      {
        title: { zh: '第 2 级：EN 写使能回写', en: 'Hint 2: EN-Gated Writeback' },
        body: {
          zh: '用 2 个 MUX（SEL=EN）：D0 接旧值 Q（保持），D1 接新和 sum（累加），输出接入两颗 DELAY！',
          en: 'Wire two MUXes with SEL=EN: D0=old Q, D1=new sum, feeding two DELAY latches.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Circuit' },
        body: { zh: '加载 2 位可控累加器核心数据通路。', en: 'Load the 2-bit accumulator datapath.' },
      },
    ],
    benchmarkCost: 37,
    benchmarkMetric: 0,
  },

  /* ==================== CHAPTER 7 EXPANSION (8 LEVELS) ==================== */
  '7-07': {
    id: '7-07',
    code: '7-05',
    chapterId: 7,
    era: 'pcb',
    engine: 'assembly',
    title: { zh: '双数求和流 (Pair Sum)', en: 'Pair Sum Stream' },
    subtitle: { zh: '循环读取成对数据并实时输出两数之和', en: 'Read Pairs in a Loop and Output A + B' },
    conceptTag: { zh: 'I/O 数据流 · 循环 · ADD', en: 'I/O Streaming · Loop · ADD' },
    storyBrief: {
      zh: '两座太阳能翼板会成对上报发电量 (A, B)。编写一个紧凑的循环程序，持续读取每对数值并输出总发电量 A + B。',
      en: 'Dual solar arrays report power readings in pairs (A, B). Loop continuously to output A + B.',
    },
    taskPrompt: {
      zh: '在循环中每次从 IN 依次读取两个数存入 R1、R2，计算 R1 + R2 输出到 OUT。',
      en: 'In a loop, read two inputs into R1 and R2, compute ADD, and send R3 to OUT.',
    },
    starterAssembly: `; 循环读取每对 (A, B) 并输出 A + B
loop:
  MOV IN, R1
  ; 读取第二个数到 R2，相加并输出，再跳回 loop
`,
    solutionAssembly: `; 双数求和流参考解法
loop:
  MOV IN, R1
  MOV IN, R2
  ADD
  MOV R3, OUT
  JMP loop`,
    objective: {
      kind: 'assembly_io',
      ioTests: [
        { inputs: [3, 4, 10, 25, 0, 9], expectedOutputs: [7, 35, 9] },
        { inputs: [50, 50, 1, 99, 12, 34], expectedOutputs: [100, 100, 46] },
      ],
    },
    hints: [
      {
        title: { zh: '第 1 级：直接送入 ALU 输入寄存器', en: 'Hint 1: Load R1 and R2 Directly' },
        body: {
          zh: '每次执行 MOV IN, Rx 都会消耗输入队列的下一个数：先 MOV IN, R1，再 MOV IN, R2。',
          en: 'Each MOV IN pops the next byte: MOV IN, R1 followed by MOV IN, R2.',
        },
      },
      {
        title: { zh: '第 2 级：运算并循环', en: 'Hint 2: ADD, Output, Repeat' },
        body: {
          zh: '紧接着写 ADD、MOV R3, OUT、JMP loop 即可！',
          en: 'Append ADD, MOV R3, OUT, and JMP loop.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Code' },
        body: { zh: '加载 6 条指令双数求和流程序。', en: 'Load the pair-sum loop reference code.' },
      },
    ],
    benchmarkCost: 6,
    benchmarkMetric: 24,
  },

  '7-08': {
    id: '7-08',
    code: '7-06',
    chapterId: 7,
    era: 'pcb',
    engine: 'assembly',
    title: { zh: '奇偶判别器 (Parity Bit)', en: 'Even / Odd Parity Classifier' },
    subtitle: { zh: '用最低位位掩码 1 秒判别整数奇偶性', en: 'Detect Even (0) vs Odd (1) Using Lowest Bit Mask' },
    conceptTag: { zh: '二进制性质 · x AND 1', en: 'LSB Parity · Bitwise AND' },
    storyBrief: {
      zh: '在二进制世界里，判断奇偶数根本不需要除法——只需检查最低位（Bit 0）是 0 还是 1！',
      en: 'In binary, checking even vs odd needs no division—just test Bit 0 with AND 1!',
    },
    taskPrompt: {
      zh: '循环读取 5 个整数：若为偶数输出 0，若为奇数输出 1。',
      en: 'Read 5 integers in a loop: output 0 if even, 1 if odd.',
    },
    starterAssembly: `; 偶数输出 0，奇数输出 1
; 提示：IMM 1 与输入按位与 AND 即可提取最低位
loop:
  MOV IN, R1
`,
    solutionAssembly: `; 奇偶判别器参考解法
loop:
  MOV IN, R1
  IMM 1
  MOV R0, R2
  AND
  MOV R3, OUT
  JMP loop`,
    objective: {
      kind: 'assembly_io',
      ioTests: [
        { inputs: [0, 1, 2, 7, 42], expectedOutputs: [0, 1, 0, 1, 0] },
        { inputs: [13, 24, 99, 100, 1], expectedOutputs: [1, 0, 1, 0, 1] },
      ],
    },
    hints: [
      {
        title: { zh: '第 1 级：最低位的秘密', en: 'Hint 1: Secret of Bit 0' },
        body: {
          zh: '偶数的二进制末位永远是 0，奇数永远是 1，因此 x AND 1 正好等于 x % 2！',
          en: 'Bit 0 is 0 for even numbers and 1 for odd numbers, so x AND 1 == x % 2.',
        },
      },
      {
        title: { zh: '第 2 级：循环指令', en: 'Hint 2: Loop Structure' },
        body: {
          zh: '把 1 放进 R2，执行 AND 后把 R3 输出到 OUT，最后 JMP loop。',
          en: 'Load 1 into R2, run AND, output R3, and JMP loop.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Code' },
        body: { zh: '加载奇偶判别器参考代码。', en: 'Load the parity classifier reference code.' },
      },
    ],
    benchmarkCost: 7,
    benchmarkMetric: 38,
  },

  '7-09': {
    id: '7-09',
    code: '7-07',
    chapterId: 7,
    era: 'pcb',
    engine: 'assembly',
    title: { zh: '信号饱和限幅器 (Clamp ≤ 15)', en: 'Signal Clamper (Cap at 15)' },
    subtitle: { zh: '使用条件分支将超标输出安全限制在阈值 15 以内', en: 'Clamp Stream Values Above 15 Using Conditional Jumps' },
    conceptTag: { zh: '条件分支 · SUB + JLE 限幅', en: 'Branching · Saturation Clamp' },
    storyBrief: {
      zh: '推进器节流阀最高只承受 15 级推力。编写安全限幅程序：未超标原样放行，超过 15 一律截断为 15！',
      en: 'Thruster throttle safely accepts values up to 15. Pass values ≤ 15 unchanged, and cap anything higher at 15!',
    },
    taskPrompt: {
      zh: '循环读取 4 个输入（0..100）：若 x ≤ 15 输出 x；若 x > 15 输出 15。',
      en: 'Read 4 values (0..100): output x if x ≤ 15, otherwise output 15.',
    },
    starterAssembly: `; 饱和限幅器：min(x, 15)
loop:
  MOV IN, R1
  IMM 15
  MOV R0, R2
  SUB             ; R3 = x - 15
  ; 若 R3 <= 0 (JLE) 则输出 R1，否则输出 15
`,
    solutionAssembly: `; 饱和限幅器参考解法
loop:
  MOV IN, R1
  IMM 15
  MOV R0, R2
  SUB             ; R3 = x - 15
  JLE pass
  MOV R2, OUT     ; 超标 -> 输出 15
  JMP loop
pass:
  MOV R1, OUT     ; 安全 -> 原样输出 x
  JMP loop`,
    objective: {
      kind: 'assembly_io',
      ioTests: [
        { inputs: [0, 10, 15, 28], expectedOutputs: [0, 10, 15, 15] },
        { inputs: [50, 7, 16, 14], expectedOutputs: [15, 7, 15, 14] },
      ],
    },
    hints: [
      {
        title: { zh: '第 1 级：利用减法比较大小', en: 'Hint 1: Compare via SUB' },
        body: {
          zh: '计算 R3 = x - 15：若 R3 <= 0 说明 x <= 15（JLE 跳转输出 R1），否则直接输出 R2（它正好存着 15）！',
          en: 'Compute R3 = x - 15. If JLE, output R1; otherwise output R2 (which already holds 15)!',
        },
      },
      {
        title: { zh: '第 2 级：两条分支都要回跳', en: 'Hint 2: Return to Loop' },
        body: {
          zh: '别忘了在输出 15 后写 JMP loop，防止继续顺序滑入 pass 分支！',
          en: 'Add JMP loop right after MOV R2, OUT so execution does not fall through into pass.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Code' },
        body: { zh: '加载饱和限幅器完整汇编代码。', en: 'Load the saturation clamper solution.' },
      },
    ],
    benchmarkCost: 13,
    benchmarkMetric: 52,
  },

  '7-10': {
    id: '7-10',
    code: '7-08',
    chapterId: 7,
    era: 'pcb',
    engine: 'assembly',
    title: { zh: '发射倒计时序列 (Countdown)', en: 'Launch Countdown Generator' },
    subtitle: { zh: '使用循环计数寄存器依次输出 N, N-1, …, 1, 0', en: 'Emit Countdown Sequence N Down to 0' },
    conceptTag: { zh: '递减循环 · JGE 终止判断', en: 'Decrement Loop · JGE' },
    storyBrief: {
      zh: '第七篇基础汇编收官！读取倒计时起点 N，让 ARC-8 按节奏依次输出 N, N-1, …, 1, 0 启动点火序列！',
      en: 'Chapter 7 finale! Read starting number N and emit N, N-1, …, 1, 0 down to ignition!',
    },
    taskPrompt: {
      zh: '从 IN 读取正整数 N（0..10），依次向 OUT 输出 N, N-1, …, 1, 0 后停机。',
      en: 'Read N (0..10) from IN and output N, N-1, …, 1, 0 to OUT, then halt.',
    },
    starterAssembly: `; 输出 N, N-1, ..., 1, 0
MOV IN, R4        ; R4 = N
loop:
  MOV R4, OUT
  ; 将 R4 减 1，若结果 >= 0 (JGE) 则继续循环
`,
    solutionAssembly: `; 倒计时序列参考解法
MOV IN, R4
loop:
  MOV R4, OUT
  MOV R4, R1
  IMM 1
  MOV R0, R2
  SUB             ; R3 = R4 - 1
  MOV R3, R4
  JGE loop`,
    objective: {
      kind: 'assembly_io',
      ioTests: [
        { inputs: [3], expectedOutputs: [3, 2, 1, 0] },
        { inputs: [5], expectedOutputs: [5, 4, 3, 2, 1, 0] },
        { inputs: [0], expectedOutputs: [0] },
      ],
    },
    hints: [
      {
        title: { zh: '第 1 级：先输出再递减', en: 'Hint 1: Output Then Decrement' },
        body: {
          zh: '先输出当前 R4，再算 R3 = R4 - 1 存回 R4。当 R4 从 0 减到 -1（255）时，JGE 不再成立自动停机！',
          en: 'Output R4, subtract 1 into R3/R4, and loop while R3 >= 0 (JGE).',
        },
      },
      {
        title: { zh: '第 2 级：优雅的 8 位符号判断', en: 'Hint 2: Signed JGE Check' },
        body: {
          zh: 'ARC-8 的 JGE 将 R3 视为有符号数：0 >= 0 成立，-1（0xFF）< 0 不成立！',
          en: 'JGE treats R3 as signed: 0 passes JGE, while -1 (0xFF) exits the loop cleanly.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Code' },
        body: { zh: '加载 9 指令倒计时程序。', en: 'Load the countdown reference code.' },
      },
    ],
    benchmarkCost: 9,
    benchmarkMetric: 45,
  },

  /* ==================== CHAPTER 8 EXPANSION (8 LEVELS) ==================== */
  '8-06': {
    id: '8-06',
    code: '8-06',
    chapterId: 8,
    era: 'pcb',
    engine: 'assembly',
    title: { zh: '高斯等差求和 (1 + 2 + … + N)', en: 'Triangular Sum (1 + 2 + … + N)' },
    subtitle: { zh: '用双寄存器累加器计算前 N 项自然数之和', en: 'Compute Sum of 1..N with Accumulator Loop' },
    conceptTag: { zh: '算法累加 · 高斯三角数', en: 'Accumulator Loop · Triangular Numbers' },
    storyBrief: {
      zh: '经典算法热身：给定整数 N，让 ARC-8 像少年高斯一样求出 1 + 2 + … + N 的精确总和！',
      en: 'Compute the N-th triangular number: 1 + 2 + … + N using a clean register accumulator loop.',
    },
    taskPrompt: {
      zh: '读取 N（0..15），计算 1 + 2 + … + N 并将结果输出到 OUT（N=0 输出 0）。',
      en: 'Read N (0..15), compute 1 + 2 + … + N, and output the sum to OUT.',
    },
    starterAssembly: `; 计算 1 + 2 + ... + N
MOV IN, R5        ; R5 = N
IMM 0
MOV R0, R4        ; R4 = sum = 0
loop:
  ; 若 R5 == 0 跳到 done；否则 R4 += R5，R5 -= 1
`,
    solutionAssembly: `; 高斯等差求和参考解法
MOV IN, R5        ; R5 = N
IMM 0
MOV R0, R4        ; R4 = sum = 0
loop:
  MOV R5, R1
  IMM 0
  MOV R0, R2
  OR              ; R3 = R5
  JEQ done
  MOV R4, R1
  MOV R5, R2
  ADD             ; R3 = sum + N
  MOV R3, R4
  MOV R5, R1
  IMM 1
  MOV R0, R2
  SUB             ; R3 = N - 1
  MOV R3, R5
  JMP loop
done:
  MOV R4, OUT`,
    objective: {
      kind: 'assembly_io',
      ioTests: [
        { inputs: [0], expectedOutputs: [0] },
        { inputs: [5], expectedOutputs: [15] },
        { inputs: [10], expectedOutputs: [55] },
        { inputs: [15], expectedOutputs: [120] },
      ],
    },
    hints: [
      {
        title: { zh: '第 1 级：倒序累加更省寄存器', en: 'Hint 1: Sum Backwards from N' },
        body: {
          zh: '从 N 倒着加到 1（sum += N; N--），只需 R4 存和、R5 存 N，无需额外上限变量！',
          en: 'Add N down to 1 (sum += N; N--) so only two registers (R4, R5) are needed.',
        },
      },
      {
        title: { zh: '第 2 级：零值入口检查', en: 'Hint 2: Handle N = 0' },
        body: {
          zh: '循环开头先用 R5 OR 0 检查 R5 是否为 0（JEQ done），完美兼容 N=0。',
          en: 'Test R5 OR 0 at the top of the loop (JEQ done) to handle N=0 gracefully.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Code' },
        body: { zh: '加载等差求和完整代码。', en: 'Load the triangular sum reference code.' },
      },
    ],
    benchmarkCost: 20,
    benchmarkMetric: 160,
  },

  '8-07': {
    id: '8-07',
    code: '8-07',
    chapterId: 8,
    era: 'pcb',
    engine: 'assembly',
    title: { zh: '整数对数器 (floor log₂ N)', en: 'Integer Log Base 2 (Highest Bit)' },
    subtitle: { zh: '利用左移与符号位探测最高有效位索引', en: 'Find Highest Set Bit Position via SHL & Sign Test' },
    conceptTag: { zh: '位操作算法 · SHL · 符号位检测', en: 'Bitwise Log2 · MSB Scan' },
    storyBrief: {
      zh: '数据压缩与浮点归一化都需要快速找出整数的最高有效位位置 floor(log₂ N)。巧妙利用 SHL 左移直到最高位顶到 Bit 7（变为有符号负数）！',
      en: 'Find floor(log₂ N) without division: shift N left (SHL) until Bit 7 lights up (signed R3 < 0)!',
    },
    taskPrompt: {
      zh: '读取正整数 N（1..128），计算其最高有效位索引 floor(log₂ N) 并输出（例如 1→0, 8→3, 15→3, 100→6, 128→7）。',
      en: 'Read positive integer N (1..128) and output floor(log₂ N) (e.g., 1→0, 8→3, 100→6, 128→7).',
    },
    starterAssembly: `; 计算 floor(log2(N))，N ∈ [1..128]
; 思路：ans 从 7 递减；每当 R4 最高位未到 Bit7 (非负) 就 SHL 左移并 ans--
MOV IN, R4        ; R4 = N
IMM 7
MOV R0, R5        ; R5 = ans = 7
loop:
`,
    solutionAssembly: `; 整数对数器 floor(log2 N) 参考解法
MOV IN, R4        ; R4 = N
IMM 7
MOV R0, R5        ; R5 = ans = 7
loop:
  MOV R4, R1
  IMM 0
  MOV R0, R2
  OR              ; R3 = R4（检测第 7 位符号位）
  JLT done        ; 若 bit7 == 1（有符号 < 0），找到最高位！
  MOV R4, R1
  SHL             ; R3 = R4 << 1
  MOV R3, R4
  MOV R5, R1
  IMM 1
  MOV R0, R2
  SUB             ; R3 = ans - 1
  MOV R3, R5
  JMP loop
done:
  MOV R5, OUT`,
    objective: {
      kind: 'assembly_io',
      ioTests: [
        { inputs: [1], expectedOutputs: [0] },
        { inputs: [8], expectedOutputs: [3] },
        { inputs: [15], expectedOutputs: [3] },
        { inputs: [100], expectedOutputs: [6] },
        { inputs: [128], expectedOutputs: [7] },
      ],
    },
    hints: [
      {
        title: { zh: '第 1 级：最高位即符号位', en: 'Hint 1: Bit 7 Is the Sign Bit' },
        body: {
          zh: '在 8 位有符号视角下，第 7 位（128）为 1 等价于 R3 < 0（JLT）。每左移一次等价于把最高位往 Bit 7 推进 1 格！',
          en: 'Bit 7 set means signed R3 < 0 (JLT). Each SHL moves the MSB one step closer to Bit 7.',
        },
      },
      {
        title: { zh: '第 2 级：倒数计数', en: 'Hint 2: Count Down from 7' },
        body: {
          zh: '令 R5 = 7；若 R4 >= 0 就把 R4 左移 1 位并令 R5--；一旦 JLT 成立，R5 就是精准的 floor(log₂ N)！',
          en: 'Start R5=7; while R4 is non-negative, SHL R4 and decrement R5. When JLT triggers, output R5!',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Code' },
        body: { zh: '加载整数对数器完整汇编代码。', en: 'Load the integer log2 reference code.' },
      },
    ],
    benchmarkCost: 20,
    benchmarkMetric: 145,
  },

  '8-08': {
    id: '8-08',
    code: '8-08',
    chapterId: 8,
    era: 'pcb',
    engine: 'assembly',
    isBoss: true,
    title: { zh: '整数平方根 (floor √N)', en: 'Integer Square Root (floor √N)' },
    subtitle: { zh: '第八篇算法巅峰：奇妙的“连续奇数相减法”求平方根！', en: 'Chapter 8 Boss: Odd-Number Subtraction Square Root!' },
    conceptTag: { zh: '数论奇迹 · 1+3+5+…+(2k-1) = k²', en: 'Number Theory · Sum of Odds = k²' },
    storyBrief: {
      zh: '没有浮点协处理器也能算平方根！古希腊数学家发现：连续奇数之和 1 + 3 + 5 + … + (2k-1) 恒等于 k²。只需从 N 依次减去 1, 3, 5… 统计能减几次！',
      en: 'No FPU needed! Since 1 + 3 + 5 + … + (2k-1) = k², subtract successive odd numbers from N and count k!',
    },
    taskPrompt: {
      zh: '读取非负整数 N（0..120），计算整数平方根 floor(√N) 并输出（例如 0→0, 1→1, 15→3, 16→4, 81→9）。',
      en: 'Read N (0..120) and output floor(√N) (e.g., 0→0, 1→1, 15→3, 16→4, 81→9).',
    },
    starterAssembly: `; 整数平方根 floor(sqrt(N))
; 数学定理：1 + 3 + 5 + ... + (2k+1) = (k+1)^2
MOV IN, R4        ; R4 = 剩余值 rem = N
IMM 0
MOV R0, R5        ; R5 = k = 0
loop:
  ; 计算下一个奇数 odd = 2*k + 1，尝试 rem - odd，若 < 0 则停机输出 k
`,
    solutionAssembly: `; 整数平方根（奇数相减法）参考解法
MOV IN, R4        ; R4 = rem = N
IMM 0
MOV R0, R5        ; R5 = k = 0
loop:
  MOV R5, R1
  SHL             ; R3 = 2 * k
  MOV R3, R1
  IMM 1
  MOV R0, R2
  ADD             ; R3 = 2 * k + 1（下一个奇数）
  MOV R4, R1
  MOV R3, R2
  SUB             ; R3 = rem - (2*k + 1)
  JLT done        ; 若不够减则完成！
  MOV R3, R4      ; 更新 rem
  MOV R5, R1
  IMM 1
  MOV R0, R2
  ADD             ; R3 = k + 1
  MOV R3, R5      ; k++
  JMP loop
done:
  MOV R5, OUT`,
    objective: {
      kind: 'assembly_io',
      ioTests: [
        { inputs: [0], expectedOutputs: [0] },
        { inputs: [1], expectedOutputs: [1] },
        { inputs: [15], expectedOutputs: [3] },
        { inputs: [16], expectedOutputs: [4] },
        { inputs: [81], expectedOutputs: [9] },
      ],
    },
    hints: [
      {
        title: { zh: '第 1 级：免存奇数的技巧', en: 'Hint 1: Compute 2k+1 on the Fly' },
        body: {
          zh: '无需第三个寄存器存奇数：把 k（R5）左移 1 位（SHL）再加 1，就能实时算出 2k + 1！',
          en: 'Save a register by computing odd = (k << 1) + 1 each iteration using SHL and ADD!',
        },
      },
      {
        title: { zh: '第 2 级：试减判断', en: 'Hint 2: Subtract & Branch' },
        body: {
          zh: '计算 rem - (2k+1)：若 JLT（< 0）直接跳去输出 k；否则写回 rem，令 k++ 继续循环！',
          en: 'Compute rem - odd. If JLT, jump to done and output k; otherwise update rem and increment k.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Code' },
        body: { zh: '加载整数平方根参考程序。', en: 'Load the integer square root solution.' },
      },
    ],
    benchmarkCost: 22,
    benchmarkMetric: 210,
  },

  /* ==================== CHAPTER 9 EXPANSION (8 LEVELS + MAZE BOSS) ==================== */
  '9-07': {
    id: '9-07',
    code: '9-06',
    chapterId: 9,
    era: 'pcb',
    engine: 'assembly',
    title: { zh: '流式前缀和 (Prefix Sum)', en: 'Running Prefix Sum Stream' },
    subtitle: { zh: '实时维护传感器数据流的累计总量序列', en: 'Emit Cumulative Running Totals Over an N-Element Stream' },
    conceptTag: { zh: '前缀和数据结构 · 实时累积', en: 'Prefix Sum · Streaming Accumulator' },
    storyBrief: {
      zh: '推进燃料监测仪依次传回样本数 N 以及每秒消耗量。请实时输出每一秒的累计总消耗量（前缀和序列）！',
      en: 'Fuel telemetry sends count N followed by N per-second burn values. Emit the cumulative prefix sum at every step!',
    },
    taskPrompt: {
      zh: '先读取数量 N，随后依次读取 N 个整数，每读入一个数立刻将当前累加总和输出到 OUT！',
      en: 'Read N, then read N integers and output the running cumulative sum after each input.',
    },
    starterAssembly: `; 流式前缀和：先读 N，再输出前 1..N 项累计和
MOV IN, R5        ; R5 = 剩余数量 N
IMM 0
MOV R0, R4        ; R4 = acc = 0
loop:
`,
    solutionAssembly: `; 流式前缀和参考解法
MOV IN, R5        ; R5 = N
IMM 0
MOV R0, R4        ; R4 = acc = 0
loop:
  MOV R5, R1
  IMM 0
  MOV R0, R2
  OR              ; R3 = R5
  JEQ done
  MOV IN, R1      ; 读入当前项 x
  MOV R4, R2
  ADD             ; R3 = acc + x
  MOV R3, R4
  MOV R4, OUT     ; 输出当前前缀和
  MOV R5, R1
  IMM 1
  MOV R0, R2
  SUB             ; R3 = N - 1
  MOV R3, R5
  JMP loop
done:`,
    objective: {
      kind: 'assembly_io',
      ioTests: [
        { inputs: [4, 3, 5, 2, 10], expectedOutputs: [3, 8, 10, 20] },
        { inputs: [3, 1, 1, 1], expectedOutputs: [1, 2, 3] },
        { inputs: [5, 10, 20, 30, 5, 15], expectedOutputs: [10, 30, 60, 65, 80] },
      ],
    },
    hints: [
      {
        title: { zh: '第 1 级：双寄存器流控', en: 'Hint 1: Two-Register Stream Control' },
        body: {
          zh: 'R5 存剩余项数，R4 存当前累计和。每次读入 x 后立刻更新 R4 += x 并输出 R4！',
          en: 'Keep remaining count in R5 and running sum in R4; emit R4 after every addition.',
        },
      },
      {
        title: { zh: '第 2 级：空标签停机', en: 'Hint 2: Halt at End' },
        body: {
          zh: '当 R5 归零时跳转到末尾标签 done:（PC 越出代码末尾自动停机）。',
          en: 'Jump to done: at the end of the program when R5 hits 0 to halt cleanly.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Code' },
        body: { zh: '加载流式前缀和参考代码。', en: 'Load the prefix sum reference code.' },
      },
    ],
    benchmarkCost: 20,
    benchmarkMetric: 120,
  },

  '9-08': {
    id: '9-08',
    code: '9-07',
    chapterId: 9,
    era: 'pcb',
    engine: 'assembly',
    title: { zh: '零终止流检索 (Key Match Count)', en: 'Null-Terminated Stream Search' },
    subtitle: { zh: '像 C 语言字符串一样，扫描以 0 结尾的数据流并统计命中次数', en: 'Scan a 0-Terminated Stream and Count Occurrences of Key K' },
    conceptTag: { zh: '哨兵终止 · 0-Terminated Stream', en: 'Sentinel Termination · Linear Search' },
    storyBrief: {
      zh: 'C 语言字符串用 `\\0`（0 字节）标记结束，免去了预先传递长度的烦恼！扫描以 0 结尾的遥测流，统计目标频段码 K 出现的次数。',
      en: 'Like C strings terminated by 0, scan a 0-terminated telemetry stream and count how many times target key K appears!',
    },
    taskPrompt: {
      zh: '第 1 个输入为目标值 K（K > 0），后续输入为一串非零正整数直至遇到终止符 0。输出 K 在序列中出现的总次数！',
      en: 'First input is key K (>0), followed by nonzero items ending with 0. Output how many items equal K.',
    },
    starterAssembly: `; 零终止流检索：先读目标 K，再扫描直到遇到 0，输出命中次数
MOV IN, R4        ; R4 = 目标键 K
IMM 0
MOV R0, R5        ; R5 = 命中计数 count = 0
loop:
  MOV IN, R1      ; 读入下一个数据 x
  ; 若 x == 0 则跳到 done 输出 R5；若 x == K 则 R5++
`,
    solutionAssembly: `; 零终止流检索参考解法
MOV IN, R4        ; R4 = key K
IMM 0
MOV R0, R5        ; R5 = count = 0
loop:
  MOV IN, R1      ; 读取数据 x
  IMM 0
  MOV R0, R2
  OR              ; R3 = x
  JEQ done        ; 遇到哨兵 0 -> 结束扫描
  MOV R4, R2
  SUB             ; R3 = x - K
  JNE loop        ; 不相等直接读下一项
  MOV R5, R1
  IMM 1
  MOV R0, R2
  ADD             ; R3 = count + 1
  MOV R3, R5
  JMP loop
done:
  MOV R5, OUT`,
    objective: {
      kind: 'assembly_io',
      ioTests: [
        { inputs: [7, 3, 7, 9, 7, 2, 0], expectedOutputs: [2] },
        { inputs: [5, 5, 5, 5, 0], expectedOutputs: [3] },
        { inputs: [4, 1, 2, 3, 0], expectedOutputs: [0] },
        { inputs: [9, 0], expectedOutputs: [0] },
      ],
    },
    hints: [
      {
        title: { zh: '第 1 级：哨兵 0 判定', en: 'Hint 1: Check Sentinel 0 First' },
        body: {
          zh: '每次读入 x 后先做 x OR 0：若 JEQ done 立即结束并输出计数 R5。',
          en: 'Test x OR 0 first: JEQ done immediately stops scanning and outputs R5.',
        },
      },
      {
        title: { zh: '第 2 级：不等跳过递增', en: 'Hint 2: Skip Increment on Mismatch' },
        body: {
          zh: '算 R3 = x - K：若 JNE loop 直接进入下一轮；否则给 R5 加 1 再跳回 loop！',
          en: 'Compute R3 = x - K; JNE loop skips incrementing R5 when values differ.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Code' },
        body: { zh: '加载零终止流检索参考代码。', en: 'Load the null-terminated search solution.' },
      },
    ],
    benchmarkCost: 21,
    benchmarkMetric: 115,
  },
};
