import { GameLevel } from '../sim/types';

/**
 * Wave 5 Final Completion Pack — 14 Handcrafted Levels completing ALL 9 Chapters to 100% (114/114):
 * - Completes Chapter 6 (ARC-8 CPU Hardware) to 14/14: 6-11, 6-12, 6-13, 6-14 (CPU Control Unit Boss)
 * - Completes Chapter 7 (ARC-8 Assembly Basics) to 12/12: 7-11 (code 7-09), 7-12 (code 7-10), 7-13 (code 7-11), 7-14 (code 7-12)
 * - Completes Chapter 8 (ARC-8 Classic Algorithms) to 10/10: 8-09 (Is Power of Two), 8-10 (Integer Square N^2)
 * - Completes Chapter 9 (Data Structures & Final Escape) to 12/12: 9-09 (code 9-08), 9-10 (code 9-09), 9-11 (code 9-10), 9-12 (code 9-11) + Maze Boss (code 9-12)
 */
export const EXPANSION_LEVELS_W5: Record<string, GameLevel> = {
  /* ==================== CHAPTER 6 COMPLETION (14/14 = 100%) ==================== */
  '6-11': {
    id: '6-11',
    code: '6-11',
    chapterId: 6,
    era: 'pcb',
    engine: 'digital',
    title: { zh: 'ARC-8 有符号溢出与负号标志 (OVF / NEG)', en: 'ARC-8 Signed Overflow & Negative Flag' },
    subtitle: { zh: '补码加法溢出判定电路', en: 'Two’s-Complement Addition Overflow Detector' },
    conceptTag: { zh: '标志寄存器 · OVF = (SA≡SB) ∧ (SA⊕SR)', en: 'Status Flags · Signed Overflow (V)' },
    storyBrief: {
      zh: '当两个同号补码相加却得到相反符号的结果时（例如正+正变负），CPU 必须置起溢出标志 OVF 警告算术越界！',
      en: 'When adding two same-sign two’s-complement numbers flips the result sign, the CPU raises the Overflow flag (OVF)!',
    },
    taskPrompt: {
      zh: '输入为两加数符号位 SA、SB 与结果符号位 SR。输出 NEG = SR，且当 SA 与 SB 相同但与 SR 不同时输出 OVF = 1。',
      en: 'Given sign bits SA, SB, and result sign SR, drive NEG = SR and OVF = 1 iff SA == SB while SA != SR.',
    },
    allowedDigital: ['xor', 'xnor', 'and', 'not', 'or'],
    initialDigital: {
      components: [
        { id: 'inSA', type: 'in_bit', x: 3, y: 3, value: 0, locked: true, label: 'SA' },
        { id: 'inSB', type: 'in_bit', x: 3, y: 6, value: 0, locked: true, label: 'SB' },
        { id: 'inSR', type: 'in_bit', x: 3, y: 9, value: 1, locked: true, label: 'SR' },
        { id: 'outOVF', type: 'out_bit', x: 20, y: 4, locked: true, label: 'OVF' },
        { id: 'outNEG', type: 'out_bit', x: 20, y: 9, locked: true, label: 'NEG' },
      ],
      wires: [],
    },
    solutionDigital: {
      components: [
        { id: 'inSA', type: 'in_bit', x: 3, y: 3, value: 0, locked: true, label: 'SA' },
        { id: 'inSB', type: 'in_bit', x: 3, y: 6, value: 0, locked: true, label: 'SB' },
        { id: 'inSR', type: 'in_bit', x: 3, y: 9, value: 1, locked: true, label: 'SR' },
        { id: 'sameAB', type: 'xnor', x: 9, y: 4 },
        { id: 'diffAR', type: 'xor', x: 9, y: 7 },
        { id: 'ovfAnd', type: 'and', x: 15, y: 4 },
        { id: 'outOVF', type: 'out_bit', x: 20, y: 4, locked: true, label: 'OVF' },
        { id: 'outNEG', type: 'out_bit', x: 20, y: 9, locked: true, label: 'NEG' },
      ],
      wires: [
        { id: 'w1', fromComp: 'inSA', fromPin: 0, toComp: 'sameAB', toPin: 0 },
        { id: 'w2', fromComp: 'inSB', fromPin: 0, toComp: 'sameAB', toPin: 1 },
        { id: 'w3', fromComp: 'inSA', fromPin: 0, toComp: 'diffAR', toPin: 0 },
        { id: 'w4', fromComp: 'inSR', fromPin: 0, toComp: 'diffAR', toPin: 1 },
        { id: 'w5', fromComp: 'sameAB', fromPin: 2, toComp: 'ovfAnd', toPin: 0 },
        { id: 'w6', fromComp: 'diffAR', fromPin: 2, toComp: 'ovfAnd', toPin: 1 },
        { id: 'w7', fromComp: 'ovfAnd', fromPin: 2, toComp: 'outOVF', toPin: 0 },
        { id: 'w8', fromComp: 'inSR', fromPin: 0, toComp: 'outNEG', toPin: 0 },
      ],
    },
    objective: {
      kind: 'digital_truth_table',
      truthTable: [
        { inputs: { SA: 0, SB: 0, SR: 0 }, expected: { OVF: 0, NEG: 0 } },
        { inputs: { SA: 0, SB: 0, SR: 1 }, expected: { OVF: 1, NEG: 1 } },
        { inputs: { SA: 0, SB: 1, SR: 0 }, expected: { OVF: 0, NEG: 0 } },
        { inputs: { SA: 0, SB: 1, SR: 1 }, expected: { OVF: 0, NEG: 1 } },
        { inputs: { SA: 1, SB: 0, SR: 0 }, expected: { OVF: 0, NEG: 0 } },
        { inputs: { SA: 1, SB: 0, SR: 1 }, expected: { OVF: 0, NEG: 1 } },
        { inputs: { SA: 1, SB: 1, SR: 0 }, expected: { OVF: 1, NEG: 0 } },
        { inputs: { SA: 1, SB: 1, SR: 1 }, expected: { OVF: 0, NEG: 1 } },
      ],
    },
    hints: [
      {
        title: { zh: '第 1 级：溢出条件拆解', en: 'Hint 1: Overflow Rule' },
        body: {
          zh: '正+正得负（0,0→1）或负+负得正（1,1→0）才会溢出，即 SA 与 SB 同号（XNOR）且 SA 与 SR 异号（XOR）。',
          en: 'Overflow happens only when SA == SB (XNOR) AND SA != SR (XOR).',
        },
      },
      {
        title: { zh: '第 2 级：元件清单', en: 'Hint 2: Gate Plan' },
        body: {
          zh: '用 1 个 XNOR(SA, SB)、1 个 XOR(SA, SR) 接进 AND 得到 OVF，再将 SR 直连 NEG。',
          en: 'Wire XNOR(SA, SB) and XOR(SA, SR) into an AND gate for OVF, and connect SR directly to NEG.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Circuit' },
        body: { zh: '加载 ARC-8 有符号溢出与负号检测电路。', en: 'Load the signed overflow detector reference circuit.' },
      },
    ],
    benchmarkCost: 9,
    benchmarkMetric: 4,
  },

  '6-12': {
    id: '6-12',
    code: '6-12',
    chapterId: 6,
    era: 'pcb',
    engine: 'digital',
    title: { zh: '2位硬件桶形左移器 (Barrel SHL)', en: '2-Bit Hardware Barrel Shifter (SHL)' },
    subtitle: { zh: '用多路选择器实现单拍移位 ×2', en: 'Single-Cycle Left Shift by 1 via MUX' },
    conceptTag: { zh: '移位单元 · SH=1 时 Y1=A0, Y0=0, COUT=A1', en: 'Shifter · Single-Cycle SHL' },
    storyBrief: {
      zh: 'ARC-8 的 SHL 指令能在一个时钟周期内将数值左移一位（等效乘以 2）。它的核心正是并排的多路选择器（MUX）！',
      en: 'ARC-8’s SHL instruction doubles a value in a single clock cycle using parallel multiplexers!',
    },
    taskPrompt: {
      zh: '当移位使能 SH=0 时，原样输出 Y1=A1, Y0=A0 且进位 COUT=0；当 SH=1 时左移一位：Y1=A0, Y0=0, COUT=A1。',
      en: 'When SH=0 pass Y1=A1, Y0=A0, COUT=0; when SH=1 shift left: Y1=A0, Y0=0, COUT=A1.',
    },
    allowedDigital: ['mux', 'and', 'not', 'const_low'],
    initialDigital: {
      components: [
        { id: 'inA1', type: 'in_bit', x: 3, y: 3, value: 1, locked: true, label: 'A1' },
        { id: 'inA0', type: 'in_bit', x: 3, y: 6, value: 1, locked: true, label: 'A0' },
        { id: 'inSH', type: 'in_bit', x: 3, y: 10, value: 1, locked: true, label: 'SH' },
        { id: 'outC', type: 'out_bit', x: 20, y: 3, locked: true, label: 'COUT' },
        { id: 'outY1', type: 'out_bit', x: 20, y: 6, locked: true, label: 'Y1' },
        { id: 'outY0', type: 'out_bit', x: 20, y: 10, locked: true, label: 'Y0' },
      ],
      wires: [],
    },
    solutionDigital: {
      components: [
        { id: 'inA1', type: 'in_bit', x: 3, y: 3, value: 1, locked: true, label: 'A1' },
        { id: 'inA0', type: 'in_bit', x: 3, y: 6, value: 1, locked: true, label: 'A0' },
        { id: 'inSH', type: 'in_bit', x: 3, y: 10, value: 1, locked: true, label: 'SH' },
        { id: 'aCout', type: 'and', x: 12, y: 3 },
        { id: 'm1', type: 'mux', x: 12, y: 6 },
        { id: 'nSh', type: 'not', x: 8, y: 10 },
        { id: 'aY0', type: 'and', x: 14, y: 10 },
        { id: 'outC', type: 'out_bit', x: 20, y: 3, locked: true, label: 'COUT' },
        { id: 'outY1', type: 'out_bit', x: 20, y: 6, locked: true, label: 'Y1' },
        { id: 'outY0', type: 'out_bit', x: 20, y: 10, locked: true, label: 'Y0' },
      ],
      wires: [
        { id: 'w1', fromComp: 'inA1', fromPin: 0, toComp: 'aCout', toPin: 0 },
        { id: 'w2', fromComp: 'inSH', fromPin: 0, toComp: 'aCout', toPin: 1 },
        { id: 'w3', fromComp: 'aCout', fromPin: 2, toComp: 'outC', toPin: 0 },
        { id: 'w4', fromComp: 'inSH', fromPin: 0, toComp: 'm1', toPin: 0 },
        { id: 'w5', fromComp: 'inA1', fromPin: 0, toComp: 'm1', toPin: 1 },
        { id: 'w6', fromComp: 'inA0', fromPin: 0, toComp: 'm1', toPin: 2 },
        { id: 'w7', fromComp: 'm1', fromPin: 3, toComp: 'outY1', toPin: 0 },
        { id: 'w8', fromComp: 'inSH', fromPin: 0, toComp: 'nSh', toPin: 0 },
        { id: 'w9', fromComp: 'inA0', fromPin: 0, toComp: 'aY0', toPin: 0 },
        { id: 'w10', fromComp: 'nSh', fromPin: 1, toComp: 'aY0', toPin: 1 },
        { id: 'w11', fromComp: 'aY0', fromPin: 2, toComp: 'outY0', toPin: 0 },
      ],
    },
    objective: {
      kind: 'digital_truth_table',
      truthTable: [
        { inputs: { A1: 0, A0: 0, SH: 0 }, expected: { COUT: 0, Y1: 0, Y0: 0 } },
        { inputs: { A1: 0, A0: 1, SH: 0 }, expected: { COUT: 0, Y1: 0, Y0: 1 } },
        { inputs: { A1: 1, A0: 0, SH: 0 }, expected: { COUT: 0, Y1: 1, Y0: 0 } },
        { inputs: { A1: 1, A0: 1, SH: 0 }, expected: { COUT: 0, Y1: 1, Y0: 1 } },
        { inputs: { A1: 0, A0: 0, SH: 1 }, expected: { COUT: 0, Y1: 0, Y0: 0 } },
        { inputs: { A1: 0, A0: 1, SH: 1 }, expected: { COUT: 0, Y1: 1, Y0: 0 } },
        { inputs: { A1: 1, A0: 0, SH: 1 }, expected: { COUT: 1, Y1: 0, Y0: 0 } },
        { inputs: { A1: 1, A0: 1, SH: 1 }, expected: { COUT: 1, Y1: 1, Y0: 0 } },
      ],
    },
    hints: [
      {
        title: { zh: '第 1 级：逐位列出逻辑', en: 'Hint 1: Per-Bit Formulas' },
        body: {
          zh: 'COUT = A1 AND SH；Y1 用 MUX(SEL=SH, D0=A1, D1=A0)；Y0 = A0 AND NOT(SH)（移位时最低位补 0）。',
          en: 'COUT = A1 AND SH; Y1 = MUX(SH, A1, A0); Y0 = A0 AND NOT(SH).',
        },
      },
      {
        title: { zh: '第 2 级：MUX 引脚顺序', en: 'Hint 2: MUX Pin Order' },
        body: {
          zh: 'MUX 左侧从上到下依次是 SEL（控制位）、D0（SH=0 时选通）、D1（SH=1 时选通）。',
          en: 'MUX input pins top-to-bottom are SEL, D0 (when SH=0), and D1 (when SH=1).',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Circuit' },
        body: { zh: '加载 2 位硬件桶形左移器方案。', en: 'Load the 2-bit barrel shifter reference circuit.' },
      },
    ],
    benchmarkCost: 11,
    benchmarkMetric: 5,
  },

  '6-13': {
    id: '6-13',
    code: '6-13',
    chapterId: 6,
    era: 'pcb',
    engine: 'digital',
    title: { zh: '4线硬件中断优先编码器 (IRQ)', en: '4-Line Priority Interrupt Encoder (IRQ)' },
    subtitle: { zh: '多外设同时告警时的硬件优先级仲裁', en: 'Arbitrate Highest-Priority Hardware Interrupt' },
    conceptTag: { zh: '中断控制器 · I3 > I2 > I1 > I0', en: 'Priority Encoder · 74HC148' },
    storyBrief: {
      zh: '方舟号有 4 路外设中断线 I3~I0（I3 优先级最高）。当多路同时请求时，优先编码器必须立即输出最高优先级编号 (B1, B0) 与有效标志 V！',
      en: 'When multiple ship peripherals trigger IRQ lines I3..I0 simultaneously, a priority encoder outputs the highest active ID (B1, B0) and valid bit V!',
    },
    taskPrompt: {
      zh: '输出 V = 任意一路为 1；并以 I3(11) > I2(10) > I1(01) > I0(00) 的优先级输出最高有效中断号 (B1, B0)（全 0 时 B1=0, B0=0, V=0）。',
      en: 'Output V=1 if any input is 1, and binary index (B1, B0) of the highest active line (I3 > I2 > I1 > I0).',
    },
    allowedDigital: ['or', 'and', 'not'],
    initialDigital: {
      components: [
        { id: 'in3', type: 'in_bit', x: 3, y: 2, value: 0, locked: true, label: 'I3' },
        { id: 'in2', type: 'in_bit', x: 3, y: 5, value: 0, locked: true, label: 'I2' },
        { id: 'in1', type: 'in_bit', x: 3, y: 8, value: 1, locked: true, label: 'I1' },
        { id: 'in0', type: 'in_bit', x: 3, y: 11, value: 1, locked: true, label: 'I0' },
        { id: 'outB1', type: 'out_bit', x: 20, y: 3, locked: true, label: 'B1' },
        { id: 'outB0', type: 'out_bit', x: 20, y: 7, locked: true, label: 'B0' },
        { id: 'outV', type: 'out_bit', x: 20, y: 11, locked: true, label: 'V' },
      ],
      wires: [],
    },
    solutionDigital: {
      components: [
        { id: 'in3', type: 'in_bit', x: 3, y: 2, value: 0, locked: true, label: 'I3' },
        { id: 'in2', type: 'in_bit', x: 3, y: 5, value: 0, locked: true, label: 'I2' },
        { id: 'in1', type: 'in_bit', x: 3, y: 8, value: 1, locked: true, label: 'I1' },
        { id: 'in0', type: 'in_bit', x: 3, y: 11, value: 1, locked: true, label: 'I0' },
        { id: 'or32', type: 'or', x: 10, y: 3 },
        { id: 'n2', type: 'not', x: 8, y: 6 },
        { id: 'a1n2', type: 'and', x: 12, y: 7 },
        { id: 'orB0', type: 'or', x: 16, y: 7 },
        { id: 'or10', type: 'or', x: 10, y: 10 },
        { id: 'orV', type: 'or', x: 16, y: 11 },
        { id: 'outB1', type: 'out_bit', x: 20, y: 3, locked: true, label: 'B1' },
        { id: 'outB0', type: 'out_bit', x: 20, y: 7, locked: true, label: 'B0' },
        { id: 'outV', type: 'out_bit', x: 20, y: 11, locked: true, label: 'V' },
      ],
      wires: [
        { id: 'w1', fromComp: 'in3', fromPin: 0, toComp: 'or32', toPin: 0 },
        { id: 'w2', fromComp: 'in2', fromPin: 0, toComp: 'or32', toPin: 1 },
        { id: 'w3', fromComp: 'or32', fromPin: 2, toComp: 'outB1', toPin: 0 },
        { id: 'w4', fromComp: 'in2', fromPin: 0, toComp: 'n2', toPin: 0 },
        { id: 'w5', fromComp: 'n2', fromPin: 1, toComp: 'a1n2', toPin: 0 },
        { id: 'w6', fromComp: 'in1', fromPin: 0, toComp: 'a1n2', toPin: 1 },
        { id: 'w7', fromComp: 'in3', fromPin: 0, toComp: 'orB0', toPin: 0 },
        { id: 'w8', fromComp: 'a1n2', fromPin: 2, toComp: 'orB0', toPin: 1 },
        { id: 'w9', fromComp: 'orB0', fromPin: 2, toComp: 'outB0', toPin: 0 },
        { id: 'w10', fromComp: 'in1', fromPin: 0, toComp: 'or10', toPin: 0 },
        { id: 'w11', fromComp: 'in0', fromPin: 0, toComp: 'or10', toPin: 1 },
        { id: 'w12', fromComp: 'or32', fromPin: 2, toComp: 'orV', toPin: 0 },
        { id: 'w13', fromComp: 'or10', fromPin: 2, toComp: 'orV', toPin: 1 },
        { id: 'w14', fromComp: 'orV', fromPin: 2, toComp: 'outV', toPin: 0 },
      ],
    },
    objective: {
      kind: 'digital_truth_table',
      truthTable: [
        { inputs: { I3: 0, I2: 0, I1: 0, I0: 0 }, expected: { B1: 0, B0: 0, V: 0 } },
        { inputs: { I3: 0, I2: 0, I1: 0, I0: 1 }, expected: { B1: 0, B0: 0, V: 1 } },
        { inputs: { I3: 0, I2: 0, I1: 1, I0: 0 }, expected: { B1: 0, B0: 1, V: 1 } },
        { inputs: { I3: 0, I2: 0, I1: 1, I0: 1 }, expected: { B1: 0, B0: 1, V: 1 } },
        { inputs: { I3: 0, I2: 1, I1: 0, I0: 0 }, expected: { B1: 1, B0: 0, V: 1 } },
        { inputs: { I3: 0, I2: 1, I1: 0, I0: 1 }, expected: { B1: 1, B0: 0, V: 1 } },
        { inputs: { I3: 0, I2: 1, I1: 1, I0: 0 }, expected: { B1: 1, B0: 0, V: 1 } },
        { inputs: { I3: 0, I2: 1, I1: 1, I0: 1 }, expected: { B1: 1, B0: 0, V: 1 } },
        { inputs: { I3: 1, I2: 0, I1: 0, I0: 0 }, expected: { B1: 1, B0: 1, V: 1 } },
        { inputs: { I3: 1, I2: 0, I1: 0, I0: 1 }, expected: { B1: 1, B0: 1, V: 1 } },
        { inputs: { I3: 1, I2: 0, I1: 1, I0: 0 }, expected: { B1: 1, B0: 1, V: 1 } },
        { inputs: { I3: 1, I2: 0, I1: 1, I0: 1 }, expected: { B1: 1, B0: 1, V: 1 } },
        { inputs: { I3: 1, I2: 1, I1: 0, I0: 0 }, expected: { B1: 1, B0: 1, V: 1 } },
        { inputs: { I3: 1, I2: 1, I1: 0, I0: 1 }, expected: { B1: 1, B0: 1, V: 1 } },
        { inputs: { I3: 1, I2: 1, I1: 1, I0: 0 }, expected: { B1: 1, B0: 1, V: 1 } },
        { inputs: { I3: 1, I2: 1, I1: 1, I0: 1 }, expected: { B1: 1, B0: 1, V: 1 } },
      ],
    },
    hints: [
      {
        title: { zh: '第 1 级：最简布尔表达式', en: 'Hint 1: Minimal Boolean Equations' },
        body: {
          zh: 'B1 = I3 OR I2；B0 = I3 OR (NOT(I2) AND I1)；V = B1 OR I1 OR I0！',
          en: 'B1 = I3 OR I2; B0 = I3 OR (NOT(I2) AND I1); V = (I3 OR I2) OR (I1 OR I0).',
        },
      },
      {
        title: { zh: '第 2 级：复用 I3 OR I2', en: 'Hint 2: Share I3 OR I2' },
        body: {
          zh: '把 I3 OR I2 的输出同时连给 B1 和最终的 V 或门，可以省下一个 OR 门！',
          en: 'Reuse the output of (I3 OR I2) for both B1 and the final V OR-gate.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Circuit' },
        body: { zh: '加载 4 线优先中断编码器方案。', en: 'Load the 4-line priority encoder reference circuit.' },
      },
    ],
    benchmarkCost: 13,
    benchmarkMetric: 6,
  },

  '6-14': {
    id: '6-14',
    code: '6-14',
    chapterId: 6,
    era: 'pcb',
    engine: 'digital',
    isBoss: true,
    title: { zh: 'ARC-8 主控单元 (Control Unit · Boss)', en: 'ARC-8 Master Control Unit (Boss)' },
    subtitle: { zh: '第六篇收官：带停机门控的四通道指令控制器', en: 'Ch.6 Finale: Gated 4-Channel Opcode Control Unit' },
    conceptTag: { zh: '控制单元 (CU) · IMM/ALU/MOV/JMP + HALT', en: 'CPU Control Unit · Gated Decoder' },
    storyBrief: {
      zh: 'ARC-8 处理器硬件篇的最后一块拼图！控制单元（CU）读取指令高 2 位 (OP1, OP0)，并受停机信号 HALT 控制，统一调度写 R0、启动 ALU、总线搬运与条件跳转！',
      en: 'The final hardware module of ARC-8! The Control Unit decodes opcode bits (OP1, OP0) with a master HALT kill-switch to orchestrate IMM, ALU, MOV, and JMP!',
    },
    taskPrompt: {
      zh: '当 HALT=1 时四路控制线全为 0；当 HALT=0 时按 (OP1,OP0) 激活唯一通道：00→IMM，01→ALU，10→MOV，11→JMP！',
      en: 'When HALT=1 force all 4 control lines to 0; when HALT=0 assert IMM(00), ALU(01), MOV(10), or JMP(11).',
    },
    allowedDigital: ['and', 'not'],
    initialDigital: {
      components: [
        { id: 'inH', type: 'in_bit', x: 2, y: 2, value: 0, locked: true, label: 'HALT' },
        { id: 'in1', type: 'in_bit', x: 2, y: 6, value: 0, locked: true, label: 'OP1' },
        { id: 'in0', type: 'in_bit', x: 2, y: 10, value: 1, locked: true, label: 'OP0' },
        { id: 'outIMM', type: 'out_bit', x: 21, y: 2, locked: true, label: 'IMM' },
        { id: 'outALU', type: 'out_bit', x: 21, y: 5, locked: true, label: 'ALU' },
        { id: 'outMOV', type: 'out_bit', x: 21, y: 8, locked: true, label: 'MOV' },
        { id: 'outJMP', type: 'out_bit', x: 21, y: 11, locked: true, label: 'JMP' },
      ],
      wires: [],
    },
    solutionDigital: {
      components: [
        { id: 'inH', type: 'in_bit', x: 2, y: 2, value: 0, locked: true, label: 'HALT' },
        { id: 'in1', type: 'in_bit', x: 2, y: 6, value: 0, locked: true, label: 'OP1' },
        { id: 'in0', type: 'in_bit', x: 2, y: 10, value: 1, locked: true, label: 'OP0' },
        { id: 'nH', type: 'not', x: 6, y: 2 },
        { id: 'n1', type: 'not', x: 6, y: 5 },
        { id: 'n0', type: 'not', x: 6, y: 9 },
        { id: 'enLow1', type: 'and', x: 10, y: 3 },
        { id: 'enHi1', type: 'and', x: 10, y: 8 },
        { id: 'aIMM', type: 'and', x: 16, y: 2 },
        { id: 'aALU', type: 'and', x: 16, y: 5 },
        { id: 'aMOV', type: 'and', x: 16, y: 8 },
        { id: 'aJMP', type: 'and', x: 16, y: 11 },
        { id: 'outIMM', type: 'out_bit', x: 21, y: 2, locked: true, label: 'IMM' },
        { id: 'outALU', type: 'out_bit', x: 21, y: 5, locked: true, label: 'ALU' },
        { id: 'outMOV', type: 'out_bit', x: 21, y: 8, locked: true, label: 'MOV' },
        { id: 'outJMP', type: 'out_bit', x: 21, y: 11, locked: true, label: 'JMP' },
      ],
      wires: [
        { id: 'w1', fromComp: 'inH', fromPin: 0, toComp: 'nH', toPin: 0 },
        { id: 'w2', fromComp: 'in1', fromPin: 0, toComp: 'n1', toPin: 0 },
        { id: 'w3', fromComp: 'in0', fromPin: 0, toComp: 'n0', toPin: 0 },
        { id: 'w4', fromComp: 'nH', fromPin: 1, toComp: 'enLow1', toPin: 0 },
        { id: 'w5', fromComp: 'n1', fromPin: 1, toComp: 'enLow1', toPin: 1 },
        { id: 'w6', fromComp: 'nH', fromPin: 1, toComp: 'enHi1', toPin: 0 },
        { id: 'w7', fromComp: 'in1', fromPin: 0, toComp: 'enHi1', toPin: 1 },
        { id: 'w8', fromComp: 'enLow1', fromPin: 2, toComp: 'aIMM', toPin: 0 },
        { id: 'w9', fromComp: 'n0', fromPin: 1, toComp: 'aIMM', toPin: 1 },
        { id: 'w10', fromComp: 'enLow1', fromPin: 2, toComp: 'aALU', toPin: 0 },
        { id: 'w11', fromComp: 'in0', fromPin: 0, toComp: 'aALU', toPin: 1 },
        { id: 'w12', fromComp: 'enHi1', fromPin: 2, toComp: 'aMOV', toPin: 0 },
        { id: 'w13', fromComp: 'n0', fromPin: 1, toComp: 'aMOV', toPin: 1 },
        { id: 'w14', fromComp: 'enHi1', fromPin: 2, toComp: 'aJMP', toPin: 0 },
        { id: 'w15', fromComp: 'in0', fromPin: 0, toComp: 'aJMP', toPin: 1 },
        { id: 'w16', fromComp: 'aIMM', fromPin: 2, toComp: 'outIMM', toPin: 0 },
        { id: 'w17', fromComp: 'aALU', fromPin: 2, toComp: 'outALU', toPin: 0 },
        { id: 'w18', fromComp: 'aMOV', fromPin: 2, toComp: 'outMOV', toPin: 0 },
        { id: 'w19', fromComp: 'aJMP', fromPin: 2, toComp: 'outJMP', toPin: 0 },
      ],
    },
    objective: {
      kind: 'digital_truth_table',
      truthTable: [
        { inputs: { HALT: 0, OP1: 0, OP0: 0 }, expected: { IMM: 1, ALU: 0, MOV: 0, JMP: 0 } },
        { inputs: { HALT: 0, OP1: 0, OP0: 1 }, expected: { IMM: 0, ALU: 1, MOV: 0, JMP: 0 } },
        { inputs: { HALT: 0, OP1: 1, OP0: 0 }, expected: { IMM: 0, ALU: 0, MOV: 1, JMP: 0 } },
        { inputs: { HALT: 0, OP1: 1, OP0: 1 }, expected: { IMM: 0, ALU: 0, MOV: 0, JMP: 1 } },
        { inputs: { HALT: 1, OP1: 0, OP0: 0 }, expected: { IMM: 0, ALU: 0, MOV: 0, JMP: 0 } },
        { inputs: { HALT: 1, OP1: 0, OP0: 1 }, expected: { IMM: 0, ALU: 0, MOV: 0, JMP: 0 } },
        { inputs: { HALT: 1, OP1: 1, OP0: 0 }, expected: { IMM: 0, ALU: 0, MOV: 0, JMP: 0 } },
        { inputs: { HALT: 1, OP1: 1, OP0: 1 }, expected: { IMM: 0, ALU: 0, MOV: 0, JMP: 0 } },
      ],
    },
    hints: [
      {
        title: { zh: '第 1 级：分层译码省门法', en: 'Hint 1: Two-Stage Gated Decoding' },
        body: {
          zh: '先算 RUN = NOT(HALT)，再算两路中间使能：LOW1 = RUN AND NOT(OP1)，HI1 = RUN AND OP1。',
          en: 'Compute RUN = NOT(HALT), then LOW1 = RUN AND NOT(OP1) and HI1 = RUN AND OP1.',
        },
      },
      {
        title: { zh: '第 2 级：扇出四路输出', en: 'Hint 2: Final 4 AND Gates' },
        body: {
          zh: 'IMM = LOW1 AND NOT(OP0)，ALU = LOW1 AND OP0，MOV = HI1 AND NOT(OP0)，JMP = HI1 AND OP0！',
          en: 'IMM = LOW1 & ~OP0, ALU = LOW1 & OP0, MOV = HI1 & ~OP0, JMP = HI1 & OP0.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Circuit' },
        body: { zh: '加载 ARC-8 主控单元 Boss 完整方案。', en: 'Load the ARC-8 Master Control Unit reference circuit.' },
      },
    ],
    benchmarkCost: 16,
    benchmarkMetric: 9,
  },

  /* ==================== CHAPTER 7 COMPLETION (12/12 = 100%) ==================== */
  '7-11': {
    id: '7-11',
    code: '7-09',
    chapterId: 7,
    era: 'pcb',
    engine: 'assembly',
    title: { zh: '按位取反器 (Bitwise NOT)', en: 'Bitwise Inverter (~X via NAND)' },
    subtitle: { zh: '用 NAND 指令对 8 位信号全位翻转', en: 'Invert All 8 Bits Using Self-NAND' },
    conceptTag: { zh: '位运算 · ~X = NAND(X, X)', en: 'Bitwise NOT · NAND(X, X)' },
    storyBrief: {
      zh: '传感器总线被反相接入！ARC-8 指令集没有单独的 NOT 指令，还记得第三篇学过的与非门自连法则吗？',
      en: 'A telemetry bus is inverted! ARC-8 has no dedicated NOT opcode—remember how NAND(X, X) works from Chapter 3?',
    },
    taskPrompt: {
      zh: '循环读取 4 个字节，将每个字节按位取反（~x & 255）后输出到 OUT。',
      en: 'Read 4 bytes in a loop, invert all 8 bits of each byte (~x & 255), and output to OUT.',
    },
    starterAssembly: `; 按位取反器：~X = NAND(X, X)
loop:
  MOV IN, R1
  ; 将 R1 复制到 R2，执行 NAND 并输出 R3 到 OUT
  JMP loop`,
    solutionAssembly: `; 按位取反器参考解法
loop:
  MOV IN, R1
  MOV R1, R2
  NAND
  MOV R3, OUT
  JMP loop`,
    objective: {
      kind: 'assembly_io',
      ioTests: [
        { inputs: [0, 255, 15, 170], expectedOutputs: [255, 0, 240, 85] },
        { inputs: [1, 128, 85, 240], expectedOutputs: [254, 127, 170, 15] },
      ],
    },
    hints: [
      {
        title: { zh: '第 1 级：NAND 等价 NOT', en: 'Hint 1: NAND(X, X) = ~X' },
        body: {
          zh: '把同一个字节同时装入 R1 和 R2，执行 NAND 指令即可把全部 8 个比特同时取反！',
          en: 'Copy the same byte into both R1 and R2, then execute NAND.',
        },
      },
      {
        title: { zh: '第 2 级：三条指令搞定', en: 'Hint 2: Three Instructions' },
        body: {
          zh: '在 MOV IN, R1 下方补上 MOV R1, R2、NAND、MOV R3, OUT 即可。',
          en: 'Add MOV R1, R2, NAND, and MOV R3, OUT before JMP loop.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Code' },
        body: { zh: '加载按位取反器参考汇编。', en: 'Load the bitwise NOT reference solution.' },
      },
    ],
    benchmarkCost: 6,
    benchmarkMetric: 28,
  },

  '7-12': {
    id: '7-12',
    code: '7-10',
    chapterId: 7,
    era: 'pcb',
    engine: 'assembly',
    title: { zh: '快速乘十器 (SHL 移位乘法)', en: 'Fast Multiply by 10 (SHL + ADD)' },
    subtitle: { zh: '不用循环！用 8x + 2x 极速算 10x', en: 'Compute 10x Without Loops via (x<<3) + (x<<1)' },
    conceptTag: { zh: '编译器优化 · 10x = (x≪3) + (x≪1)', en: 'Strength Reduction · SHL + ADD' },
    storyBrief: {
      zh: '十进制解析时常需要乘以 10。现代编译器不会傻傻循环加 10 次，而是利用移位指令算出 2x 与 8x 再相加！',
      en: 'Instead of looping 10 times, optimizing compilers compute 10x as (x << 3) + (x << 1) in constant time!',
    },
    taskPrompt: {
      zh: '循环读取 3 个字节 x，利用 SHL 与 ADD 计算 10 × x 并输出到 OUT。',
      en: 'Read 3 bytes x in a loop, compute 10 * x using SHL and ADD, and write each result to OUT.',
    },
    starterAssembly: `; 快速计算 10 * x = (x << 3) + (x << 1)
loop:
  MOV IN, R1
  SHL             ; R3 = 2x
  MOV R3, R4      ; 暂存 2x 到 R4
  ; 继续左移两次得到 8x，再加上 R4 输出！
  JMP loop`,
    solutionAssembly: `; 快速乘十器参考解法
loop:
  MOV IN, R1
  SHL             ; R3 = 2x
  MOV R3, R4      ; R4 = 2x
  MOV R3, R1
  SHL             ; R3 = 4x
  MOV R3, R1
  SHL             ; R3 = 8x
  MOV R3, R1
  MOV R4, R2
  ADD             ; R3 = 8x + 2x = 10x
  MOV R3, OUT
  JMP loop`,
    objective: {
      kind: 'assembly_io',
      ioTests: [
        { inputs: [3, 7, 12], expectedOutputs: [30, 70, 120] },
        { inputs: [0, 1, 25], expectedOutputs: [0, 10, 250] },
      ],
    },
    hints: [
      {
        title: { zh: '第 1 级：二进制拆分 10', en: 'Hint 1: Binary Decomposition' },
        body: {
          zh: '10 = 8 + 2 = 2³ + 2¹。先左移 1 次保存 2x 到 R4，再连续左移 2 次得到 8x！',
          en: 'Since 10 = 8 + 2, shift left once to save 2x in R4, then shift twice more to get 8x.',
        },
      },
      {
        title: { zh: '第 2 级：汇总相加', en: 'Hint 2: Add 8x + 2x' },
        body: {
          zh: '把 8x 放入 R1、R4(2x) 放入 R2，执行 ADD 后将 R3 输出到 OUT。',
          en: 'Move 8x into R1 and R4 into R2, run ADD, and output R3.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Code' },
        body: { zh: '加载移位乘十参考汇编。', en: 'Load the fast multiply-by-10 reference solution.' },
      },
    ],
    benchmarkCost: 13,
    benchmarkMetric: 45,
  },

  '7-13': {
    id: '7-13',
    code: '7-11',
    chapterId: 7,
    era: 'pcb',
    engine: 'assembly',
    title: { zh: '高通阈值滤波器 (Filter ≥ 10)', en: 'Threshold Stream Filter (x ≥ 10)' },
    subtitle: { zh: '零终止数据流中的条件筛选', en: 'Filter Zero-Terminated Telemetry Above Threshold' },
    conceptTag: { zh: '条件过滤 · JEQ 终止 + JLT 丢弃', en: 'Stream Filtering · Conditional Emit' },
    storyBrief: {
      zh: '雷达回波中混杂了大量低幅噪点。请过滤掉所有小于 10 的弱信号，仅转发 ≥ 10 的有效目标，直到读到 0 结束！',
      en: 'Radar echoes contain low-level noise. Forward only readings >= 10 and stop cleanly upon reading 0!',
    },
    taskPrompt: {
      zh: '持续读取 IN，遇到 0 立即停机；否则仅当输入值 ≥ 10 时才输出到 OUT。',
      en: 'Read values from IN until 0 halts the program; emit each value to OUT only if it is >= 10.',
    },
    starterAssembly: `; 过滤零终止流：仅输出 >= 10 的值
loop:
  MOV IN, R4
  MOV R4, R3
  JEQ done        ; 读到 0 停机
  MOV R4, R1
  IMM 10
  MOV R0, R2
  SUB             ; R3 = x - 10
  ; 若 R3 < 0 则跳过输出，否则输出 R4 并回到 loop
done:`,
    solutionAssembly: `; 高通阈值滤波器参考解法
loop:
  MOV IN, R4
  MOV R4, R3
  JEQ done
  MOV R4, R1
  IMM 10
  MOV R0, R2
  SUB             ; R3 = x - 10
  JLT loop        ; x < 10 -> 丢弃
  MOV R4, OUT     ; x >= 10 -> 输出
  JMP loop
done:`,
    objective: {
      kind: 'assembly_io',
      ioTests: [
        { inputs: [4, 15, 10, 9, 25, 0], expectedOutputs: [15, 10, 25] },
        { inputs: [1, 2, 12, 30, 0], expectedOutputs: [12, 30] },
      ],
    },
    hints: [
      {
        title: { zh: '第 1 级：JLT 跳过弱信号', en: 'Hint 1: Skip with JLT' },
        body: {
          zh: '执行 SUB 后 R3 = x - 10：如果 x < 10 则 R3 为负，用 JLT loop 直接跳回读下一个数！',
          en: 'After SUB, R3 = x - 10. Use JLT loop to discard values below 10.',
        },
      },
      {
        title: { zh: '第 2 级：转发并循环', en: 'Hint 2: Emit & Loop' },
        body: {
          zh: 'JLT loop 未触发说明 x ≥ 10，随后执行 MOV R4, OUT 和 JMP loop 即可。',
          en: 'Follow JLT loop with MOV R4, OUT and JMP loop.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Code' },
        body: { zh: '加载阈值滤波器完整汇编。', en: 'Load the threshold filter reference solution.' },
      },
    ],
    benchmarkCost: 14,
    benchmarkMetric: 90,
  },

  '7-14': {
    id: '7-14',
    code: '7-12',
    chapterId: 7,
    era: 'pcb',
    engine: 'assembly',
    isBoss: true,
    title: { zh: '双数绝对差值器 (|A - B| · 第七篇收官)', en: 'Absolute Difference |A - B| (Ch.7 Finale)' },
    subtitle: { zh: '条件分支与寄存器交换综合演练', en: 'Branching & Register Swap Capstone' },
    conceptTag: { zh: '分支综合 · |A - B| = max - min', en: 'Branch Capstone · Absolute Diff' },
    storyBrief: {
      zh: '第七篇汇编基础收官战！双冗余陀螺仪每拍送来一组读数 (A, B)，请实时算出两者的绝对偏差 |A - B|！',
      en: 'Chapter 7 capstone! Dual gyroscopes report pairs (A, B). Compute their unsigned absolute error |A - B|!',
    },
    taskPrompt: {
      zh: '循环读取 3 组 (A, B)（均在 0..100），若 A ≥ B 输出 A - B，否则输出 B - A。',
      en: 'Read 3 pairs (A, B) in a loop and output |A - B| for each pair.',
    },
    starterAssembly: `; 计算每对输入的绝对差值 |A - B|
loop:
  MOV IN, R1      ; A
  MOV IN, R2      ; B
  SUB             ; R3 = A - B
  JGE emit        ; 若 A >= B 直接输出 R3
  ; 否则交换 R1 与 R2 再执行 SUB！
emit:
  MOV R3, OUT
  JMP loop`,
    solutionAssembly: `; 双数绝对差值器参考解法
loop:
  MOV IN, R1      ; A
  MOV IN, R2      ; B
  SUB             ; R3 = A - B
  JGE emit        ; A >= B -> R3 即为 |A - B|
  MOV R1, R4      ; 交换 R1 与 R2
  MOV R2, R1
  MOV R4, R2
  SUB             ; R3 = B - A
emit:
  MOV R3, OUT
  JMP loop`,
    objective: {
      kind: 'assembly_io',
      ioTests: [
        { inputs: [15, 4, 3, 20, 9, 9], expectedOutputs: [11, 17, 0] },
        { inputs: [0, 50, 80, 25, 12, 13], expectedOutputs: [50, 55, 1] },
      ],
    },
    hints: [
      {
        title: { zh: '第 1 级：负差翻转', en: 'Hint 1: Swap When Negative' },
        body: {
          zh: '当 A - B < 0 时，用 R4 作为临时变量交换 R1 和 R2，再执行一次 SUB 就得到 B - A！',
          en: 'When A - B < 0, swap R1 and R2 using R4 as scratch, then run SUB again.',
        },
      },
      {
        title: { zh: '第 2 级：三步交换法', en: 'Hint 2: Three-Step Swap' },
        body: {
          zh: 'MOV R1, R4 → MOV R2, R1 → MOV R4, R2 → SUB。',
          en: 'Write MOV R1, R4; MOV R2, R1; MOV R4, R2; SUB before the emit label.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Code' },
        body: { zh: '加载绝对差值器参考汇编。', en: 'Load the absolute difference reference solution.' },
      },
    ],
    benchmarkCost: 13,
    benchmarkMetric: 60,
  },

  /* ==================== CHAPTER 8 COMPLETION (10/10 = 100%) ==================== */
  '8-09': {
    id: '8-09',
    code: '8-09',
    chapterId: 8,
    era: 'pcb',
    engine: 'assembly',
    title: { zh: '2 的幂次判别器 (x & (x-1))', en: 'Power-of-Two Detector (x & (x-1))' },
    subtitle: { zh: '计算机科学最经典的位运算神技', en: 'The Most Famous Bit-Hack in Computer Science' },
    conceptTag: { zh: '位运算神技 · x>0 ∧ (x & (x-1))==0', en: 'Bit-Hack · Clear Lowest Set Bit' },
    storyBrief: {
      zh: '内存页大小必须严格是 2 的整数次幂（1, 2, 4, 8, 16, 32, 64, 128）。无需任何循环，两条指令即可 O(1) 判定！',
      en: 'Memory page sizes must be exact powers of two (1, 2, 4, 8, ...). Detect them in O(1) with zero loops!',
    },
    taskPrompt: {
      zh: '循环读取 4 个无符号字节 x：若 x 是 2 的幂次（x > 0 且二进制仅含一个 1）输出 1，否则输出 0。',
      en: 'Read 4 bytes x in a loop: output 1 if x is a power of two (x > 0 and (x & (x-1)) == 0), else output 0.',
    },
    starterAssembly: `; 2 的幂次判定：x > 0 且 (x AND (x - 1)) == 0
loop:
  MOV IN, R4
  MOV R4, R3
  JEQ out_zero    ; 0 不是 2 的幂
  MOV R4, R1
  IMM 1
  MOV R0, R2
  SUB             ; R3 = x - 1
  ; TODO: 计算 x AND (x - 1)，若为 0 输出 1，否则输出 0
out_zero:
  IMM 0
  MOV R0, OUT
  JMP loop`,
    solutionAssembly: `; 2 的幂次判别器参考解法
loop:
  MOV IN, R4
  MOV R4, R3
  JEQ out_zero    ; x == 0 -> 输出 0
  MOV R4, R1
  IMM 1
  MOV R0, R2
  SUB             ; R3 = x - 1
  MOV R4, R1
  MOV R3, R2
  AND             ; R3 = x & (x - 1)
  JNE out_zero    ; 若非 0 说明有多个 1 位
  IMM 1
  MOV R0, OUT
  JMP loop
out_zero:
  IMM 0
  MOV R0, OUT
  JMP loop`,
    objective: {
      kind: 'assembly_io',
      ioTests: [
        { inputs: [0, 1, 6, 16], expectedOutputs: [0, 1, 0, 1] },
        { inputs: [32, 31, 64, 128], expectedOutputs: [1, 0, 1, 1] },
      ],
    },
    hints: [
      {
        title: { zh: '第 1 级：为何 x & (x-1) 能抹掉最低位 1', en: 'Hint 1: Why x & (x-1) Works' },
        body: {
          zh: '例如 8 (1000) 减 1 得 7 (0111)，两者按位与恰好得 0！而 6 (0110) & 5 (0101) = 4 ≠ 0。',
          en: '8 (1000) & 7 (0111) == 0, whereas any number with >= 2 set bits stays non-zero!',
        },
      },
      {
        title: { zh: '第 2 级：补齐 AND 与分支', en: 'Hint 2: Wire AND & JNE' },
        body: {
          zh: '把 R4(x) 放 R1、R3(x-1) 放 R2 后执行 AND；若 JNE out_zero 不成立就输出 IMM 1！',
          en: 'Move R4 to R1 and R3 to R2, run AND, jump to out_zero if JNE, otherwise emit 1.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Code' },
        body: { zh: '加载 O(1) 2 的幂次判别汇编。', en: 'Load the O(1) power-of-two reference solution.' },
      },
    ],
    benchmarkCost: 22,
    benchmarkMetric: 90,
  },

  '8-10': {
    id: '8-10',
    code: '8-10',
    chapterId: 8,
    era: 'pcb',
    engine: 'assembly',
    isBoss: true,
    title: { zh: '平方数计算器 (N² · 奇数求和定理)', en: 'Integer Square (N² via Odd Sum · Boss)' },
    subtitle: { zh: '第八篇收官：仅用 2 个寄存器算出 N²', en: 'Ch.8 Finale: Compute N² Using Σ(2k - 1)' },
    conceptTag: { zh: '数论算法 · 1 + 3 + 5 + … + (2N-1) = N²', en: 'Number Theory · Sum of Odds = N²' },
    storyBrief: {
      zh: '第八篇经典算法收官！飞船动能公式需要计算 v²。利用伽利略奇数求和恒等式 N² = Σ(2k-1) = Σ(k + (k-1))，无需乘法器也能极简求出 N²！',
      en: 'Chapter 8 finale! Using the identity N² = Σ(k + (k-1)), compute N² cleanly using only two state registers!',
    },
    taskPrompt: {
      zh: '读取一个整数 N（0 ≤ N ≤ 15），计算 N² 并输出到 OUT 后停机。',
      en: 'Read an integer N (0 <= N <= 15), compute N*N, output it to OUT, and halt.',
    },
    starterAssembly: `; 利用 N² = Σ(k + (k - 1)) 计算平方
; R4 = k (初始为 N), R5 = acc (初始为 0)
  MOV IN, R4
  IMM 0
  MOV R0, R5
loop:
  MOV R4, R3
  JEQ done        ; k == 0 时结束
  ; 1) acc += k
  ; 2) k -= 1
  ; 3) acc += k (合计加上 2k - 1!)
  JMP loop
done:
  MOV R5, OUT`,
    solutionAssembly: `; 奇数求和定理 N² 参考解法
  MOV IN, R4      ; k = N
  IMM 0
  MOV R0, R5      ; acc = 0
loop:
  MOV R4, R3
  JEQ done        ; k == 0 -> 输出结果
  MOV R5, R1
  MOV R4, R2
  ADD
  MOV R3, R5      ; acc += k
  MOV R4, R1
  IMM 1
  MOV R0, R2
  SUB
  MOV R3, R4      ; k = k - 1
  MOV R5, R1
  MOV R4, R2
  ADD
  MOV R3, R5      ; acc += (k - 1)
  JMP loop
done:
  MOV R5, OUT`,
    objective: {
      kind: 'assembly_io',
      ioTests: [
        { inputs: [0], expectedOutputs: [0] },
        { inputs: [5], expectedOutputs: [25] },
        { inputs: [12], expectedOutputs: [144] },
        { inputs: [15], expectedOutputs: [225] },
      ],
    },
    hints: [
      {
        title: { zh: '第 1 级：为何每轮加 k 再加 k-1', en: 'Hint 1: Why k + (k - 1)?' },
        body: {
          zh: '因为 k + (k - 1) = 2k - 1！当 k 从 N 递减到 1 时，累加的正是 (2N-1) + … + 3 + 1 = N²。',
          en: 'Because k + (k - 1) = 2k - 1! Summing from k=N down to 1 yields N² exactly.',
        },
      },
      {
        title: { zh: '第 2 级：循环体三步骤', en: 'Hint 2: Three Loop Steps' },
        body: {
          zh: '先 R5 = R5 + R4，再 R4 = R4 - 1，最后再做一次 R5 = R5 + R4 并 JMP loop！',
          en: 'Do R5 += R4, then R4 -= 1, then R5 += R4, and jump back to loop.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Code' },
        body: { zh: '加载奇数求和平方算法参考汇编。', en: 'Load the N² odd-sum reference solution.' },
      },
    ],
    benchmarkCost: 23,
    benchmarkMetric: 280,
  },

  /* ==================== CHAPTER 9 COMPLETION (12/12 = 100%) ==================== */
  '9-09': {
    id: '9-09',
    code: '9-08',
    chapterId: 9,
    era: 'pcb',
    engine: 'assembly',
    title: { zh: '零终止流最小值 (Stream Min)', en: 'Zero-Terminated Stream Minimum' },
    subtitle: { zh: '在变长传感器序列中追踪最低值', en: 'Track the Minimum Value Across a Variable-Length Stream' },
    conceptTag: { zh: '流式归约 · 哨兵 0 终止 + 最小值更新', en: 'Streaming Reduce · Sentinel Min' },
    storyBrief: {
      zh: '推进器冷却管路发回一串长度不固定的温度采样（以 0 结束）。请找出其中的最低温度读数！',
      en: 'Coolant sensors stream positive temperatures terminated by 0. Find and emit the minimum reading!',
    },
    taskPrompt: {
      zh: '读取至少 1 个正整数（1..127），直到读到 0 结束，输出所有非零数中的最小值。',
      en: 'Read positive bytes (1..127) terminated by 0 and output the smallest non-zero value.',
    },
    starterAssembly: `; 流式最小值：先读入首元素作为初始 min (R4)
  MOV IN, R4
loop:
  MOV IN, R5
  MOV R5, R3
  JEQ done        ; 遇到 0 结束
  ; 若 R5 < R4 则更新 R4 = R5
  JMP loop
done:
  MOV R4, OUT`,
    solutionAssembly: `; 零终止流最小值参考解法
  MOV IN, R4      ; min = 首元素
loop:
  MOV IN, R5      ; x = 下一个输入
  MOV R5, R3
  JEQ done        ; 0 -> 终止
  MOV R5, R1
  MOV R4, R2
  SUB             ; R3 = x - min
  JGE loop        ; x >= min -> 保持不变
  MOV R5, R4      ; x < min -> 更新 min
  JMP loop
done:
  MOV R4, OUT`,
    objective: {
      kind: 'assembly_io',
      ioTests: [
        { inputs: [14, 7, 22, 3, 9, 0], expectedOutputs: [3] },
        { inputs: [50, 12, 88, 0], expectedOutputs: [12] },
        { inputs: [42, 0], expectedOutputs: [42] },
      ],
    },
    hints: [
      {
        title: { zh: '第 1 级：首元素初始化', en: 'Hint 1: Seed with First Value' },
        body: {
          zh: '先把第一个数直接存进 R4 作为当前最小值，避免把 0 误当成最小值。',
          en: 'Initialize R4 with the very first input so 0 is never mistaken for the minimum.',
        },
      },
      {
        title: { zh: '第 2 级：比较并更新', en: 'Hint 2: Compare & Update' },
        body: {
          zh: '计算 R5 - R4：如果 JGE loop 成立说明新值更大，跳过；否则 MOV R5, R4 更新最小值！',
          en: 'Compute R5 - R4; if JGE loop skip, otherwise update R4 with MOV R5, R4.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Code' },
        body: { zh: '加载流式最小值参考汇编。', en: 'Load the stream minimum reference solution.' },
      },
    ],
    benchmarkCost: 15,
    benchmarkMetric: 80,
  },

  '9-10': {
    id: '9-10',
    code: '9-09',
    chapterId: 9,
    era: 'pcb',
    engine: 'assembly',
    title: { zh: '遥测差分编码器 (Delta Encoder)', en: 'Telemetry Delta Encoder' },
    subtitle: { zh: '记录相邻采样差值以压缩星际带宽', en: 'Emit Consecutive Differences (x[i] - x[i-1])' },
    conceptTag: { zh: '数据压缩 · Δx = x[i] - x[i-1]', en: 'Delta Compression · Adjacent Diff' },
    storyBrief: {
      zh: '深空通信带宽极其宝贵！与其重复发送相近的绝对数值，不如只发送每个采样相对前一个采样的差值（差分编码），这正是无损音频与航天遥测的基石！',
      en: 'Deep-space bandwidth is scarce! Transmit each sample as the delta from the previous sample—the core trick behind FLAC audio and spacecraft telemetry!',
    },
    taskPrompt: {
      zh: '以 prev = 0 为起点，读取零终止正整数流；对每个非零采样 x 输出 (x - prev)，并更新 prev = x，读到 0 停机。',
      en: 'Starting from prev = 0, read a zero-terminated stream; for each non-zero x emit (x - prev) and set prev = x.',
    },
    starterAssembly: `; 差分编码器：prev 初始为 0
  IMM 0
  MOV R0, R4      ; R4 = prev = 0
loop:
  MOV IN, R5      ; R5 = curr
  MOV R5, R3
  JEQ done
  ; 输出 (R5 - R4)，然后更新 R4 = R5！
  JMP loop
done:`,
    solutionAssembly: `; 遥测差分编码器参考解法
  IMM 0
  MOV R0, R4      ; prev = 0
loop:
  MOV IN, R5      ; curr
  MOV R5, R3
  JEQ done        ; 0 终止
  MOV R5, R1
  MOV R4, R2
  SUB             ; R3 = curr - prev
  MOV R3, OUT
  MOV R5, R4      ; prev = curr
  JMP loop
done:`,
    objective: {
      kind: 'assembly_io',
      ioTests: [
        { inputs: [10, 14, 20, 25, 0], expectedOutputs: [10, 4, 6, 5] },
        { inputs: [5, 8, 8, 15, 0], expectedOutputs: [5, 3, 0, 7] },
      ],
    },
    hints: [
      {
        title: { zh: '第 1 级：状态传递', en: 'Hint 1: Carry Previous Value' },
        body: {
          zh: '用 R4 保存上一次的采样 prev（初值为 0），每轮算出 R5 - R4 输出后，立刻用 MOV R5, R4 更新 prev。',
          en: 'Keep prev in R4 (starting at 0), emit R5 - R4, then update R4 = R5.',
        },
      },
      {
        title: { zh: '第 2 级：四条核心指令', en: 'Hint 2: Core Delta Block' },
        body: {
          zh: 'MOV R5, R1 → MOV R4, R2 → SUB → MOV R3, OUT → MOV R5, R4。',
          en: 'Write MOV R5, R1; MOV R4, R2; SUB; MOV R3, OUT; MOV R5, R4.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Code' },
        body: { zh: '加载差分编码器参考汇编。', en: 'Load the delta encoder reference solution.' },
      },
    ],
    benchmarkCost: 14,
    benchmarkMetric: 75,
  },

  '9-11': {
    id: '9-11',
    code: '9-10',
    chapterId: 9,
    era: 'pcb',
    engine: 'assembly',
    title: { zh: '游程解码引擎 (RLE Decompressor)', en: 'Run-Length Decoder (RLE)' },
    subtitle: { zh: '将压缩的 (次数, 数值) 对还原为原始星图流', en: 'Expand (Count, Value) Pairs into Raw Output Stream' },
    conceptTag: { zh: '解压算法 · RLE 嵌套循环解码', en: 'Decompression · Nested RLE Loop' },
    storyBrief: {
      zh: '方舟号星图档案采用经典的游程编码（RLE）存储：输入流由若干组 (次数 count, 数值 val) 组成，当 count = 0 时表示档案结束！',
      en: 'Ark starmaps are stored in Run-Length Encoding: pairs of (count, value) terminated by count = 0!',
    },
    taskPrompt: {
      zh: '循环读取 (count, val) 对：若 count == 0 停机；否则连续输出 count 次 val 到 OUT。',
      en: 'Read (count, value) pairs until count == 0; emit value exactly count times to OUT.',
    },
    starterAssembly: `; RLE 游程解码：读取 (count, val) 直到 count == 0
pair:
  MOV IN, R4      ; count
  MOV R4, R3
  JEQ done        ; count == 0 结束
  MOV IN, R5      ; val
emit:
  MOV R5, OUT     ; 输出一次 val
  ; 将 R4 减 1，若不为 0 则跳回 emit，否则跳回 pair
done:`,
    solutionAssembly: `; 游程解码引擎参考解法
pair:
  MOV IN, R4      ; count
  MOV R4, R3
  JEQ done        ; count == 0 停机
  MOV IN, R5      ; val
emit:
  MOV R5, OUT     ; 输出 val
  MOV R4, R1
  IMM 1
  MOV R0, R2
  SUB             ; R3 = count - 1
  MOV R3, R4
  JNE emit        ; count > 0 继续输出
  JMP pair        ; 读取下一对
done:`,
    objective: {
      kind: 'assembly_io',
      ioTests: [
        { inputs: [3, 7, 2, 5, 1, 9, 0], expectedOutputs: [7, 7, 7, 5, 5, 9] },
        { inputs: [4, 2, 0], expectedOutputs: [2, 2, 2, 2] },
      ],
    },
    hints: [
      {
        title: { zh: '第 1 级：双层循环结构', en: 'Hint 1: Two-Level Loop' },
        body: {
          zh: '外层 pair 读入 (count, val)，内层 emit 每次输出 R5 并把 R4 减 1，直到 R4 归零再回到 pair！',
          en: 'Outer loop reads (count, val); inner loop outputs R5 and decrements R4 until zero.',
        },
      },
      {
        title: { zh: '第 2 级：内层递减跳转', en: 'Hint 2: Decrement & Branch' },
        body: {
          zh: '在 emit 内用 SUB 算出 R4 - 1 存回 R4，JNE emit 继续输出，否则 JMP pair。',
          en: 'Subtract 1 from R4, store back in R4, branch with JNE emit, then JMP pair.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Code' },
        body: { zh: '加载 RLE 游程解码器参考汇编。', en: 'Load the RLE decoder reference solution.' },
      },
    ],
    benchmarkCost: 17,
    benchmarkMetric: 120,
  },

  '9-12': {
    id: '9-12',
    code: '9-11',
    chapterId: 9,
    era: 'pcb',
    engine: 'assembly',
    title: { zh: '三样本中位数滤波器 (Median-3)', en: '3-Sample Median Filter (Noise Rejection)' },
    subtitle: { zh: '航天器防脉冲干扰的核心中值排序', en: 'Sort Three Readings and Emit the Middle Value' },
    conceptTag: { zh: '中值滤波 · 三元排序防单点尖峰', en: 'Median-3 · Impulse Noise Rejection' },
    storyBrief: {
      zh: '迷宫突围前最后一道信号处理考验！宇宙射线偶发会导致三路传感器的其中一路出现异常尖峰，取三者中位数即可彻底滤除单点脉冲干扰！',
      en: 'One final signal-processing trial before the Maze! Cosmic rays can spike 1 of 3 sensors—taking the median cleanly rejects single-sample outliers!',
    },
    taskPrompt: {
      zh: '从 IN 读取 3 个数值 A、B、C（0..100），输出三者按大小排列后的中位数（中间值）并停机。',
      en: 'Read 3 values A, B, C (0..100) from IN, output their median (middle value), and halt.',
    },
    starterAssembly: `; 三数中位数：先将 (A, B) 排序使 R4 <= R5，再读入 C 与 [R4, R5] 比较！
  MOV IN, R4      ; A
  MOV IN, R5      ; B
  MOV R4, R1
  MOV R5, R2
  SUB             ; R3 = A - B
  JLE ordered     ; 若 A <= B 已有序
  MOV R4, R1      ; 交换 R4, R5
  MOV R5, R4
  MOV R1, R5
ordered:
  MOV IN, R1      ; C (此时确保 R4 <= R5)
  ; TODO: 若 C <= R4 输出 R4；若 C >= R5 输出 R5；否则输出 C (R1)！
done:`,
    solutionAssembly: `; 三样本中位数滤波器参考解法
  MOV IN, R4      ; A
  MOV IN, R5      ; B
  MOV R4, R1
  MOV R5, R2
  SUB             ; R3 = A - B
  JLE ordered     ; A <= B 已有序
  MOV R4, R1      ; 交换 R4 与 R5，保证 R4 <= R5
  MOV R5, R4
  MOV R1, R5
ordered:
  MOV IN, R1      ; 读入 C
  MOV R4, R2
  SUB             ; R3 = C - R4
  JLE out_min     ; C <= R4 <= R5 -> 中位数为 R4
  MOV R5, R2
  SUB             ; R3 = C - R5 (R1 仍为 C)
  JGE out_max     ; R4 <= R5 <= C -> 中位数为 R5
  MOV R1, OUT     ; R4 < C < R5 -> 中位数为 C
  JMP done
out_min:
  MOV R4, OUT
  JMP done
out_max:
  MOV R5, OUT
done:`,
    objective: {
      kind: 'assembly_io',
      ioTests: [
        { inputs: [3, 7, 12], expectedOutputs: [7] },
        { inputs: [12, 3, 7], expectedOutputs: [7] },
        { inputs: [7, 12, 3], expectedOutputs: [7] },
        { inputs: [99, 14, 15], expectedOutputs: [15] },
        { inputs: [5, 5, 5], expectedOutputs: [5] },
      ],
    },
    hints: [
      {
        title: { zh: '第 1 级：区间夹逼法', en: 'Hint 1: Interval Clamping' },
        body: {
          zh: '先把 A、B 排好序让 R4 ≤ R5，再读入 C：三数中位数本质上就是把 C 限幅到区间 [R4, R5] 内！',
          en: 'Once R4 <= R5, the median of (R4, R5, C) is simply C clamped to the interval [R4, R5]!',
        },
      },
      {
        title: { zh: '第 2 级：两次减法分支', en: 'Hint 2: Two Comparisons' },
        body: {
          zh: '先算 C - R4（≤ 0 则输出 R4），再算 C - R5（≥ 0 则输出 R5），否则直接输出 R1(C)！',
          en: 'Test C - R4 (JLE emits R4), then C - R5 (JGE emits R5), otherwise emit R1.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Code' },
        body: { zh: '加载三样本中位数滤波器参考汇编。', en: 'Load the 3-sample median filter reference solution.' },
      },
    ],
    benchmarkCost: 26,
    benchmarkMetric: 24,
  },
};
