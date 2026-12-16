import { GameLevel } from '../sim/types';

/**
 * Classic CS Masterbooks Expansion — Part A (16 handcrafted levels):
 * - Chapter 10 (8 levels): 《编码：隐匿在计算机软硬件背后的语言》 (Charles Petzold, CODE)
 * - Chapter 11 (8 levels): 《The Elements of Computing Systems》 (Nand2Tetris, Nisan & Schocken)
 */
export const CLASSIC_BOOKS_LEVELS_A: GameLevel[] = [
  /* =========================================================================
   * CHAPTER 10: 《编码》(CODE — Charles Petzold)
   * ========================================================================= */
  {
    id: '10-01',
    code: '10-01',
    chapterId: 10,
    era: 'workbench',
    engine: 'analog',
    title: { zh: '长途电报中继站 (Telegraph Repeater)', en: 'Telegraph Relay Repeater' },
    subtitle: { zh: '《编码》第 6 章 · 用电磁继电器放大衰减信号', en: 'CODE Ch. 6 · Amplifying Weak Line Signals with a Relay' },
    conceptTag: { zh: '《编码》· 摩尔斯电报 · 继电器中继', en: 'CODE · Morse Telegraph · Relay Repeater' },
    storyBrief: {
      zh: '《编码》从手电筒与摩尔斯电码启程：长途电报线电阻太大，微弱的 3V 远方来电无法直接点亮灯泡。Petzold 展示了十九世纪最伟大的发明——电磁继电器中继站！',
      en: 'Petzold’s CODE begins with flashlights and Morse telegraphy: weak distant signals cannot drive a bright receiver directly. A relay repeater refreshes the signal with a local battery!',
    },
    taskPrompt: {
      zh: '将 3V 远方电报控制回路（含开关 S1）接入继电器线圈（C+/C-），再将本地 6V 电池、继电器触点（S1/S2）与灯泡 L1 串联，实现弱电控强电中继。',
      en: 'Wire the 3V telegraph loop (with S1) across the relay coil (C+/C-), and wire the local 6V battery, relay contacts (S1/S2), and bulb L1 in series.',
    },
    allowedAnalog: ['battery', 'switch', 'bulb', 'relay', 'resistor'],
    initialAnalog: {
      components: [
        { id: 'bat_ctrl', type: 'battery', x: 4, y: 8, voltage: 3, internalResistance: 0.1, locked: true, label: '3V 远线' },
        { id: 'sw_ctrl', type: 'switch', x: 9, y: 8, closed: false, locked: true, label: 'S1' },
        { id: 'rel1', type: 'relay', x: 14, y: 6, normallyClosed: false, thresholdCurrent: 0.08, locked: true, label: 'K1' },
        { id: 'bat_load', type: 'battery', x: 4, y: 3, voltage: 6, internalResistance: 0.1, locked: true, label: '6V 本地' },
        { id: 'bulb1', type: 'bulb', x: 20, y: 3, resistance: 12, ratedCurrent: 0.5, maxCurrent: 1.0, locked: true, label: 'L1' },
      ],
      wires: [
        { id: 'w1', fromComp: 'bat_ctrl', fromPin: 0, toComp: 'sw_ctrl', toPin: 0 },
      ],
    },
    solutionAnalog: {
      components: [
        { id: 'bat_ctrl', type: 'battery', x: 4, y: 8, voltage: 3, internalResistance: 0.1, locked: true, label: '3V 远线' },
        { id: 'sw_ctrl', type: 'switch', x: 9, y: 8, closed: true, locked: true, label: 'S1' },
        { id: 'rel1', type: 'relay', x: 14, y: 6, normallyClosed: false, thresholdCurrent: 0.08, locked: true, label: 'K1' },
        { id: 'bat_load', type: 'battery', x: 4, y: 3, voltage: 6, internalResistance: 0.1, locked: true, label: '6V 本地' },
        { id: 'bulb1', type: 'bulb', x: 20, y: 3, resistance: 12, ratedCurrent: 0.5, maxCurrent: 1.0, locked: true, label: 'L1' },
      ],
      wires: [
        { id: 'w1', fromComp: 'bat_ctrl', fromPin: 0, toComp: 'sw_ctrl', toPin: 0 },
        { id: 'w2', fromComp: 'sw_ctrl', fromPin: 1, toComp: 'rel1', toPin: 0 },
        { id: 'w3', fromComp: 'rel1', fromPin: 1, toComp: 'bat_ctrl', toPin: 1 },
        { id: 'w4', fromComp: 'bat_load', fromPin: 0, toComp: 'rel1', toPin: 2 },
        { id: 'w5', fromComp: 'rel1', fromPin: 3, toComp: 'bulb1', toPin: 0 },
        { id: 'w6', fromComp: 'bulb1', fromPin: 1, toComp: 'bat_load', toPin: 1 },
      ],
    },
    objective: { kind: 'analog_relay_control' },
    hints: [
      {
        title: { zh: '第 1 级：中继站原理', en: 'Hint 1: Repeater Principle' },
        body: {
          zh: '继电器下方两个引脚（C+/C-）是电磁线圈，上方两个引脚（S1/S2）是被磁力吸合的金属触点开关。两条回路完全电气隔离！',
          en: 'The bottom pins (C+/C-) drive the electromagnet coil; the top pins (S1/S2) are the switched local contacts.',
        },
      },
      {
        title: { zh: '第 2 级：分步接线', en: 'Hint 2: Step-by-Step' },
        body: {
          zh: '下回路：3V(+) → S1 → K1(C+) → K1(C-) → 3V(-)；上回路：6V(+) → K1(S1) → K1(S2) → L1 → 6V(-)。',
          en: 'Control loop: 3V(+)→S1→C+→C-→3V(-). Load loop: 6V(+)→S1(contact)→S2→L1→6V(-).',
        },
      },
      {
        title: { zh: '第 3 级：加载示范电路', en: 'Hint 3: Load Reference' },
        body: {
          zh: '加载完整电报中继站参考接线，闭合 S1 观察弱电如何吸合强电触点。',
          en: 'Load the reference telegraph repeater and toggle S1.',
        },
      },
    ],
    benchmarkCost: 5,
    benchmarkMetric: 32,
  },
  {
    id: '10-02',
    code: '10-02',
    chapterId: 10,
    era: 'pcb',
    engine: 'digital',
    title: { zh: 'Petzold 选猫布尔机 (Logic with Switches)', en: 'Petzold’s Cat-Selector Logic' },
    subtitle: { zh: '《编码》第 11 章 · 串联为与、并联为或的经典布尔题', en: 'CODE Ch. 11 · Famous Boolean Predicate M ∧ N ∧ (W ∨ T)' },
    conceptTag: { zh: '《编码》· 布尔代数 · 组合命题', en: 'CODE · Boolean Algebra · Switches' },
    storyBrief: {
      zh: '《编码》中最令人会心一笑的经典案例：如何用电路选出一只“公猫(M) 且 已绝育(N) 且 (白色(W) 或 棕褐色(T))”？这就是布尔代数的真实威力！',
      en: 'One of CODE’s most beloved examples: wire a circuit that accepts a cat only if it is Male (M) AND Neutered (N) AND (White (W) OR Tan (T))!',
    },
    taskPrompt: {
      zh: '搭建布尔表达式：CAT = M AND N AND (W OR T)。',
      en: 'Build the Boolean predicate: CAT = M AND N AND (W OR T).',
    },
    allowedDigital: ['and', 'or', 'not', 'nand'],
    initialDigital: {
      components: [
        { id: 'inM', type: 'in_bit', x: 3, y: 2, value: 0, locked: true, label: 'M' },
        { id: 'inN', type: 'in_bit', x: 3, y: 4, value: 0, locked: true, label: 'N' },
        { id: 'inW', type: 'in_bit', x: 3, y: 7, value: 0, locked: true, label: 'W' },
        { id: 'inT', type: 'in_bit', x: 3, y: 9, value: 0, locked: true, label: 'T' },
        { id: 'outC', type: 'out_bit', x: 21, y: 5, locked: true, label: 'CAT' },
      ],
      wires: [],
    },
    solutionDigital: {
      components: [
        { id: 'inM', type: 'in_bit', x: 3, y: 2, value: 0, locked: true, label: 'M' },
        { id: 'inN', type: 'in_bit', x: 3, y: 4, value: 0, locked: true, label: 'N' },
        { id: 'inW', type: 'in_bit', x: 3, y: 7, value: 0, locked: true, label: 'W' },
        { id: 'inT', type: 'in_bit', x: 3, y: 9, value: 0, locked: true, label: 'T' },
        { id: 'a1', type: 'and', x: 10, y: 3 },
        { id: 'o1', type: 'or', x: 10, y: 8 },
        { id: 'a2', type: 'and', x: 16, y: 5 },
        { id: 'outC', type: 'out_bit', x: 21, y: 5, locked: true, label: 'CAT' },
      ],
      wires: [
        { id: 'w1', fromComp: 'inM', fromPin: 0, toComp: 'a1', toPin: 0 },
        { id: 'w2', fromComp: 'inN', fromPin: 0, toComp: 'a1', toPin: 1 },
        { id: 'w3', fromComp: 'inW', fromPin: 0, toComp: 'o1', toPin: 0 },
        { id: 'w4', fromComp: 'inT', fromPin: 0, toComp: 'o1', toPin: 1 },
        { id: 'w5', fromComp: 'a1', fromPin: 2, toComp: 'a2', toPin: 0 },
        { id: 'w6', fromComp: 'o1', fromPin: 2, toComp: 'a2', toPin: 1 },
        { id: 'w7', fromComp: 'a2', fromPin: 2, toComp: 'outC', toPin: 0 },
      ],
    },
    objective: {
      kind: 'digital_truth_table',
      truthTable: [0, 1].flatMap((M) =>
        [0, 1].flatMap((N) =>
          [0, 1].flatMap((W) =>
            [0, 1].map((T) => ({
              inputs: { M: M as 0 | 1, N: N as 0 | 1, W: W as 0 | 1, T: T as 0 | 1 },
              expected: { CAT: (M && N && (W || T) ? 1 : 0) as 0 | 1 },
            }))
          )
        )
      ),
    },
    hints: [
      {
        title: { zh: '第 1 级：括号优先', en: 'Hint 1: Parentheses First' },
        body: {
          zh: '先用 1 个 OR 门计算 (W OR T)，同时用 1 个 AND 门计算 (M AND N)。',
          en: 'Compute (W OR T) with an OR gate, and (M AND N) with an AND gate.',
        },
      },
      {
        title: { zh: '第 2 级：汇总输出', en: 'Hint 2: Combine' },
        body: {
          zh: '将两个中间结果接入第 2 个 AND 门，输出直接连向 CAT。',
          en: 'Feed both intermediate outputs into a final AND gate driving CAT.',
        },
      },
      {
        title: { zh: '第 3 级：加载示范电路', en: 'Hint 3: Load Reference' },
        body: {
          zh: '加载 3 门完整选猫布尔逻辑参考方案。',
          en: 'Load the 3-gate Petzold Cat-Selector circuit.',
        },
      },
    ],
    benchmarkCost: 9,
    benchmarkMetric: 6,
  },
  {
    id: '10-03',
    code: '10-03',
    chapterId: 10,
    era: 'pcb',
    engine: 'digital',
    title: { zh: '继电器振荡器与时钟脉搏 (Oscillator)', en: 'Gated Feedback Clock Oscillator' },
    subtitle: { zh: '《编码》第 14 章 · 负反馈催生计算机的心跳', en: 'CODE Ch. 14 · Negative Feedback Creates the Computer Clock' },
    conceptTag: { zh: '《编码》· 反馈振荡 · 时钟源', en: 'CODE · Oscillator · Clock Heartbeat' },
    storyBrief: {
      zh: '《编码》第 14 章揭示了计算机的“脉搏”从何而来：把反相器的输出经延迟接回输入端，它就会永不停歇地 0→1→0→1 振荡！再加一把使能门控 EN，就能随时启停时钟。',
      en: 'CODE Chapter 14 shows how a computer gets its heartbeat: feeding an inverter’s output back through a delay makes it oscillate forever! Gate it with EN to start/stop the clock.',
    },
    taskPrompt: {
      zh: '搭建可控时钟振荡器：EN=1 时 Q 每拍交替输出 1→0→1→0；EN=0 时立刻归零保持 0（即 Q_next = EN AND NOT(Q)）。',
      en: 'Build a gated clock oscillator: when EN=1, Q alternates 1→0→1→0; when EN=0, Q resets to 0 (Q_next = EN AND NOT(Q)).',
    },
    allowedDigital: ['not', 'and', 'nand', 'delay'],
    initialDigital: {
      components: [
        { id: 'inE', type: 'in_bit', x: 3, y: 4, value: 1, locked: true, label: 'EN' },
        { id: 'outQ', type: 'out_bit', x: 21, y: 5, locked: true, label: 'Q' },
      ],
      wires: [],
    },
    solutionDigital: {
      components: [
        { id: 'inE', type: 'in_bit', x: 3, y: 4, value: 1, locked: true, label: 'EN' },
        { id: 'n1', type: 'not', x: 9, y: 7 },
        { id: 'a1', type: 'and', x: 13, y: 5 },
        { id: 'd1', type: 'delay', x: 17, y: 5 },
        { id: 'outQ', type: 'out_bit', x: 21, y: 5, locked: true, label: 'Q' },
      ],
      wires: [
        { id: 'w1', fromComp: 'inE', fromPin: 0, toComp: 'a1', toPin: 0 },
        { id: 'w2', fromComp: 'd1', fromPin: 1, toComp: 'n1', toPin: 0 },
        { id: 'w3', fromComp: 'n1', fromPin: 1, toComp: 'a1', toPin: 1 },
        { id: 'w4', fromComp: 'a1', fromPin: 2, toComp: 'd1', toPin: 0 },
        { id: 'w5', fromComp: 'd1', fromPin: 1, toComp: 'outQ', toPin: 0 },
      ],
    },
    objective: { kind: 'digital_gated_oscillator' },
    hints: [
      {
        title: { zh: '第 1 级：打破死循环', en: 'Hint 1: Break the Cycle' },
        body: {
          zh: '所有反馈环路必须经过 DELAY 元件，否则会产生零延迟报错。',
          en: 'Route the feedback path through a DELAY gate to avoid a combinational cycle.',
        },
      },
      {
        title: { zh: '第 2 级：门控逻辑', en: 'Hint 2: Gating Formula' },
        body: {
          zh: '把 DELAY 输出 Q 取反得 NOT(Q)，再与 EN 做 AND 运算，接回 DELAY 的输入端 D。',
          en: 'Invert DELAY output Q, AND it with EN, and feed back into DELAY input D.',
        },
      },
      {
        title: { zh: '第 3 级：加载示范电路', en: 'Hint 3: Load Reference' },
        body: {
          zh: '加载 NOT + AND + DELAY 门控时钟振荡器参考方案。',
          en: 'Load the NOT + AND + DELAY gated oscillator solution.',
        },
      },
    ],
    benchmarkCost: 9,
    benchmarkMetric: 4,
  },
  {
    id: '10-04',
    code: '10-04',
    chapterId: 10,
    era: 'pcb',
    engine: 'digital',
    title: { zh: '九的补数到二进制补码 (3-Bit Two’s Complement)', en: '3-Bit Two’s Complement Negator' },
    subtitle: { zh: '《编码》第 13 章 · 按位取反再加 1，化减法为加法', en: 'CODE Ch. 13 · Invert & Add 1 to Turn Subtraction into Addition' },
    conceptTag: { zh: '《编码》· 补码表示 · 取反加一', en: 'CODE · Two’s Complement · -A = ~A + 1' },
    storyBrief: {
      zh: '《编码》第 13 章用“九的补数”精彩地引出了二进制补码：在硬件里求一个数的相反数 -A，只需把它按位取反（~A）再加 1！',
      en: 'CODE Chapter 13 leads from nines’ complement to two’s complement: to negate any binary integer in hardware, simply invert every bit and add 1!',
    },
    taskPrompt: {
      zh: '构建 3 位二进制补码取反器：[N2, N1, N0] = (-A) mod 8（输入 A2 A1 A0，最低位 A0，最高位 A2）。',
      en: 'Build a 3-bit Two’s Complement Negator: [N2, N1, N0] = (-A) mod 8.',
    },
    allowedDigital: ['not', 'and', 'or', 'xor', 'half_adder'],
    initialDigital: {
      components: [
        { id: 'inA2', type: 'in_bit', x: 3, y: 2, value: 0, locked: true, label: 'A2' },
        { id: 'inA1', type: 'in_bit', x: 3, y: 5, value: 0, locked: true, label: 'A1' },
        { id: 'inA0', type: 'in_bit', x: 3, y: 8, value: 0, locked: true, label: 'A0' },
        { id: 'outN2', type: 'out_bit', x: 21, y: 2, locked: true, label: 'N2' },
        { id: 'outN1', type: 'out_bit', x: 21, y: 5, locked: true, label: 'N1' },
        { id: 'outN0', type: 'out_bit', x: 21, y: 8, locked: true, label: 'N0' },
      ],
      wires: [],
    },
    solutionDigital: {
      components: [
        { id: 'inA2', type: 'in_bit', x: 3, y: 2, value: 0, locked: true, label: 'A2' },
        { id: 'inA1', type: 'in_bit', x: 3, y: 5, value: 0, locked: true, label: 'A1' },
        { id: 'inA0', type: 'in_bit', x: 3, y: 8, value: 0, locked: true, label: 'A0' },
        { id: 'o1', type: 'or', x: 10, y: 6 },
        { id: 'x1', type: 'xor', x: 15, y: 5 },
        { id: 'x2', type: 'xor', x: 15, y: 2 },
        { id: 'outN2', type: 'out_bit', x: 21, y: 2, locked: true, label: 'N2' },
        { id: 'outN1', type: 'out_bit', x: 21, y: 5, locked: true, label: 'N1' },
        { id: 'outN0', type: 'out_bit', x: 21, y: 8, locked: true, label: 'N0' },
      ],
      wires: [
        // Classic identity: N0 = A0; N1 = A1 XOR A0; N2 = A2 XOR (A1 OR A0)
        { id: 'w1', fromComp: 'inA0', fromPin: 0, toComp: 'outN0', toPin: 0 },
        { id: 'w2', fromComp: 'inA1', fromPin: 0, toComp: 'x1', toPin: 0 },
        { id: 'w3', fromComp: 'inA0', fromPin: 0, toComp: 'x1', toPin: 1 },
        { id: 'w4', fromComp: 'x1', fromPin: 2, toComp: 'outN1', toPin: 0 },
        { id: 'w5', fromComp: 'inA1', fromPin: 0, toComp: 'o1', toPin: 0 },
        { id: 'w6', fromComp: 'inA0', fromPin: 0, toComp: 'o1', toPin: 1 },
        { id: 'w7', fromComp: 'inA2', fromPin: 0, toComp: 'x2', toPin: 0 },
        { id: 'w8', fromComp: 'o1', fromPin: 2, toComp: 'x2', toPin: 1 },
        { id: 'w9', fromComp: 'x2', fromPin: 2, toComp: 'outN2', toPin: 0 },
      ],
    },
    objective: {
      kind: 'digital_truth_table',
      truthTable: [0, 1, 2, 3, 4, 5, 6, 7].map((a) => {
        const neg = (8 - a) & 7;
        return {
          inputs: {
            A2: ((a >> 2) & 1) as 0 | 1,
            A1: ((a >> 1) & 1) as 0 | 1,
            A0: (a & 1) as 0 | 1,
          },
          expected: {
            N2: ((neg >> 2) & 1) as 0 | 1,
            N1: ((neg >> 1) & 1) as 0 | 1,
            N0: (neg & 1) as 0 | 1,
          },
        };
      }),
    },
    hints: [
      {
        title: { zh: '第 1 级：补码速算定律', en: 'Hint 1: Fast Two’s Complement Rule' },
        body: {
          zh: '从最低位开始，保留第一个 1 及其右侧所有 0 不变，左侧每一位全部取反！',
          en: 'From the LSB up, keep bits unchanged up to the first 1, then invert every higher bit!',
        },
      },
      {
        title: { zh: '第 2 级：最简 3 门公式', en: 'Hint 2: Minimal 3-Gate Formula' },
        body: {
          zh: 'N0 = A0；N1 = A1 XOR A0；N2 = A2 XOR (A1 OR A0)！仅需 1 个 OR 门和 2 个 XOR 门！',
          en: 'N0 = A0; N1 = A1 XOR A0; N2 = A2 XOR (A1 OR A0). Just 1 OR and 2 XOR gates!',
        },
      },
      {
        title: { zh: '第 3 级：加载示范电路', en: 'Hint 3: Load Reference' },
        body: {
          zh: '加载 3 位补码取反器最简参考方案。',
          en: 'Load the minimal 3-bit Two’s Complement Negator.',
        },
      },
    ],
    benchmarkCost: 13,
    benchmarkMetric: 7,
  },
  {
    id: '10-05',
    code: '10-05',
    chapterId: 10,
    era: 'pcb',
    engine: 'digital',
    title: { zh: '留住那 1 比特：D 型触发器 (Hold That Bit)', en: 'Hold That Bit: D-Type Flip-Flop' },
    subtitle: { zh: '《编码》第 14 章 · 电平保持锁存器（Level-Triggered D-Latch）', en: 'CODE Ch. 14 · Level-Triggered D-Type Flip-Flop' },
    conceptTag: { zh: '《编码》· D 触发器 · 1 位记忆', en: 'CODE · D-Type Flip-Flop · Memory' },
    storyBrief: {
      zh: '《编码》用整整一章演示如何把开关瞬间按下的“0 或 1”永久留住：这就是 D 型触发器——写入信号 SAVE=1 时采样 VAL，松开后（SAVE=0）牢牢锁住历史数据！',
      en: 'CODE devotes a landmark chapter to holding a single bit after the button is released: when SAVE=1, sample VAL; when SAVE=0, hold the latched state forever!',
    },
    taskPrompt: {
      zh: '仅使用基础逻辑门与 DELAY 搭建 1 位锁存器：SAVE=1 时 Q_next = VAL；SAVE=0 时 Q_next = Q。',
      en: 'Build a 1-bit D-Latch: when SAVE=1, Q_next = VAL; when SAVE=0, hold Q.',
    },
    allowedDigital: ['mux', 'and', 'or', 'not', 'delay'],
    initialDigital: {
      components: [
        { id: 'inS', type: 'in_bit', x: 3, y: 3, value: 0, locked: true, label: 'SAVE' },
        { id: 'inV', type: 'in_bit', x: 3, y: 7, value: 0, locked: true, label: 'VAL' },
        { id: 'outQ', type: 'out_bit', x: 21, y: 5, locked: true, label: 'Q' },
      ],
      wires: [],
    },
    solutionDigital: {
      components: [
        { id: 'inS', type: 'in_bit', x: 3, y: 3, value: 0, locked: true, label: 'SAVE' },
        { id: 'inV', type: 'in_bit', x: 3, y: 7, value: 0, locked: true, label: 'VAL' },
        { id: 'm1', type: 'mux', x: 11, y: 5 },
        { id: 'd1', type: 'delay', x: 16, y: 5 },
        { id: 'outQ', type: 'out_bit', x: 21, y: 5, locked: true, label: 'Q' },
      ],
      wires: [
        { id: 'w1', fromComp: 'inS', fromPin: 0, toComp: 'm1', toPin: 0 },
        { id: 'w2', fromComp: 'd1', fromPin: 1, toComp: 'm1', toPin: 1 },
        { id: 'w3', fromComp: 'inV', fromPin: 0, toComp: 'm1', toPin: 2 },
        { id: 'w4', fromComp: 'm1', fromPin: 3, toComp: 'd1', toPin: 0 },
        { id: 'w5', fromComp: 'd1', fromPin: 1, toComp: 'outQ', toPin: 0 },
      ],
    },
    objective: { kind: 'digital_latch' },
    hints: [
      {
        title: { zh: '第 1 级：选择器 + 反馈', en: 'Hint 1: MUX + Feedback' },
        body: {
          zh: '用 MUX 根据 SAVE 在“旧值 Q（D0）”和“新值 VAL（D1）”之间切换，再送入 DELAY！',
          en: 'Use a MUX controlled by SAVE to pick old Q (D0) vs new VAL (D1), feeding DELAY.',
        },
      },
      {
        title: { zh: '第 2 级：连线清单', en: 'Hint 2: Wiring' },
        body: {
          zh: 'SAVE → MUX(SEL)，DELAY(Q) → MUX(D0)，VAL → MUX(D1)，MUX(Q) → DELAY(D)，DELAY(Q) → OUT。',
          en: 'SAVE→SEL, DELAY(Q)→D0, VAL→D1, MUX(Q)→DELAY(D), DELAY(Q)→OUT.',
        },
      },
      {
        title: { zh: '第 3 级：加载示范电路', en: 'Hint 3: Load Reference' },
        body: {
          zh: '加载完整 D 型触发器（MUX + DELAY）参考方案。',
          en: 'Load the complete D-Latch reference solution.',
        },
      },
    ],
    benchmarkCost: 12,
    benchmarkMetric: 6,
  },
  {
    id: '10-06',
    code: '10-06',
    chapterId: 10,
    era: 'pcb',
    engine: 'digital',
    title: { zh: 'RAM 阵列写使能地址译码器 (RAM Array Decoder)', en: 'RAM Array Write-Enable Decoder' },
    subtitle: { zh: '《编码》第 16 章 · 用地址线精准写入 4 个内存槽位', en: 'CODE Ch. 16 · Addressing & Writing Specific RAM Cells' },
    conceptTag: { zh: '《编码》· 随机存取存储器 · 地址译码', en: 'CODE · RAM Array · Write-Enable Decoder' },
    storyBrief: {
      zh: '《编码》第 16 章把成百上千个触发器排成方阵组成 RAM：只有当总写使能 WE=1 且地址 (A1, A0) 命中某一行时，该行内存才允许写入！',
      en: 'CODE Chapter 16 assembles latches into Random Access Memory: a specific memory slot writes ONLY when master Write-Enable WE=1 AND address (A1, A0) selects it!',
    },
    taskPrompt: {
      zh: '搭建带写使能 WE 的 2-to-4 RAM 地址译码器：当 WE=0 时 W0..W3 全为 0；当 WE=1 时仅对应地址的 W[A1A0] 输出 1。',
      en: 'Build a gated 2-to-4 RAM Write Decoder: when WE=0 all W0..W3 are 0; when WE=1 only W[A1A0] is 1.',
    },
    allowedDigital: ['not', 'and', 'nand'],
    initialDigital: {
      components: [
        { id: 'inWE', type: 'in_bit', x: 3, y: 2, value: 1, locked: true, label: 'WE' },
        { id: 'inA1', type: 'in_bit', x: 3, y: 5, value: 0, locked: true, label: 'A1' },
        { id: 'inA0', type: 'in_bit', x: 3, y: 8, value: 0, locked: true, label: 'A0' },
        { id: 'out0', type: 'out_bit', x: 21, y: 2, locked: true, label: 'W0' },
        { id: 'out1', type: 'out_bit', x: 21, y: 4, locked: true, label: 'W1' },
        { id: 'out2', type: 'out_bit', x: 21, y: 6, locked: true, label: 'W2' },
        { id: 'out3', type: 'out_bit', x: 21, y: 8, locked: true, label: 'W3' },
      ],
      wires: [],
    },
    solutionDigital: {
      components: [
        { id: 'inWE', type: 'in_bit', x: 3, y: 2, value: 1, locked: true, label: 'WE' },
        { id: 'inA1', type: 'in_bit', x: 3, y: 5, value: 0, locked: true, label: 'A1' },
        { id: 'inA0', type: 'in_bit', x: 3, y: 8, value: 0, locked: true, label: 'A0' },
        { id: 'n1', type: 'not', x: 7, y: 5 },
        { id: 'n0', type: 'not', x: 7, y: 8 },
        { id: 'd0', type: 'and', x: 11, y: 2 },
        { id: 'd1', type: 'and', x: 11, y: 4 },
        { id: 'd2', type: 'and', x: 11, y: 6 },
        { id: 'd3', type: 'and', x: 11, y: 8 },
        { id: 'g0', type: 'and', x: 16, y: 2 },
        { id: 'g1', type: 'and', x: 16, y: 4 },
        { id: 'g2', type: 'and', x: 16, y: 6 },
        { id: 'g3', type: 'and', x: 16, y: 8 },
        { id: 'out0', type: 'out_bit', x: 21, y: 2, locked: true, label: 'W0' },
        { id: 'out1', type: 'out_bit', x: 21, y: 4, locked: true, label: 'W1' },
        { id: 'out2', type: 'out_bit', x: 21, y: 6, locked: true, label: 'W2' },
        { id: 'out3', type: 'out_bit', x: 21, y: 8, locked: true, label: 'W3' },
      ],
      wires: [
        { id: 'w1', fromComp: 'inA1', fromPin: 0, toComp: 'n1', toPin: 0 },
        { id: 'w2', fromComp: 'inA0', fromPin: 0, toComp: 'n0', toPin: 0 },
        { id: 'w3', fromComp: 'n1', fromPin: 1, toComp: 'd0', toPin: 0 },
        { id: 'w4', fromComp: 'n0', fromPin: 1, toComp: 'd0', toPin: 1 },
        { id: 'w5', fromComp: 'n1', fromPin: 1, toComp: 'd1', toPin: 0 },
        { id: 'w6', fromComp: 'inA0', fromPin: 0, toComp: 'd1', toPin: 1 },
        { id: 'w7', fromComp: 'inA1', fromPin: 0, toComp: 'd2', toPin: 0 },
        { id: 'w8', fromComp: 'n0', fromPin: 1, toComp: 'd2', toPin: 1 },
        { id: 'w9', fromComp: 'inA1', fromPin: 0, toComp: 'd3', toPin: 0 },
        { id: 'w10', fromComp: 'inA0', fromPin: 0, toComp: 'd3', toPin: 1 },
        { id: 'w11', fromComp: 'inWE', fromPin: 0, toComp: 'g0', toPin: 0 },
        { id: 'w12', fromComp: 'd0', fromPin: 2, toComp: 'g0', toPin: 1 },
        { id: 'w13', fromComp: 'inWE', fromPin: 0, toComp: 'g1', toPin: 0 },
        { id: 'w14', fromComp: 'd1', fromPin: 2, toComp: 'g1', toPin: 1 },
        { id: 'w15', fromComp: 'inWE', fromPin: 0, toComp: 'g2', toPin: 0 },
        { id: 'w16', fromComp: 'd2', fromPin: 2, toComp: 'g2', toPin: 1 },
        { id: 'w17', fromComp: 'inWE', fromPin: 0, toComp: 'g3', toPin: 0 },
        { id: 'w18', fromComp: 'd3', fromPin: 2, toComp: 'g3', toPin: 1 },
        { id: 'w19', fromComp: 'g0', fromPin: 2, toComp: 'out0', toPin: 0 },
        { id: 'w20', fromComp: 'g1', fromPin: 2, toComp: 'out1', toPin: 0 },
        { id: 'w21', fromComp: 'g2', fromPin: 2, toComp: 'out2', toPin: 0 },
        { id: 'w22', fromComp: 'g3', fromPin: 2, toComp: 'out3', toPin: 0 },
      ],
    },
    objective: {
      kind: 'digital_truth_table',
      truthTable: [0, 1].flatMap((WE) =>
        [0, 1].flatMap((A1) =>
          [0, 1].map((A0) => {
            const idx = A1 * 2 + A0;
            return {
              inputs: { WE: WE as 0 | 1, A1: A1 as 0 | 1, A0: A0 as 0 | 1 },
              expected: {
                W0: (WE && idx === 0 ? 1 : 0) as 0 | 1,
                W1: (WE && idx === 1 ? 1 : 0) as 0 | 1,
                W2: (WE && idx === 2 ? 1 : 0) as 0 | 1,
                W3: (WE && idx === 3 ? 1 : 0) as 0 | 1,
              },
            };
          })
        )
      ),
    },
    hints: [
      {
        title: { zh: '第 1 级：先做 2-4 译码', en: 'Hint 1: Decode First' },
        body: {
          zh: '用 2 个 NOT 和 4 个 AND 译出 00/01/10/11 四条独热地址线。',
          en: 'Decode A1, A0 into 4 one-hot lines using 2 NOTs and 4 ANDs.',
        },
      },
      {
        title: { zh: '第 2 级：写使能门控', en: 'Hint 2: Gate with WE' },
        body: {
          zh: '将每条地址线分别与总写使能 WE 相与，即可防止非写入周期误改内存。',
          en: 'AND each decoded address line with WE to protect RAM during read cycles.',
        },
      },
      {
        title: { zh: '第 3 级：加载示范电路', en: 'Hint 3: Load Reference' },
        body: {
          zh: '加载完整 RAM 写使能地址译码器参考电路。',
          en: 'Load the complete RAM Write-Enable Decoder.',
        },
      },
    ],
    benchmarkCost: 28,
    benchmarkMetric: 7,
  },
  {
    id: '10-07',
    code: '10-07',
    chapterId: 10,
    era: 'pcb',
    engine: 'digital',
    title: { zh: '自动化累加机 (Automated Accumulating Adder)', en: 'Petzold’s Automated Accumulator' },
    subtitle: { zh: '《编码》第 17 章 · 把加法器与锁存器首尾闭环', en: 'CODE Ch. 17 · Closing the Adder-to-Latch Automation Loop' },
    conceptTag: { zh: '《编码》· 自动化计算 · 累加闭环', en: 'CODE · Automation · Accumulator Loop' },
    storyBrief: {
      zh: '《编码》第 17 章“自动化”是全书最震撼的转折：把加法器的输出送回锁存器，再把锁存器接回加法器输入端——从此机器无需人工抄写中间结果，自动连续累加！',
      en: 'CODE Chapter 17 ("Automation") is the turning point where a calculator becomes a computer: loop an adder’s sum back into a latch so it accumulates automatically!',
    },
    taskPrompt: {
      zh: '搭建 2 位自动累加器：EN=1 时 Q_next = (Q + A) mod 4；EN=0 时保持当前累加值 Q 不变。',
      en: 'Build a 2-bit automated accumulator: when EN=1, Q_next = (Q + A) mod 4; when EN=0, hold Q.',
    },
    allowedDigital: ['xor', 'and', 'or', 'mux', 'delay', 'half_adder'],
    initialDigital: {
      components: [
        { id: 'inE', type: 'in_bit', x: 3, y: 2, value: 1, locked: true, label: 'EN' },
        { id: 'inA1', type: 'in_bit', x: 3, y: 5, value: 0, locked: true, label: 'A1' },
        { id: 'inA0', type: 'in_bit', x: 3, y: 8, value: 1, locked: true, label: 'A0' },
        { id: 'outQ1', type: 'out_bit', x: 22, y: 3, locked: true, label: 'Q1' },
        { id: 'outQ0', type: 'out_bit', x: 22, y: 7, locked: true, label: 'Q0' },
      ],
      wires: [],
    },
    solutionDigital: {
      components: [
        { id: 'inE', type: 'in_bit', x: 3, y: 2, value: 1, locked: true, label: 'EN' },
        { id: 'inA1', type: 'in_bit', x: 3, y: 5, value: 0, locked: true, label: 'A1' },
        { id: 'inA0', type: 'in_bit', x: 3, y: 8, value: 1, locked: true, label: 'A0' },
        { id: 'x0', type: 'xor', x: 8, y: 8 },
        { id: 'c0', type: 'and', x: 8, y: 6 },
        { id: 'x1a', type: 'xor', x: 8, y: 4 },
        { id: 'x1b', type: 'xor', x: 11, y: 4 },
        { id: 'm1', type: 'mux', x: 15, y: 3 },
        { id: 'm0', type: 'mux', x: 15, y: 7 },
        { id: 'd1', type: 'delay', x: 18, y: 3 },
        { id: 'd0', type: 'delay', x: 18, y: 7 },
        { id: 'outQ1', type: 'out_bit', x: 22, y: 3, locked: true, label: 'Q1' },
        { id: 'outQ0', type: 'out_bit', x: 22, y: 7, locked: true, label: 'Q0' },
      ],
      wires: [
        { id: 'w1', fromComp: 'd0', fromPin: 1, toComp: 'x0', toPin: 0 },
        { id: 'w2', fromComp: 'inA0', fromPin: 0, toComp: 'x0', toPin: 1 },
        { id: 'w3', fromComp: 'd0', fromPin: 1, toComp: 'c0', toPin: 0 },
        { id: 'w4', fromComp: 'inA0', fromPin: 0, toComp: 'c0', toPin: 1 },
        { id: 'w5', fromComp: 'd1', fromPin: 1, toComp: 'x1a', toPin: 0 },
        { id: 'w6', fromComp: 'inA1', fromPin: 0, toComp: 'x1a', toPin: 1 },
        { id: 'w7', fromComp: 'x1a', fromPin: 2, toComp: 'x1b', toPin: 0 },
        { id: 'w8', fromComp: 'c0', fromPin: 2, toComp: 'x1b', toPin: 1 },
        { id: 'w9', fromComp: 'inE', fromPin: 0, toComp: 'm1', toPin: 0 },
        { id: 'w10', fromComp: 'd1', fromPin: 1, toComp: 'm1', toPin: 1 },
        { id: 'w11', fromComp: 'x1b', fromPin: 2, toComp: 'm1', toPin: 2 },
        { id: 'w12', fromComp: 'm1', fromPin: 3, toComp: 'd1', toPin: 0 },
        { id: 'w13', fromComp: 'd1', fromPin: 1, toComp: 'outQ1', toPin: 0 },
        { id: 'w14', fromComp: 'inE', fromPin: 0, toComp: 'm0', toPin: 0 },
        { id: 'w15', fromComp: 'd0', fromPin: 1, toComp: 'm0', toPin: 1 },
        { id: 'w16', fromComp: 'x0', fromPin: 2, toComp: 'm0', toPin: 2 },
        { id: 'w17', fromComp: 'm0', fromPin: 3, toComp: 'd0', toPin: 0 },
        { id: 'w18', fromComp: 'd0', fromPin: 1, toComp: 'outQ0', toPin: 0 },
      ],
    },
    objective: { kind: 'digital_accum_2bit' },
    hints: [
      {
        title: { zh: '第 1 级：模 4 加法公式', en: 'Hint 1: Mod-4 Sum' },
        body: {
          zh: 'S0 = Q0 XOR A0；进位 C0 = Q0 AND A0；S1 = Q1 XOR A1 XOR C0。',
          en: 'S0 = Q0 XOR A0; carry C0 = Q0 AND A0; S1 = Q1 XOR A1 XOR C0.',
        },
      },
      {
        title: { zh: '第 2 级：EN 写回锁存', en: 'Hint 2: EN-Gated Latch' },
        body: {
          zh: '用两颗 MUX 在 Q（保持）与 S（新和）之间选择，经两颗 DELAY 反馈回加法器。',
          en: 'Use two MUXes to select Q vs S under EN, latching into two DELAY gates.',
        },
      },
      {
        title: { zh: '第 3 级：加载示范电路', en: 'Hint 3: Load Reference' },
        body: {
          zh: '加载完整 2 位自动累加机参考电路。',
          en: 'Load the complete 2-bit Automated Accumulator.',
        },
      },
    ],
    benchmarkCost: 42,
    benchmarkMetric: 14,
  },
  {
    id: '10-08',
    code: '10-08',
    chapterId: 10,
    era: 'pcb',
    engine: 'assembly',
    isBoss: true,
    title: { zh: 'ASCII 位魔术：电报大小写转换机 (Boss)', en: 'ASCII Bit-5 Case Converter (CODE Boss)' },
    subtitle: { zh: '《编码》第 20 章 · 仅清除第 5 比特将小写转为大写', en: 'CODE Ch. 20 · Clearing Bit 5 Converts Lowercase to Uppercase' },
    conceptTag: { zh: '《编码》· ASCII 字符编码 · 位掩码', en: 'CODE · ASCII Encoding · Bit-5 Mask' },
    storyBrief: {
      zh: '《编码》第 20 章揭秘 ASCII 编码的精妙设计：小写字母 a (97=01100001) 与大写字母 A (65=01000001) 仅仅相差第 5 比特（32）！一条按位清零掩码就能把整段电报转为全大写！',
      en: 'CODE Chapter 20 celebrates ASCII’s clever layout: lowercase "a" (97) and uppercase "A" (65) differ ONLY in Bit 5 (32)! A single bitmask converts an entire telegraph stream to UPPERCASE!',
    },
    taskPrompt: {
      zh: '从 IN 持续读取 ASCII 字母编码（遇到 0 结束）。通过清除第 5 比特（c AND ~32）将每个字母统一转为大写输出到 OUT。',
      en: 'Read ASCII letter codes from IN until 0. Clear Bit 5 (c AND ~32) to convert every letter to UPPERCASE and send to OUT.',
    },
    starterAssembly: `; 《编码》第 20 章：ASCII 第 5 比特清零转大写
; 提示：~32 = NAND(32, 32) = 223 (0b11011111)
loop:
  MOV IN, R1
  MOV R1, R3
  JEQ done
  ; TODO: 将 R1 与 ~32 做 AND 并输出到 OUT
  JMP loop
done:
`,
    solutionAssembly: `; 计算掩码 R5 = ~32 = NAND(32, 32) = 0b11011111
  IMM 32
  MOV R0, R1
  MOV R0, R2
  NAND
  MOV R3, R5
loop:
  MOV IN, R1
  MOV R1, R3
  JEQ done
  MOV R5, R2
  AND
  MOV R3, OUT
  JMP loop
done:
`,
    objective: {
      kind: 'assembly_io',
      ioTests: [
        { inputs: [99, 111, 100, 101, 0], expectedOutputs: [67, 79, 68, 69] }, // "code" -> "CODE"
        { inputs: [65, 98, 67, 122, 0], expectedOutputs: [65, 66, 67, 90] }, // "AbCz" -> "ABCZ"
        { inputs: [104, 105, 0], expectedOutputs: [72, 73] }, // "hi" -> "HI"
      ],
    },
    hints: [
      {
        title: { zh: '第 1 级：构造 ~32 掩码', en: 'Hint 1: Build ~32 Mask' },
        body: {
          zh: '虽然 IMM 只能填 0..63，但我们可以用 IMM 32，然后对 32 做 NAND(32, 32) 一步得到 223（即二进制 11011111）！',
          en: 'IMM 32 followed by NAND(32, 32) computes ~32 = 223 (0b11011111) in 4 instructions!',
        },
      },
      {
        title: { zh: '第 2 级：循环清零第 5 位', en: 'Hint 2: Loop & Mask' },
        body: {
          zh: '把掩码存在 R5；每次读 IN→R1，若为 0 则 JEQ done，否则 R1 AND R5 → OUT，再跳回 loop。',
          en: 'Save ~32 in R5; read IN→R1, stop on 0, otherwise AND R1 with R5 and write to OUT.',
        },
      },
      {
        title: { zh: '第 3 级：加载示范代码', en: 'Hint 3: Load Reference' },
        body: {
          zh: '加载完整 ASCII 大小写转换机参考汇编程序。',
          en: 'Load the complete ASCII Bit-5 Case Converter solution.',
        },
      },
    ],
    benchmarkCost: 16,
    benchmarkMetric: 60,
  },

  /* =========================================================================
   * CHAPTER 11: 《The Elements of Computing Systems》(Nand2Tetris)
   * ========================================================================= */
  {
    id: '11-01',
    code: '11-01',
    chapterId: 11,
    era: 'pcb',
    engine: 'digital',
    title: { zh: 'Nand2Tetris: Mux4Way 四路选择器', en: 'Nand2Tetris: Mux4Way' },
    subtitle: { zh: 'Nand2Tetris 第 1 章 · Hack 平台核心多路复用芯片', en: 'Nand2Tetris Ch. 1 · Core 4-Way Multiplexer Chip' },
    conceptTag: { zh: 'Nand2Tetris · Mux4Way · 树形级联', en: 'Nand2Tetris · Mux4Way · Chip Tree' },
    storyBrief: {
      zh: '欢迎进入《The Elements of Computing Systems (Nand2Tetris)》Hack 平台构建之旅！第一章的关键模块 Mux4Way：用 2 位选择线 [S1, S0] 从 A、B、C、D 四个输入通道中精准选出一路。',
      en: 'Welcome to Nand2Tetris! In Chapter 1, Mux4Way routes one of four inputs (A, B, C, D) to OUT using 2 selector bits [S1, S0].',
    },
    taskPrompt: {
      zh: '搭建 Nand2Tetris 标准芯片 Mux4Way：S1S0 = 00→A、01→B、10→C、11→D。',
      en: 'Build Nand2Tetris Mux4Way: S1S0 = 00→A, 01→B, 10→C, 11→D.',
    },
    allowedDigital: ['mux', 'and', 'or', 'not'],
    initialDigital: {
      components: [
        { id: 'inA', type: 'in_bit', x: 3, y: 1, value: 0, locked: true, label: 'A' },
        { id: 'inB', type: 'in_bit', x: 3, y: 3, value: 0, locked: true, label: 'B' },
        { id: 'inC', type: 'in_bit', x: 3, y: 6, value: 0, locked: true, label: 'C' },
        { id: 'inD', type: 'in_bit', x: 3, y: 8, value: 0, locked: true, label: 'D' },
        { id: 'inS1', type: 'in_bit', x: 10, y: 10, value: 0, locked: true, label: 'S1' },
        { id: 'inS0', type: 'in_bit', x: 6, y: 10, value: 0, locked: true, label: 'S0' },
        { id: 'outQ', type: 'out_bit', x: 21, y: 5, locked: true, label: 'OUT' },
      ],
      wires: [],
    },
    solutionDigital: {
      components: [
        { id: 'inA', type: 'in_bit', x: 3, y: 1, value: 0, locked: true, label: 'A' },
        { id: 'inB', type: 'in_bit', x: 3, y: 3, value: 0, locked: true, label: 'B' },
        { id: 'inC', type: 'in_bit', x: 3, y: 6, value: 0, locked: true, label: 'C' },
        { id: 'inD', type: 'in_bit', x: 3, y: 8, value: 0, locked: true, label: 'D' },
        { id: 'inS1', type: 'in_bit', x: 10, y: 10, value: 0, locked: true, label: 'S1' },
        { id: 'inS0', type: 'in_bit', x: 6, y: 10, value: 0, locked: true, label: 'S0' },
        { id: 'mAB', type: 'mux', x: 10, y: 2 },
        { id: 'mCD', type: 'mux', x: 10, y: 7 },
        { id: 'mTop', type: 'mux', x: 16, y: 5 },
        { id: 'outQ', type: 'out_bit', x: 21, y: 5, locked: true, label: 'OUT' },
      ],
      wires: [
        { id: 'w1', fromComp: 'inS0', fromPin: 0, toComp: 'mAB', toPin: 0 },
        { id: 'w2', fromComp: 'inA', fromPin: 0, toComp: 'mAB', toPin: 1 },
        { id: 'w3', fromComp: 'inB', fromPin: 0, toComp: 'mAB', toPin: 2 },
        { id: 'w4', fromComp: 'inS0', fromPin: 0, toComp: 'mCD', toPin: 0 },
        { id: 'w5', fromComp: 'inC', fromPin: 0, toComp: 'mCD', toPin: 1 },
        { id: 'w6', fromComp: 'inD', fromPin: 0, toComp: 'mCD', toPin: 2 },
        { id: 'w7', fromComp: 'inS1', fromPin: 0, toComp: 'mTop', toPin: 0 },
        { id: 'w8', fromComp: 'mAB', fromPin: 3, toComp: 'mTop', toPin: 1 },
        { id: 'w9', fromComp: 'mCD', fromPin: 3, toComp: 'mTop', toPin: 2 },
        { id: 'w10', fromComp: 'mTop', fromPin: 3, toComp: 'outQ', toPin: 0 },
      ],
    },
    objective: {
      kind: 'digital_truth_table',
      truthTable: [
        { inputs: { A: 1, B: 0, C: 0, D: 0, S1: 0, S0: 0 }, expected: { OUT: 1 } },
        { inputs: { A: 0, B: 1, C: 1, D: 1, S1: 0, S0: 0 }, expected: { OUT: 0 } },
        { inputs: { A: 0, B: 1, C: 0, D: 0, S1: 0, S0: 1 }, expected: { OUT: 1 } },
        { inputs: { A: 1, B: 0, C: 1, D: 1, S1: 0, S0: 1 }, expected: { OUT: 0 } },
        { inputs: { A: 0, B: 0, C: 1, D: 0, S1: 1, S0: 0 }, expected: { OUT: 1 } },
        { inputs: { A: 1, B: 1, C: 0, D: 1, S1: 1, S0: 0 }, expected: { OUT: 0 } },
        { inputs: { A: 0, B: 0, C: 0, D: 1, S1: 1, S0: 1 }, expected: { OUT: 1 } },
        { inputs: { A: 1, B: 1, C: 1, D: 0, S1: 1, S0: 1 }, expected: { OUT: 0 } },
      ],
    },
    hints: [
      {
        title: { zh: '第 1 级：二叉树级联', en: 'Hint 1: Binary Tree' },
        body: {
          zh: '只需 3 个 2:1 MUX：第一层用 S0 分别从 (A,B) 与 (C,D) 中二选一。',
          en: 'Use 3 MUX gates: layer 1 uses S0 to select between (A,B) and (C,D).',
        },
      },
      {
        title: { zh: '第 2 级：第二层由 S1 决定', en: 'Hint 2: Top MUX uses S1' },
        body: {
          zh: '把前两个 MUX 的输出接到第 3 个 MUX 的 D0/D1，由高位 S1 控制即可。',
          en: 'Feed both layer-1 outputs into the 3rd MUX selected by S1.',
        },
      },
      {
        title: { zh: '第 3 级：加载示范电路', en: 'Hint 3: Load Reference' },
        body: {
          zh: '加载 Nand2Tetris Mux4Way 标准 3-MUX 方案。',
          en: 'Load the standard 3-MUX Mux4Way chip.',
        },
      },
    ],
    benchmarkCost: 24,
    benchmarkMetric: 12,
  },
  {
    id: '11-02',
    code: '11-02',
    chapterId: 11,
    era: 'pcb',
    engine: 'digital',
    title: { zh: 'Nand2Tetris: DMux4Way 四路分配器', en: 'Nand2Tetris: DMux4Way' },
    subtitle: { zh: 'Nand2Tetris 第 1 章 · 把单路输入精准派发到 4 个目标端口', en: 'Nand2Tetris Ch. 1 · Routing One Signal to Four Outputs' },
    conceptTag: { zh: 'Nand2Tetris · DMux4Way · RAM 选通基石', en: 'Nand2Tetris · DMux4Way · Signal Routing' },
    storyBrief: {
      zh: '与 Mux4Way 对偶，DMux4Way 把单个输入信号 IN 按 [S1, S0] 派发到 A、B、C、D 中的唯一通道，其余通道为 0——这正是 Nand2Tetris 构建 RAM8/RAM64 的核心路由芯片！',
      en: 'Dual to Mux4Way, DMux4Way routes IN to exactly one of A, B, C, or D based on [S1, S0], leaving all other outputs 0—the foundation of Hack RAM8/RAM64!',
    },
    taskPrompt: {
      zh: '搭建 Nand2Tetris 标准芯片 DMux4Way：仅 [S1, S0] 对应的输出等于 IN，其余全为 0。',
      en: 'Build Nand2Tetris DMux4Way: only the output matching [S1, S0] equals IN; all others are 0.',
    },
    allowedDigital: ['not', 'and', 'nand'],
    initialDigital: {
      components: [
        { id: 'inD', type: 'in_bit', x: 3, y: 2, value: 1, locked: true, label: 'IN' },
        { id: 'inS1', type: 'in_bit', x: 3, y: 5, value: 0, locked: true, label: 'S1' },
        { id: 'inS0', type: 'in_bit', x: 3, y: 8, value: 0, locked: true, label: 'S0' },
        { id: 'outA', type: 'out_bit', x: 21, y: 2, locked: true, label: 'A' },
        { id: 'outB', type: 'out_bit', x: 21, y: 4, locked: true, label: 'B' },
        { id: 'outC', type: 'out_bit', x: 21, y: 6, locked: true, label: 'C' },
        { id: 'outD', type: 'out_bit', x: 21, y: 8, locked: true, label: 'D' },
      ],
      wires: [],
    },
    solutionDigital: {
      components: [
        { id: 'inD', type: 'in_bit', x: 3, y: 2, value: 1, locked: true, label: 'IN' },
        { id: 'inS1', type: 'in_bit', x: 3, y: 5, value: 0, locked: true, label: 'S1' },
        { id: 'inS0', type: 'in_bit', x: 3, y: 8, value: 0, locked: true, label: 'S0' },
        { id: 'ns1', type: 'not', x: 7, y: 5 },
        { id: 'ns0', type: 'not', x: 7, y: 8 },
        { id: 'top0', type: 'and', x: 11, y: 3 },
        { id: 'top1', type: 'and', x: 11, y: 7 },
        { id: 'gA', type: 'and', x: 16, y: 2 },
        { id: 'gB', type: 'and', x: 16, y: 4 },
        { id: 'gC', type: 'and', x: 16, y: 6 },
        { id: 'gD', type: 'and', x: 16, y: 8 },
        { id: 'outA', type: 'out_bit', x: 21, y: 2, locked: true, label: 'A' },
        { id: 'outB', type: 'out_bit', x: 21, y: 4, locked: true, label: 'B' },
        { id: 'outC', type: 'out_bit', x: 21, y: 6, locked: true, label: 'C' },
        { id: 'outD', type: 'out_bit', x: 21, y: 8, locked: true, label: 'D' },
      ],
      wires: [
        { id: 'w1', fromComp: 'inS1', fromPin: 0, toComp: 'ns1', toPin: 0 },
        { id: 'w2', fromComp: 'inS0', fromPin: 0, toComp: 'ns0', toPin: 0 },
        // Level 1 split by S1: top0 = IN & ~S1, top1 = IN & S1
        { id: 'w3', fromComp: 'inD', fromPin: 0, toComp: 'top0', toPin: 0 },
        { id: 'w4', fromComp: 'ns1', fromPin: 1, toComp: 'top0', toPin: 1 },
        { id: 'w5', fromComp: 'inD', fromPin: 0, toComp: 'top1', toPin: 0 },
        { id: 'w6', fromComp: 'inS1', fromPin: 0, toComp: 'top1', toPin: 1 },
        // Level 2 split by S0
        { id: 'w7', fromComp: 'top0', fromPin: 2, toComp: 'gA', toPin: 0 },
        { id: 'w8', fromComp: 'ns0', fromPin: 1, toComp: 'gA', toPin: 1 },
        { id: 'w9', fromComp: 'top0', fromPin: 2, toComp: 'gB', toPin: 0 },
        { id: 'w10', fromComp: 'inS0', fromPin: 0, toComp: 'gB', toPin: 1 },
        { id: 'w11', fromComp: 'top1', fromPin: 2, toComp: 'gC', toPin: 0 },
        { id: 'w12', fromComp: 'ns0', fromPin: 1, toComp: 'gC', toPin: 1 },
        { id: 'w13', fromComp: 'top1', fromPin: 2, toComp: 'gD', toPin: 0 },
        { id: 'w14', fromComp: 'inS0', fromPin: 0, toComp: 'gD', toPin: 1 },
        { id: 'w15', fromComp: 'gA', fromPin: 2, toComp: 'outA', toPin: 0 },
        { id: 'w16', fromComp: 'gB', fromPin: 2, toComp: 'outB', toPin: 0 },
        { id: 'w17', fromComp: 'gC', fromPin: 2, toComp: 'outC', toPin: 0 },
        { id: 'w18', fromComp: 'gD', fromPin: 2, toComp: 'outD', toPin: 0 },
      ],
    },
    objective: {
      kind: 'digital_truth_table',
      truthTable: [0, 1].flatMap((IN) =>
        [0, 1].flatMap((S1) =>
          [0, 1].map((S0) => {
            const idx = S1 * 2 + S0;
            return {
              inputs: { IN: IN as 0 | 1, S1: S1 as 0 | 1, S0: S0 as 0 | 1 },
              expected: {
                A: (IN && idx === 0 ? 1 : 0) as 0 | 1,
                B: (IN && idx === 1 ? 1 : 0) as 0 | 1,
                C: (IN && idx === 2 ? 1 : 0) as 0 | 1,
                D: (IN && idx === 3 ? 1 : 0) as 0 | 1,
              },
            };
          })
        )
      ),
    },
    hints: [
      {
        title: { zh: '第 1 级：两级分流', en: 'Hint 1: Two-Stage Split' },
        body: {
          zh: '第一级先用 S1 把 IN 分成上半区 (IN∧¬S1) 与下半区 (IN∧S1)。',
          en: 'Stage 1 splits IN by S1 into upper (IN∧¬S1) and lower (IN∧S1).',
        },
      },
      {
        title: { zh: '第 2 级：再用 S0 细分', en: 'Hint 2: Split by S0' },
        body: {
          zh: '第二级用 S0 与 ¬S0 分别把上半区拆成 A/B，把下半区拆成 C/D。',
          en: 'Stage 2 splits upper into A/B and lower into C/D using S0 and ¬S0.',
        },
      },
      {
        title: { zh: '第 3 级：加载示范电路', en: 'Hint 3: Load Reference' },
        body: {
          zh: '加载 Nand2Tetris DMux4Way 参考电路。',
          en: 'Load the Nand2Tetris DMux4Way chip.',
        },
      },
    ],
    benchmarkCost: 22,
    benchmarkMetric: 7,
  },
  {
    id: '11-03',
    code: '11-03',
    chapterId: 11,
    era: 'pcb',
    engine: 'digital',
    title: { zh: 'Hack ALU 预处理：zx 清零与 nx 取反', en: 'Hack ALU Pre-Processor: zx & nx' },
    subtitle: { zh: 'Nand2Tetris 第 2 章 · 用 2 个控制位变幻出 0、1、X、¬X', en: 'Nand2Tetris Ch. 2 · Zero & Negate Input Stage' },
    conceptTag: { zh: 'Nand2Tetris · Hack ALU · zx/nx 控制位', en: 'Nand2Tetris · Hack ALU · zx & nx' },
    storyBrief: {
      zh: 'Nand2Tetris 最拍案叫绝的硬件设计莫过于 Hack ALU：无需堆砌几十条复杂指令电路，仅靠 6 个控制位（zx, nx, zy, ny, f, no）就能组合出 18 种算术与逻辑运算！先打造输入级 (zx, nx)！',
      en: 'The Hack ALU is famous for its minimalist genius: just 6 control bits (zx, nx, zy, ny, f, no) generate 18 operations! Build the input stage (zx, nx) first.',
    },
    taskPrompt: {
      zh: '实现 Hack ALU 输入预处理：若 ZX=1 先将 X 清零为 0，否则保留 X；随后若 NX=1 再对其按位取反输出到 OUT。',
      en: 'Implement Hack ALU input stage: if ZX=1 zero X to 0; then if NX=1 invert the result to OUT.',
    },
    allowedDigital: ['not', 'and', 'xor', 'mux', 'const_low'],
    initialDigital: {
      components: [
        { id: 'inX', type: 'in_bit', x: 3, y: 2, value: 0, locked: true, label: 'X' },
        { id: 'inZX', type: 'in_bit', x: 3, y: 5, value: 0, locked: true, label: 'ZX' },
        { id: 'inNX', type: 'in_bit', x: 3, y: 8, value: 0, locked: true, label: 'NX' },
        { id: 'outQ', type: 'out_bit', x: 21, y: 5, locked: true, label: 'OUT' },
      ],
      wires: [],
    },
    solutionDigital: {
      components: [
        { id: 'inX', type: 'in_bit', x: 3, y: 2, value: 0, locked: true, label: 'X' },
        { id: 'inZX', type: 'in_bit', x: 3, y: 5, value: 0, locked: true, label: 'ZX' },
        { id: 'inNX', type: 'in_bit', x: 3, y: 8, value: 0, locked: true, label: 'NX' },
        { id: 'n1', type: 'not', x: 8, y: 5 },
        { id: 'a1', type: 'and', x: 12, y: 3 },
        { id: 'x1', type: 'xor', x: 16, y: 5 },
        { id: 'outQ', type: 'out_bit', x: 21, y: 5, locked: true, label: 'OUT' },
      ],
      wires: [
        { id: 'w1', fromComp: 'inZX', fromPin: 0, toComp: 'n1', toPin: 0 },
        { id: 'w2', fromComp: 'inX', fromPin: 0, toComp: 'a1', toPin: 0 },
        { id: 'w3', fromComp: 'n1', fromPin: 1, toComp: 'a1', toPin: 1 },
        { id: 'w4', fromComp: 'a1', fromPin: 2, toComp: 'x1', toPin: 0 },
        { id: 'w5', fromComp: 'inNX', fromPin: 0, toComp: 'x1', toPin: 1 },
        { id: 'w6', fromComp: 'x1', fromPin: 2, toComp: 'outQ', toPin: 0 },
      ],
    },
    objective: {
      kind: 'digital_truth_table',
      truthTable: [0, 1].flatMap((X) =>
        [0, 1].flatMap((ZX) =>
          [0, 1].map((NX) => {
            const z = ZX ? 0 : X;
            const out = NX ? (z ^ 1) : z;
            return {
              inputs: { X: X as 0 | 1, ZX: ZX as 0 | 1, NX: NX as 0 | 1 },
              expected: { OUT: out as 0 | 1 },
            };
          })
        )
      ),
    },
    hints: [
      {
        title: { zh: '第 1 级：清零与可控反相', en: 'Hint 1: Zero & Conditional Invert' },
        body: {
          zh: '清零等价于 X AND NOT(ZX)；可控取反等价于 XOR NX！',
          en: 'Zeroing is X AND NOT(ZX); conditional inversion is simply XOR NX!',
        },
      },
      {
        title: { zh: '第 2 级：仅需 3 颗门', en: 'Hint 2: Just 3 Gates' },
        body: {
          zh: 'OUT = (X AND NOT(ZX)) XOR NX。',
          en: 'Wire OUT = (X AND NOT(ZX)) XOR NX.',
        },
      },
      {
        title: { zh: '第 3 级：加载示范电路', en: 'Hint 3: Load Reference' },
        body: {
          zh: '加载 Hack ALU zx/nx 预处理参考方案。',
          en: 'Load the Hack ALU zx/nx stage.',
        },
      },
    ],
    benchmarkCost: 10,
    benchmarkMetric: 8,
  },
  {
    id: '11-04',
    code: '11-04',
    chapterId: 11,
    era: 'pcb',
    engine: 'digital',
    title: { zh: 'Hack ALU 核心切片：f 运算与 no 取反', en: 'Hack ALU Core Slice: f & no' },
    subtitle: { zh: 'Nand2Tetris 第 2 章 · f 选择 ADD/AND，no 翻转输出', en: 'Nand2Tetris Ch. 2 · Select ADD vs AND, then Negate Output' },
    conceptTag: { zh: 'Nand2Tetris · Hack ALU 核心 · f/no', en: 'Nand2Tetris · Hack ALU Core · f & no' },
    storyBrief: {
      zh: '紧接预处理级，Hack ALU 的核心由 f（0 算 X & Y，1 算 X + Y）与 no（是否对输出取反）组成。德摩根定律保证：只用与运算和取反就能变出 OR 门！',
      en: 'Following zx/nx, the Hack ALU core selects X&Y (F=0) vs X+Y (F=1) and optionally negates the output via NO—unlocking OR via De Morgan’s Law!',
    },
    taskPrompt: {
      zh: '搭建 Hack ALU 1 位核心切片（无进位输入）：F=0 算 X AND Y，F=1 算 X XOR Y（半加和），再按 NO 决定是否取反输出到 OUT。',
      en: 'Build the Hack ALU core bit-slice: F=0 computes X AND Y, F=1 computes X XOR Y (sum bit), then invert if NO=1.',
    },
    allowedDigital: ['and', 'xor', 'mux', 'not'],
    initialDigital: {
      components: [
        { id: 'inX', type: 'in_bit', x: 3, y: 2, value: 0, locked: true, label: 'X' },
        { id: 'inY', type: 'in_bit', x: 3, y: 4, value: 0, locked: true, label: 'Y' },
        { id: 'inF', type: 'in_bit', x: 3, y: 7, value: 0, locked: true, label: 'F' },
        { id: 'inNO', type: 'in_bit', x: 3, y: 9, value: 0, locked: true, label: 'NO' },
        { id: 'outQ', type: 'out_bit', x: 21, y: 5, locked: true, label: 'OUT' },
      ],
      wires: [],
    },
    solutionDigital: {
      components: [
        { id: 'inX', type: 'in_bit', x: 3, y: 2, value: 0, locked: true, label: 'X' },
        { id: 'inY', type: 'in_bit', x: 3, y: 4, value: 0, locked: true, label: 'Y' },
        { id: 'inF', type: 'in_bit', x: 3, y: 7, value: 0, locked: true, label: 'F' },
        { id: 'inNO', type: 'in_bit', x: 3, y: 9, value: 0, locked: true, label: 'NO' },
        { id: 'a1', type: 'and', x: 9, y: 2 },
        { id: 'x1', type: 'xor', x: 9, y: 5 },
        { id: 'm1', type: 'mux', x: 14, y: 4 },
        { id: 'xno', type: 'xor', x: 18, y: 5 },
        { id: 'outQ', type: 'out_bit', x: 21, y: 5, locked: true, label: 'OUT' },
      ],
      wires: [
        { id: 'w1', fromComp: 'inX', fromPin: 0, toComp: 'a1', toPin: 0 },
        { id: 'w2', fromComp: 'inY', fromPin: 0, toComp: 'a1', toPin: 1 },
        { id: 'w3', fromComp: 'inX', fromPin: 0, toComp: 'x1', toPin: 0 },
        { id: 'w4', fromComp: 'inY', fromPin: 0, toComp: 'x1', toPin: 1 },
        { id: 'w5', fromComp: 'inF', fromPin: 0, toComp: 'm1', toPin: 0 },
        { id: 'w6', fromComp: 'a1', fromPin: 2, toComp: 'm1', toPin: 1 },
        { id: 'w7', fromComp: 'x1', fromPin: 2, toComp: 'm1', toPin: 2 },
        { id: 'w8', fromComp: 'm1', fromPin: 3, toComp: 'xno', toPin: 0 },
        { id: 'w9', fromComp: 'inNO', fromPin: 0, toComp: 'xno', toPin: 1 },
        { id: 'w10', fromComp: 'xno', fromPin: 2, toComp: 'outQ', toPin: 0 },
      ],
    },
    objective: {
      kind: 'digital_truth_table',
      truthTable: [0, 1].flatMap((X) =>
        [0, 1].flatMap((Y) =>
          [0, 1].flatMap((F) =>
            [0, 1].map((NO) => {
              const core = F ? (X ^ Y) : (X & Y);
              const out = NO ? (core ^ 1) : core;
              return {
                inputs: { X: X as 0 | 1, Y: Y as 0 | 1, F: F as 0 | 1, NO: NO as 0 | 1 },
                expected: { OUT: out as 0 | 1 },
              };
            })
          )
        )
      ),
    },
    hints: [
      {
        title: { zh: '第 1 级：并行计算两路', en: 'Hint 1: Compute Both in Parallel' },
        body: {
          zh: '同时用 AND 算 X&Y，用 XOR 算 X⊕Y，再由 F 控制的 MUX 二选一。',
          en: 'Compute X&Y and X⊕Y in parallel, then pick with a MUX controlled by F.',
        },
      },
      {
        title: { zh: '第 2 级：NO 可控取反', en: 'Hint 2: Apply NO' },
        body: {
          zh: '将 MUX 输出与 NO 做一次 XOR 即可实现条件取反！',
          en: 'XOR the MUX output with NO to conditionally invert.',
        },
      },
      {
        title: { zh: '第 3 级：加载示范电路', en: 'Hint 3: Load Reference' },
        body: {
          zh: '加载完整 Hack ALU 核心切片参考电路。',
          en: 'Load the complete Hack ALU core slice.',
        },
      },
    ],
    benchmarkCost: 21,
    benchmarkMetric: 14,
  },
  {
    id: '11-05',
    code: '11-05',
    chapterId: 11,
    era: 'pcb',
    engine: 'digital',
    title: { zh: 'Hack 程序计数器 PC (reset > load > inc)', en: 'Hack PC (reset > load > inc)' },
    subtitle: { zh: 'Nand2Tetris 第 3 章 · 严格三级优先控制的程序计数器', en: 'Nand2Tetris Ch. 3 · Priority Program Counter Chip' },
    conceptTag: { zh: 'Nand2Tetris · PC.hdl · 三级优先控制', en: 'Nand2Tetris · Hack PC · Sequential' },
    storyBrief: {
      zh: 'Nand2Tetris 第 3 章的压轴芯片 PC.hdl 严格规定了优先级：如果 RST=1 则清零；否则若 LOAD=1 则跳入地址 [D1,D0]；否则若 INC=1 则自增 +1；否则原地保持！',
      en: 'Nand2Tetris Chapter 3 culminates in PC.hdl: if RST=1 clear to 0; else if LOAD=1 jump to [D1,D0]; else if INC=1 increment Q+1; else hold Q!',
    },
    taskPrompt: {
      zh: '搭建 2 位 Hack PC：按 RST > LOAD > INC 优先级更新 [Q1, Q0]。',
      en: 'Build the 2-bit Hack PC following priority RST > LOAD > INC.',
    },
    allowedDigital: ['not', 'and', 'xor', 'mux', 'delay'],
    initialDigital: {
      components: [
        { id: 'inR', type: 'in_bit', x: 2, y: 1, value: 0, locked: true, label: 'RST' },
        { id: 'inL', type: 'in_bit', x: 2, y: 3, value: 0, locked: true, label: 'LOAD' },
        { id: 'inI', type: 'in_bit', x: 2, y: 5, value: 1, locked: true, label: 'INC' },
        { id: 'inD1', type: 'in_bit', x: 2, y: 7, value: 0, locked: true, label: 'D1' },
        { id: 'inD0', type: 'in_bit', x: 2, y: 9, value: 0, locked: true, label: 'D0' },
        { id: 'outQ1', type: 'out_bit', x: 22, y: 3, locked: true, label: 'Q1' },
        { id: 'outQ0', type: 'out_bit', x: 22, y: 7, locked: true, label: 'Q0' },
      ],
      wires: [],
    },
    solutionDigital: {
      components: [
        { id: 'inR', type: 'in_bit', x: 2, y: 1, value: 0, locked: true, label: 'RST' },
        { id: 'inL', type: 'in_bit', x: 2, y: 3, value: 0, locked: true, label: 'LOAD' },
        { id: 'inI', type: 'in_bit', x: 2, y: 5, value: 1, locked: true, label: 'INC' },
        { id: 'inD1', type: 'in_bit', x: 2, y: 7, value: 0, locked: true, label: 'D1' },
        { id: 'inD0', type: 'in_bit', x: 2, y: 9, value: 0, locked: true, label: 'D0' },
        { id: 'nR', type: 'not', x: 6, y: 1 },
        { id: 'inc0', type: 'not', x: 6, y: 9 },
        { id: 'inc1', type: 'xor', x: 6, y: 6 },
        { id: 'mi1', type: 'mux', x: 10, y: 4 },
        { id: 'mi0', type: 'mux', x: 10, y: 8 },
        { id: 'ml1', type: 'mux', x: 13, y: 4 },
        { id: 'ml0', type: 'mux', x: 13, y: 8 },
        { id: 'mr1', type: 'and', x: 16, y: 3 },
        { id: 'mr0', type: 'and', x: 16, y: 7 },
        { id: 'd1', type: 'delay', x: 19, y: 3 },
        { id: 'd0', type: 'delay', x: 19, y: 7 },
        { id: 'outQ1', type: 'out_bit', x: 22, y: 3, locked: true, label: 'Q1' },
        { id: 'outQ0', type: 'out_bit', x: 22, y: 7, locked: true, label: 'Q0' },
      ],
      wires: [
        // Incrementer: inc0 = ~Q0, inc1 = Q1 ^ Q0
        { id: 'w1', fromComp: 'd0', fromPin: 1, toComp: 'inc0', toPin: 0 },
        { id: 'w2', fromComp: 'd1', fromPin: 1, toComp: 'inc1', toPin: 0 },
        { id: 'w3', fromComp: 'd0', fromPin: 1, toComp: 'inc1', toPin: 1 },
        // INC mux
        { id: 'w4', fromComp: 'inI', fromPin: 0, toComp: 'mi1', toPin: 0 },
        { id: 'w5', fromComp: 'd1', fromPin: 1, toComp: 'mi1', toPin: 1 },
        { id: 'w6', fromComp: 'inc1', fromPin: 2, toComp: 'mi1', toPin: 2 },
        { id: 'w7', fromComp: 'inI', fromPin: 0, toComp: 'mi0', toPin: 0 },
        { id: 'w8', fromComp: 'd0', fromPin: 1, toComp: 'mi0', toPin: 1 },
        { id: 'w9', fromComp: 'inc0', fromPin: 1, toComp: 'mi0', toPin: 2 },
        // LOAD mux (overrides INC)
        { id: 'w10', fromComp: 'inL', fromPin: 0, toComp: 'ml1', toPin: 0 },
        { id: 'w11', fromComp: 'mi1', fromPin: 3, toComp: 'ml1', toPin: 1 },
        { id: 'w12', fromComp: 'inD1', fromPin: 0, toComp: 'ml1', toPin: 2 },
        { id: 'w13', fromComp: 'inL', fromPin: 0, toComp: 'ml0', toPin: 0 },
        { id: 'w14', fromComp: 'mi0', fromPin: 3, toComp: 'ml0', toPin: 1 },
        { id: 'w15', fromComp: 'inD0', fromPin: 0, toComp: 'ml0', toPin: 2 },
        // RST gate (overrides LOAD and INC)
        { id: 'w16', fromComp: 'inR', fromPin: 0, toComp: 'nR', toPin: 0 },
        { id: 'w17', fromComp: 'ml1', fromPin: 3, toComp: 'mr1', toPin: 0 },
        { id: 'w18', fromComp: 'nR', fromPin: 1, toComp: 'mr1', toPin: 1 },
        { id: 'w19', fromComp: 'ml0', fromPin: 3, toComp: 'mr0', toPin: 0 },
        { id: 'w20', fromComp: 'nR', fromPin: 1, toComp: 'mr0', toPin: 1 },
        // Latches -> Outputs
        { id: 'w21', fromComp: 'mr1', fromPin: 2, toComp: 'd1', toPin: 0 },
        { id: 'w22', fromComp: 'mr0', fromPin: 2, toComp: 'd0', toPin: 0 },
        { id: 'w23', fromComp: 'd1', fromPin: 1, toComp: 'outQ1', toPin: 0 },
        { id: 'w24', fromComp: 'd0', fromPin: 1, toComp: 'outQ0', toPin: 0 },
      ],
    },
    objective: { kind: 'digital_hack_pc' },
    hints: [
      {
        title: { zh: '第 1 级：逆序级联优先级', en: 'Hint 1: Reverse-Order Cascade' },
        body: {
          zh: '优先级最低的放最前，最高的放最后！依次经过 INC 选择器 → LOAD 选择器 → NOT(RST) 清零门。',
          en: 'Cascade from lowest priority to highest: INC MUX → LOAD MUX → AND with NOT(RST).',
        },
      },
      {
        title: { zh: '第 2 级：2 位自增器', en: 'Hint 2: 2-Bit Increment' },
        body: {
          zh: '下一拍自增值：INC0 = NOT(Q0)，INC1 = Q1 XOR Q0。',
          en: '2-bit incrementer: INC0 = NOT(Q0), INC1 = Q1 XOR Q0.',
        },
      },
      {
        title: { zh: '第 3 级：加载示范电路', en: 'Hint 3: Load Reference' },
        body: {
          zh: '加载完整 Nand2Tetris Hack PC 参考电路。',
          en: 'Load the complete Nand2Tetris Hack PC.',
        },
      },
    ],
    benchmarkCost: 55,
    benchmarkMetric: 19,
  },
  {
    id: '11-06',
    code: '11-06',
    chapterId: 11,
    era: 'pcb',
    engine: 'digital',
    title: { zh: 'Hack CPU C-指令跳转单元 (j1 j2 j3)', en: 'Hack CPU C-Instruction Jump Unit' },
    subtitle: { zh: 'Nand2Tetris 第 5 章 · 用 3 个跳转位覆盖全部 8 种 JMP 条件', en: 'Nand2Tetris Ch. 5 · Decoding j1/j2/j3 Against zr & ng' },
    conceptTag: { zh: 'Nand2Tetris · Hack CPU · 跳转译码', en: 'Nand2Tetris · Hack CPU · Jump Logic' },
    storyBrief: {
      zh: '在 Nand2Tetris 第 5 章的 Hack CPU 中，C-指令的最低 3 位 j1(小于0)、j2(等于0)、j3(大于0) 与 ALU 标志位 NG(负)、ZR(零) 组合，优雅地表达 JLT/JEQ/JGT/JNE/JMP 全部分支！',
      en: 'In Nand2Tetris Chapter 5, Hack C-instructions encode every jump (JLT/JEQ/JGT/JNE/JMP) in just 3 bits: J1 (<0), J2 (==0), J3 (>0) matched against ALU flags NG and ZR!',
    },
    taskPrompt: {
      zh: '搭建 Hack CPU 跳转判定电路：仅当 C=1（C-指令）且 ((J1∧NG) ∨ (J2∧ZR) ∨ (J3∧¬NG∧¬ZR)) 成立时输出 JMP=1。',
      en: 'Build the Hack Jump Unit: JMP = C AND ((J1∧NG) OR (J2∧ZR) OR (J3∧¬NG∧¬ZR)).',
    },
    allowedDigital: ['not', 'and', 'or', 'nor'],
    initialDigital: {
      components: [
        { id: 'inC', type: 'in_bit', x: 3, y: 1, value: 1, locked: true, label: 'C' },
        { id: 'inJ1', type: 'in_bit', x: 3, y: 3, value: 0, locked: true, label: 'J1' },
        { id: 'inJ2', type: 'in_bit', x: 3, y: 5, value: 0, locked: true, label: 'J2' },
        { id: 'inJ3', type: 'in_bit', x: 3, y: 7, value: 0, locked: true, label: 'J3' },
        { id: 'inNG', type: 'in_bit', x: 3, y: 9, value: 0, locked: true, label: 'NG' },
        { id: 'inZR', type: 'in_bit', x: 3, y: 11, value: 0, locked: true, label: 'ZR' },
        { id: 'outJ', type: 'out_bit', x: 22, y: 5, locked: true, label: 'JMP' },
      ],
      wires: [],
    },
    solutionDigital: {
      components: [
        { id: 'inC', type: 'in_bit', x: 3, y: 1, value: 1, locked: true, label: 'C' },
        { id: 'inJ1', type: 'in_bit', x: 3, y: 3, value: 0, locked: true, label: 'J1' },
        { id: 'inJ2', type: 'in_bit', x: 3, y: 5, value: 0, locked: true, label: 'J2' },
        { id: 'inJ3', type: 'in_bit', x: 3, y: 7, value: 0, locked: true, label: 'J3' },
        { id: 'inNG', type: 'in_bit', x: 3, y: 9, value: 0, locked: true, label: 'NG' },
        { id: 'inZR', type: 'in_bit', x: 3, y: 11, value: 0, locked: true, label: 'ZR' },
        { id: 'pos', type: 'nor', x: 8, y: 10 }, // pos = ~(NG | ZR)
        { id: 'lt', type: 'and', x: 10, y: 3 },
        { id: 'eq', type: 'and', x: 10, y: 5 },
        { id: 'gt', type: 'and', x: 11, y: 8 },
        { id: 'o1', type: 'or', x: 14, y: 4 },
        { id: 'o2', type: 'or', x: 16, y: 6 },
        { id: 'fin', type: 'and', x: 19, y: 5 },
        { id: 'outJ', type: 'out_bit', x: 22, y: 5, locked: true, label: 'JMP' },
      ],
      wires: [
        { id: 'w1', fromComp: 'inNG', fromPin: 0, toComp: 'pos', toPin: 0 },
        { id: 'w2', fromComp: 'inZR', fromPin: 0, toComp: 'pos', toPin: 1 },
        { id: 'w3', fromComp: 'inJ1', fromPin: 0, toComp: 'lt', toPin: 0 },
        { id: 'w4', fromComp: 'inNG', fromPin: 0, toComp: 'lt', toPin: 1 },
        { id: 'w5', fromComp: 'inJ2', fromPin: 0, toComp: 'eq', toPin: 0 },
        { id: 'w6', fromComp: 'inZR', fromPin: 0, toComp: 'eq', toPin: 1 },
        { id: 'w7', fromComp: 'inJ3', fromPin: 0, toComp: 'gt', toPin: 0 },
        { id: 'w8', fromComp: 'pos', fromPin: 2, toComp: 'gt', toPin: 1 },
        { id: 'w9', fromComp: 'lt', fromPin: 2, toComp: 'o1', toPin: 0 },
        { id: 'w10', fromComp: 'eq', fromPin: 2, toComp: 'o1', toPin: 1 },
        { id: 'w11', fromComp: 'o1', fromPin: 2, toComp: 'o2', toPin: 0 },
        { id: 'w12', fromComp: 'gt', fromPin: 2, toComp: 'o2', toPin: 1 },
        { id: 'w13', fromComp: 'inC', fromPin: 0, toComp: 'fin', toPin: 0 },
        { id: 'w14', fromComp: 'o2', fromPin: 2, toComp: 'fin', toPin: 1 },
        { id: 'w15', fromComp: 'fin', fromPin: 2, toComp: 'outJ', toPin: 0 },
      ],
    },
    objective: {
      kind: 'digital_truth_table',
      truthTable: [
        // A-instruction (C=0) must never jump!
        { inputs: { C: 0, J1: 1, J2: 1, J3: 1, NG: 0, ZR: 1 }, expected: { JMP: 0 } },
        // JLT (100)
        { inputs: { C: 1, J1: 1, J2: 0, J3: 0, NG: 1, ZR: 0 }, expected: { JMP: 1 } },
        { inputs: { C: 1, J1: 1, J2: 0, J3: 0, NG: 0, ZR: 1 }, expected: { JMP: 0 } },
        // JEQ (010)
        { inputs: { C: 1, J1: 0, J2: 1, J3: 0, NG: 0, ZR: 1 }, expected: { JMP: 1 } },
        { inputs: { C: 1, J1: 0, J2: 1, J3: 0, NG: 0, ZR: 0 }, expected: { JMP: 0 } },
        // JGT (001) -> only when NG=0 and ZR=0!
        { inputs: { C: 1, J1: 0, J2: 0, J3: 1, NG: 0, ZR: 0 }, expected: { JMP: 1 } },
        { inputs: { C: 1, J1: 0, J2: 0, J3: 1, NG: 1, ZR: 0 }, expected: { JMP: 0 } },
        { inputs: { C: 1, J1: 0, J2: 0, J3: 1, NG: 0, ZR: 1 }, expected: { JMP: 0 } },
        // JNE (101)
        { inputs: { C: 1, J1: 1, J2: 0, J3: 1, NG: 0, ZR: 1 }, expected: { JMP: 0 } },
        { inputs: { C: 1, J1: 1, J2: 0, J3: 1, NG: 0, ZR: 0 }, expected: { JMP: 1 } },
        // Unconditional JMP (111)
        { inputs: { C: 1, J1: 1, J2: 1, J3: 1, NG: 0, ZR: 0 }, expected: { JMP: 1 } },
        // No jump (000)
        { inputs: { C: 1, J1: 0, J2: 0, J3: 0, NG: 1, ZR: 0 }, expected: { JMP: 0 } },
      ],
    },
    hints: [
      {
        title: { zh: '第 1 级：正数条件用 NOR', en: 'Hint 1: Positive = NOR(NG, ZR)' },
        body: {
          zh: '既不是负数也不是零，就是正数：POS = NOR(NG, ZR)！',
          en: 'Neither negative nor zero means positive: POS = NOR(NG, ZR)!',
        },
      },
      {
        title: { zh: '第 2 级：三路相或再与 C', en: 'Hint 2: OR Three Conditions & Gate with C' },
        body: {
          zh: '把 (J1∧NG)、(J2∧ZR)、(J3∧POS) 用两个 OR 门合并，最后与 C 相与即可防止 A-指令误跳转！',
          en: 'OR together (J1∧NG), (J2∧ZR), (J3∧POS), then AND with C so A-instructions never jump.',
        },
      },
      {
        title: { zh: '第 3 级：加载示范电路', en: 'Hint 3: Load Reference' },
        body: {
          zh: '加载完整 Hack CPU 跳转译码器参考方案。',
          en: 'Load the complete Hack CPU Jump Unit.',
        },
      },
    ],
    benchmarkCost: 21,
    benchmarkMetric: 12,
  },
  {
    id: '11-07',
    code: '11-07',
    chapterId: 11,
    era: 'pcb',
    engine: 'assembly',
    title: { zh: 'Nand2Tetris 栈虚拟机 (Stack VM Evaluator)', en: 'Nand2Tetris Stack VM Evaluator' },
    subtitle: { zh: 'Nand2Tetris 第 7 章 · 模拟 push / add / sub 字节码求值', en: 'Nand2Tetris Ch. 7 · Executing push, add & sub Bytecode' },
    conceptTag: { zh: 'Nand2Tetris · VM 栈机 · 后缀求值', en: 'Nand2Tetris · Stack VM · Bytecode' },
    storyBrief: {
      zh: 'Nand2Tetris 下半部通过两级编译将高级语言 Jack 编译为栈虚拟机（VM）字节码：例如 push 7, push 8, add, push 3, sub。现在用 ARC-8 亲手运行一台精简 Hack VM！',
      en: 'Nand2Tetris Part II compiles Jack into Stack VM bytecode (push, add, sub) before translating to assembly. Execute a live Hack Stack VM right on ARC-8!',
    },
    taskPrompt: {
      zh: '从 IN 读取 VM 字节码流（1 后跟数值表示 PUSH 到栈顶；2 表示弹出栈顶两数相加压回；3 表示次栈顶减栈顶压回；0 表示 HALT 并输出栈顶结果）。设栈深不超过 2（用 R4 存次栈顶、R5 存栈顶）。',
      en: 'Read VM opcodes from IN (1,val = PUSH; 2 = ADD top 2; 3 = SUB prev-top; 0 = HALT & output top). Keep a 2-slot stack in R4 (prev) and R5 (top).',
    },
    starterAssembly: `; Nand2Tetris Stack VM (R4=次栈顶, R5=栈顶)
; 1,x -> PUSH x (R4=R5, R5=x)
; 2   -> ADD    (R5 = R4 + R5)
; 3   -> SUB    (R5 = R4 - R5)
; 0   -> OUT R5 并结束
loop:
  MOV IN, R1
  MOV R1, R3
  JEQ halt
  ; TODO: 分发 op=1 / 2 / 3
  JMP loop
halt:
  MOV R5, OUT
`,
    solutionAssembly: `loop:
  MOV IN, R1
  MOV R1, R3
  JEQ halt
  IMM 1
  MOV R0, R2
  SUB
  JEQ do_push
  IMM 2
  MOV R0, R2
  SUB
  JEQ do_add
  ; else op == 3 (SUB: R4 - R5)
  MOV R4, R1
  MOV R5, R2
  SUB
  MOV R3, R5
  JMP loop
do_push:
  MOV R5, R4
  MOV IN, R5
  JMP loop
do_add:
  MOV R4, R1
  MOV R5, R2
  ADD
  MOV R3, R5
  JMP loop
halt:
  MOV R5, OUT
`,
    objective: {
      kind: 'assembly_io',
      ioTests: [
        // push 7, push 8, add -> 15
        { inputs: [1, 7, 1, 8, 2, 0], expectedOutputs: [15] },
        // push 10, push 4, sub, push 6, add -> 12
        { inputs: [1, 10, 1, 4, 3, 1, 6, 2, 0], expectedOutputs: [12] },
        // push 25, push 9, sub, push 5, sub -> 11
        { inputs: [1, 25, 1, 9, 3, 1, 5, 3, 0], expectedOutputs: [11] },
      ],
    },
    hints: [
      {
        title: { zh: '第 1 级：两槽寄存器栈', en: 'Hint 1: 2-Slot Register Stack' },
        body: {
          zh: '用 R5 表示栈顶、R4 表示次栈顶。执行 PUSH 时先 MOV R5, R4 腾出位置，再 MOV IN, R5！',
          en: 'Use R5 as top-of-stack and R4 as previous slot. On PUSH: MOV R5, R4 then MOV IN, R5!',
        },
      },
      {
        title: { zh: '第 2 级：按指令码分发', en: 'Hint 2: Opcode Dispatch' },
        body: {
          zh: '读入 op 到 R1：为 0 跳 halt 输出 R5；减 1 为 0 跳 do_push；减 2 为 0 跳 do_add；其余执行 SUB (R4 - R5 → R5)。',
          en: 'Dispatch op in R1: 0→halt, 1→push, 2→add (R4+R5→R5), 3→sub (R4-R5→R5).',
        },
      },
      {
        title: { zh: '第 3 级：加载示范代码', en: 'Hint 3: Load Reference' },
        body: {
          zh: '加载完整 Nand2Tetris Stack VM 解释器汇编方案。',
          en: 'Load the complete Nand2Tetris Stack VM interpreter.',
        },
      },
    ],
    benchmarkCost: 30,
    benchmarkMetric: 90,
  },
  {
    id: '11-08',
    code: '11-08',
    chapterId: 11,
    era: 'pcb',
    engine: 'assembly',
    isBoss: true,
    title: { zh: 'Nand2Tetris: Mult & Screen Fill (Boss)', en: 'Nand2Tetris: Mult & Screen Fill (Boss)' },
    subtitle: { zh: 'Nand2Tetris 第 4 章 · Hack 汇编双经典任务合体', en: 'Nand2Tetris Ch. 4 · Classic Mult.asm & Fill.asm Challenge' },
    conceptTag: { zh: 'Nand2Tetris · Mult.asm · Fill.asm', en: 'Nand2Tetris · Mult & Screen Fill' },
    storyBrief: {
      zh: '每一个通关 Nand2Tetris 第 4 章的工程师都忘不了那两道仪式感满满的汇编大考：Mult.asm（用循环加法算乘积）与 Fill.asm（按像素色填充整块内存映射屏幕）！',
      en: 'Every Nand2Tetris graduate remembers the twin Chapter 4 rituals: Mult.asm (multiply by loop addition) and Fill.asm (paint a memory-mapped screen buffer)!',
    },
    taskPrompt: {
      zh: '依次从 IN 读取 3 个数：宽 W、高 H、像素色 P。先输出总像素面积 W×H，随后向屏幕外设 OUT 连续输出 W 个像素值 P。',
      en: 'Read W, H, and pixel value P from IN. First output total pixel area W×H, then emit W copies of pixel value P to OUT.',
    },
    starterAssembly: `; Nand2Tetris Ch.4: Mult & Fill
; 输入: W, H, P
; 输出: W*H, 接着连续输出 W 个 P
  MOV IN, R4   ; W
  MOV IN, R5   ; H
  ; TODO: 先算 W*H 输出，再读 P 并输出 W 次
`,
    solutionAssembly: `; Nand2Tetris Ch.4: Mult & Fill 完整解法
; R1 = W, R5 = H, R4 = area accum
  MOV IN, R1
  MOV IN, R5
  IMM 0
  MOV R0, R4
mult_loop:
  MOV R5, R3
  JEQ mult_done
  MOV R4, R2
  ADD          ; R3 = W + accum
  MOV R3, R4
  ; H -= 1 while spilling W (R1) safely into R0
  IMM 1
  MOV R0, R2
  MOV R1, R0   ; save W
  MOV R5, R1
  SUB          ; R3 = H - 1
  MOV R3, R5
  MOV R0, R1   ; restore W
  JMP mult_loop
mult_done:
  MOV R4, OUT  ; output W * H
  MOV R1, R4   ; R4 = remaining pixels W
  MOV IN, R5   ; R5 = pixel color P
fill_loop:
  MOV R4, R3
  JEQ fill_done
  MOV R5, OUT
  MOV R4, R1
  IMM 1
  MOV R0, R2
  SUB
  MOV R3, R4
  JMP fill_loop
fill_done:
`,
    objective: {
      kind: 'assembly_io',
      ioTests: [
        { inputs: [3, 4, 255], expectedOutputs: [12, 255, 255, 255] },
        { inputs: [2, 5, 1], expectedOutputs: [10, 1, 1] },
        { inputs: [4, 0, 7], expectedOutputs: [0, 7, 7, 7, 7] },
      ],
    },
    hints: [
      {
        title: { zh: '第 1 级：分两阶段执行', en: 'Hint 1: Two Clean Phases' },
        body: {
          zh: '第一阶段用循环累加 H 次 W 算出面积并输出（注意保留 W 不被破坏）；第二阶段读入 P，循环 W 次输出 P。',
          en: 'Phase 1 adds W into an accumulator H times (preserving W) and outputs it; Phase 2 reads P and outputs it W times.',
        },
      },
      {
        title: { zh: '第 2 级：寄存器分配', en: 'Hint 2: Register Allocation' },
        body: {
          zh: 'R4 存 W，R5 存循环计数器 H，先把 R0/R1/R2 留给加法，或者用另一寄存器保存累加和！',
          en: 'Keep W in R4 and counter H in R5; alternate accumulator cleanly across ADD and counter decrement.',
        },
      },
      {
        title: { zh: '第 3 级：加载示范代码', en: 'Hint 3: Load Reference' },
        body: {
          zh: '加载完整 Mult & Screen Fill 参考汇编程序。',
          en: 'Load the complete Mult & Screen Fill solution.',
        },
      },
    ],
    benchmarkCost: 26,
    benchmarkMetric: 120,
  },
];
