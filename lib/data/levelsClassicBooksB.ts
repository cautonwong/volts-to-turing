import { GameLevel } from '../sim/types';

/**
 * Classic CS Masterbooks Expansion — Part B (14 handcrafted levels):
 * - Chapter 12 (7 levels): 《But How Do It Know?》 (J. Clark Scott — Scott-CPU & RAM)
 * - Chapter 13 (7 levels): 《The Pattern on the Stone》 (W. Daniel Hillis — Logic, FSM, Turing Machine & Emergence)
 */
export const CLASSIC_BOOKS_LEVELS_B: GameLevel[] = [
  /* =========================================================================
   * CHAPTER 12: 《But How Do It Know?》(J. Clark Scott)
   * ========================================================================= */
  {
    id: '12-01',
    code: '12-01',
    chapterId: 12,
    era: 'pcb',
    engine: 'digital',
    title: { zh: 'Scott R 存储位：Set 写入与 Enable 上总线', en: 'Scott R Bit: Set & Enable' },
    subtitle: { zh: '《But How Do It Know?》第 2-3 章 · 每个寄存器的通用积木', en: 'But How Do It Know? Ch. 2–3 · The Universal Register Cell' },
    conceptTag: { zh: 'But How Do It Know · Set/Enable · 总线隔离', en: 'BHDI · Set & Enable · Register Bit' },
    storyBrief: {
      zh: 'J. Clark Scott 在《But How Do It Know?》中用极简直觉拆穿计算机神秘感：CPU 里每个寄存器与内存单元只有两根控制线——Set（把总线数据存进来）和 Enable（把存好的数据放到总线上）！',
      en: 'J. Clark Scott demystifies CPU & RAM with one universal building block: every register cell has just two control wires—SET (latch from bus) and ENABLE (drive onto bus)!',
    },
    taskPrompt: {
      zh: '搭建 Scott R 记忆单元：SET=1 写入 D，SET=0 保持原值 Q；且仅当 EN=1 时才把 Q 输出到 BUS（EN=0 时 BUS=0）。',
      en: 'Build a Scott R memory bit: SET=1 latches D, SET=0 holds Q, and BUS = EN AND Q.',
    },
    allowedDigital: ['mux', 'delay', 'and', 'or', 'not'],
    initialDigital: {
      components: [
        { id: 'inD', type: 'in_bit', x: 3, y: 2, value: 0, locked: true, label: 'D' },
        { id: 'inS', type: 'in_bit', x: 3, y: 5, value: 0, locked: true, label: 'SET' },
        { id: 'inE', type: 'in_bit', x: 3, y: 8, value: 0, locked: true, label: 'EN' },
        { id: 'outB', type: 'out_bit', x: 22, y: 6, locked: true, label: 'BUS' },
      ],
      wires: [],
    },
    solutionDigital: {
      components: [
        { id: 'inD', type: 'in_bit', x: 3, y: 2, value: 0, locked: true, label: 'D' },
        { id: 'inS', type: 'in_bit', x: 3, y: 5, value: 0, locked: true, label: 'SET' },
        { id: 'inE', type: 'in_bit', x: 3, y: 8, value: 0, locked: true, label: 'EN' },
        { id: 'm1', type: 'mux', x: 9, y: 4 },
        { id: 'd1', type: 'delay', x: 14, y: 4 },
        { id: 'a1', type: 'and', x: 18, y: 6 },
        { id: 'outB', type: 'out_bit', x: 22, y: 6, locked: true, label: 'BUS' },
      ],
      wires: [
        { id: 'w1', fromComp: 'inS', fromPin: 0, toComp: 'm1', toPin: 0 },
        { id: 'w2', fromComp: 'd1', fromPin: 1, toComp: 'm1', toPin: 1 },
        { id: 'w3', fromComp: 'inD', fromPin: 0, toComp: 'm1', toPin: 2 },
        { id: 'w4', fromComp: 'm1', fromPin: 3, toComp: 'd1', toPin: 0 },
        { id: 'w5', fromComp: 'd1', fromPin: 1, toComp: 'a1', toPin: 0 },
        { id: 'w6', fromComp: 'inE', fromPin: 0, toComp: 'a1', toPin: 1 },
        { id: 'w7', fromComp: 'a1', fromPin: 2, toComp: 'outB', toPin: 0 },
      ],
    },
    objective: { kind: 'digital_scott_cell' },
    hints: [
      {
        title: { zh: '第 1 级：锁存 + 选通两步走', en: 'Hint 1: Latch then Gate' },
        body: {
          zh: '先用 MUX + DELAY 搭出受 SET 控制的锁存器，再用一颗 AND 门把锁存值 Q 和 EN 门控到 BUS。',
          en: 'Build a SET latch with MUX+DELAY, then AND its stored output Q with EN to drive BUS.',
        },
      },
      {
        title: { zh: '第 2 级：EN 绝不影响内部记忆', en: 'Hint 2: EN Does Not Erase Memory' },
        body: {
          zh: '记住把 DELAY 的 Q 反馈回 MUX(D0)，而不是把 BUS 反馈回去——关闭 Enable 后内存依然牢牢记着数据！',
          en: 'Feed DELAY(Q)—not BUS—back into MUX(D0) so disabling EN preserves stored state!',
        },
      },
      {
        title: { zh: '第 3 级：加载示范电路', en: 'Hint 3: Load Reference' },
        body: {
          zh: '加载完整 Scott R 存储位参考方案。',
          en: 'Load the Scott R Memory Bit reference circuit.',
        },
      },
    ],
    benchmarkCost: 15,
    benchmarkMetric: 9,
  },
  {
    id: '12-02',
    code: '12-02',
    chapterId: 12,
    era: 'pcb',
    engine: 'digital',
    title: { zh: 'MAR 矩阵寻址：行列交叉选中 RAM 格子', en: 'MAR 2×2 Matrix RAM Decoder' },
    subtitle: { zh: '《But How Do It Know?》第 3 章 · 为什么 16×16 网格能寻址 256 字节', en: 'But How Do It Know? Ch. 3 · Row × Column Memory Grid' },
    conceptTag: { zh: 'But How Do It Know · MAR · 行列交叉译码', en: 'BHDI · MAR · Matrix Memory Grid' },
    storyBrief: {
      zh: '《But How Do It Know?》用 16×16 交叉网格清晰解释了内存地址寄存器（MAR）如何选中唯一字节：行线与列线的交点放一个“交叉与门”，行列同时通电的那个格子就被激活！',
      en: 'Scott explains RAM addressing via a 2D wire grid driven by the Memory Address Register (MAR): each cell sits at the intersection of one Row wire and one Column wire!',
    },
    taskPrompt: {
      zh: '根据 MAR 的行位 R 与列位 C，生成 2×2 网格四个格子的选中信号：M00(¬R∧¬C)、M01(¬R∧C)、M10(R∧¬C)、M11(R∧C)。',
      en: 'Decode MAR Row (R) and Column (C) into the 4 matrix cell selects: M00, M01, M10, M11.',
    },
    allowedDigital: ['not', 'and', 'nand'],
    initialDigital: {
      components: [
        { id: 'inR', type: 'in_bit', x: 3, y: 3, value: 0, locked: true, label: 'R' },
        { id: 'inC', type: 'in_bit', x: 3, y: 7, value: 0, locked: true, label: 'C' },
        { id: 'out00', type: 'out_bit', x: 21, y: 2, locked: true, label: 'M00' },
        { id: 'out01', type: 'out_bit', x: 21, y: 4, locked: true, label: 'M01' },
        { id: 'out10', type: 'out_bit', x: 21, y: 6, locked: true, label: 'M10' },
        { id: 'out11', type: 'out_bit', x: 21, y: 8, locked: true, label: 'M11' },
      ],
      wires: [],
    },
    solutionDigital: {
      components: [
        { id: 'inR', type: 'in_bit', x: 3, y: 3, value: 0, locked: true, label: 'R' },
        { id: 'inC', type: 'in_bit', x: 3, y: 7, value: 0, locked: true, label: 'C' },
        { id: 'nr', type: 'not', x: 8, y: 3 },
        { id: 'nc', type: 'not', x: 8, y: 7 },
        { id: 'g00', type: 'and', x: 15, y: 2 },
        { id: 'g01', type: 'and', x: 15, y: 4 },
        { id: 'g10', type: 'and', x: 15, y: 6 },
        { id: 'g11', type: 'and', x: 15, y: 8 },
        { id: 'out00', type: 'out_bit', x: 21, y: 2, locked: true, label: 'M00' },
        { id: 'out01', type: 'out_bit', x: 21, y: 4, locked: true, label: 'M01' },
        { id: 'out10', type: 'out_bit', x: 21, y: 6, locked: true, label: 'M10' },
        { id: 'out11', type: 'out_bit', x: 21, y: 8, locked: true, label: 'M11' },
      ],
      wires: [
        { id: 'w1', fromComp: 'inR', fromPin: 0, toComp: 'nr', toPin: 0 },
        { id: 'w2', fromComp: 'inC', fromPin: 0, toComp: 'nc', toPin: 0 },
        { id: 'w3', fromComp: 'nr', fromPin: 1, toComp: 'g00', toPin: 0 },
        { id: 'w4', fromComp: 'nc', fromPin: 1, toComp: 'g00', toPin: 1 },
        { id: 'w5', fromComp: 'nr', fromPin: 1, toComp: 'g01', toPin: 0 },
        { id: 'w6', fromComp: 'inC', fromPin: 0, toComp: 'g01', toPin: 1 },
        { id: 'w7', fromComp: 'inR', fromPin: 0, toComp: 'g10', toPin: 0 },
        { id: 'w8', fromComp: 'nc', fromPin: 1, toComp: 'g10', toPin: 1 },
        { id: 'w9', fromComp: 'inR', fromPin: 0, toComp: 'g11', toPin: 0 },
        { id: 'w10', fromComp: 'inC', fromPin: 0, toComp: 'g11', toPin: 1 },
        { id: 'w11', fromComp: 'g00', fromPin: 2, toComp: 'out00', toPin: 0 },
        { id: 'w12', fromComp: 'g01', fromPin: 2, toComp: 'out01', toPin: 0 },
        { id: 'w13', fromComp: 'g10', fromPin: 2, toComp: 'out10', toPin: 0 },
        { id: 'w14', fromComp: 'g11', fromPin: 2, toComp: 'out11', toPin: 0 },
      ],
    },
    objective: {
      kind: 'digital_truth_table',
      truthTable: [
        { inputs: { R: 0, C: 0 }, expected: { M00: 1, M01: 0, M10: 0, M11: 0 } },
        { inputs: { R: 0, C: 1 }, expected: { M00: 0, M01: 1, M10: 0, M11: 0 } },
        { inputs: { R: 1, C: 0 }, expected: { M00: 0, M01: 0, M10: 1, M11: 0 } },
        { inputs: { R: 1, C: 1 }, expected: { M00: 0, M01: 0, M10: 0, M11: 1 } },
      ],
    },
    hints: [
      {
        title: { zh: '第 1 级：准备 2 行线与 2 列线', en: 'Hint 1: Prepare Row & Col Wires' },
        body: {
          zh: '用 2 个 NOT 门产生 Row0=¬R、Col0=¬C，与 Row1=R、Col1=C 组成 2×2 交叉电网。',
          en: 'Generate ¬R and ¬C with 2 NOT gates to form the 2×2 wire grid.',
        },
      },
      {
        title: { zh: '第 2 级：四个交叉点各放 1 个 AND', en: 'Hint 2: 4 Intersection AND Gates' },
        body: {
          zh: 'M00=¬R∧¬C，M01=¬R∧C，M10=R∧¬C，M11=R∧C。',
          en: 'Place an AND gate at each of the 4 intersections.',
        },
      },
      {
        title: { zh: '第 3 级：加载示范电路', en: 'Hint 3: Load Reference' },
        body: {
          zh: '加载完整 MAR 2×2 矩阵译码器参考方案。',
          en: 'Load the complete MAR 2×2 Matrix Decoder.',
        },
      },
    ],
    benchmarkCost: 16,
    benchmarkMetric: 4,
  },
  {
    id: '12-03',
    code: '12-03',
    chapterId: 12,
    era: 'pcb',
    engine: 'digital',
    title: { zh: '共享总线与冲突告警 (The Bus & Contention)', en: 'Shared Bus & Contention Guard' },
    subtitle: { zh: '《But How Do It Know?》第 4 章 · 多寄存器共用一条数据公路', en: 'But How Do It Know? Ch. 4 · One Shared Wire for All Registers' },
    conceptTag: { zh: 'But How Do It Know · 共享总线 · 冲突检测', en: 'BHDI · Shared Bus · Contention Guard' },
    storyBrief: {
      zh: '为什么 CPU 里不需要把每个寄存器两两连线？Scott 在第 4 章引入了“共享总线（The Bus）”：所有寄存器经 Enable 汇入同一条总公路，但同一瞬间绝不能有两个 Enable 同时开启，否则总线冲突！',
      en: 'Why doesn’t a CPU wire every register to every other register? Chapter 4 introduces The Bus: all registers share one highway via Enable gates—and two Enables must NEVER turn on simultaneously!',
    },
    taskPrompt: {
      zh: '将两路寄存器数据 A、B 经各自使能线 EA、EB 汇入共享总线 BUS = (EA∧A) ∨ (EB∧B)，并输出冲突警报 ERR = EA ∧ EB。',
      en: 'Drive shared BUS = (EA∧A) OR (EB∧B), and raise contention flag ERR = EA AND EB.',
    },
    allowedDigital: ['and', 'or', 'not'],
    initialDigital: {
      components: [
        { id: 'inA', type: 'in_bit', x: 3, y: 2, value: 0, locked: true, label: 'A' },
        { id: 'inEA', type: 'in_bit', x: 3, y: 4, value: 0, locked: true, label: 'EA' },
        { id: 'inB', type: 'in_bit', x: 3, y: 7, value: 0, locked: true, label: 'B' },
        { id: 'inEB', type: 'in_bit', x: 3, y: 9, value: 0, locked: true, label: 'EB' },
        { id: 'outBus', type: 'out_bit', x: 21, y: 4, locked: true, label: 'BUS' },
        { id: 'outErr', type: 'out_bit', x: 21, y: 8, locked: true, label: 'ERR' },
      ],
      wires: [],
    },
    solutionDigital: {
      components: [
        { id: 'inA', type: 'in_bit', x: 3, y: 2, value: 0, locked: true, label: 'A' },
        { id: 'inEA', type: 'in_bit', x: 3, y: 4, value: 0, locked: true, label: 'EA' },
        { id: 'inB', type: 'in_bit', x: 3, y: 7, value: 0, locked: true, label: 'B' },
        { id: 'inEB', type: 'in_bit', x: 3, y: 9, value: 0, locked: true, label: 'EB' },
        { id: 'gA', type: 'and', x: 10, y: 3 },
        { id: 'gB', type: 'and', x: 10, y: 7 },
        { id: 'gBus', type: 'or', x: 16, y: 4 },
        { id: 'gErr', type: 'and', x: 15, y: 9 },
        { id: 'outBus', type: 'out_bit', x: 21, y: 4, locked: true, label: 'BUS' },
        { id: 'outErr', type: 'out_bit', x: 21, y: 8, locked: true, label: 'ERR' },
      ],
      wires: [
        { id: 'w1', fromComp: 'inA', fromPin: 0, toComp: 'gA', toPin: 0 },
        { id: 'w2', fromComp: 'inEA', fromPin: 0, toComp: 'gA', toPin: 1 },
        { id: 'w3', fromComp: 'inB', fromPin: 0, toComp: 'gB', toPin: 0 },
        { id: 'w4', fromComp: 'inEB', fromPin: 0, toComp: 'gB', toPin: 1 },
        { id: 'w5', fromComp: 'gA', fromPin: 2, toComp: 'gBus', toPin: 0 },
        { id: 'w6', fromComp: 'gB', fromPin: 2, toComp: 'gBus', toPin: 1 },
        { id: 'w7', fromComp: 'gBus', fromPin: 2, toComp: 'outBus', toPin: 0 },
        { id: 'w8', fromComp: 'inEA', fromPin: 0, toComp: 'gErr', toPin: 0 },
        { id: 'w9', fromComp: 'inEB', fromPin: 0, toComp: 'gErr', toPin: 1 },
        { id: 'w10', fromComp: 'gErr', fromPin: 2, toComp: 'outErr', toPin: 0 },
      ],
    },
    objective: {
      kind: 'digital_truth_table',
      truthTable: [0, 1].flatMap((A) =>
        [0, 1].flatMap((EA) =>
          [0, 1].flatMap((B) =>
            [0, 1].map((EB) => ({
              inputs: { A: A as 0 | 1, EA: EA as 0 | 1, B: B as 0 | 1, EB: EB as 0 | 1 },
              expected: {
                BUS: ((EA && A) || (EB && B) ? 1 : 0) as 0 | 1,
                ERR: (EA && EB ? 1 : 0) as 0 | 1,
              },
            }))
          )
        )
      ),
    },
    hints: [
      {
        title: { zh: '第 1 级：两路门控汇入 OR', en: 'Hint 1: Gate & OR onto Bus' },
        body: {
          zh: '用两颗 AND 分别算 EA∧A 和 EB∧B，再用一颗 OR 汇入 BUS。',
          en: 'AND each register with its Enable, then OR both onto BUS.',
        },
      },
      {
        title: { zh: '第 2 级：冲突告警', en: 'Hint 2: Contention Alarm' },
        body: {
          zh: '用第 3 颗 AND 检测 EA ∧ EB 并连到 ERR。',
          en: 'Use a third AND gate for ERR = EA AND EB.',
        },
      },
      {
        title: { zh: '第 3 级：加载示范电路', en: 'Hint 3: Load Reference' },
        body: {
          zh: '加载完整共享总线与冲突告警电路。',
          en: 'Load the Shared Bus & Contention Guard solution.',
        },
      },
    ],
    benchmarkCost: 12,
    benchmarkMetric: 6,
  },
  {
    id: '12-04',
    code: '12-04',
    chapterId: 12,
    era: 'pcb',
    engine: 'digital',
    title: { zh: 'Bus 1 巧计：复用 ALU 给指令地址加 1', en: 'Scott’s Bus 1 Trick (Force 01)' },
    subtitle: { zh: '《But How Do It Know?》第 6 章 · 省掉专用计数器的大师巧思', en: 'But How Do It Know? Ch. 6 · Reusing the ALU to Increment IAR' },
    conceptTag: { zh: 'But How Do It Know · Bus 1 · IAR+1 复用', en: 'BHDI · Bus 1 Override · IAR Increment' },
    storyBrief: {
      zh: '《But How Do It Know?》最妙的硬件“省钱巧计”叫 Bus 1：不专门造指令地址自增器，而是在 ALU 的 B 输入口装一组 Bus 1 覆盖门——当 BUS1=1 时强行输出二进制 01，让主 ALU 顺手算出 IAR + 1！',
      en: 'One of Scott’s coolest "aha!" moments is the Bus 1 trick: instead of building a separate PC incrementer, force ALU input B to binary 01 whenever BUS1=1 so the main ALU computes IAR + 1!',
    },
    taskPrompt: {
      zh: '搭建 2 位 Bus 1 覆盖门：当 BUS1=0 时原样透传 [B1, B0] 到 [Y1, Y0]；当 BUS1=1 时强制输出 Y1=0、Y0=1！',
      en: 'Build a 2-bit Bus 1 override: when BUS1=0, pass [B1, B0] to [Y1, Y0]; when BUS1=1, force Y1=0 and Y0=1!',
    },
    allowedDigital: ['not', 'and', 'or'],
    initialDigital: {
      components: [
        { id: 'inB1', type: 'in_bit', x: 3, y: 2, value: 0, locked: true, label: 'B1' },
        { id: 'inB0', type: 'in_bit', x: 3, y: 5, value: 0, locked: true, label: 'B0' },
        { id: 'inBus1', type: 'in_bit', x: 3, y: 8, value: 0, locked: true, label: 'BUS1' },
        { id: 'outY1', type: 'out_bit', x: 21, y: 3, locked: true, label: 'Y1' },
        { id: 'outY0', type: 'out_bit', x: 21, y: 7, locked: true, label: 'Y0' },
      ],
      wires: [],
    },
    solutionDigital: {
      components: [
        { id: 'inB1', type: 'in_bit', x: 3, y: 2, value: 0, locked: true, label: 'B1' },
        { id: 'inB0', type: 'in_bit', x: 3, y: 5, value: 0, locked: true, label: 'B0' },
        { id: 'inBus1', type: 'in_bit', x: 3, y: 8, value: 0, locked: true, label: 'BUS1' },
        { id: 'nb', type: 'not', x: 9, y: 4 },
        { id: 'g1', type: 'and', x: 15, y: 3 },
        { id: 'g0', type: 'or', x: 15, y: 7 },
        { id: 'outY1', type: 'out_bit', x: 21, y: 3, locked: true, label: 'Y1' },
        { id: 'outY0', type: 'out_bit', x: 21, y: 7, locked: true, label: 'Y0' },
      ],
      wires: [
        { id: 'w1', fromComp: 'inBus1', fromPin: 0, toComp: 'nb', toPin: 0 },
        { id: 'w2', fromComp: 'inB1', fromPin: 0, toComp: 'g1', toPin: 0 },
        { id: 'w3', fromComp: 'nb', fromPin: 1, toComp: 'g1', toPin: 1 },
        { id: 'w4', fromComp: 'g1', fromPin: 2, toComp: 'outY1', toPin: 0 },
        { id: 'w5', fromComp: 'inB0', fromPin: 0, toComp: 'g0', toPin: 0 },
        { id: 'w6', fromComp: 'inBus1', fromPin: 0, toComp: 'g0', toPin: 1 },
        { id: 'w7', fromComp: 'g0', fromPin: 2, toComp: 'outY0', toPin: 0 },
      ],
    },
    objective: {
      kind: 'digital_truth_table',
      truthTable: [0, 1].flatMap((BUS1) =>
        [0, 1].flatMap((B1) =>
          [0, 1].map((B0) => ({
            inputs: { BUS1: BUS1 as 0 | 1, B1: B1 as 0 | 1, B0: B0 as 0 | 1 },
            expected: {
              Y1: (BUS1 ? 0 : B1) as 0 | 1,
              Y0: (BUS1 ? 1 : B0) as 0 | 1,
            },
          }))
        )
      ),
    },
    hints: [
      {
        title: { zh: '第 1 级：极简 3 门奇迹', en: 'Hint 1: Minimal 3-Gate Magic' },
        body: {
          zh: '把一位强制清零用 AND NOT(BUS1)，把最低位强制置 1 用 OR BUS1！这就是 Scott 书中画的原图！',
          en: 'Force high bit to 0 with AND NOT(BUS1); force low bit to 1 with OR BUS1—the exact diagram from the book!',
        },
      },
      {
        title: { zh: '第 2 级：具体公式', en: 'Hint 2: Exact Formula' },
        body: {
          zh: 'Y1 = B1 AND NOT(BUS1)；Y0 = B0 OR BUS1。',
          en: 'Y1 = B1 AND NOT(BUS1); Y0 = B0 OR BUS1.',
        },
      },
      {
        title: { zh: '第 3 级：加载示范电路', en: 'Hint 3: Load Reference' },
        body: {
          zh: '加载 Bus 1 覆盖门 3 门参考电路。',
          en: 'Load the 3-gate Bus 1 override circuit.',
        },
      },
    ],
    benchmarkCost: 8,
    benchmarkMetric: 4,
  },
  {
    id: '12-05',
    code: '12-05',
    chapterId: 12,
    era: 'pcb',
    engine: 'digital',
    title: { zh: '四拍指令步进器 (The Stepper: Fetch → Exec)', en: 'Scott 4-Phase Instruction Stepper' },
    subtitle: { zh: '《But How Do It Know?》第 7 章 · 揭秘 CPU“怎么知道下一步干嘛”', en: 'But How Do It Know? Ch. 7 · How the CPU Knows What to Do Next' },
    conceptTag: { zh: 'But How Do It Know · Stepper · 指令周期', en: 'BHDI · 4-Phase Stepper · Clock Cycle' },
    storyBrief: {
      zh: '书名《But How Do It Know?》的终极答案就在这里——步进器（Stepper）！它随每个时钟脉冲依次点亮 Step 1 → Step 2 → Step 3 → Step 4 → Step 1，周而复始驱动取指、加一、译码、执行！',
      en: 'Here is the ultimate answer to "But How Do It Know?"—The Stepper! On every clock tick it lights S1 → S2 → S3 → S4 → S1 in an endless rhythm driving Fetch, Increment, Decode, and Execute!',
    },
    taskPrompt: {
      zh: '搭建 4 拍独热步进器：输出 S1、S2、S3、S4 随每拍严格按 1000 → 0100 → 0010 → 0001 → 1000 循环轮转。',
      en: 'Build a 4-phase one-hot Stepper cycling S1, S2, S3, S4 through 1000 → 0100 → 0010 → 0001 → 1000.',
    },
    allowedDigital: ['not', 'and', 'xor', 'delay'],
    initialDigital: {
      components: [
        { id: 'outS1', type: 'out_bit', x: 22, y: 2, locked: true, label: 'S1' },
        { id: 'outS2', type: 'out_bit', x: 22, y: 4, locked: true, label: 'S2' },
        { id: 'outS3', type: 'out_bit', x: 22, y: 6, locked: true, label: 'S3' },
        { id: 'outS4', type: 'out_bit', x: 22, y: 8, locked: true, label: 'S4' },
      ],
      wires: [],
    },
    solutionDigital: {
      components: [
        // 2-bit counter (d1, d0) -> 00, 01, 10, 11, 00
        { id: 'n0', type: 'not', x: 4, y: 7 },
        { id: 'x1', type: 'xor', x: 4, y: 3 },
        { id: 'd1', type: 'delay', x: 8, y: 3 },
        { id: 'd0', type: 'delay', x: 8, y: 7 },
        // 2-to-4 one-hot decoder
        { id: 'nq1', type: 'not', x: 12, y: 3 },
        { id: 'nq0', type: 'not', x: 12, y: 7 },
        { id: 'g1', type: 'and', x: 17, y: 2 },
        { id: 'g2', type: 'and', x: 17, y: 4 },
        { id: 'g3', type: 'and', x: 17, y: 6 },
        { id: 'g4', type: 'and', x: 17, y: 8 },
        { id: 'outS1', type: 'out_bit', x: 22, y: 2, locked: true, label: 'S1' },
        { id: 'outS2', type: 'out_bit', x: 22, y: 4, locked: true, label: 'S2' },
        { id: 'outS3', type: 'out_bit', x: 22, y: 6, locked: true, label: 'S3' },
        { id: 'outS4', type: 'out_bit', x: 22, y: 8, locked: true, label: 'S4' },
      ],
      wires: [
        // Counter feedback
        { id: 'w1', fromComp: 'd0', fromPin: 1, toComp: 'n0', toPin: 0 },
        { id: 'w2', fromComp: 'n0', fromPin: 1, toComp: 'd0', toPin: 0 },
        { id: 'w3', fromComp: 'd1', fromPin: 1, toComp: 'x1', toPin: 0 },
        { id: 'w4', fromComp: 'd0', fromPin: 1, toComp: 'x1', toPin: 1 },
        { id: 'w5', fromComp: 'x1', fromPin: 2, toComp: 'd1', toPin: 0 },
        // Decoder
        { id: 'w6', fromComp: 'd1', fromPin: 1, toComp: 'nq1', toPin: 0 },
        { id: 'w7', fromComp: 'd0', fromPin: 1, toComp: 'nq0', toPin: 0 },
        { id: 'w8', fromComp: 'nq1', fromPin: 1, toComp: 'g1', toPin: 0 },
        { id: 'w9', fromComp: 'nq0', fromPin: 1, toComp: 'g1', toPin: 1 },
        { id: 'w10', fromComp: 'nq1', fromPin: 1, toComp: 'g2', toPin: 0 },
        { id: 'w11', fromComp: 'd0', fromPin: 1, toComp: 'g2', toPin: 1 },
        { id: 'w12', fromComp: 'd1', fromPin: 1, toComp: 'g3', toPin: 0 },
        { id: 'w13', fromComp: 'nq0', fromPin: 1, toComp: 'g3', toPin: 1 },
        { id: 'w14', fromComp: 'd1', fromPin: 1, toComp: 'g4', toPin: 0 },
        { id: 'w15', fromComp: 'd0', fromPin: 1, toComp: 'g4', toPin: 1 },
        { id: 'w16', fromComp: 'g1', fromPin: 2, toComp: 'outS1', toPin: 0 },
        { id: 'w17', fromComp: 'g2', fromPin: 2, toComp: 'outS2', toPin: 0 },
        { id: 'w18', fromComp: 'g3', fromPin: 2, toComp: 'outS3', toPin: 0 },
        { id: 'w19', fromComp: 'g4', fromPin: 2, toComp: 'outS4', toPin: 0 },
      ],
    },
    objective: { kind: 'digital_stepper_4phase' },
    hints: [
      {
        title: { zh: '第 1 级：计数器 + 译码器', en: 'Hint 1: Counter + Decoder' },
        body: {
          zh: '先用 2 个 DELAY 搭出 00→01→10→11 的 2 位二进制计数器，再把两位接给 2-4 译码器！',
          en: 'Build a 2-bit counter (00→01→10→11) with 2 DELAYs, then decode it into 4 one-hot phases!',
        },
      },
      {
        title: { zh: '第 2 级：第 0 拍正好是 00', en: 'Hint 2: Starts at 00 (S1=1)' },
        body: {
          zh: 'DELAY 初始值为 0，所以第 0 拍 (00) 刚好点亮 S1=¬Q1∧¬Q0，接下来依次点亮 S2、S3、S4！',
          en: 'DELAY starts at 0, so tick 0 (00) activates S1=¬Q1∧¬Q0, followed by S2, S3, S4!',
        },
      },
      {
        title: { zh: '第 3 级：加载示范电路', en: 'Hint 3: Load Reference' },
        body: {
          zh: '加载完整 Scott 四拍步进器参考方案。',
          en: 'Load the complete Scott 4-Phase Stepper.',
        },
      },
    ],
    benchmarkCost: 31,
    benchmarkMetric: 4,
  },
  {
    id: '12-06',
    code: '12-06',
    chapterId: 12,
    era: 'pcb',
    engine: 'digital',
    title: { zh: 'Scott 控制部矩阵 (Control Section Matrix)', en: 'Scott Control Section Matrix' },
    subtitle: { zh: '《But How Do It Know?》第 7-8 章 · 步进拍与指令码交汇控制 CPU 与 RAM', en: 'But How Do It Know? Ch. 7–8 · Orchestrating IAR, IR, ACC & RAM' },
    conceptTag: { zh: 'But How Do It Know · 控制部 · 节拍译码', en: 'BHDI · Control Section · Fetch/Exec' },
    storyBrief: {
      zh: '有了步进器（Step 1 取指、Step 2 执行）和指令寄存器（IR 的最高位 ALU=1 表示算术指令，ALU=0 表示内存存取），就能连出 Scott-CPU 的控制部矩阵，让 CPU 与 RAM 严丝合缝地协同工作！',
      en: 'Combine the Stepper phases (S1=Fetch, S2=Execute) with IR bit 7 (ALU=1 for ALU op, ALU=0 for RAM store) to wire the Scott-CPU Control Section!',
    },
    taskPrompt: {
      zh: '按输入 S1、S2、ALU 生成 4 条控制线：取指阶段 IAR_EN = S1、IR_SET = S1；执行阶段 ACC_SET = S2 ∧ ALU、RAM_SET = S2 ∧ ¬ALU。',
      en: 'Generate 4 Scott-CPU control signals: IAR_EN = S1, IR_SET = S1, ACC_SET = S2 AND ALU, RAM_SET = S2 AND NOT(ALU).',
    },
    allowedDigital: ['not', 'and', 'or'],
    initialDigital: {
      components: [
        { id: 'inS1', type: 'in_bit', x: 3, y: 2, value: 0, locked: true, label: 'S1' },
        { id: 'inS2', type: 'in_bit', x: 3, y: 5, value: 0, locked: true, label: 'S2' },
        { id: 'inALU', type: 'in_bit', x: 3, y: 8, value: 0, locked: true, label: 'ALU' },
        { id: 'outIAR', type: 'out_bit', x: 21, y: 2, locked: true, label: 'IAR_EN' },
        { id: 'outIR', type: 'out_bit', x: 21, y: 4, locked: true, label: 'IR_SET' },
        { id: 'outACC', type: 'out_bit', x: 21, y: 6, locked: true, label: 'ACC_SET' },
        { id: 'outRAM', type: 'out_bit', x: 21, y: 8, locked: true, label: 'RAM_SET' },
      ],
      wires: [],
    },
    solutionDigital: {
      components: [
        { id: 'inS1', type: 'in_bit', x: 3, y: 2, value: 0, locked: true, label: 'S1' },
        { id: 'inS2', type: 'in_bit', x: 3, y: 5, value: 0, locked: true, label: 'S2' },
        { id: 'inALU', type: 'in_bit', x: 3, y: 8, value: 0, locked: true, label: 'ALU' },
        { id: 'nalu', type: 'not', x: 9, y: 8 },
        { id: 'gAcc', type: 'and', x: 15, y: 6 },
        { id: 'gRam', type: 'and', x: 15, y: 8 },
        { id: 'outIAR', type: 'out_bit', x: 21, y: 2, locked: true, label: 'IAR_EN' },
        { id: 'outIR', type: 'out_bit', x: 21, y: 4, locked: true, label: 'IR_SET' },
        { id: 'outACC', type: 'out_bit', x: 21, y: 6, locked: true, label: 'ACC_SET' },
        { id: 'outRAM', type: 'out_bit', x: 21, y: 8, locked: true, label: 'RAM_SET' },
      ],
      wires: [
        { id: 'w1', fromComp: 'inS1', fromPin: 0, toComp: 'outIAR', toPin: 0 },
        { id: 'w2', fromComp: 'inS1', fromPin: 0, toComp: 'outIR', toPin: 0 },
        { id: 'w3', fromComp: 'inALU', fromPin: 0, toComp: 'nalu', toPin: 0 },
        { id: 'w4', fromComp: 'inS2', fromPin: 0, toComp: 'gAcc', toPin: 0 },
        { id: 'w5', fromComp: 'inALU', fromPin: 0, toComp: 'gAcc', toPin: 1 },
        { id: 'w6', fromComp: 'gAcc', fromPin: 2, toComp: 'outACC', toPin: 0 },
        { id: 'w7', fromComp: 'inS2', fromPin: 0, toComp: 'gRam', toPin: 0 },
        { id: 'w8', fromComp: 'nalu', fromPin: 1, toComp: 'gRam', toPin: 1 },
        { id: 'w9', fromComp: 'gRam', fromPin: 2, toComp: 'outRAM', toPin: 0 },
      ],
    },
    objective: {
      kind: 'digital_truth_table',
      truthTable: [0, 1].flatMap((S1) =>
        [0, 1].flatMap((S2) =>
          [0, 1].map((ALU) => ({
            inputs: { S1: S1 as 0 | 1, S2: S2 as 0 | 1, ALU: ALU as 0 | 1 },
            expected: {
              IAR_EN: S1 as 0 | 1,
              IR_SET: S1 as 0 | 1,
              ACC_SET: (S2 && ALU ? 1 : 0) as 0 | 1,
              RAM_SET: (S2 && !ALU ? 1 : 0) as 0 | 1,
            },
          }))
        )
      ),
    },
    hints: [
      {
        title: { zh: '第 1 级：取指线直接扇出', en: 'Hint 1: Fan-out S1' },
        body: {
          zh: 'S1 同时驱动 IAR_EN（把指令地址送上总线）与 IR_SET（把内存读出的指令锁进 IR）。',
          en: 'Wire S1 directly to both IAR_EN and IR_SET.',
        },
      },
      {
        title: { zh: '第 2 级：执行拍分流', en: 'Hint 2: Split S2 by ALU Bit' },
        body: {
          zh: 'ACC_SET = S2 AND ALU；RAM_SET = S2 AND NOT(ALU)。',
          en: 'ACC_SET = S2 AND ALU; RAM_SET = S2 AND NOT(ALU).',
        },
      },
      {
        title: { zh: '第 3 级：加载示范电路', en: 'Hint 3: Load Reference' },
        body: {
          zh: '加载完整 Scott 控制部矩阵参考方案。',
          en: 'Load the Scott Control Section Matrix.',
        },
      },
    ],
    benchmarkCost: 8,
    benchmarkMetric: 4,
  },
  {
    id: '12-07',
    code: '12-07',
    chapterId: 12,
    era: 'pcb',
    engine: 'assembly',
    isBoss: true,
    title: { zh: 'Scott-CPU 取指-译码-执行微内核 (Boss)', en: 'Scott-CPU Fetch-Decode-Execute (Boss)' },
    subtitle: { zh: '《But How Do It Know?》第 8-10 章 · 完整模拟指令周期与累加器', en: 'But How Do It Know? Ch. 8–10 · Live Fetch-Decode-Execute Cycle' },
    conceptTag: { zh: 'But How Do It Know · 取指译码执行 · 微架构', en: 'BHDI · Fetch-Decode-Execute · CPU Core' },
    storyBrief: {
      zh: '见证《But How Do It Know?》全书高潮：一条条机器码从内存流入指令寄存器，CPU 忠实地循环“取指 → 译码 → 执行”，驱动 ACC 累加器完成所有运算，彻底揭晓计算机“到底怎么知道该干嘛”！',
      en: 'The climax of But How Do It Know?: watch raw machine opcodes stream from memory into the Instruction Register as your Fetch-Decode-Execute loop drives the ACC register!',
    },
    taskPrompt: {
      zh: '从 IN 读取 Scott 指令流：1,x 表示 LOAD ACC=x；2,x 表示 ADD ACC+=x；3,x 表示 SUB ACC-=x；4 表示 OUT 输出当前 ACC；0 表示 HALT 停机。',
      en: 'Execute Scott opcodes from IN: 1,x = LOAD ACC; 2,x = ADD x to ACC; 3,x = SUB x from ACC; 4 = OUT ACC; 0 = HALT.',
    },
    starterAssembly: `; Scott-CPU 取指-译码-执行循环 (R4 = ACC)
fetch:
  MOV IN, R1   ; Fetch opcode into IR (R1)
  MOV R1, R3
  JEQ halt     ; 0 = HALT
  ; TODO: 译码 1=LOAD, 2=ADD, 3=SUB, 4=OUT
  JMP fetch
halt:
`,
    solutionAssembly: `  IMM 0
  MOV R0, R4   ; ACC = 0
fetch:
  MOV IN, R1   ; IR = opcode
  MOV R1, R3
  JEQ halt
  IMM 1
  MOV R0, R2
  SUB
  JEQ op_load
  IMM 2
  MOV R0, R2
  SUB
  JEQ op_add
  IMM 3
  MOV R0, R2
  SUB
  JEQ op_sub
  ; op == 4: OUT ACC
  MOV R4, OUT
  JMP fetch
op_load:
  MOV IN, R4
  JMP fetch
op_add:
  MOV R4, R1
  MOV IN, R2
  ADD
  MOV R3, R4
  JMP fetch
op_sub:
  MOV R4, R1
  MOV IN, R2
  SUB
  MOV R3, R4
  JMP fetch
halt:
`,
    objective: {
      kind: 'assembly_io',
      ioTests: [
        // LOAD 10, ADD 5, OUT(15), SUB 3, OUT(12), HALT
        { inputs: [1, 10, 2, 5, 4, 3, 3, 4, 0], expectedOutputs: [15, 12] },
        // LOAD 20, SUB 7, ADD 9, OUT(22), HALT
        { inputs: [1, 20, 3, 7, 2, 9, 4, 0], expectedOutputs: [22] },
        // LOAD 4, ADD 4, ADD 4, OUT(12), LOAD 1, OUT(1), HALT
        { inputs: [1, 4, 2, 4, 2, 4, 4, 1, 1, 4, 0], expectedOutputs: [12, 1] },
      ],
    },
    hints: [
      {
        title: { zh: '第 1 级：用 R4 充当 ACC', en: 'Hint 1: R4 is ACC' },
        body: {
          zh: '把 ACC 存在 R4 中。每次从 IN 读取操作码到 R1 后，依次减去 1、2、3 判断分支，其余就是 4（输出 R4）。',
          en: 'Store ACC in R4. Fetch opcode into R1, test 0/1/2/3 via SUB+JEQ, else output R4.',
        },
      },
      {
        title: { zh: '第 2 级：二字节指令再读操作数', en: 'Hint 2: Fetch Operand' },
        body: {
          zh: '操作码 1/2/3 都带一个操作数，进入对应分支后再执行一次 MOV IN, R4（或 R2）即可！',
          en: 'Opcodes 1, 2, and 3 consume one operand from IN right inside their handler.',
        },
      },
      {
        title: { zh: '第 3 级：加载示范代码', en: 'Hint 3: Load Reference' },
        body: {
          zh: '加载完整 Scott-CPU 取指-译码-执行参考程序。',
          en: 'Load the complete Scott-CPU Fetch-Decode-Execute solution.',
        },
      },
    ],
    benchmarkCost: 34,
    benchmarkMetric: 110,
  },

  /* =========================================================================
   * CHAPTER 13: 《The Pattern on the Stone》(W. Daniel Hillis)
   * ========================================================================= */
  {
    id: '13-01',
    code: '13-01',
    chapterId: 13,
    era: 'pcb',
    engine: 'digital',
    title: { zh: '希利斯积木计算机：井字棋胜负与听牌逻辑', en: 'Hillis Tinkertoy Tic-Tac-Toe Logic' },
    subtitle: { zh: '《石头上的图案》第 1-2 章 · 万物皆布尔，木棍也能下井字棋', en: 'The Pattern on the Stone Ch. 1–2 · Universal Boolean Rules' },
    conceptTag: { zh: '石头上的图案 · 通用构建块 · 井字棋规则', en: 'Pattern on the Stone · Tinkertoy Logic' },
    storyBrief: {
      zh: 'W. Daniel Hillis 在《The Pattern on the Stone》开篇讲述了自己用 10000 根木质玩具积木造出一台永不败井字棋计算机的传奇！其核心正是把棋盘格局化作纯粹的布尔逻辑！',
      en: 'W. Daniel Hillis opens The Pattern on the Stone with the real Tic-Tac-Toe computer he built out of 10,000 wooden Tinkertoys—proving computation depends on logic patterns, not silicon!',
    },
    taskPrompt: {
      zh: '给定井字棋一行 3 格的落子状态 C0、C1、C2（1=己方棋子），输出 WIN（三子连珠：全为 1）与 THREAT（已占两格、再下一子即赢：恰有 2 个 1）。',
      en: 'For a 3-cell Tic-Tac-Toe row (C0, C1, C2), output WIN (all three = 1) and THREAT (exact count of 1s is 2).',
    },
    allowedDigital: ['and', 'or', 'not', 'xor'],
    initialDigital: {
      components: [
        { id: 'in0', type: 'in_bit', x: 3, y: 2, value: 0, locked: true, label: 'C0' },
        { id: 'in1', type: 'in_bit', x: 3, y: 5, value: 0, locked: true, label: 'C1' },
        { id: 'in2', type: 'in_bit', x: 3, y: 8, value: 0, locked: true, label: 'C2' },
        { id: 'outW', type: 'out_bit', x: 22, y: 3, locked: true, label: 'WIN' },
        { id: 'outT', type: 'out_bit', x: 22, y: 7, locked: true, label: 'THREAT' },
      ],
      wires: [],
    },
    solutionDigital: {
      components: [
        { id: 'in0', type: 'in_bit', x: 3, y: 2, value: 0, locked: true, label: 'C0' },
        { id: 'in1', type: 'in_bit', x: 3, y: 5, value: 0, locked: true, label: 'C1' },
        { id: 'in2', type: 'in_bit', x: 3, y: 8, value: 0, locked: true, label: 'C2' },
        { id: 'a01', type: 'and', x: 8, y: 2 },
        { id: 'a12', type: 'and', x: 8, y: 5 },
        { id: 'a02', type: 'and', x: 8, y: 8 },
        { id: 'win', type: 'and', x: 13, y: 2 },
        { id: 'o1', type: 'or', x: 13, y: 6 },
        { id: 'maj', type: 'or', x: 16, y: 6 },
        { id: 'nwin', type: 'not', x: 16, y: 3 },
        { id: 'thr', type: 'and', x: 19, y: 7 },
        { id: 'outW', type: 'out_bit', x: 22, y: 3, locked: true, label: 'WIN' },
        { id: 'outT', type: 'out_bit', x: 22, y: 7, locked: true, label: 'THREAT' },
      ],
      wires: [
        { id: 'w1', fromComp: 'in0', fromPin: 0, toComp: 'a01', toPin: 0 },
        { id: 'w2', fromComp: 'in1', fromPin: 0, toComp: 'a01', toPin: 1 },
        { id: 'w3', fromComp: 'in1', fromPin: 0, toComp: 'a12', toPin: 0 },
        { id: 'w4', fromComp: 'in2', fromPin: 0, toComp: 'a12', toPin: 1 },
        { id: 'w5', fromComp: 'in0', fromPin: 0, toComp: 'a02', toPin: 0 },
        { id: 'w6', fromComp: 'in2', fromPin: 0, toComp: 'a02', toPin: 1 },
        { id: 'w7', fromComp: 'a01', fromPin: 2, toComp: 'win', toPin: 0 },
        { id: 'w8', fromComp: 'in2', fromPin: 0, toComp: 'win', toPin: 1 },
        { id: 'w9', fromComp: 'win', fromPin: 2, toComp: 'outW', toPin: 0 },
        { id: 'w10', fromComp: 'a01', fromPin: 2, toComp: 'o1', toPin: 0 },
        { id: 'w11', fromComp: 'a12', fromPin: 2, toComp: 'o1', toPin: 1 },
        { id: 'w12', fromComp: 'o1', fromPin: 2, toComp: 'maj', toPin: 0 },
        { id: 'w13', fromComp: 'a02', fromPin: 2, toComp: 'maj', toPin: 1 },
        { id: 'w14', fromComp: 'win', fromPin: 2, toComp: 'nwin', toPin: 0 },
        { id: 'w15', fromComp: 'maj', fromPin: 2, toComp: 'thr', toPin: 0 },
        { id: 'w16', fromComp: 'nwin', fromPin: 1, toComp: 'thr', toPin: 1 },
        { id: 'w17', fromComp: 'thr', fromPin: 2, toComp: 'outT', toPin: 0 },
      ],
    },
    objective: {
      kind: 'digital_truth_table',
      truthTable: [0, 1].flatMap((C0) =>
        [0, 1].flatMap((C1) =>
          [0, 1].map((C2) => {
            const sum = C0 + C1 + C2;
            return {
              inputs: { C0: C0 as 0 | 1, C1: C1 as 0 | 1, C2: C2 as 0 | 1 },
              expected: {
                WIN: (sum === 3 ? 1 : 0) as 0 | 1,
                THREAT: (sum === 2 ? 1 : 0) as 0 | 1,
              },
            };
          })
        )
      ),
    },
    hints: [
      {
        title: { zh: '第 1 级：恰有 2 个 = 至少 2 个 且 非 3 个', en: 'Hint 1: Exactly 2 = Majority ∧ ¬WIN' },
        body: {
          zh: '先算多数表决 MAJ = (C0∧C1) ∨ (C1∧C2) ∨ (C0∧C2) 和三连 WIN = C0∧C1∧C2。',
          en: 'Compute MAJ (at least 2 ones) and WIN (all 3 ones).',
        },
      },
      {
        title: { zh: '第 2 级：THREAT 公式', en: 'Hint 2: THREAT Formula' },
        body: {
          zh: 'THREAT = MAJ AND NOT(WIN)！',
          en: 'THREAT = MAJ AND NOT(WIN)!',
        },
      },
      {
        title: { zh: '第 3 级：加载示范电路', en: 'Hint 3: Load Reference' },
        body: {
          zh: '加载完整井字棋规则布尔电路参考方案。',
          en: 'Load the Tinkertoy Tic-Tac-Toe rule circuit.',
        },
      },
    ],
    benchmarkCost: 23,
    benchmarkMetric: 10,
  },
  {
    id: '13-02',
    code: '13-02',
    chapterId: 13,
    era: 'pcb',
    engine: 'digital',
    title: { zh: '汉明纠错校验码 (Hamming Error-Correcting Parity)', en: 'Hamming Error-Correcting Parity' },
    subtitle: { zh: '《石头上的图案》第 2-3 章 · 让数字图案无惧宇宙噪声', en: 'The Pattern on the Stone Ch. 2–3 · Protecting Digital Patterns' },
    conceptTag: { zh: '石头上的图案 · 汉明码 · 交叉奇偶校验', en: 'Pattern on the Stone · Hamming Parity' },
    storyBrief: {
      zh: '《石头上的图案》强调数字抽象的一大奇迹是“容错与纠错”：通过给 3 位数据添加重叠的汉明奇偶校验位，接收端不仅能发现翻转错误，还能精确定位出错的是哪一比特！',
      en: 'Hillis highlights why digital patterns endure noise: overlapping Hamming parity bits let a receiver pinpoint and repair any single flipped bit!',
    },
    taskPrompt: {
      zh: '给定 3 位数据 D0、D1、D2，生成 3 个交叉汉明偶校验位：P0 = D0 ⊕ D1，P1 = D1 ⊕ D2，P2 = D0 ⊕ D2。',
      en: 'Generate 3 overlapping Hamming parity bits from D0, D1, D2: P0 = D0⊕D1, P1 = D1⊕D2, P2 = D0⊕D2.',
    },
    allowedDigital: ['xor', 'and', 'or', 'not'],
    initialDigital: {
      components: [
        { id: 'in0', type: 'in_bit', x: 3, y: 2, value: 0, locked: true, label: 'D0' },
        { id: 'in1', type: 'in_bit', x: 3, y: 5, value: 0, locked: true, label: 'D1' },
        { id: 'in2', type: 'in_bit', x: 3, y: 8, value: 0, locked: true, label: 'D2' },
        { id: 'out0', type: 'out_bit', x: 21, y: 2, locked: true, label: 'P0' },
        { id: 'out1', type: 'out_bit', x: 21, y: 5, locked: true, label: 'P1' },
        { id: 'out2', type: 'out_bit', x: 21, y: 8, locked: true, label: 'P2' },
      ],
      wires: [],
    },
    solutionDigital: {
      components: [
        { id: 'in0', type: 'in_bit', x: 3, y: 2, value: 0, locked: true, label: 'D0' },
        { id: 'in1', type: 'in_bit', x: 3, y: 5, value: 0, locked: true, label: 'D1' },
        { id: 'in2', type: 'in_bit', x: 3, y: 8, value: 0, locked: true, label: 'D2' },
        { id: 'x0', type: 'xor', x: 12, y: 2 },
        { id: 'x1', type: 'xor', x: 12, y: 5 },
        { id: 'x2', type: 'xor', x: 12, y: 8 },
        { id: 'out0', type: 'out_bit', x: 21, y: 2, locked: true, label: 'P0' },
        { id: 'out1', type: 'out_bit', x: 21, y: 5, locked: true, label: 'P1' },
        { id: 'out2', type: 'out_bit', x: 21, y: 8, locked: true, label: 'P2' },
      ],
      wires: [
        { id: 'w1', fromComp: 'in0', fromPin: 0, toComp: 'x0', toPin: 0 },
        { id: 'w2', fromComp: 'in1', fromPin: 0, toComp: 'x0', toPin: 1 },
        { id: 'w3', fromComp: 'x0', fromPin: 2, toComp: 'out0', toPin: 0 },
        { id: 'w4', fromComp: 'in1', fromPin: 0, toComp: 'x1', toPin: 0 },
        { id: 'w5', fromComp: 'in2', fromPin: 0, toComp: 'x1', toPin: 1 },
        { id: 'w6', fromComp: 'x1', fromPin: 2, toComp: 'out1', toPin: 0 },
        { id: 'w7', fromComp: 'in0', fromPin: 0, toComp: 'x2', toPin: 0 },
        { id: 'w8', fromComp: 'in2', fromPin: 0, toComp: 'x2', toPin: 1 },
        { id: 'w9', fromComp: 'x2', fromPin: 2, toComp: 'out2', toPin: 0 },
      ],
    },
    objective: {
      kind: 'digital_truth_table',
      truthTable: [0, 1].flatMap((D0) =>
        [0, 1].flatMap((D1) =>
          [0, 1].map((D2) => ({
            inputs: { D0: D0 as 0 | 1, D1: D1 as 0 | 1, D2: D2 as 0 | 1 },
            expected: {
              P0: (D0 ^ D1) as 0 | 1,
              P1: (D1 ^ D2) as 0 | 1,
              P2: (D0 ^ D2) as 0 | 1,
            },
          }))
        )
      ),
    },
    hints: [
      {
        title: { zh: '第 1 级：三个维恩图圆圈', en: 'Hint 1: Three Venn Circles' },
        body: {
          zh: '每个校验位只覆盖其中两个数据位，如果某一位数据翻转，恰好会有对应的两个校验位同时报警！',
          en: 'Each parity bit covers a pair of data bits so any flipped bit triggers a unique pair of parity alarms!',
        },
      },
      {
        title: { zh: '第 2 级：3 颗 XOR 门', en: 'Hint 2: 3 XOR Gates' },
        body: {
          zh: '直接用 3 个 XOR 门分别连接 (D0,D1)→P0、(D1,D2)→P1、(D0,D2)→P2。',
          en: 'Connect 3 XOR gates: (D0,D1)→P0, (D1,D2)→P1, (D0,D2)→P2.',
        },
      },
      {
        title: { zh: '第 3 级：加载示范电路', en: 'Hint 3: Load Reference' },
        body: {
          zh: '加载完整汉明校验生成器参考电路。',
          en: 'Load the Hamming Parity Generator.',
        },
      },
    ],
    benchmarkCost: 15,
    benchmarkMetric: 4,
  },
  {
    id: '13-03',
    code: '13-03',
    chapterId: 13,
    era: 'pcb',
    engine: 'digital',
    title: { zh: '有限状态机：1-0-1 序列图案识别器 (FSM)', en: 'Finite State Machine: 1-0-1 Detector' },
    subtitle: { zh: '《石头上的图案》第 3 章 · 用有限记忆识别时间轴上的图案', en: 'The Pattern on the Stone Ch. 3 · Recognizing Patterns in Time' },
    conceptTag: { zh: '石头上的图案 · 有限状态机 · 序列识别', en: 'Pattern on the Stone · FSM · 1-0-1' },
    storyBrief: {
      zh: '有限状态机（FSM）是从纯组合逻辑迈向通用图灵机的桥梁！只需要记住最近两拍的状态，电路就能在源源不断的比特流中精准识别每次出现的“1 → 0 → 1”暗号！',
      en: 'Finite State Machines bridge combinational logic and Turing Machines! Remembering just the last 2 ticks lets hardware spot every "1 → 0 → 1" pattern in a live bitstream!',
    },
    taskPrompt: {
      zh: '搭建 1-0-1 序列识别状态机：当最近三拍输入 [IN(t-2), IN(t-1), IN(t)] 恰好等于 [1, 0, 1] 时输出 MATCH=1（支持重叠匹配 1-0-1-0-1）。',
      en: 'Build a 1-0-1 overlapping sequence detector: output MATCH=1 whenever [IN(t-2), IN(t-1), IN(t)] = [1, 0, 1].',
    },
    allowedDigital: ['delay', 'not', 'and'],
    initialDigital: {
      components: [
        { id: 'inB', type: 'in_bit', x: 3, y: 5, value: 0, locked: true, label: 'IN' },
        { id: 'outM', type: 'out_bit', x: 22, y: 5, locked: true, label: 'MATCH' },
      ],
      wires: [],
    },
    solutionDigital: {
      components: [
        { id: 'inB', type: 'in_bit', x: 3, y: 5, value: 0, locked: true, label: 'IN' },
        { id: 'd1', type: 'delay', x: 8, y: 5 },
        { id: 'd2', type: 'delay', x: 13, y: 7 },
        { id: 'n1', type: 'not', x: 13, y: 4 },
        { id: 'a1', type: 'and', x: 16, y: 3 },
        { id: 'a2', type: 'and', x: 19, y: 5 },
        { id: 'outM', type: 'out_bit', x: 22, y: 5, locked: true, label: 'MATCH' },
      ],
      wires: [
        { id: 'w1', fromComp: 'inB', fromPin: 0, toComp: 'd1', toPin: 0 },
        { id: 'w2', fromComp: 'd1', fromPin: 1, toComp: 'd2', toPin: 0 },
        { id: 'w3', fromComp: 'd1', fromPin: 1, toComp: 'n1', toPin: 0 },
        { id: 'w4', fromComp: 'inB', fromPin: 0, toComp: 'a1', toPin: 0 },
        { id: 'w5', fromComp: 'n1', fromPin: 1, toComp: 'a1', toPin: 1 },
        { id: 'w6', fromComp: 'a1', fromPin: 2, toComp: 'a2', toPin: 0 },
        { id: 'w7', fromComp: 'd2', fromPin: 1, toComp: 'a2', toPin: 1 },
        { id: 'w8', fromComp: 'a2', fromPin: 2, toComp: 'outM', toPin: 0 },
      ],
    },
    objective: { kind: 'digital_seq_101' },
    hints: [
      {
        title: { zh: '第 1 级：两级延迟线保存历史', en: 'Hint 1: Two-Stage Shift History' },
        body: {
          zh: '把 IN 串过两个 DELAY：D1 记住上一拍 IN(t-1)，D2 记住两拍前 IN(t-2)。',
          en: 'Chain two DELAYs: D1 holds IN(t-1) and D2 holds IN(t-2).',
        },
      },
      {
        title: { zh: '第 2 级：模式匹配条件', en: 'Hint 2: Pattern Formula' },
        body: {
          zh: 'MATCH = IN AND NOT(D1) AND D2！',
          en: 'MATCH = IN AND NOT(D1) AND D2!',
        },
      },
      {
        title: { zh: '第 3 级：加载示范电路', en: 'Hint 3: Load Reference' },
        body: {
          zh: '加载完整 1-0-1 有限状态机参考电路。',
          en: 'Load the 1-0-1 Sequence Detector FSM.',
        },
      },
    ],
    benchmarkCost: 16,
    benchmarkMetric: 7,
  },
  {
    id: '13-04',
    code: '13-04',
    chapterId: 13,
    era: 'pcb',
    engine: 'digital',
    title: { zh: '并行超前进位 (Parallel Carry Lookahead)', en: 'Parallel Carry Lookahead' },
    subtitle: { zh: '《石头上的图案》第 7 章 · 打破冯·诺依曼瓶颈的并行加速', en: 'The Pattern on the Stone Ch. 7 · Thinking Machines Parallelism' },
    conceptTag: { zh: '石头上的图案 · 并行计算 · 超前进位', en: 'Pattern on the Stone · Parallel CLA' },
    storyBrief: {
      zh: 'Hillis 创立了传奇巨型并行机公司 Thinking Machines。书中他点出串行电路的瓶颈：行波加法器必须苦等低位进位一级级传播；而并行超前进位（CLA）利用生成位 G 与传播位 P，一步算出高位进位！',
      en: 'Hillis—founder of Thinking Machines—shows how parallelism breaks serial bottlenecks: instead of waiting for ripple carry, Carry Lookahead computes the final carry directly from Generate (G) and Propagate (P) signals!',
    },
    taskPrompt: {
      zh: '搭建 2 级并行超前进位生成器：COUT = G1 ∨ (P1 ∧ G0) ∨ (P1 ∧ P0 ∧ CIN)。',
      en: 'Build a 2-stage Parallel Carry Lookahead unit: COUT = G1 OR (P1 AND G0) OR (P1 AND P0 AND CIN).',
    },
    allowedDigital: ['and', 'or'],
    initialDigital: {
      components: [
        { id: 'inG1', type: 'in_bit', x: 3, y: 1, value: 0, locked: true, label: 'G1' },
        { id: 'inP1', type: 'in_bit', x: 3, y: 3, value: 0, locked: true, label: 'P1' },
        { id: 'inG0', type: 'in_bit', x: 3, y: 5, value: 0, locked: true, label: 'G0' },
        { id: 'inP0', type: 'in_bit', x: 3, y: 7, value: 0, locked: true, label: 'P0' },
        { id: 'inCI', type: 'in_bit', x: 3, y: 9, value: 0, locked: true, label: 'CIN' },
        { id: 'outC', type: 'out_bit', x: 22, y: 5, locked: true, label: 'COUT' },
      ],
      wires: [],
    },
    solutionDigital: {
      components: [
        { id: 'inG1', type: 'in_bit', x: 3, y: 1, value: 0, locked: true, label: 'G1' },
        { id: 'inP1', type: 'in_bit', x: 3, y: 3, value: 0, locked: true, label: 'P1' },
        { id: 'inG0', type: 'in_bit', x: 3, y: 5, value: 0, locked: true, label: 'G0' },
        { id: 'inP0', type: 'in_bit', x: 3, y: 7, value: 0, locked: true, label: 'P0' },
        { id: 'inCI', type: 'in_bit', x: 3, y: 9, value: 0, locked: true, label: 'CIN' },
        { id: 'a1', type: 'and', x: 9, y: 8 },
        { id: 'o0', type: 'or', x: 13, y: 6 },
        { id: 'a2', type: 'and', x: 16, y: 5 },
        { id: 'o1', type: 'or', x: 19, y: 4 },
        { id: 'outC', type: 'out_bit', x: 22, y: 5, locked: true, label: 'COUT' },
      ],
      wires: [
        // Factored form: COUT = G1 | (P1 & (G0 | (P0 & CIN)))
        { id: 'w1', fromComp: 'inP0', fromPin: 0, toComp: 'a1', toPin: 0 },
        { id: 'w2', fromComp: 'inCI', fromPin: 0, toComp: 'a1', toPin: 1 },
        { id: 'w3', fromComp: 'inG0', fromPin: 0, toComp: 'o0', toPin: 0 },
        { id: 'w4', fromComp: 'a1', fromPin: 2, toComp: 'o0', toPin: 1 },
        { id: 'w5', fromComp: 'inP1', fromPin: 0, toComp: 'a2', toPin: 0 },
        { id: 'w6', fromComp: 'o0', fromPin: 2, toComp: 'a2', toPin: 1 },
        { id: 'w7', fromComp: 'inG1', fromPin: 0, toComp: 'o1', toPin: 0 },
        { id: 'w8', fromComp: 'a2', fromPin: 2, toComp: 'o1', toPin: 1 },
        { id: 'w9', fromComp: 'o1', fromPin: 2, toComp: 'outC', toPin: 0 },
      ],
    },
    objective: {
      kind: 'digital_truth_table',
      truthTable: [
        { inputs: { G1: 1, P1: 0, G0: 0, P0: 0, CIN: 0 }, expected: { COUT: 1 } },
        { inputs: { G1: 0, P1: 1, G0: 1, P0: 0, CIN: 0 }, expected: { COUT: 1 } },
        { inputs: { G1: 0, P1: 0, G0: 1, P0: 1, CIN: 1 }, expected: { COUT: 0 } },
        { inputs: { G1: 0, P1: 1, G0: 0, P0: 1, CIN: 1 }, expected: { COUT: 1 } },
        { inputs: { G1: 0, P1: 1, G0: 0, P0: 1, CIN: 0 }, expected: { COUT: 0 } },
        { inputs: { G1: 0, P1: 1, G0: 0, P0: 0, CIN: 1 }, expected: { COUT: 0 } },
        { inputs: { G1: 1, P1: 1, G0: 1, P0: 1, CIN: 1 }, expected: { COUT: 1 } },
        { inputs: { G1: 0, P1: 0, G0: 0, P0: 0, CIN: 0 }, expected: { COUT: 0 } },
      ],
    },
    hints: [
      {
        title: { zh: '第 1 级：公因式提取更省门', en: 'Hint 1: Factor Out P1' },
        body: {
          zh: '把公式化简为 COUT = G1 OR (P1 AND (G0 OR (P0 AND CIN)))，仅需 4 颗门！',
          en: 'Factor to COUT = G1 OR (P1 AND (G0 OR (P0 AND CIN)))—just 4 gates!',
        },
      },
      {
        title: { zh: '第 2 级：从里向外连', en: 'Hint 2: Wire Inside-Out' },
        body: {
          zh: '先算 P0∧CIN，再或 G0，再与 P1，最后或 G1 输出到 COUT。',
          en: 'Compute P0∧CIN → OR G0 → AND P1 → OR G1 → COUT.',
        },
      },
      {
        title: { zh: '第 3 级：加载示范电路', en: 'Hint 3: Load Reference' },
        body: {
          zh: '加载完整并行超前进位电路参考方案。',
          en: 'Load the Parallel Carry Lookahead circuit.',
        },
      },
    ],
    benchmarkCost: 12,
    benchmarkMetric: 12,
  },
  {
    id: '13-05',
    code: '13-05',
    chapterId: 13,
    era: 'pcb',
    engine: 'assembly',
    title: { zh: '通用图灵机：纸带一元加法器 (Turing Machine)', en: 'Turing Machine Unary Tape Adder' },
    subtitle: { zh: '《石头上的图案》第 4 章 · 1936 年图灵论文中的经典纸带机', en: 'The Pattern on the Stone Ch. 4 · Alan Turing’s 1936 Tape Model' },
    conceptTag: { zh: '石头上的图案 · 通用图灵机 · 纸带状态机', en: 'Pattern on the Stone · Turing Machine' },
    storyBrief: {
      zh: '《石头上的图案》第 4 章深度剖析阿兰·图灵 1936 年的惊人定理：任何可计算的算法都能在一台只含无限纸带、读写头与有限状态表的“图灵机”上完成！来复现图灵机最经典的一元纸带加法！',
      en: 'Chapter 4 explores Alan Turing’s 1936 Universal Machine: any computable problem runs on a tape, read/write head, and finite state table! Implement Turing’s classic unary tape adder!',
    },
    taskPrompt: {
      zh: '输入纸带由两段一元计数 1 组成，中间由 0 隔开，末尾以 2 终止（如 1,1,1,0,1,1,2 表示 3+2）。跳过分隔符 0，把合并后连续的 1 输出到 OUT（如输出 1,1,1,1,1）。',
      en: 'Tape contains two unary tallies of 1s separated by 0 and terminated by 2 (e.g. 1,1,1,0,1,1,2 = 3+2). Strip the 0 separator and output the merged tally of 1s!',
    },
    starterAssembly: `; 图灵机纸带一元加法：跳过 0，遇 2 停机，原样输出所有 1
scan:
  MOV IN, R1
  ; TODO: 若 R1 == 2 则停机；若 R1 == 1 则输出 1；若 R1 == 0 则跳过
  JMP scan
halt:
`,
    solutionAssembly: `scan:
  MOV IN, R1
  IMM 2
  MOV R0, R2
  SUB
  JEQ halt
  MOV R1, R3
  JEQ scan
  MOV R1, OUT
  JMP scan
halt:
`,
    objective: {
      kind: 'assembly_io',
      ioTests: [
        { inputs: [1, 1, 1, 0, 1, 1, 2], expectedOutputs: [1, 1, 1, 1, 1] },
        { inputs: [1, 0, 1, 1, 1, 2], expectedOutputs: [1, 1, 1, 1] },
        { inputs: [0, 1, 1, 2], expectedOutputs: [1, 1] },
      ],
    },
    hints: [
      {
        title: { zh: '第 1 级：三种纸带符号', en: 'Hint 1: Three Tape Symbols' },
        body: {
          zh: '读取纸带符号到 R1：等于 2 就停机；等于 0 就直接跳回继续读；否则输出 R1！',
          en: 'Read symbol into R1: if 2 halt; if 0 skip; otherwise emit R1 to OUT!',
        },
      },
      {
        title: { zh: '第 2 级：判断等于 2 与等于 0', en: 'Hint 2: Check 2 then 0' },
        body: {
          zh: '先算 R1 - 2，JEQ halt；再 MOV R1, R3，JEQ scan；最后 MOV R1, OUT 再 JMP scan！',
          en: 'SUB 2 then JEQ halt; MOV R1,R3 then JEQ scan; else MOV R1,OUT and JMP scan.',
        },
      },
      {
        title: { zh: '第 3 级：加载示范代码', en: 'Hint 3: Load Reference' },
        body: {
          zh: '加载 11 指令图灵机纸带一元加法参考程序。',
          en: 'Load the Turing Machine Unary Adder solution.',
        },
      },
    ],
    benchmarkCost: 11,
    benchmarkMetric: 55,
  },
  {
    id: '13-06',
    code: '13-06',
    chapterId: 13,
    era: 'pcb',
    engine: 'assembly',
    title: { zh: '算法与停机边界：考拉兹 3n+1 步数机 (Collatz)', en: 'Algorithms & Halting: Collatz Steps' },
    subtitle: { zh: '《石头上的图案》第 4-5 章 · 极简规则却直指停机问题的深渊', en: 'The Pattern on the Stone Ch. 4–5 · Simple Rules, Deep Halting Mystery' },
    conceptTag: { zh: '石头上的图案 · 算法复杂度 · 停机问题', en: 'Pattern on the Stone · Collatz & Halting' },
    storyBrief: {
      zh: 'Hillis 在第 4–5 章讨论“算法”与“停机问题”：有时仅仅两条规则（偶数除以 2，奇数变 3n+1）就会产生不可预测的混沌轨道——直到今天，数学家仍未证明它对所有正整数都能停机！',
      en: 'Hillis links algorithms to the Halting Problem: two tiny rules (even → n/2, odd → 3n+1) create chaotic orbits whose universal halting remains unsolved to this day!',
    },
    taskPrompt: {
      zh: '从 IN 读取正整数 N（1 ≤ N ≤ 20）。重复执行考拉兹变换（若 N 为偶数则 N = N/2；若 N 为奇数则 N = 3N + 1），直到 N == 1，输出总共经历了多少步。',
      en: 'Read N (1 ≤ N ≤ 20). Repeat Collatz steps (even → N/2, odd → 3N+1) until N == 1, and output the step count.',
    },
    starterAssembly: `; 考拉兹 3n+1 步数计数器
; R4 = 当前 N, R5 = 步数 steps
  MOV IN, R4
  IMM 0
  MOV R0, R5
loop:
  ; 若 R4 == 1 结束并输出 R5
  ; 否则判奇偶 (R4 AND 1) -> 偶数除2，奇数 3*N+1，R5++
  JMP loop
done:
  MOV R5, OUT
`,
    solutionAssembly: `; 考拉兹 3n+1 步数计数器完整解法 (R4 = N, R5 = steps)
  MOV IN, R4
  IMM 0
  MOV R0, R5
loop:
  MOV R4, R1
  IMM 1
  MOV R0, R2
  SUB
  JEQ done     ; if N == 1, finish!
  ; steps++ (R2 is still 1)
  MOV R5, R1
  ADD
  MOV R3, R5
  ; parity check: R4 & 1 (R2 is still 1)
  MOV R4, R1
  AND
  JEQ is_even
  ; Odd: N = 3*N + 1
  MOV R4, R2
  ADD          ; R3 = 2*N
  MOV R3, R1
  ADD          ; R3 = 3*N
  MOV R3, R1
  IMM 1
  MOV R0, R2
  ADD          ; R3 = 3*N + 1
  MOV R3, R4
  JMP loop
is_even:
  ; Divide even R4 by 2 using R1=q, spilling q to R0 across R4-=2
  IMM 0
  MOV R0, R1
div2:
  MOV R4, R3
  JEQ div2_done
  IMM 2
  MOV R0, R2
  MOV R1, R0   ; save q
  MOV R4, R1
  SUB          ; R3 = R4 - 2
  MOV R3, R4
  MOV R0, R1   ; restore q
  IMM 1
  MOV R0, R2
  ADD          ; q += 1
  MOV R3, R1
  JMP div2
div2_done:
  MOV R1, R4
  JMP loop
done:
  MOV R5, OUT
`,
    objective: {
      kind: 'assembly_io',
      ioTests: [
        { inputs: [1], expectedOutputs: [0] },
        { inputs: [5], expectedOutputs: [5] },  // 5->16->8->4->2->1
        { inputs: [10], expectedOutputs: [6] }, // 10->5->16->8->4->2->1
        { inputs: [3], expectedOutputs: [7] },  // 3->10->5->16->8->4->2->1
        { inputs: [6], expectedOutputs: [8] },  // 6->3->10->5->16->8->4->2->1
      ],
    },
    hints: [
      {
        title: { zh: '第 1 级：奇数 3N+1 与偶数 N/2', en: 'Hint 1: Odd 3N+1, Even N/2' },
        body: {
          zh: '用 R4 AND 1 判断奇偶：奇数直接算 N+N+N+1；偶数可以用右移或循环减 2 计算 N/2。',
          en: 'Test parity via R4 AND 1: odd computes N+N+N+1; even divides N by 2.',
        },
      },
      {
        title: { zh: '第 2 级：无额外寄存器的巧除 2', en: 'Hint 2: Clever Division by 2' },
        body: {
          zh: '如何仅用 R1/R2/R3 把偶数 R4 除以 2？令 R1=0 从 0 开始递增，同时算 R1+R1 与 R4 比较，相等时 R1 就是 N/2！完全不破坏 R5！',
          en: 'Find q = N/2 without extra registers: increment q in R1 until q+q == R4—leaves R5 untouched!',
        },
      },
      {
        title: { zh: '第 3 级：加载示范代码', en: 'Hint 3: Load Reference' },
        body: {
          zh: '加载完整考拉兹 3n+1 步数计数器参考程序。',
          en: 'Load the complete Collatz step-counter solution.',
        },
      },
    ],
    benchmarkCost: 35,
    benchmarkMetric: 320,
  },
  {
    id: '13-07',
    code: '13-07',
    chapterId: 13,
    era: 'pcb',
    engine: 'assembly',
    isBoss: true,
    title: { zh: '石头上的图案：Rule 60 谢尔宾斯基元胞自动机 (Boss)', en: 'The Pattern on the Stone: Rule 60 Automaton (Boss)' },
    subtitle: { zh: '《石头上的图案》第 8-9 章 · 极简局部规则涌现分形宇宙', en: 'The Pattern on the Stone Ch. 8–9 · Emergent Fractal Patterns' },
    conceptTag: { zh: '石头上的图案 · 元胞自动机 · 涌现计算', en: 'Pattern on the Stone · Cellular Automaton' },
    storyBrief: {
      zh: '书名《The Pattern on the Stone》的终极意象：简单到极致的局部布尔规则，经过迭代竟能涌现出无穷复杂的谢尔宾斯基分形图案！仅用左移 SHL 与异或 XOR，见证 Rule 60 元胞自动机在你的硅片上诞生！',
      en: 'The crowning metaphor of The Pattern on the Stone: a single local Boolean rule—next = state XOR (state << 1) (Rule 60)—generates an intricate Sierpiński fractal across generations!',
    },
    taskPrompt: {
      zh: '从 IN 读取初始 8 位种子 S 与演化代数 K。先输出第 0 代 S，再循环 K 次执行 Rule 60 演化 S = S XOR (S << 1) 并输出每一代的 8 位状态！',
      en: 'Read 8-bit seed S and steps K from IN. Output S, then repeat K times: S = S XOR (S << 1) and emit each generation to OUT!',
    },
    starterAssembly: `; Rule 60 谢尔宾斯基元胞自动机 (S = S XOR (S << 1))
  MOV IN, R4   ; 当前世代状态 S
  MOV IN, R5   ; 剩余演化代数 K
  MOV R4, OUT
evolve:
  ; TODO: 若 R5 == 0 停止；否则 R5--，计算 S = S XOR (S << 1) 并输出
  JMP evolve
done:
`,
    solutionAssembly: `  MOV IN, R4   ; R4 = S
  MOV IN, R5   ; R5 = K
  MOV R4, OUT  ; emit gen 0
evolve:
  MOV R5, R3
  JEQ done
  ; R5 = R5 - 1
  MOV R5, R1
  IMM 1
  MOV R0, R2
  SUB
  MOV R3, R5
  ; S_next = S XOR (S << 1)
  MOV R4, R1
  SHL          ; R3 = S << 1
  MOV R3, R2
  XOR          ; R3 = S XOR (S << 1)
  MOV R3, R4
  MOV R4, OUT
  JMP evolve
done:
`,
    objective: {
      kind: 'assembly_io',
      ioTests: [
        // Seed 1 (00000001) -> 1, 3, 5, 15, 17 (Sierpinski rows!)
        { inputs: [1, 4], expectedOutputs: [1, 3, 5, 15, 17] },
        // Seed 5 (00000101) -> 5, 15, 17, 51
        { inputs: [5, 3], expectedOutputs: [5, 15, 17, 51] },
        // Seed 128 (10000000) -> 128, 128, 128
        { inputs: [128, 2], expectedOutputs: [128, 128, 128] },
      ],
    },
    hints: [
      {
        title: { zh: '第 1 级：Rule 60 只需 4 条指令', en: 'Hint 1: Rule 60 in 4 Instructions' },
        body: {
          zh: '把 S 放入 R1，执行 SHL 得到 S<<1 在 R3；再 MOV R3, R2，执行 XOR 就瞬间算出 S XOR (S<<1)！',
          en: 'Put S in R1, run SHL (result in R3), MOV R3→R2, then XOR gives S XOR (S<<1)!',
        },
      },
      {
        title: { zh: '第 2 级：倒数 K 代', en: 'Hint 2: Count Down K' },
        body: {
          zh: '先输出初始种子 R4；每轮检测 R5==0 停机，否则 R5 减 1、更新 R4、输出 R4 并跳回 evolve。',
          en: 'Emit initial R4; loop while R5 > 0: decrement R5, update R4, emit R4.',
        },
      },
      {
        title: { zh: '第 3 级：加载示范代码', en: 'Hint 3: Load Reference' },
        body: {
          zh: '加载完整 Rule 60 谢尔宾斯基元胞自动机参考程序。',
          en: 'Load the complete Rule 60 Cellular Automaton solution.',
        },
      },
    ],
    benchmarkCost: 19,
    benchmarkMetric: 90,
  },
];
