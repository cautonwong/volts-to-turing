import { ChapterMeta, DistrictId, GameLevel } from '../sim/types';
import { EXPANSION_LEVELS } from './levelsExpansion';
import { EXPANSION_LEVELS_W2 } from './levelsExpansionWave2';
import { EXPANSION_LEVELS_W3 } from './levelsExpansionWave3';
import { EXPANSION_LEVELS_W4 } from './levelsExpansionWave4';
import { EXPANSION_LEVELS_W5 } from './levelsExpansionWave5';
import { CLASSIC_BOOKS_LEVELS_A } from './levelsClassicBooksA';
import { CLASSIC_BOOKS_LEVELS_B } from './levelsClassicBooksB';
import { ELECTRICITY_ALL_LEVELS } from './levelsElectricityAll';
import { MICRO_ORIGIN_LEVELS } from './levelsMicroOrigin';
import {
  ELECTRIC_DISTRICTS,
  ELECTRIC_KINGDOM_LEVELS,
} from './electricKingdomCatalog';
import { CHESTERTON_FENCE_LEVELS } from './firstPrinciples';

export const CHAPTERS: ChapterMeta[] = [
  {
    id: 0,
    title: { zh: '第零篇：原子、电子与电磁场', en: 'Chapter 0: Atoms, Electrons & EM Fields' },
    schoolStage: { zh: '微观起源 · 关于电的一切 · 8 关', en: 'Micro-Physics Origin · 8 Stages' },
    era: 'workbench',
    engine: 'micro',
    totalGddLevels: 8,
    storySceneId: 'ch0_intro',
    summary: {
      zh: '一切电现象的真正起点！深入原子核与电子壳层，亲手电离价电子、对比能带自由电子海、调制库仑静电场、观测电子逆流漂移、体验电生磁与磁生电、掺杂硅 PN 结并激发麦克斯韦电磁波！',
      en: 'The true origin of electricity! Ionize valence electrons, explore band gaps & the free-electron sea, tune Coulomb fields, watch electron drift, build solenoids & AC generators, dope PN junctions, and launch Maxwell waves!',
    },
  },
  {
    id: 1,
    title: { zh: '第一篇：电学启蒙篇', en: 'Chapter 1: Foundations of Electricity' },
    schoolStage: { zh: '初中物理 · 中考核心', en: 'Middle School Physics' },
    era: 'workbench',
    engine: 'analog',
    totalGddLevels: 12,
    storySceneId: 'ch1_intro',
    summary: {
      zh: '从第一盏钨丝灯泡出发，掌握回路、短路防护、串并联、双控开关、欧姆定律、等效电阻与电磁继电器。',
      en: 'Master complete loops, short-circuit protection, series/parallel wiring, SPDT switches, Ohm’s Law, equivalent resistance, and relays.',
    },
  },
  {
    id: 2,
    title: { zh: '第二篇：电路原理与半导体篇', en: 'Chapter 2: Circuit Theory & Semiconductors' },
    schoolStage: { zh: '高中物理 · 大学电路/模电', en: 'High School & Univ. Analog' },
    era: 'breadboard',
    engine: 'analog',
    totalGddLevels: 16,
    storySceneId: 'ch2_intro',
    summary: {
      zh: '掌握分压接法、RC 充放电示波器观测、二极管单向阀、机械继电器非门，并亲手用 4 个 MOSFET 搭出创世 CMOS NAND 门！',
      en: 'Build voltage dividers, inspect RC transients, wire diode valves & relay NOT gates, and craft a 4-MOSFET CMOS NAND gate.',
    },
  },
  {
    id: 3,
    title: { zh: '第三篇：基础逻辑门篇', en: 'Chapter 3: Basic Logic Gates' },
    schoolStage: { zh: '数字逻辑入门', en: 'Digital Logic Core' },
    era: 'pcb',
    engine: 'digital',
    totalGddLevels: 12,
    storySceneId: 'ch3_intro',
    summary: {
      zh: '完成数字抽象跃迁！仅用刚刚封装的万能与非门（NAND），逐一构建 NOT、AND、OR、NOR、XOR 与 XNOR。',
      en: 'After the Digital Abstraction Leap, construct NOT, AND, OR, NOR, XOR, and XNOR purely from your CMOS NAND gate.',
    },
  },
  {
    id: 4,
    title: { zh: '第四篇：二进制与算术篇', en: 'Chapter 4: Binary & Arithmetic' },
    schoolStage: { zh: '计算机组成基础', en: 'Binary Arithmetic' },
    era: 'pcb',
    engine: 'digital',
    totalGddLevels: 15,
    storySceneId: 'ch4_intro',
    summary: {
      zh: '赋予电路路由与数学能力：亲手造出 2:1 数据选择器、半加器、全加器与 2 位行波进位加法器！',
      en: 'Teach silicon to route and calculate: build a 2:1 MUX, Half Adder, Full Adder, and 2-Bit Ripple-Carry Adder.',
    },
  },
  {
    id: 5,
    title: { zh: '第五篇：时序逻辑与存储篇', en: 'Chapter 5: Sequential Logic & Memory' },
    schoolStage: { zh: '触发器与寄存器', en: 'Latches & Counters' },
    era: 'pcb',
    engine: 'digital',
    totalGddLevels: 11,
    storySceneId: 'ch5_intro',
    summary: {
      zh: '打破零延迟死循环，利用延迟线与选择器造出 1 位内存单元与程序计数器（PC）雏形——二进制翻转计数器。',
      en: 'Break combinational cycles using clock delay lines to forge 1-bit memory and a binary toggle counter.',
    },
  },
  {
    id: 6,
    title: { zh: '第六篇：ARC-8 CPU 硬件搭建篇', en: 'Chapter 6: ARC-8 CPU Hardware' },
    schoolStage: { zh: '处理器架构与数据通路', en: 'CPU Datapath & Control' },
    era: 'pcb',
    engine: 'digital',
    totalGddLevels: 14,
    storySceneId: 'ch6_intro',
    summary: {
      zh: '将所有模块合体！亲手接线组装 ARC-8 2-4 指令译码器与可编程 ALU 切片，点亮飞船主控处理器硬件。',
      en: 'Wire the core subsystems of your ARC-8 processor: the 2-to-4 Opcode Decoder and a Programmable ALU Slice.',
    },
  },
  {
    id: 7,
    title: { zh: '第七篇：ARC-8 汇编基础篇', en: 'Chapter 7: ARC-8 Assembly Basics' },
    schoolStage: { zh: '机器指令与分支循环', en: 'Assembly Fundamentals' },
    era: 'pcb',
    engine: 'assembly',
    totalGddLevels: 12,
    storySceneId: 'ch7_intro',
    summary: {
      zh: '在你从一节电池造出的 ARC-8 8 位计算机上编写汇编代码，掌握立即数运算、条件分支、位掩码与软件循环乘法！',
      en: 'Write your first assembly programs on ARC-8: immediate math, conditional branching, bitmasking, and loop multiplication!',
    },
  },
  {
    id: 8,
    title: { zh: '第八篇：ARC-8 经典算法篇', en: 'Chapter 8: Classic ARC-8 Algorithms' },
    schoolStage: { zh: '计算机经典算法', en: 'Classic CS Algorithms' },
    era: 'pcb',
    engine: 'assembly',
    totalGddLevels: 10,
    storySceneId: 'ch8_intro',
    summary: {
      zh: '用极简 6 寄存器征服计算机科学经典：比特计数 Popcount、软件除法、欧几里得 GCD、XOR 流加密与斐波那契星图！',
      en: 'Conquer classic algorithms with 6 registers: Popcount, Integer Division, Euclidean GCD, XOR Cipher, and Fibonacci!',
    },
  },
  {
    id: 9,
    title: { zh: '第九篇：数据结构与终极星际挑战', en: 'Chapter 9: Data Structures & Final Escape' },
    schoolStage: { zh: '数据流处理与自主寻路', en: 'Data Streams & Maze Robotics' },
    era: 'pcb',
    engine: 'assembly',
    totalGddLevels: 12,
    storySceneId: 'ch9_intro',
    summary: {
      zh: '攻克补码绝对值、取模周期、2^N 位权映射、流式最大值、双数升序排序，并编写汇编让维修机器人自主走出迷宫！',
      en: 'Master signed abs, modulo, 2^N bit masks, streaming max, 2-value sorting, and autonomous robot maze escape!',
    },
  },
  {
    id: 10,
    title: { zh: '第十篇：《编码》专篇 · Charles Petzold', en: 'Chapter 10: CODE (Charles Petzold)' },
    schoolStage: { zh: '《编码》硬核实操 · 8 关', en: 'CODE Masterbook · 8 Stages' },
    era: 'pcb',
    engine: 'digital',
    totalGddLevels: 8,
    storySceneId: 'ch10_intro',
    bookSource: 'code',
    summary: {
      zh: '致敬 Charles Petzold 经典《编码》：从长途电报中继站、Petzold 选猫布尔机、时钟振荡器、二进制补码、D 型触发器、RAM 写译码器、自动累加机到 ASCII 第 5 位电报转大写！',
      en: 'From Petzold’s CODE: Telegraph Relay Repeater, Cat-Selector Logic, Clock Oscillator, 2’s Complement, D-Latch, RAM Decoder, Automated Accumulator, and ASCII Bit-5 Case Converter!',
    },
  },
  {
    id: 11,
    title: { zh: '第十一篇：《Nand2Tetris》专篇 · Hack 全栈平台', en: 'Chapter 11: Nand2Tetris (Elements of Computing Systems)' },
    schoolStage: { zh: 'Nand2Tetris · 8 关', en: 'Nand2Tetris · 8 Stages' },
    era: 'pcb',
    engine: 'digital',
    totalGddLevels: 8,
    storySceneId: 'ch11_intro',
    bookSource: 'nand2tetris',
    summary: {
      zh: '复刻《The Elements of Computing Systems》全栈路径：Mux4Way、DMux4Way、Hack ALU (zx/nx/f/no)、三级优先 PC、C-指令跳转单元、栈虚拟机 VM 与 Mult/Fill 经典汇编！',
      en: 'Build the iconic Nand2Tetris stack: Mux4Way, DMux4Way, Hack ALU (zx/nx/f/no), Priority PC, C-Instruction Jump Unit, Stack VM, and Mult & Screen Fill!',
    },
  },
  {
    id: 12,
    title: { zh: '第十二篇：《But How Do It Know?》专篇 · Scott-CPU', en: 'Chapter 12: But How Do It Know? (Scott-CPU)' },
    schoolStage: { zh: 'CPU 与内存协同 · 7 关', en: 'CPU & RAM Synergy · 7 Stages' },
    era: 'pcb',
    engine: 'digital',
    totalGddLevels: 7,
    storySceneId: 'ch12_intro',
    bookSource: 'bhdi',
    summary: {
      zh: '顺着 J. Clark Scott 的电路逻辑看懂计算机“到底怎么知道该干嘛”：Set/Enable 存储位、MAR 2×2 矩阵寻址、共享总线与冲突告警、Bus 1 巧计、四拍步进器、控制部矩阵与取指执行微内核！',
      en: 'Follow J. Clark Scott’s crystal-clear CPU & RAM journey: Set/Enable R-Bit, MAR Matrix Grid, Shared Bus, Bus 1 Trick, 4-Phase Stepper, Control Matrix, and Fetch-Decode-Execute!',
    },
  },
  {
    id: 13,
    title: { zh: '第十三篇：《The Pattern on the Stone》专篇 · 逻辑与图灵', en: 'Chapter 13: The Pattern on the Stone (Hillis)' },
    schoolStage: { zh: '布尔 · 图灵机 · 涌现 · 7 关', en: 'Logic · Turing · Emergence · 7 Stages' },
    era: 'pcb',
    engine: 'digital',
    totalGddLevels: 7,
    storySceneId: 'ch13_intro',
    bookSource: 'pattern',
    summary: {
      zh: '复盘 W. Daniel Hillis《石头上的图案》核心抽象：积木井字棋布尔规则、汉明纠错码、1-0-1 有限状态机、并行超前进位、通用图灵机纸带加法、考拉兹停机边界与 Rule 60 谢尔宾斯基元胞自动机！',
      en: 'Master Hillis’s core abstractions: Tinkertoy Tic-Tac-Toe Logic, Hamming Parity, 1-0-1 FSM, Parallel Carry Lookahead, Turing Machine Tape Adder, Collatz Steps, and Rule-60 Cellular Automaton!',
    },
  },
  {
    id: 14,
    title: { zh: '第十四篇：关于电的一切 · 电磁全景篇', en: 'Chapter 14: Everything About Electricity' },
    schoolStage: { zh: '强电 · 电机 · 电力电子 · 8 关', en: 'EM · Power Grid · Motors · Power IC · 8 Stages' },
    era: 'breadboard',
    engine: 'analog',
    totalGddLevels: 8,
    storySceneId: 'ch14_intro',
    summary: {
      zh: '横跨“关于电的一切”四大工程体系：50Ω 传输线匹配、特高压直流输电减损、交流整流滤波、强弱电隔离继电器、H 桥防直通、三相无刷 BLDC 换向器、数字 PWM 斩波与微电网风光储智能调度！',
      en: 'Span all 4 pillars of electricity: 50Ω matching, HVDC line efficiency, AC rectifier filtering, galvanic isolation, H-bridge interlock, 3-phase BLDC commutation, digital PWM chopping, and smart microgrid EMS!',
    },
  },
];

// Reusable 9x7 Maze grid for Level 7-06 (0=floor, 1=wall, 2=exit)
export const MAZE_LEVEL_GRID: number[][] = [
  [1, 1, 1, 1, 1, 1, 1, 1, 1],
  [1, 0, 0, 0, 1, 0, 0, 2, 1],
  [1, 1, 1, 0, 1, 0, 1, 1, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 1, 1, 1, 1, 1, 0, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 1, 1, 1, 1, 1, 1, 1, 1],
];

export const LEVELS: GameLevel[] = [
  /* ======================= CHAPTER 0: MICRO-PHYSICS ORIGIN ======================= */
  ...MICRO_ORIGIN_LEVELS,

  /* ======================= CHAPTER 1: ANALOG WORKBENCH ======================= */
  {
    id: '1-01',
    code: '1-01',
    chapterId: 1,
    era: 'workbench',
    engine: 'analog',
    title: { zh: '点亮第一盏灯', en: 'Light the First Lamp' },
    subtitle: { zh: '完整闭合回路与开关控制', en: 'Complete Loop & Switch Control' },
    conceptTag: { zh: '闭合回路 · 电源/开关/用电器', en: 'Closed Circuit Loop' },
    storyBrief: {
      zh: '方舟号应急舱陷入黑暗。桌面上只有一节 6V 化学电池、一把闸刀开关和一盏钨丝小灯泡。',
      en: 'Ark emergency deck is dark. On the oak bench sit a 6V cell, a brass knife switch, and a tungsten lamp.',
    },
    taskPrompt: {
      zh: '用铜线连接电池、开关与灯泡形成闭合回路，然后点击合上开关点亮灯泡。',
      en: 'Wire the battery, switch, and bulb into a closed loop, then click the switch closed to light the bulb.',
    },
    allowedAnalog: ['battery', 'switch', 'bulb', 'resistor'],
    initialAnalog: {
      components: [
        { id: 'bat1', type: 'battery', x: 5, y: 6, voltage: 6, internalResistance: 0.1, locked: true, label: '6V' },
        { id: 'sw1', type: 'switch', x: 11, y: 3, closed: false, locked: true, label: 'S1' },
        { id: 'bulb1', type: 'bulb', x: 17, y: 6, resistance: 10, ratedCurrent: 0.5, maxCurrent: 1.0, locked: true, label: 'L1' },
      ],
      wires: [
        { id: 'w1', fromComp: 'bat1', fromPin: 0, toComp: 'sw1', toPin: 0 },
      ],
    },
    solutionAnalog: {
      components: [
        { id: 'bat1', type: 'battery', x: 5, y: 6, voltage: 6, internalResistance: 0.1, locked: true, label: '6V' },
        { id: 'sw1', type: 'switch', x: 11, y: 3, closed: true, locked: true, label: 'S1' },
        { id: 'bulb1', type: 'bulb', x: 17, y: 6, resistance: 10, ratedCurrent: 0.5, maxCurrent: 1.0, locked: true, label: 'L1' },
      ],
      wires: [
        { id: 'w1', fromComp: 'bat1', fromPin: 0, toComp: 'sw1', toPin: 0 },
        { id: 'w2', fromComp: 'sw1', fromPin: 1, toComp: 'bulb1', toPin: 0 },
        { id: 'w3', fromComp: 'bulb1', fromPin: 1, toComp: 'bat1', toPin: 1 },
      ],
    },
    objective: { kind: 'analog_bulb_lit', targetCount: 1 },
    hints: [
      {
        title: { zh: '第 1 级：思路启发', en: 'Hint 1: Core Idea' },
        body: {
          zh: '电流就像水流，必须从电池正极（+）出发，流过开关和灯泡，最后回到负极（-）才能形成回路。',
          en: 'Current flows in a full ring from battery (+) through the switch and bulb back to (-).',
        },
      },
      {
        title: { zh: '第 2 级：连线步骤', en: 'Hint 2: Wiring Steps' },
        body: {
          zh: '拖拽连线：S1 右侧引脚 → L1 左侧引脚；L1 右侧引脚 → 电池负极（-）。再单击开关 S1 闭合闸刀。',
          en: 'Connect S1 right pin → L1 left pin, then L1 right pin → Battery (-). Click S1 to close it.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Circuit' },
        body: {
          zh: '点击下方按钮加载完整参考接线，观察电子流动画和灯泡点亮状态。',
          en: 'Click below to load the complete reference circuit and observe live electron flow.',
        },
      },
    ],
    benchmarkCost: 3,
    benchmarkMetric: 36,
  },
  {
    id: '1-02',
    code: '1-02',
    chapterId: 1,
    era: 'workbench',
    engine: 'analog',
    title: { zh: '危险的捷径', en: 'Dangerous Shortcut' },
    subtitle: { zh: '排查电源短路故障', en: 'Diagnose & Fix a Short Circuit' },
    conceptTag: { zh: '电源短路 · 过载保护', en: 'Short Circuit & Overload' },
    storyBrief: {
      zh: '应急灯箱冒烟报警！一根误接的导线把电池正负极直接短接，电流飙升且灯泡完全不亮。',
      en: 'Smoke rises from the power bus! A stray wire bridges the battery terminals directly, starving the lamp.',
    },
    taskPrompt: {
      zh: '右键点击或选中删除导致短路的危险导线，让灯泡安全点亮且无短路告警。',
      en: 'Remove the short-circuiting wire (right-click wire or click with Delete tool) so the bulb lights safely.',
    },
    allowedAnalog: ['switch', 'bulb', 'resistor'],
    initialAnalog: {
      components: [
        { id: 'bat1', type: 'battery', x: 5, y: 6, voltage: 6, internalResistance: 0.2, locked: true, label: '6V' },
        { id: 'bulb1', type: 'bulb', x: 15, y: 6, resistance: 12, ratedCurrent: 0.45, maxCurrent: 1.0, locked: true, label: 'L1' },
      ],
      wires: [
        { id: 'w_short', fromComp: 'bat1', fromPin: 0, toComp: 'bat1', toPin: 1 },
        { id: 'w1', fromComp: 'bat1', fromPin: 0, toComp: 'bulb1', toPin: 0 },
        { id: 'w2', fromComp: 'bulb1', fromPin: 1, toComp: 'bat1', toPin: 1 },
      ],
    },
    solutionAnalog: {
      components: [
        { id: 'bat1', type: 'battery', x: 5, y: 6, voltage: 6, internalResistance: 0.2, locked: true, label: '6V' },
        { id: 'bulb1', type: 'bulb', x: 15, y: 6, resistance: 12, ratedCurrent: 0.45, maxCurrent: 1.0, locked: true, label: 'L1' },
      ],
      wires: [
        { id: 'w1', fromComp: 'bat1', fromPin: 0, toComp: 'bulb1', toPin: 0 },
        { id: 'w2', fromComp: 'bulb1', fromPin: 1, toComp: 'bat1', toPin: 1 },
      ],
    },
    objective: { kind: 'analog_no_short_lit', targetCount: 1 },
    hints: [
      {
        title: { zh: '第 1 级：思路启发', en: 'Hint 1: Core Idea' },
        body: {
          zh: '电流总是优先走电阻几乎为零的捷径。电池正负极被直接连在一起时，电流高达 30A 会烧毁电源。',
          en: 'Current rushes through zero-resistance shortcuts. Bridging (+) directly to (-) causes a 30A short.',
        },
      },
      {
        title: { zh: '第 2 级：排除方法', en: 'Hint 2: How to Fix' },
        body: {
          zh: '找到直接连接电池 (+) 和 (-) 的那根红色报警导线，右键单击即可剪断它。',
          en: 'Right-click the glowing overload wire directly connecting battery (+) to (-).',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Circuit' },
        body: {
          zh: '点击下方按钮直接移除故障短路导线。',
          en: 'Click below to remove the short circuit automatically.',
        },
      },
    ],
    benchmarkCost: 2,
    benchmarkMetric: 30,
  },
  EXPANSION_LEVELS['1-03'],
  EXPANSION_LEVELS['1-04'],
  {
    id: '1-05',
    code: '1-05',
    chapterId: 1,
    era: 'workbench',
    engine: 'analog',
    title: { zh: '走廊双控灯', en: 'Hallway Two-Way Lamp' },
    subtitle: { zh: '单刀双掷开关（逻辑 XOR 伏笔）', en: 'SPDT Switches (XOR Foreshadowing)' },
    conceptTag: { zh: 'SPDT 双控 · 逻辑异或雏形', en: 'SPDT Switching · XOR Seed' },
    storyBrief: {
      zh: '舰桥走廊两端都需要能独立开关同一盏照明灯——无论另一个开关处于什么位置，拨动任意开关都能翻转灯的亮灭。',
      en: 'Both ends of the ship corridor must independently toggle the same lamp—flipping either switch changes the light.',
    },
    taskPrompt: {
      zh: '用两把单刀双掷开关（SPDT）搭建双控照明：两开关同向时亮灯（或反向时亮灯），拨动任意一把都能切换亮灭！',
      en: 'Wire the two SPDT switches so flipping either switch always toggles the lamp between ON and OFF.',
    },
    allowedAnalog: ['spdt', 'bulb', 'battery'],
    initialAnalog: {
      components: [
        { id: 'bat1', type: 'battery', x: 4, y: 8, voltage: 6, internalResistance: 0.1, locked: true, label: '6V' },
        { id: 's1', type: 'spdt', x: 8, y: 4, position: 0, locked: true, label: 'SW-A' },
        { id: 's2', type: 'spdt', x: 15, y: 4, position: 0, rotation: 180, locked: true, label: 'SW-B' },
        { id: 'bulb1', type: 'bulb', x: 18, y: 8, resistance: 10, ratedCurrent: 0.5, maxCurrent: 1.0, locked: true, label: 'LAMP' },
      ],
      wires: [
        { id: 'w1', fromComp: 'bat1', fromPin: 0, toComp: 's1', toPin: 0 },
        { id: 'w4', fromComp: 's2', fromPin: 0, toComp: 'bulb1', toPin: 0 },
        { id: 'w5', fromComp: 'bulb1', fromPin: 1, toComp: 'bat1', toPin: 1 },
      ],
    },
    solutionAnalog: {
      components: [
        { id: 'bat1', type: 'battery', x: 4, y: 8, voltage: 6, internalResistance: 0.1, locked: true, label: '6V' },
        { id: 's1', type: 'spdt', x: 8, y: 4, position: 0, locked: true, label: 'SW-A' },
        { id: 's2', type: 'spdt', x: 15, y: 4, position: 0, rotation: 180, locked: true, label: 'SW-B' },
        { id: 'bulb1', type: 'bulb', x: 18, y: 8, resistance: 10, ratedCurrent: 0.5, maxCurrent: 1.0, locked: true, label: 'LAMP' },
      ],
      wires: [
        { id: 'w1', fromComp: 'bat1', fromPin: 0, toComp: 's1', toPin: 0 },
        { id: 'w2', fromComp: 's1', fromPin: 1, toComp: 's2', toPin: 2 },
        { id: 'w3', fromComp: 's1', fromPin: 2, toComp: 's2', toPin: 1 },
        { id: 'w4', fromComp: 's2', fromPin: 0, toComp: 'bulb1', toPin: 0 },
        { id: 'w5', fromComp: 'bulb1', fromPin: 1, toComp: 'bat1', toPin: 1 },
      ],
    },
    objective: { kind: 'analog_spdt_xor' },
    hints: [
      {
        title: { zh: '第 1 级：思路启发', en: 'Hint 1: Core Idea' },
        body: {
          zh: '两把 SPDT 开关之间需要两条“旅行线”（上路与下路）。当两开关选通同一条路时电路导通！',
          en: 'Connect two traveler wires between the two throw terminals of SW-A and SW-B.',
        },
      },
      {
        title: { zh: '第 2 级：原理图解', en: 'Hint 2: Exact Terminals' },
        body: {
          zh: '把 SW-A 的 T1 接到 SW-B 的上端子，把 SW-A 的 T2 接到 SW-B 的下端子。然后点击“验证测试”。',
          en: 'Wire SW-A upper throw to SW-B upper throw, and SW-A lower throw to SW-B lower throw.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Circuit' },
        body: {
          zh: '加载双控电路示范，点击任意一把开关体验真实走廊双控效果。',
          en: 'Load the reference two-way lighting circuit and flip either switch.',
        },
      },
    ],
    benchmarkCost: 4,
    benchmarkMetric: 36,
  },
  {
    id: '1-06',
    code: '1-06',
    chapterId: 1,
    era: 'workbench',
    engine: 'analog',
    title: { zh: '欧姆的法则', en: 'Ohm’s Law' },
    subtitle: { zh: '串联定值电阻限流保护', en: 'Current Limiting via I = U / R' },
    conceptTag: { zh: '欧姆定律 I = U / R', en: 'Ohm’s Law: I = V / R' },
    storyBrief: {
      zh: '主电源输出 12V，但精密信号灯电阻仅 10Ω，最大承受电流 0.8A（直连会飙到 1.2A 瞬间烧毁！）。',
      en: 'The 12V bus will push 1.2A through our 10Ω indicator lamp, blowing its 0.8A filament unless we limit current.',
    },
    taskPrompt: {
      zh: '在回路中串联一颗合适的电阻（点击电阻可调整阻值），使流过灯泡的电流稳定在 0.40A ～ 0.70A 之间。',
      en: 'Wire a resistor in series (select it to tune Ω) so lamp current stays safely between 0.40A and 0.70A.',
    },
    allowedAnalog: ['resistor', 'ammeter', 'voltmeter'],
    initialAnalog: {
      components: [
        { id: 'bat1', type: 'battery', x: 4, y: 6, voltage: 12, internalResistance: 0.1, locked: true, label: '12V' },
        { id: 'amm1', type: 'ammeter', x: 10, y: 3, locked: true, label: 'A' },
        { id: 'bulb1', type: 'bulb', x: 17, y: 6, resistance: 10, ratedCurrent: 0.55, maxCurrent: 0.8, locked: true, label: '10Ω' },
      ],
      wires: [
        { id: 'w1', fromComp: 'bat1', fromPin: 0, toComp: 'amm1', toPin: 0 },
        { id: 'w3', fromComp: 'bulb1', fromPin: 1, toComp: 'bat1', toPin: 1 },
      ],
    },
    solutionAnalog: {
      components: [
        { id: 'bat1', type: 'battery', x: 4, y: 6, voltage: 12, internalResistance: 0.1, locked: true, label: '12V' },
        { id: 'amm1', type: 'ammeter', x: 10, y: 3, locked: true, label: 'A' },
        { id: 'r1', type: 'resistor', x: 14, y: 3, resistance: 12, label: '12Ω' },
        { id: 'bulb1', type: 'bulb', x: 17, y: 6, resistance: 10, ratedCurrent: 0.55, maxCurrent: 0.8, locked: true, label: '10Ω' },
      ],
      wires: [
        { id: 'w1', fromComp: 'bat1', fromPin: 0, toComp: 'amm1', toPin: 0 },
        { id: 'w2', fromComp: 'amm1', fromPin: 1, toComp: 'r1', toPin: 0 },
        { id: 'w2b', fromComp: 'r1', fromPin: 1, toComp: 'bulb1', toPin: 0 },
        { id: 'w3', fromComp: 'bulb1', fromPin: 1, toComp: 'bat1', toPin: 1 },
      ],
    },
    objective: { kind: 'analog_ohm_safe', targetMin: 0.4, targetMax: 0.7 },
    hints: [
      {
        title: { zh: '第 1 级：欧姆定律公式', en: 'Hint 1: Ohm’s Law' },
        body: {
          zh: '由 I = U / R总 得：要让 I ≈ 0.55A，总电阻需约 12V / 0.55A ≈ 22Ω。灯泡本身 10Ω，需再串联约 10Ω～15Ω 电阻。',
          en: 'R_total = 12V / 0.55A ≈ 22Ω. Since the lamp is 10Ω, add a 10Ω–15Ω resistor in series.',
        },
      },
      {
        title: { zh: '第 2 级：放置与调节', en: 'Hint 2: Place & Tune' },
        body: {
          zh: '从底部工具栏放置一颗“电阻”，串联在电流表 A 和灯泡之间，点击电阻可在右侧面板修改阻值。',
          en: 'Place a Resistor between Ammeter A and the Bulb, then click it to tune its resistance to 12Ω.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Circuit' },
        body: {
          zh: '加载 12Ω 串联限流方案，观察电流表精准稳定在 0.54A。',
          en: 'Load the 12Ω current-limiting reference circuit (0.54A).',
        },
      },
    ],
    benchmarkCost: 4,
    benchmarkMetric: 54,
  },
  EXPANSION_LEVELS['1-07'],
  {
    id: '1-08',
    code: '1-08',
    chapterId: 1,
    era: 'workbench',
    engine: 'analog',
    title: { zh: '调光台灯', en: 'Dimmer Desk Lamp' },
    subtitle: { zh: '滑动变阻器（一上一下限流接法）', en: 'Rheostat Current Regulation' },
    conceptTag: { zh: '滑动变阻器 · 连续调压调流', en: 'Variable Rheostat' },
    storyBrief: {
      zh: '实验室需要可无级调光的台灯。滑动变阻器有 3 个接线柱，接对“一上一下”才能调节接入电阻。',
      en: 'We need a stepless dimmer lamp. Wire one end terminal and the wiper (W) of the rheostat to vary resistance.',
    },
    taskPrompt: {
      zh: '将滑动变阻器以“一上一下”（A 端和滑片 W 端）串联进回路，并拖动滑片将灯泡功率调至 1.8W ～ 2.8W。',
      en: 'Wire terminals A and W of the rheostat in series, then drag its slider to set lamp power between 1.8W and 2.8W.',
    },
    allowedAnalog: ['rheostat', 'ammeter', 'voltmeter'],
    initialAnalog: {
      components: [
        { id: 'bat1', type: 'battery', x: 4, y: 6, voltage: 12, internalResistance: 0.1, locked: true, label: '12V' },
        { id: 'rh1', type: 'rheostat', x: 11, y: 4, maxResistance: 30, slider: 0.85, locked: true, label: '30Ω' },
        { id: 'bulb1', type: 'bulb', x: 18, y: 6, resistance: 10, ratedCurrent: 0.5, maxCurrent: 0.9, locked: true, label: '10Ω' },
      ],
      wires: [
        { id: 'w1', fromComp: 'bat1', fromPin: 0, toComp: 'rh1', toPin: 0 },
        { id: 'w3', fromComp: 'bulb1', fromPin: 1, toComp: 'bat1', toPin: 1 },
      ],
    },
    solutionAnalog: {
      components: [
        { id: 'bat1', type: 'battery', x: 4, y: 6, voltage: 12, internalResistance: 0.1, locked: true, label: '12V' },
        { id: 'rh1', type: 'rheostat', x: 11, y: 4, maxResistance: 30, slider: 0.5, locked: true, label: '30Ω' },
        { id: 'bulb1', type: 'bulb', x: 18, y: 6, resistance: 10, ratedCurrent: 0.5, maxCurrent: 0.9, locked: true, label: '10Ω' },
      ],
      wires: [
        { id: 'w1', fromComp: 'bat1', fromPin: 0, toComp: 'rh1', toPin: 0 },
        { id: 'w2', fromComp: 'rh1', fromPin: 1, toComp: 'bulb1', toPin: 0 },
        { id: 'w3', fromComp: 'bulb1', fromPin: 1, toComp: 'bat1', toPin: 1 },
      ],
    },
    objective: { kind: 'analog_rheostat_target', targetMin: 1.8, targetMax: 2.8 },
    hints: [
      {
        title: { zh: '第 1 级：一上一下原则', en: 'Hint 1: Wiper Terminal' },
        body: {
          zh: '只接 A 和 B 两个下端子会变成定值电阻！必须把上方滑片 W 端子连接到灯泡。',
          en: 'Connecting A to B gives fixed resistance. Wire the top Wiper (W) pin to the bulb!',
        },
      },
      {
        title: { zh: '第 2 级：目标功率计算', en: 'Hint 2: Target Power Math' },
        body: {
          zh: '灯泡 10Ω，当电流约 0.48A 时功率 P = I²R ≈ 2.3W。点击滑动变阻器，把滑片调到 50% 左右即可。',
          en: 'At ~0.48A, P = I²R ≈ 2.3W. Select the rheostat and set the slider near 50%.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Circuit' },
        body: {
          zh: '加载接好滑片并调至 50% 的参考电路。',
          en: 'Load the wired rheostat reference circuit set to 50%.',
        },
      },
    ],
    benchmarkCost: 3,
    benchmarkMetric: 23,
  },
  EXPANSION_LEVELS_W2['1-09'],
  EXPANSION_LEVELS_W2['1-10'],
  EXPANSION_LEVELS_W2['1-11'],
  {
    id: '1-12',
    code: '1-12',
    chapterId: 1,
    era: 'workbench',
    engine: 'analog',
    title: { zh: '远程高压控制', en: 'Remote Relay Control' },
    subtitle: { zh: '电磁继电器——弱电控强电（自动控制之门）', en: 'Electromagnetic Relay — Low-Voltage Control' },
    conceptTag: { zh: '电磁继电器 · 电流磁效应', en: 'Electromagnetic Relay' },
    storyBrief: {
      zh: '主动力舱高压灯需要 18V 驱动，控制室只有安全的 3V 弱电开关。用电磁继电器实现“以小控大”！',
      en: 'Control an 18V high-power lamp safely using a 3V control loop and an electromagnetic relay.',
    },
    taskPrompt: {
      zh: '用 3V 控制回路驱动继电器线圈（C+/C-），并用继电器触点（S1/S2）控制右侧 18V 高压灯泡亮灭。',
      en: 'Wire the 3V switch loop to relay coil (C+/C-), and wire the 18V lamp loop through contacts (S1/S2).',
    },
    allowedAnalog: ['switch', 'resistor'],
    initialAnalog: {
      components: [
        { id: 'bat_low', type: 'battery', x: 4, y: 9, voltage: 3, internalResistance: 0.1, locked: true, label: '3V 弱电' },
        { id: 'sw1', type: 'switch', x: 4, y: 5, closed: true, locked: true, label: 'CTRL' },
        { id: 'rel1', type: 'relay', x: 11, y: 6, thresholdCurrent: 0.05, locked: true, label: 'RELAY' },
        { id: 'bat_hi', type: 'battery', x: 18, y: 9, voltage: 18, internalResistance: 0.2, locked: true, label: '18V 强电' },
        { id: 'bulb1', type: 'bulb', x: 18, y: 4, resistance: 30, ratedCurrent: 0.55, maxCurrent: 1.0, locked: true, label: '18V LAMP' },
      ],
      wires: [
        { id: 'w1', fromComp: 'bat_low', fromPin: 0, toComp: 'sw1', toPin: 0 },
        { id: 'w5', fromComp: 'bat_hi', fromPin: 1, toComp: 'bulb1', toPin: 1 },
      ],
    },
    solutionAnalog: {
      components: [
        { id: 'bat_low', type: 'battery', x: 4, y: 9, voltage: 3, internalResistance: 0.1, locked: true, label: '3V 弱电' },
        { id: 'sw1', type: 'switch', x: 4, y: 5, closed: true, locked: true, label: 'CTRL' },
        { id: 'rel1', type: 'relay', x: 11, y: 6, thresholdCurrent: 0.05, locked: true, label: 'RELAY' },
        { id: 'bat_hi', type: 'battery', x: 18, y: 9, voltage: 18, internalResistance: 0.2, locked: true, label: '18V 强电' },
        { id: 'bulb1', type: 'bulb', x: 18, y: 4, resistance: 30, ratedCurrent: 0.55, maxCurrent: 1.0, locked: true, label: '18V LAMP' },
      ],
      wires: [
        { id: 'w1', fromComp: 'bat_low', fromPin: 0, toComp: 'sw1', toPin: 0 },
        { id: 'w2', fromComp: 'sw1', fromPin: 1, toComp: 'rel1', toPin: 0 },
        { id: 'w3', fromComp: 'rel1', fromPin: 1, toComp: 'bat_low', toPin: 1 },
        { id: 'w4', fromComp: 'bat_hi', fromPin: 0, toComp: 'rel1', toPin: 2 },
        { id: 'w6', fromComp: 'rel1', fromPin: 3, toComp: 'bulb1', toPin: 0 },
        { id: 'w5', fromComp: 'bat_hi', fromPin: 1, toComp: 'bulb1', toPin: 1 },
      ],
    },
    objective: { kind: 'analog_relay_control' },
    hints: [
      {
        title: { zh: '第 1 级：隔离双回路', en: 'Hint 1: Two Isolated Loops' },
        body: {
          zh: '继电器下方（C+/C-）是电磁线圈，上方（S1/S2）是受磁力吸合的机械触点，两边电路彼此电气隔离！',
          en: 'Bottom pins (C+/C-) energize the electromagnet; top pins (S1/S2) snap shut to switch the 18V load.',
        },
      },
      {
        title: { zh: '第 2 级：接线对照', en: 'Hint 2: Pin Connections' },
        body: {
          zh: '弱电：CTRL → C+，C- → 3V(-)；强电：18V(+) → S1，S2 → 灯泡左端。',
          en: 'Low side: CTRL → C+, C- → 3V(-). High side: 18V(+) → S1, S2 → Lamp left.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Circuit' },
        body: {
          zh: '加载完整继电器控制电路，合上/断开 CTRL 开关即可听到清脆的继电器吸合声！',
          en: 'Load the complete relay control circuit and toggle CTRL to hear it click!',
        },
      },
    ],
    benchmarkCost: 5,
    benchmarkMetric: 11,
  },

  /* ======================= CHAPTER 2: BREADBOARD & SEMICONDUCTORS ======================= */
  {
    id: '2-01',
    code: '2-01',
    chapterId: 2,
    era: 'breadboard',
    engine: 'analog',
    title: { zh: '精准分压器', en: 'Precision Voltage Divider' },
    subtitle: { zh: '滑变分压式接法（高考物理核心）', en: 'Potentiometer Voltage Divider' },
    conceptTag: { zh: '分压式接法 · 0V～12V 连续可调', en: 'Voltage Divider · 0–12V Sweep' },
    storyBrief: {
      zh: '进入面包板与电子实验时代！限流接法无法把电压降到接近 0V，现在必须把滑动变阻器接成三端分压器。',
      en: 'Welcome to the breadboard lab! Wire all three terminals of the potentiometer to output a precise 3.0V reference from 12V.',
    },
    taskPrompt: {
      zh: '把滑变 A 端接 12V、B 端接 GND、滑片 W 接输出探针 OUT，并调节滑片让 OUT 电压精准落在 2.7V ～ 3.3V！',
      en: 'Connect A to 12V, B to GND, and Wiper W to OUT, then tune the slider so OUT reads 2.7V–3.3V.',
    },
    allowedAnalog: ['rheostat', 'voltmeter', 'resistor', 'gnd'],
    initialAnalog: {
      components: [
        { id: 'bat1', type: 'battery', x: 4, y: 6, voltage: 12, internalResistance: 0, locked: true, label: '12V' },
        { id: 'gnd1', type: 'gnd', x: 4, y: 10, locked: true, label: 'GND' },
        { id: 'rh1', type: 'rheostat', x: 11, y: 6, maxResistance: 100, slider: 0.5, locked: true, label: '100Ω POT' },
        { id: 'out1', type: 'probe_out', x: 18, y: 4, locked: true, label: 'OUT' },
      ],
      wires: [
        { id: 'w_gnd', fromComp: 'bat1', fromPin: 1, toComp: 'gnd1', toPin: 0 },
        { id: 'w1', fromComp: 'bat1', fromPin: 0, toComp: 'rh1', toPin: 0 },
      ],
    },
    solutionAnalog: {
      components: [
        { id: 'bat1', type: 'battery', x: 4, y: 6, voltage: 12, internalResistance: 0, locked: true, label: '12V' },
        { id: 'gnd1', type: 'gnd', x: 4, y: 10, locked: true, label: 'GND' },
        { id: 'rh1', type: 'rheostat', x: 11, y: 6, maxResistance: 100, slider: 0.75, locked: true, label: '100Ω POT' },
        { id: 'out1', type: 'probe_out', x: 18, y: 4, locked: true, label: 'OUT' },
      ],
      wires: [
        { id: 'w_gnd', fromComp: 'bat1', fromPin: 1, toComp: 'gnd1', toPin: 0 },
        { id: 'w1', fromComp: 'bat1', fromPin: 0, toComp: 'rh1', toPin: 0 },
        { id: 'w2', fromComp: 'rh1', fromPin: 2, toComp: 'gnd1', toPin: 0 },
        { id: 'w3', fromComp: 'rh1', fromPin: 1, toComp: 'out1', toPin: 0 },
      ],
    },
    objective: { kind: 'analog_voltage_divider', targetMin: 2.7, targetMax: 3.3 },
    hints: [
      {
        title: { zh: '第 1 级：分压公式', en: 'Hint 1: Divider Formula' },
        body: {
          zh: 'V_out = V_in × (R_WB / R_AB)。把 B 端接地后，滑片越靠近 B 端，输出电压越接近 0V。',
          en: 'V_out = V_in × (R_WB / R_total). Connect B to GND and W to OUT.',
        },
      },
      {
        title: { zh: '第 2 级：目标位置', en: 'Hint 2: Target Position' },
        body: {
          zh: '从 12V 分出 3V 需要滑片位于 75%（距 A 端 75%，距 B 端 25%）。',
          en: 'To get 3.0V from 12V, set the rheostat slider to 75%.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Circuit' },
        body: {
          zh: '加载 3.00V 精准分压器参考电路，在万用表与示波器上查看读数。',
          en: 'Load the 3.00V precision divider circuit.',
        },
      },
    ],
    benchmarkCost: 4,
    benchmarkMetric: 30,
  },
  EXPANSION_LEVELS_W2['2-02'],
  EXPANSION_LEVELS_W4['2-03'],
  EXPANSION_LEVELS_W3['2-04'],
  EXPANSION_LEVELS_W2['2-05'],
  EXPANSION_LEVELS_W3['2-06'],
  {
    id: '2-07',
    code: '2-07',
    chapterId: 2,
    era: 'breadboard',
    engine: 'analog',
    title: { zh: '蓄水池的延时', en: 'RC Transient Delay' },
    subtitle: { zh: '电容器充放电曲线（示波器实时观测）', en: 'Capacitor Charging Curve (Live Scope)' },
    conceptTag: { zh: 'RC 暂态 · τ = RC', en: 'RC Time Constant · τ = RC' },
    storyBrief: {
      zh: '电容器就像微型电荷蓄水池，能平滑电压突变并产生延时。合上开关时，在右侧示波器观察经典的指数充电曲线！',
      en: 'Capacitors store charge like reservoirs. Wire an RC charging network and watch the live exponential curve on the oscilloscope.',
    },
    taskPrompt: {
      zh: '将电阻（100Ω）与电容（5mF）串联接在 5V 电源与地之间，并把探针 OUT 接到电阻与电容中间节点，闭合开关充电超过 3.5V。',
      en: 'Wire 5V → Switch → Resistor → Capacitor → GND, tap OUT between R and C, and close the switch to charge past 3.5V.',
    },
    allowedAnalog: ['resistor', 'capacitor', 'switch', 'gnd'],
    initialAnalog: {
      components: [
        { id: 'bat1', type: 'battery', x: 4, y: 6, voltage: 5, internalResistance: 0, locked: true, label: '5V' },
        { id: 'gnd1', type: 'gnd', x: 4, y: 10, locked: true, label: 'GND' },
        { id: 'sw1', type: 'switch', x: 8, y: 4, closed: false, locked: true, label: 'CHARGE' },
        { id: 'r1', type: 'resistor', x: 12, y: 4, resistance: 100, locked: true, label: '100Ω' },
        { id: 'c1', type: 'capacitor', x: 16, y: 7, capacitance: 0.005, rotation: 90, locked: true, label: '5mF' },
        { id: 'out1', type: 'probe_out', x: 19, y: 4, locked: true, label: 'OUT' },
      ],
      wires: [
        { id: 'w0', fromComp: 'bat1', fromPin: 1, toComp: 'gnd1', toPin: 0 },
        { id: 'w1', fromComp: 'bat1', fromPin: 0, toComp: 'sw1', toPin: 0 },
        { id: 'w2', fromComp: 'sw1', fromPin: 1, toComp: 'r1', toPin: 0 },
      ],
    },
    solutionAnalog: {
      components: [
        { id: 'bat1', type: 'battery', x: 4, y: 6, voltage: 5, internalResistance: 0, locked: true, label: '5V' },
        { id: 'gnd1', type: 'gnd', x: 4, y: 10, locked: true, label: 'GND' },
        { id: 'sw1', type: 'switch', x: 8, y: 4, closed: true, locked: true, label: 'CHARGE' },
        { id: 'r1', type: 'resistor', x: 12, y: 4, resistance: 100, locked: true, label: '100Ω' },
        { id: 'c1', type: 'capacitor', x: 16, y: 7, capacitance: 0.005, rotation: 90, locked: true, label: '5mF' },
        { id: 'out1', type: 'probe_out', x: 19, y: 4, locked: true, label: 'OUT' },
      ],
      wires: [
        { id: 'w0', fromComp: 'bat1', fromPin: 1, toComp: 'gnd1', toPin: 0 },
        { id: 'w1', fromComp: 'bat1', fromPin: 0, toComp: 'sw1', toPin: 0 },
        { id: 'w2', fromComp: 'sw1', fromPin: 1, toComp: 'r1', toPin: 0 },
        { id: 'w3', fromComp: 'r1', fromPin: 1, toComp: 'c1', toPin: 0 },
        { id: 'w4', fromComp: 'c1', fromPin: 1, toComp: 'gnd1', toPin: 0 },
        { id: 'w5', fromComp: 'r1', fromPin: 1, toComp: 'out1', toPin: 0 },
      ],
    },
    objective: { kind: 'analog_rc_delay', targetMin: 3.5 },
    hints: [
      {
        title: { zh: '第 1 级：RC 串联充电', en: 'Hint 1: RC Charging Path' },
        body: {
          zh: '时间常数 τ = R × C = 100Ω × 0.005F = 0.5 秒。约 1 秒后电容电压就会充至 4.3V 以上。',
          en: 'Time constant τ = 100Ω × 5mF = 0.5s. Connect R right pin to C top pin, and C bottom pin to GND.',
        },
      },
      {
        title: { zh: '第 2 级：示波器监测', en: 'Hint 2: Tap the Node' },
        body: {
          zh: '把 OUT 探针接到电阻右端（即电容上端），再单击 CHARGE 开关合上，观看绿色示波器曲线平滑爬升！',
          en: 'Wire OUT to the R-C junction, then click CHARGE to close the switch and watch the oscilloscope trace rise.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Circuit' },
        body: {
          zh: '加载完整 RC 充放电实验回路。',
          en: 'Load the wired RC transient reference circuit.',
        },
      },
    ],
    benchmarkCost: 6,
    benchmarkMetric: 50,
  },
  EXPANSION_LEVELS_W3['2-08'],
  EXPANSION_LEVELS_W4['2-09'],
  EXPANSION_LEVELS['2-10'],
  EXPANSION_LEVELS_W2['2-11'],
  EXPANSION_LEVELS_W3['2-12'],
  EXPANSION_LEVELS_W2['2-13'],
  EXPANSION_LEVELS['2-14'],
  {
    id: '2-15',
    code: '2-15',
    chapterId: 2,
    era: 'breadboard',
    engine: 'analog',
    title: { zh: '互补的完美', en: 'Complementary Perfection' },
    subtitle: { zh: '手搓 2 管 CMOS 非门（反相器）', en: 'Build a 2-Transistor CMOS Inverter' },
    conceptTag: { zh: 'PMOS + NMOS · 零静态功耗', en: 'CMOS NOT · Zero Static Power' },
    storyBrief: {
      zh: '机械继电器笨重耗电，硅基 MOSFET 晶体管彻底改变了人类文明！上方 PMOS 低电平导通，下方 NMOS 高电平导通。',
      en: 'Silicon MOSFETs replace clunky relays. Combine one top PMOS (pull-up on 0V) and one bottom NMOS (pull-down on 5V).',
    },
    taskPrompt: {
      zh: '连接 1 个 PMOS（接 +5V）和 1 个 NMOS（接 GND），栅极 G 共接输入 A，中间节点接输出 OUT：实现 0V→5V、5V→0V！',
      en: 'Wire PMOS to +5V, NMOS to GND, tie both Gates to Input A, and tap the middle junction to OUT.',
    },
    allowedAnalog: ['pmos', 'nmos', 'gnd'],
    initialAnalog: {
      components: [
        { id: 'vdd', type: 'battery', x: 4, y: 6, voltage: 5, internalResistance: 0, locked: true, label: '+5V' },
        { id: 'gnd1', type: 'gnd', x: 4, y: 10, locked: true, label: 'GND' },
        { id: 'inA', type: 'probe_in', x: 7, y: 6, voltage: 0, locked: true, label: 'A' },
        { id: 'p1', type: 'pmos', x: 13, y: 4, locked: true, label: 'PMOS' },
        { id: 'n1', type: 'nmos', x: 13, y: 8, locked: true, label: 'NMOS' },
        { id: 'out1', type: 'probe_out', x: 19, y: 6, locked: true, label: 'OUT' },
      ],
      wires: [
        { id: 'w0', fromComp: 'vdd', fromPin: 1, toComp: 'gnd1', toPin: 0 },
        { id: 'w1', fromComp: 'vdd', fromPin: 0, toComp: 'p1', toPin: 1 },
        { id: 'w2', fromComp: 'n1', fromPin: 2, toComp: 'gnd1', toPin: 0 },
      ],
    },
    solutionAnalog: {
      components: [
        { id: 'vdd', type: 'battery', x: 4, y: 6, voltage: 5, internalResistance: 0, locked: true, label: '+5V' },
        { id: 'gnd1', type: 'gnd', x: 4, y: 10, locked: true, label: 'GND' },
        { id: 'inA', type: 'probe_in', x: 7, y: 6, voltage: 0, locked: true, label: 'A' },
        { id: 'p1', type: 'pmos', x: 13, y: 4, locked: true, label: 'PMOS' },
        { id: 'n1', type: 'nmos', x: 13, y: 8, locked: true, label: 'NMOS' },
        { id: 'out1', type: 'probe_out', x: 19, y: 6, locked: true, label: 'OUT' },
      ],
      wires: [
        { id: 'w0', fromComp: 'vdd', fromPin: 1, toComp: 'gnd1', toPin: 0 },
        { id: 'w1', fromComp: 'vdd', fromPin: 0, toComp: 'p1', toPin: 1 },
        { id: 'w2', fromComp: 'n1', fromPin: 2, toComp: 'gnd1', toPin: 0 },
        { id: 'w3', fromComp: 'inA', fromPin: 0, toComp: 'p1', toPin: 0 },
        { id: 'w4', fromComp: 'inA', fromPin: 0, toComp: 'n1', toPin: 0 },
        { id: 'w5', fromComp: 'p1', fromPin: 2, toComp: 'n1', toPin: 1 },
        { id: 'w6', fromComp: 'p1', fromPin: 2, toComp: 'out1', toPin: 0 },
      ],
    },
    objective: { kind: 'analog_cmos_not' },
    hints: [
      {
        title: { zh: '第 1 级：互补导通原理', en: 'Hint 1: Pull-Up & Pull-Down' },
        body: {
          zh: '输入 A=0V 时 PMOS 导通把 OUT 拉到 +5V；输入 A=5V 时 NMOS 导通把 OUT 拉到 0V，上下永远不同时导通！',
          en: 'When A=0V, PMOS pulls OUT to 5V; when A=5V, NMOS pulls OUT to 0V with zero short-circuit current.',
        },
      },
      {
        title: { zh: '第 2 级：4 根关键导线', en: 'Hint 2: 4 Missing Wires' },
        body: {
          zh: 'A → PMOS(G)，A → NMOS(G)，PMOS(D) → NMOS(D)，PMOS(D) → OUT。完成后点击“运行验证”。',
          en: 'Connect A→PMOS(G), A→NMOS(G), PMOS(D)→NMOS(D), and PMOS(D)→OUT.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Circuit' },
        body: {
          zh: '加载标准 2 管 CMOS 反相器，点击探针 A 切换 0V / 5V 观察零静态功耗反转！',
          en: 'Load the standard 2-transistor CMOS inverter.',
        },
      },
    ],
    benchmarkCost: 2,
    benchmarkMetric: 0,
  },
  {
    id: '2-16',
    code: '2-16',
    chapterId: 2,
    era: 'breadboard',
    engine: 'analog',
    isBoss: true,
    triggersAbstractionLeap: true,
    title: { zh: '创世之门：CMOS 与非门', en: 'Genesis Gate: CMOS NAND' },
    subtitle: { zh: '第二篇大 Boss · 解锁数字计算机纪元！', en: 'Chapter 2 Boss · Unlock the Digital Era!' },
    conceptTag: { zh: '4 管 CMOS NAND · 数字抽象跃迁', en: '4-MOSFET NAND · Abstraction Leap' },
    storyBrief: {
      zh: '历史性时刻！用 2 个并联 PMOS（上拉网络）与 2 个串联 NMOS（下拉网络）亲手铸造数字世界的万能基石——与非门（NAND）！',
      en: 'The milestone of silicon history! Wire 2 parallel PMOS (pull-up) and 2 series NMOS (pull-down) to forge the universal NAND gate.',
    },
    taskPrompt: {
      zh: '完成 4 管 CMOS NAND 接线（仅当 A=5V 且 B=5V 时输出 0V，其余全为 5V），验证通过即触发【数字抽象跃迁】！',
      en: 'Complete the 4-MOSFET CMOS NAND circuit (OUT = 0V only when A=5V & B=5V) to trigger the Digital Abstraction Leap!',
    },
    allowedAnalog: ['pmos', 'nmos', 'gnd'],
    initialAnalog: {
      components: [
        { id: 'vdd', type: 'battery', x: 3, y: 6, voltage: 5, internalResistance: 0, locked: true, label: '+5V' },
        { id: 'gnd1', type: 'gnd', x: 3, y: 11, locked: true, label: 'GND' },
        { id: 'inA', type: 'probe_in', x: 6, y: 4, voltage: 5, locked: true, label: 'A' },
        { id: 'inB', type: 'probe_in', x: 6, y: 9, voltage: 5, locked: true, label: 'B' },
        { id: 'pA', type: 'pmos', x: 11, y: 3, locked: true, label: 'PMOS-A' },
        { id: 'pB', type: 'pmos', x: 16, y: 3, locked: true, label: 'PMOS-B' },
        { id: 'nA', type: 'nmos', x: 13, y: 7, locked: true, label: 'NMOS-A' },
        { id: 'nB', type: 'nmos', x: 13, y: 11, locked: true, label: 'NMOS-B' },
        { id: 'out1', type: 'probe_out', x: 20, y: 6, locked: true, label: 'OUT' },
      ],
      wires: [
        { id: 'w0', fromComp: 'vdd', fromPin: 1, toComp: 'gnd1', toPin: 0 },
        { id: 'w1', fromComp: 'vdd', fromPin: 0, toComp: 'pA', toPin: 1 },
        { id: 'w2', fromComp: 'vdd', fromPin: 0, toComp: 'pB', toPin: 1 },
        { id: 'w3', fromComp: 'nB', fromPin: 2, toComp: 'gnd1', toPin: 0 },
        { id: 'w4', fromComp: 'inA', fromPin: 0, toComp: 'pA', toPin: 0 },
        { id: 'w5', fromComp: 'inA', fromPin: 0, toComp: 'nA', toPin: 0 },
        { id: 'w6', fromComp: 'inB', fromPin: 0, toComp: 'pB', toPin: 0 },
        { id: 'w7', fromComp: 'inB', fromPin: 0, toComp: 'nB', toPin: 0 },
      ],
    },
    solutionAnalog: {
      components: [
        { id: 'vdd', type: 'battery', x: 3, y: 6, voltage: 5, internalResistance: 0, locked: true, label: '+5V' },
        { id: 'gnd1', type: 'gnd', x: 3, y: 11, locked: true, label: 'GND' },
        { id: 'inA', type: 'probe_in', x: 6, y: 4, voltage: 5, locked: true, label: 'A' },
        { id: 'inB', type: 'probe_in', x: 6, y: 9, voltage: 5, locked: true, label: 'B' },
        { id: 'pA', type: 'pmos', x: 11, y: 3, locked: true, label: 'PMOS-A' },
        { id: 'pB', type: 'pmos', x: 16, y: 3, locked: true, label: 'PMOS-B' },
        { id: 'nA', type: 'nmos', x: 13, y: 7, locked: true, label: 'NMOS-A' },
        { id: 'nB', type: 'nmos', x: 13, y: 11, locked: true, label: 'NMOS-B' },
        { id: 'out1', type: 'probe_out', x: 20, y: 6, locked: true, label: 'OUT' },
      ],
      wires: [
        { id: 'w0', fromComp: 'vdd', fromPin: 1, toComp: 'gnd1', toPin: 0 },
        { id: 'w1', fromComp: 'vdd', fromPin: 0, toComp: 'pA', toPin: 1 },
        { id: 'w2', fromComp: 'vdd', fromPin: 0, toComp: 'pB', toPin: 1 },
        { id: 'w3', fromComp: 'nB', fromPin: 2, toComp: 'gnd1', toPin: 0 },
        { id: 'w4', fromComp: 'inA', fromPin: 0, toComp: 'pA', toPin: 0 },
        { id: 'w5', fromComp: 'inA', fromPin: 0, toComp: 'nA', toPin: 0 },
        { id: 'w6', fromComp: 'inB', fromPin: 0, toComp: 'pB', toPin: 0 },
        { id: 'w7', fromComp: 'inB', fromPin: 0, toComp: 'nB', toPin: 0 },
        // Parallel PMOS drains join at output
        { id: 'w8', fromComp: 'pA', fromPin: 2, toComp: 'nA', toPin: 1 },
        { id: 'w9', fromComp: 'pB', fromPin: 2, toComp: 'nA', toPin: 1 },
        // Series NMOS link
        { id: 'w10', fromComp: 'nA', fromPin: 2, toComp: 'nB', toPin: 1 },
        // Output tap
        { id: 'w11', fromComp: 'nA', fromPin: 1, toComp: 'out1', toPin: 0 },
      ],
    },
    objective: { kind: 'analog_cmos_nand' },
    hints: [
      {
        title: { zh: '第 1 级：上并下串口诀', en: 'Hint 1: Parallel Top, Series Bottom' },
        body: {
          zh: '上方两个 PMOS 并联（任一输入为 0 即拉高至 5V），下方两个 NMOS 串联（必须 A 和 B 同时为 5V 才拉低到 0V）。',
          en: 'PMOS-A & PMOS-B pull OUT to 5V in parallel; NMOS-A & NMOS-B pull OUT to 0V in series.',
        },
      },
      {
        title: { zh: '第 2 级：补齐 4 条通道连线', en: 'Hint 2: Complete 4 Channel Wires' },
        body: {
          zh: '1) PMOS-A(D) → NMOS-A(D)；2) PMOS-B(D) → NMOS-A(D)；3) NMOS-A(S) → NMOS-B(D)；4) NMOS-A(D) → OUT。',
          en: '1) PMOS-A(D)→NMOS-A(D); 2) PMOS-B(D)→NMOS-A(D); 3) NMOS-A(S)→NMOS-B(D); 4) NMOS-A(D)→OUT.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Circuit' },
        body: {
          zh: '加载完整 4 管 CMOS NAND 电路，然后点击“验证测试”迎接数字纪元跃迁！',
          en: 'Load the full 4-transistor CMOS NAND circuit and verify to trigger the Abstraction Leap!',
        },
      },
    ],
    benchmarkCost: 4,
    benchmarkMetric: 0,
  },

  /* ======================= CHAPTER 3: BASIC DIGITAL LOGIC ======================= */
  EXPANSION_LEVELS_W2['3-01'],
  EXPANSION_LEVELS_W3['3-02'],
  {
    id: '3-03',
    code: '3-03',
    chapterId: 3,
    era: 'pcb',
    engine: 'digital',
    title: { zh: '非门 (NOT Gate)', en: 'NOT Gate' },
    subtitle: { zh: '仅用刚刚封装的 NAND 造出逻辑反相', en: 'Build Inversion Using Only NAND' },
    conceptTag: { zh: '万能门定理 · 逻辑取反', en: 'Universal NAND · Inversion' },
    storyBrief: {
      zh: '欢迎来到硅基蓝图世界！5V 已被抽象为 1，0V 抽象为 0。你可以随时点击任意 NAND 门进行【微观透视】查看其内部 4 颗晶体管！',
      en: 'Welcome to the digital blueprint! 5V is now 1 and 0V is 0. Click any NAND gate to X-Ray its 4 physical MOSFETs!',
    },
    taskPrompt: {
      zh: '仅使用 NAND 门，让输入 A 为 0 时输出 1，输入 A 为 1 时输出 0。',
      en: 'Using only a NAND gate, output 1 when A=0 and output 0 when A=1.',
    },
    allowedDigital: ['nand'],
    initialDigital: {
      components: [
        { id: 'inA', type: 'in_bit', x: 5, y: 6, value: 0, locked: true, label: 'A' },
        { id: 'outQ', type: 'out_bit', x: 18, y: 6, locked: true, label: 'OUT' },
      ],
      wires: [],
    },
    solutionDigital: {
      components: [
        { id: 'inA', type: 'in_bit', x: 5, y: 6, value: 0, locked: true, label: 'A' },
        { id: 'g1', type: 'nand', x: 11, y: 6 },
        { id: 'outQ', type: 'out_bit', x: 18, y: 6, locked: true, label: 'OUT' },
      ],
      wires: [
        { id: 'w1', fromComp: 'inA', fromPin: 0, toComp: 'g1', toPin: 0 },
        { id: 'w2', fromComp: 'inA', fromPin: 0, toComp: 'g1', toPin: 1 },
        { id: 'w3', fromComp: 'g1', fromPin: 2, toComp: 'outQ', toPin: 0 },
      ],
    },
    objective: {
      kind: 'digital_truth_table',
      truthTable: [
        { inputs: { A: 0 }, expected: { OUT: 1 } },
        { inputs: { A: 1 }, expected: { OUT: 0 } },
      ],
    },
    hints: [
      {
        title: { zh: '第 1 级：布尔代数', en: 'Hint 1: Boolean Identity' },
        body: {
          zh: '当 NAND 两个输入端接收相同信号 A 时：NAND(A, A) = NOT(A AND A) = NOT(A)！',
          en: 'Tie both inputs of a NAND gate to A: NAND(A, A) = NOT(A).',
        },
      },
      {
        title: { zh: '第 2 级：接线方式', en: 'Hint 2: Wiring' },
        body: {
          zh: '放置 1 个 NAND 门，从 A 分别连线到 NAND 的两个输入端，再把输出端连到 OUT。',
          en: 'Place 1 NAND gate, wire A to both input pins, and wire Q to OUT.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Circuit' },
        body: { zh: '加载 1 门 NOT 电路方案。', en: 'Load the 1-gate NOT reference circuit.' },
      },
    ],
    benchmarkCost: 2,
    benchmarkMetric: 2,
  },
  EXPANSION_LEVELS_W2['3-04'],
  EXPANSION_LEVELS_W3['3-05'],
  {
    id: '3-06',
    code: '3-06',
    chapterId: 3,
    era: 'pcb',
    engine: 'digital',
    title: { zh: '与门 (AND Gate)', en: 'AND Gate' },
    subtitle: { zh: '双重否定即肯定', en: 'Double Negation' },
    conceptTag: { zh: 'AND = NOT(NAND)', en: 'AND = NOT(NAND)' },
    storyBrief: {
      zh: '只有当飞船舱门锁 A 与气压锁 B 同时就绪时，气闸才允许开启。',
      en: 'The airlock opens only when both Hatch Lock A and Pressure Seal B are active (1).',
    },
    taskPrompt: {
      zh: '用 NAND 和 NOT 搭出与门：仅当 A=1 且 B=1 时输出 1。',
      en: 'Build an AND gate using NAND and NOT: output 1 only when A=1 and B=1.',
    },
    allowedDigital: ['nand', 'not'],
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
        { id: 'g1', type: 'nand', x: 10, y: 6 },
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
        { inputs: { A: 0, B: 0 }, expected: { OUT: 0 } },
        { inputs: { A: 0, B: 1 }, expected: { OUT: 0 } },
        { inputs: { A: 1, B: 0 }, expected: { OUT: 0 } },
        { inputs: { A: 1, B: 1 }, expected: { OUT: 1 } },
      ],
    },
    hints: [
      {
        title: { zh: '第 1 级：思路启发', en: 'Hint 1: Core Idea' },
        body: {
          zh: 'NAND 就是“与”再取反，所以在 NAND 后面再接一个 NOT 就能还原成 AND！',
          en: 'NAND is inverted AND. Invert a NAND output with a NOT gate.',
        },
      },
      {
        title: { zh: '第 2 级：门组合', en: 'Hint 2: Gate Chain' },
        body: {
          zh: 'A, B → NAND → NOT → OUT。总门延迟为 2 + 1 = 3。',
          en: 'Chain A, B → NAND → NOT → OUT (total gate delay = 3).',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Circuit' },
        body: { zh: '加载 NAND + NOT 构成的标准 AND 门。', en: 'Load the AND gate reference circuit.' },
      },
    ],
    benchmarkCost: 4,
    benchmarkMetric: 3,
  },
  EXPANSION_LEVELS['3-07'],
  EXPANSION_LEVELS['3-08'],
  {
    id: '3-09',
    code: '3-09',
    chapterId: 3,
    era: 'pcb',
    engine: 'digital',
    title: { zh: '异或门 (XOR Gate)', en: 'XOR Gate' },
    subtitle: { zh: '呼应 1-05 走廊双控灯！二进制加法之魂', en: 'Echo of 1-05 Hallway Lamp — Heart of Binary Addition' },
    conceptTag: { zh: '异或逻辑 · (A OR B) AND (A NAND B)', en: 'XOR · (A OR B) AND (A NAND B)' },
    storyBrief: {
      zh: '还记得第一篇用两把双控开关搭的走廊灯吗？在数字世界，它就是二进制加法最核心的元件——异或门（XOR）。',
      en: 'Remember the hallway two-way switch from Chapter 1? In digital logic, that exact truth table is XOR.',
    },
    taskPrompt: {
      zh: '使用 NAND、OR、AND 或 NOT 搭出 XOR：当且仅当 A 与 B 不相同时输出 1。',
      en: 'Build an XOR gate: output 1 if and only if A and B differ.',
    },
    allowedDigital: ['nand', 'not', 'or', 'and'],
    initialDigital: {
      components: [
        { id: 'inA', type: 'in_bit', x: 4, y: 4, value: 1, locked: true, label: 'A' },
        { id: 'inB', type: 'in_bit', x: 4, y: 8, value: 0, locked: true, label: 'B' },
        { id: 'outQ', type: 'out_bit', x: 20, y: 6, locked: true, label: 'OUT' },
      ],
      wires: [],
    },
    solutionDigital: {
      components: [
        { id: 'inA', type: 'in_bit', x: 4, y: 4, value: 1, locked: true, label: 'A' },
        { id: 'inB', type: 'in_bit', x: 4, y: 8, value: 0, locked: true, label: 'B' },
        { id: 'g_or', type: 'or', x: 10, y: 4 },
        { id: 'g_nand', type: 'nand', x: 10, y: 8 },
        { id: 'g_and', type: 'and', x: 15, y: 6 },
        { id: 'outQ', type: 'out_bit', x: 20, y: 6, locked: true, label: 'OUT' },
      ],
      wires: [
        { id: 'w1', fromComp: 'inA', fromPin: 0, toComp: 'g_or', toPin: 0 },
        { id: 'w2', fromComp: 'inB', fromPin: 0, toComp: 'g_or', toPin: 1 },
        { id: 'w3', fromComp: 'inA', fromPin: 0, toComp: 'g_nand', toPin: 0 },
        { id: 'w4', fromComp: 'inB', fromPin: 0, toComp: 'g_nand', toPin: 1 },
        { id: 'w5', fromComp: 'g_or', fromPin: 2, toComp: 'g_and', toPin: 0 },
        { id: 'w6', fromComp: 'g_nand', fromPin: 2, toComp: 'g_and', toPin: 1 },
        { id: 'w7', fromComp: 'g_and', fromPin: 2, toComp: 'outQ', toPin: 0 },
      ],
    },
    objective: {
      kind: 'digital_truth_table',
      truthTable: [
        { inputs: { A: 0, B: 0 }, expected: { OUT: 0 } },
        { inputs: { A: 0, B: 1 }, expected: { OUT: 1 } },
        { inputs: { A: 1, B: 0 }, expected: { OUT: 1 } },
        { inputs: { A: 1, B: 1 }, expected: { OUT: 0 } },
      ],
    },
    hints: [
      {
        title: { zh: '第 1 级：语义拆解', en: 'Hint 1: Decompose XOR' },
        body: {
          zh: '“A 和 B 不同” = “至少有一个为 1（OR）” 且 “不能两个都为 1（NAND）”。',
          en: 'XOR means “at least one is 1 (OR)” AND “not both are 1 (NAND)”.',
        },
      },
      {
        title: { zh: '第 2 级：三门经典结构', en: 'Hint 2: 3-Gate Structure' },
        body: {
          zh: '并行放置 1 个 OR 门和 1 个 NAND 门同时接收 A 和 B，再把它们的输出送入 1 个 AND 门。',
          en: 'Feed A & B into both an OR gate and a NAND gate, then combine their outputs with an AND gate.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Circuit' },
        body: { zh: '加载 3 门 XOR 经典结构。', en: 'Load the 3-gate XOR reference circuit.' },
      },
    ],
    benchmarkCost: 8,
    benchmarkMetric: 6,
  },
  EXPANSION_LEVELS['3-10'],
  EXPANSION_LEVELS_W2['3-11'],
  EXPANSION_LEVELS_W3['3-12'],

  /* ======================= CHAPTER 4: BINARY ARITHMETIC ======================= */
  EXPANSION_LEVELS_W3['4-01'],
  EXPANSION_LEVELS_W2['4-02'],
  EXPANSION_LEVELS_W3['4-03'],
  EXPANSION_LEVELS_W4['4-04'],
  EXPANSION_LEVELS['4-05'],
  EXPANSION_LEVELS_W2['4-06'],
  EXPANSION_LEVELS_W3['4-07'],
  {
    id: '4-08',
    code: '4-08',
    chapterId: 4,
    era: 'pcb',
    engine: 'digital',
    title: { zh: '半加器 (Half Adder)', en: 'Half Adder' },
    subtitle: { zh: '让硅片学会 1 + 1 = 10（二进制）', en: 'Teaching Silicon 1 + 1 = 10 in Binary' },
    conceptTag: { zh: 'SUM = A XOR B · CARRY = A AND B', en: 'SUM = XOR · CARRY = AND' },
    storyBrief: {
      zh: '电子电路第一次真正拥有了算术能力！两个 1 位二进制数相加，会产生“本位和（SUM）”与“进位（CARRY）”。',
      en: 'Silicon learns arithmetic! Adding two bits yields a Sum bit (1s place) and a Carry bit (2s place).',
    },
    taskPrompt: {
      zh: '搭建半加器：输入 A 与 B，输出本位和 SUM 与进位 CARRY。',
      en: 'Build a Half Adder with inputs A, B and outputs SUM and CARRY.',
    },
    allowedDigital: ['xor', 'and', 'or', 'nand', 'not'],
    initialDigital: {
      components: [
        { id: 'inA', type: 'in_bit', x: 4, y: 4, value: 1, locked: true, label: 'A' },
        { id: 'inB', type: 'in_bit', x: 4, y: 8, value: 1, locked: true, label: 'B' },
        { id: 'outS', type: 'out_bit', x: 19, y: 4, locked: true, label: 'SUM' },
        { id: 'outC', type: 'out_bit', x: 19, y: 8, locked: true, label: 'CARRY' },
      ],
      wires: [],
    },
    solutionDigital: {
      components: [
        { id: 'inA', type: 'in_bit', x: 4, y: 4, value: 1, locked: true, label: 'A' },
        { id: 'inB', type: 'in_bit', x: 4, y: 8, value: 1, locked: true, label: 'B' },
        { id: 'g_xor', type: 'xor', x: 11, y: 4 },
        { id: 'g_and', type: 'and', x: 11, y: 8 },
        { id: 'outS', type: 'out_bit', x: 19, y: 4, locked: true, label: 'SUM' },
        { id: 'outC', type: 'out_bit', x: 19, y: 8, locked: true, label: 'CARRY' },
      ],
      wires: [
        { id: 'w1', fromComp: 'inA', fromPin: 0, toComp: 'g_xor', toPin: 0 },
        { id: 'w2', fromComp: 'inB', fromPin: 0, toComp: 'g_xor', toPin: 1 },
        { id: 'w3', fromComp: 'inA', fromPin: 0, toComp: 'g_and', toPin: 0 },
        { id: 'w4', fromComp: 'inB', fromPin: 0, toComp: 'g_and', toPin: 1 },
        { id: 'w5', fromComp: 'g_xor', fromPin: 2, toComp: 'outS', toPin: 0 },
        { id: 'w6', fromComp: 'g_and', fromPin: 2, toComp: 'outC', toPin: 0 },
      ],
    },
    objective: {
      kind: 'digital_truth_table',
      truthTable: [
        { inputs: { A: 0, B: 0 }, expected: { SUM: 0, CARRY: 0 } },
        { inputs: { A: 0, B: 1 }, expected: { SUM: 1, CARRY: 0 } },
        { inputs: { A: 1, B: 0 }, expected: { SUM: 1, CARRY: 0 } },
        { inputs: { A: 1, B: 1 }, expected: { SUM: 0, CARRY: 1 } },
      ],
    },
    hints: [
      {
        title: { zh: '第 1 级：观察真值表', en: 'Hint 1: Check the Truth Table' },
        body: {
          zh: '0+0=00，0+1=01，1+0=01，1+1=10。本位和正好是 XOR，进位正好是 AND！',
          en: 'SUM matches XOR (0,1,1,0) and CARRY matches AND (0,0,0,1).',
        },
      },
      {
        title: { zh: '第 2 级：双门直连', en: 'Hint 2: Two Gates' },
        body: {
          zh: '把 A、B 同时连入 XOR（输出接 SUM）和 AND（输出接 CARRY）。',
          en: 'Connect A & B to both XOR (→ SUM) and AND (→ CARRY).',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Circuit' },
        body: { zh: '加载标准半加器电路。', en: 'Load the Half Adder reference circuit.' },
      },
    ],
    benchmarkCost: 8,
    benchmarkMetric: 4,
  },
  {
    id: '4-09',
    code: '4-09',
    chapterId: 4,
    era: 'pcb',
    engine: 'digital',
    title: { zh: '全加器 (Full Adder)', en: 'Full Adder' },
    subtitle: { zh: '带进位输入的三位二进制加法器', en: '3-Input Adder with Carry-In' },
    conceptTag: { zh: '2 × 半加器 + 1 × OR 门', en: '2 Half Adders + OR Gate' },
    storyBrief: {
      zh: '要计算 8 位甚至 64 位大数加法，每一级都需要接收来自低位的进位 Cin。全加器就是现代 CPU 算术核心的细胞！',
      en: 'Multi-bit addition needs to accept a Carry-In (Cin) from the previous bit. Combine two Half Adders into a Full Adder!',
    },
    taskPrompt: {
      zh: '使用已封装的半加器（HA）与逻辑门，实现三输入（A, B, Cin）全加器，输出 SUM 与 Cout。',
      en: 'Use Half Adders (HA) and an OR gate to add A + B + Cin, outputting SUM and Cout.',
    },
    allowedDigital: ['half_adder', 'or', 'xor', 'and'],
    initialDigital: {
      components: [
        { id: 'inA', type: 'in_bit', x: 3, y: 3, value: 1, locked: true, label: 'A' },
        { id: 'inB', type: 'in_bit', x: 3, y: 6, value: 1, locked: true, label: 'B' },
        { id: 'inC', type: 'in_bit', x: 3, y: 9, value: 1, locked: true, label: 'Cin' },
        { id: 'outS', type: 'out_bit', x: 20, y: 4, locked: true, label: 'SUM' },
        { id: 'outC', type: 'out_bit', x: 20, y: 8, locked: true, label: 'Cout' },
      ],
      wires: [],
    },
    solutionDigital: {
      components: [
        { id: 'inA', type: 'in_bit', x: 3, y: 3, value: 1, locked: true, label: 'A' },
        { id: 'inB', type: 'in_bit', x: 3, y: 6, value: 1, locked: true, label: 'B' },
        { id: 'inC', type: 'in_bit', x: 3, y: 9, value: 1, locked: true, label: 'Cin' },
        { id: 'ha1', type: 'half_adder', x: 9, y: 4 },
        { id: 'ha2', type: 'half_adder', x: 14, y: 5 },
        { id: 'or1', type: 'or', x: 15, y: 9 },
        { id: 'outS', type: 'out_bit', x: 20, y: 4, locked: true, label: 'SUM' },
        { id: 'outC', type: 'out_bit', x: 20, y: 8, locked: true, label: 'Cout' },
      ],
      wires: [
        { id: 'w1', fromComp: 'inA', fromPin: 0, toComp: 'ha1', toPin: 0 },
        { id: 'w2', fromComp: 'inB', fromPin: 0, toComp: 'ha1', toPin: 1 },
        { id: 'w3', fromComp: 'ha1', fromPin: 2, toComp: 'ha2', toPin: 0 },
        { id: 'w4', fromComp: 'inC', fromPin: 0, toComp: 'ha2', toPin: 1 },
        { id: 'w5', fromComp: 'ha2', fromPin: 2, toComp: 'outS', toPin: 0 },
        { id: 'w6', fromComp: 'ha1', fromPin: 3, toComp: 'or1', toPin: 0 },
        { id: 'w7', fromComp: 'ha2', fromPin: 3, toComp: 'or1', toPin: 1 },
        { id: 'w8', fromComp: 'or1', fromPin: 2, toComp: 'outC', toPin: 0 },
      ],
    },
    objective: {
      kind: 'digital_truth_table',
      truthTable: [
        { inputs: { A: 0, B: 0, Cin: 0 }, expected: { SUM: 0, Cout: 0 } },
        { inputs: { A: 0, B: 0, Cin: 1 }, expected: { SUM: 1, Cout: 0 } },
        { inputs: { A: 0, B: 1, Cin: 0 }, expected: { SUM: 1, Cout: 0 } },
        { inputs: { A: 0, B: 1, Cin: 1 }, expected: { SUM: 0, Cout: 1 } },
        { inputs: { A: 1, B: 0, Cin: 0 }, expected: { SUM: 1, Cout: 0 } },
        { inputs: { A: 1, B: 0, Cin: 1 }, expected: { SUM: 0, Cout: 1 } },
        { inputs: { A: 1, B: 1, Cin: 0 }, expected: { SUM: 0, Cout: 1 } },
        { inputs: { A: 1, B: 1, Cin: 1 }, expected: { SUM: 1, Cout: 1 } },
      ],
    },
    hints: [
      {
        title: { zh: '第 1 级：分步累加', en: 'Hint 1: Two-Step Addition' },
        body: {
          zh: '先用第一个半加器算 A + B，再把它的 SUM 和 Cin 送入第二个半加器！',
          en: 'First add A + B with HA1, then add HA1.SUM + Cin with HA2.',
        },
      },
      {
        title: { zh: '第 2 级：合并进位', en: 'Hint 2: Combine Carries' },
        body: {
          zh: '两个半加器任意一个产生进位（CARRY）都说明总进位 Cout = 1，所以用一个 OR 门合并两个 CARRY。',
          en: 'OR the CARRY outputs of HA1 and HA2 together to drive Cout.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Circuit' },
        body: { zh: '加载经典全加器模块电路。', en: 'Load the Full Adder reference circuit.' },
      },
    ],
    benchmarkCost: 17,
    benchmarkMetric: 13,
  },
  EXPANSION_LEVELS_W3['4-10'],
  EXPANSION_LEVELS['4-11'],
  EXPANSION_LEVELS_W2['4-12'],
  EXPANSION_LEVELS_W4['4-13'],
  EXPANSION_LEVELS_W4['4-14'],
  EXPANSION_LEVELS_W4['4-15'],

  /* ======================= CHAPTER 5: SEQUENTIAL MEMORY ======================= */
  EXPANSION_LEVELS_W4['5-01'],
  EXPANSION_LEVELS_W4['5-02'],
  EXPANSION_LEVELS_W4['5-03'],
  EXPANSION_LEVELS_W2['5-04'],
  EXPANSION_LEVELS_W3['5-05'],
  EXPANSION_LEVELS_W3['5-06'],
  EXPANSION_LEVELS_W4['5-07'],
  {
    id: '5-08',
    code: '5-08',
    chapterId: 5,
    era: 'pcb',
    engine: 'digital',
    title: { zh: '优雅存储 (1-Bit Memory)', en: 'Saving Gracefully (1-Bit Latch)' },
    subtitle: { zh: '计算机第一次拥有“记忆”', en: 'Giving Silicon Its First Memory' },
    conceptTag: { zh: 'MUX + 1-Tick 延迟线 · 寄存器基石', en: 'MUX + Delay Line · Register Core' },
    storyBrief: {
      zh: '组合逻辑没有时间观念，一旦断掉输入结果就会消失。利用 1-Tick 延迟线和 2 选 1 选择器（MUX），让电路记住 1 位数据！',
      en: 'Combinational gates forget instantly. Combine a 2:1 MUX and a 1-Tick Delay Line so a bit remembers itself across clock ticks!',
    },
    taskPrompt: {
      zh: '搭出 1 位寄存器：当 SAVE=1 时在时钟节拍存入 VAL；当 SAVE=0 时无论 VAL 怎么变，OUT 都永久保持上次存入的值！',
      en: 'Wire a 1-bit register: when SAVE=1, store VAL on the next tick; when SAVE=0, hold the stored value forever!',
    },
    allowedDigital: ['mux', 'delay'],
    initialDigital: {
      components: [
        { id: 'inSave', type: 'in_bit', x: 4, y: 3, value: 1, locked: true, label: 'SAVE' },
        { id: 'inVal', type: 'in_bit', x: 4, y: 8, value: 1, locked: true, label: 'VAL' },
        { id: 'outQ', type: 'out_bit', x: 20, y: 6, locked: true, label: 'OUT' },
      ],
      wires: [],
    },
    solutionDigital: {
      components: [
        { id: 'inSave', type: 'in_bit', x: 4, y: 3, value: 1, locked: true, label: 'SAVE' },
        { id: 'inVal', type: 'in_bit', x: 4, y: 8, value: 1, locked: true, label: 'VAL' },
        { id: 'm1', type: 'mux', x: 10, y: 6 },
        { id: 'd1', type: 'delay', x: 15, y: 6 },
        { id: 'outQ', type: 'out_bit', x: 20, y: 6, locked: true, label: 'OUT' },
      ],
      wires: [
        { id: 'w1', fromComp: 'inSave', fromPin: 0, toComp: 'm1', toPin: 0 },
        { id: 'w2', fromComp: 'inVal', fromPin: 0, toComp: 'm1', toPin: 2 },
        { id: 'w3', fromComp: 'm1', fromPin: 3, toComp: 'd1', toPin: 0 },
        { id: 'w4', fromComp: 'd1', fromPin: 1, toComp: 'm1', toPin: 1 },
        { id: 'w5', fromComp: 'd1', fromPin: 1, toComp: 'outQ', toPin: 0 },
      ],
    },
    objective: { kind: 'digital_latch' },
    hints: [
      {
        title: { zh: '第 1 级：反馈循环记忆', en: 'Hint 1: Feedback Loop' },
        body: {
          zh: 'MUX 的 SEL 接 SAVE：当 SAVE=1 时选 D1（新数据 VAL），当 SAVE=0 时选 D0（延迟线送回来的旧数据）！',
          en: 'Connect SAVE to MUX.SEL: choose D1 (VAL) when SAVE=1, and loop DLY.Q back to D0 when SAVE=0!',
        },
      },
      {
        title: { zh: '第 2 级：5 条精准连线', en: 'Hint 2: 5 Wires' },
        body: {
          zh: 'SAVE → MUX(SEL)，VAL → MUX(D1)，MUX(Q) → DELAY(D)，DELAY(Q) → MUX(D0) 且 DELAY(Q) → OUT。',
          en: 'SAVE→MUX(SEL), VAL→MUX(D1), MUX(Q)→DLY(D), DLY(Q)→MUX(D0), and DLY(Q)→OUT.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Circuit' },
        body: { zh: '加载 1 位 D 触发器存储单元，点击时钟步进亲自测试写入与保持！', en: 'Load the 1-bit memory latch reference circuit.' },
      },
    ],
    benchmarkCost: 10,
    benchmarkMetric: 4,
  },
  EXPANSION_LEVELS_W2['5-09'],
  EXPANSION_LEVELS['5-10'],
  EXPANSION_LEVELS_W3['5-11'],

  /* ======================= CHAPTER 6: ARC-8 CPU HARDWARE ======================= */
  EXPANSION_LEVELS['6-01'],
  EXPANSION_LEVELS_W2['6-02'],
  EXPANSION_LEVELS_W2['6-03'],
  EXPANSION_LEVELS['6-04'],
  EXPANSION_LEVELS_W3['6-05'],
  EXPANSION_LEVELS_W3['6-06'],
  EXPANSION_LEVELS_W4['6-07'],
  EXPANSION_LEVELS_W4['6-08'],
  EXPANSION_LEVELS_W4['6-09'],
  EXPANSION_LEVELS_W4['6-10'],
  EXPANSION_LEVELS_W5['6-11'],
  EXPANSION_LEVELS_W5['6-12'],
  EXPANSION_LEVELS_W5['6-13'],
  EXPANSION_LEVELS_W5['6-14'],

  /* ======================= CHAPTER 7: ARC-8 CPU & ASSEMBLY ======================= */
  {
    id: '7-01',
    code: '7-01',
    chapterId: 7,
    era: 'pcb',
    engine: 'assembly',
    title: { zh: '加五运算 (ARC-8 汇编首秀)', en: 'Add 5 (ARC-8 First Program)' },
    subtitle: { zh: '在你亲手造出的 8 位 CPU 上运行第一段程序', en: 'Run Your First Program on the ARC-8 CPU' },
    conceptTag: { zh: '取指 · 立即数 · ALU · I/O 端口', en: 'Fetch · IMM · ALU · I/O' },
    storyBrief: {
      zh: '从一节电池到 8 位计算机 ARC-8 已全线点亮！现在用机器指令驱动 ALU 和寄存器，编写你的第一个汇编程序。',
      en: 'Your 8-bit ARC-8 computer is online! Write assembly instructions to read from IN, add 5 using the ALU, and write to OUT.',
    },
    taskPrompt: {
      zh: '从输入端口 IN 读取一个数字，加上常量 5 后写入输出端口 OUT（ARC-8 中 ADD 计算 R1 + R2 -> R3）。',
      en: 'Read a number from IN, add 5 using R1 + R2 -> R3, and output R3 to OUT.',
    },
    starterAssembly: `; ARC-8 任务：读取 IN，加上 5 后输出到 OUT
; 提示：IMM 5 会把 5 存入 R0，ADD 计算 R1 + R2 -> R3
MOV IN, R1
IMM 5
MOV R0, R2
; 在下方补全加法与输出指令：
`,
    solutionAssembly: `; ARC-8 参考解法：加五运算
MOV IN, R1
IMM 5
MOV R0, R2
ADD
MOV R3, OUT`,
    objective: {
      kind: 'assembly_io',
      ioTests: [
        { inputs: [0], expectedOutputs: [5] },
        { inputs: [7], expectedOutputs: [12] },
        { inputs: [37], expectedOutputs: [42] },
        { inputs: [100], expectedOutputs: [105] },
      ],
    },
    hints: [
      {
        title: { zh: '第 1 级：ARC-8 数据通路', en: 'Hint 1: ARC-8 Datapath' },
        body: {
          zh: 'ARC-8 的 ALU 固定读取 R1 和 R2 作为操作数，并把计算结果写入 R3。',
          en: 'ARC-8 ALU always computes R1 op R2 and stores the result into R3.',
        },
      },
      {
        title: { zh: '第 2 级：补齐最后两行', en: 'Hint 2: Last Two Lines' },
        body: {
          zh: '写上 ADD 执行 R1+R2→R3，再写 MOV R3, OUT 将结果送出端口。',
          en: 'Add the two lines: ADD followed by MOV R3, OUT.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Code' },
        body: { zh: '加载 5 行标准汇编代码并运行单步调试。', en: 'Load the 5-line reference assembly solution.' },
      },
    ],
    benchmarkCost: 5,
    benchmarkMetric: 20,
  },
  EXPANSION_LEVELS['7-02'],
  {
    id: '7-03',
    code: '7-03',
    chapterId: 7,
    era: 'pcb',
    engine: 'assembly',
    title: { zh: '掩码时刻 (Bitmasking)', en: 'Masking Time' },
    subtitle: { zh: '利用按位 AND 提取通信低 2 位', en: 'Extract Low 2 Bits with Bitwise AND' },
    conceptTag: { zh: '位掩码 · 按位与 AND · 硬件通信协议', en: 'Bitmasking · Bitwise AND' },
    storyBrief: {
      zh: '方舟传感器传回的 8 位数据包高 6 位混有噪声，只有最低 2 位（二进制 00000011 = 十进制 3）是有效方向码。',
      en: 'Incoming sensor bytes carry noise in the upper 6 bits. Mask them out using AND with 3 (0b00000011).',
    },
    taskPrompt: {
      zh: '循环读取 4 个输入字节，对每个字节执行 `x AND 3` 后输出到 OUT。',
      en: 'Read 4 bytes in a loop, mask each with `x AND 3`, and send the result to OUT.',
    },
    starterAssembly: `; 提取每个输入字节的低 2 位 (x AND 3)
; 提示：使用 loop: 标签和 JMP loop 构成循环
loop:
  MOV IN, R1
  IMM 3
  MOV R0, R2
  ; 在此处执行按位与并输出，然后跳回 loop
`,
    solutionAssembly: `; 位掩码循环参考解法
loop:
  MOV IN, R1
  IMM 3
  MOV R0, R2
  AND
  MOV R3, OUT
  JMP loop`,
    objective: {
      kind: 'assembly_io',
      ioTests: [
        { inputs: [0b10110110, 0b11111101, 0b01001011, 0b10000000], expectedOutputs: [2, 1, 3, 0] },
      ],
    },
    hints: [
      {
        title: { zh: '第 1 级：什么是位掩码', en: 'Hint 1: Bitmask Principle' },
        body: {
          zh: '任何位与 0 做 AND 都归零，与 1 做 AND 保持原样。十进制 3 的二进制正是 00000011！',
          en: 'ANDing with 3 (0b00000011) clears bits 7..2 while preserving bits 1..0.',
        },
      },
      {
        title: { zh: '第 2 级：补齐循环体', en: 'Hint 2: Complete the Loop' },
        body: {
          zh: '在末尾添加 AND、MOV R3, OUT 和 JMP loop 即可不断处理后续数据流。',
          en: 'Append AND, MOV R3, OUT, and JMP loop.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Code' },
        body: { zh: '加载完整循环位掩码程序。', en: 'Load the bitmask loop solution.' },
      },
    ],
    benchmarkCost: 7,
    benchmarkMetric: 32,
  },
  EXPANSION_LEVELS['7-04'],
  EXPANSION_LEVELS_W4['7-07'],
  EXPANSION_LEVELS_W4['7-08'],
  EXPANSION_LEVELS_W4['7-09'],
  EXPANSION_LEVELS_W4['7-10'],
  EXPANSION_LEVELS_W5['7-11'],
  EXPANSION_LEVELS_W5['7-12'],
  EXPANSION_LEVELS_W5['7-13'],
  EXPANSION_LEVELS_W5['7-14'],

  /* ======================= CHAPTER 8: ADVANCED ARC-8 ALGORITHMS ======================= */
  EXPANSION_LEVELS_W2['8-01'],
  EXPANSION_LEVELS_W2['8-02'],
  EXPANSION_LEVELS_W2['8-03'],
  EXPANSION_LEVELS_W2['8-04'],
  EXPANSION_LEVELS['7-05'],
  EXPANSION_LEVELS_W4['8-06'],
  EXPANSION_LEVELS_W4['8-07'],
  EXPANSION_LEVELS_W4['8-08'],
  EXPANSION_LEVELS_W5['8-09'],
  EXPANSION_LEVELS_W5['8-10'],

  /* ======================= CHAPTER 9: DATA STRUCTURES & FINAL ESCAPE ======================= */
  EXPANSION_LEVELS_W3['9-01'],
  EXPANSION_LEVELS_W3['9-02'],
  EXPANSION_LEVELS_W3['9-03'],
  EXPANSION_LEVELS_W3['9-04'],
  EXPANSION_LEVELS_W3['9-05'],
  EXPANSION_LEVELS_W4['9-07'],
  EXPANSION_LEVELS_W4['9-08'],
  EXPANSION_LEVELS_W5['9-09'],
  EXPANSION_LEVELS_W5['9-10'],
  EXPANSION_LEVELS_W5['9-11'],
  EXPANSION_LEVELS_W5['9-12'],
  {
    id: '7-06',
    code: '9-12',
    chapterId: 9,
    era: 'pcb',
    engine: 'assembly',
    isBoss: true,
    triggersGrandFinale: true,
    title: { zh: '迷宫突围 (The Maze)', en: 'The Maze (Autonomous Robot)' },
    subtitle: { zh: '终极挑战：手写右手法则寻路汇编！', en: 'Final Challenge: Right-Hand Wall Follower in Assembly!' },
    conceptTag: { zh: '状态机 · 条件跳转 · 机器人外设控制', en: 'State Machine · Branching · Robotics' },
    storyBrief: {
      zh: '从一节电池起步的终极检阅！你的 ARC-8 CPU 现已接入维修机器人：读取 IN 探测前方（0=通道, 1=墙壁, 2=出口），向 OUT 发送动作（0=左转, 1=前进, 2=右转）。',
      en: 'Your ARC-8 now drives a maintenance rover! IN senses the tile ahead (0=open, 1=wall, 2=exit); OUT commands (0=Left, 1=Forward, 2=Right).',
    },
    taskPrompt: {
      zh: '编写自动寻路汇编程序（经典“右手法则”：先右转试探，前方遇墙就左转，通畅就前进），引导机器人抵达绿色出口！',
      en: 'Write an autonomous right-hand wall-following program to guide the rover to the green exit!',
    },
    mazePreset: {
      grid: MAZE_LEVEL_GRID,
      startX: 1,
      startY: 1,
      startDir: 1, // Facing East
    },
    starterAssembly: `; 机器人协议：
;   MOV IN, R1  -> 0=空地, 1=墙壁, 2=出口
;   MOV Rx, OUT -> 0=左转, 1=前进, 2=右转
; 策略（右手法则）：每走一步先尝试右转；若前方是墙(1)则持续左转，否则前进！
start:
  IMM 2
  MOV R0, OUT       ; 先右转贴右墙
check:
  MOV IN, R1        ; 探测前方
  IMM 1
  MOV R0, R2
  SUB               ; R3 = 前方 - 1 (遇墙则 R3 == 0)
  JEQ turn_left     ; 如果是墙，去左转
  ; TODO: 前方通畅，发送 1 前进，然后跳回 start！
  JMP start
turn_left:
  IMM 0
  MOV R0, OUT       ; 左转 90 度
  JMP check`,
    solutionAssembly: `; ARC-8 右手法则自动寻路完整解法
start:
  IMM 2
  MOV R0, OUT       ; 尝试右转贴墙
check:
  MOV IN, R1        ; 读取前方传感器 (0空地, 1墙壁, 2出口)
  IMM 1
  MOV R0, R2
  SUB               ; R3 = IN - 1 (若是墙壁则 R3 = 0)
  JEQ turn_left     ; 前方是墙 -> 左转重试
  IMM 1
  MOV R0, OUT       ; 前方通畅或出口 -> 前进一格！
  JMP start
turn_left:
  IMM 0
  MOV R0, OUT       ; 原地左转
  JMP check`,
    objective: { kind: 'assembly_maze' },
    hints: [
      {
        title: { zh: '第 1 级：右手法则原理', en: 'Hint 1: Right-Hand Rule' },
        body: {
          zh: '在单连通迷宫中，只要始终“尝试右转→遇墙就左转→有路就走一步”，一定能遍历并找到出口。',
          en: 'Always try turning right first; while blocked ahead (IN==1), turn left; once clear, step forward!',
        },
      },
      {
        title: { zh: '第 2 级：补齐前进指令', en: 'Hint 2: Add Move Forward' },
        body: {
          zh: '在 JEQ turn_left 下方加上 IMM 1 与 MOV R0, OUT，就能让机器人迈出一步再跳回 start。',
          en: 'Right below JEQ turn_left, add IMM 1 and MOV R0, OUT to step forward.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Code' },
        body: { zh: '加载完整右手法则寻路汇编，点击“运行”观看机器人在迷宫中自主突围！', en: 'Load the full right-hand rule maze solver.' },
      },
    ],
    benchmarkCost: 14,
    benchmarkMetric: 145,
  },

  /* ======================= CHAPTERS 10-13: 4 CS MASTERBOOKS ======================= */
  ...CLASSIC_BOOKS_LEVELS_A,
  ...CLASSIC_BOOKS_LEVELS_B,

  /* ======================= CHAPTER 14: EVERYTHING ABOUT ELECTRICITY ======================= */
  ...ELECTRICITY_ALL_LEVELS,

  /* ======================= SANDBOXES ======================= */
  {
    id: 'sandbox-analog',
    code: 'LAB-A',
    chapterId: 1,
    era: 'breadboard',
    engine: 'analog',
    title: { zh: '物理电学自由沙盒', en: 'Analog Physics Sandbox' },
    subtitle: { zh: '自由复现初高中试卷电路与大学模电实验', en: 'Freeform MNA Circuit & Oscilloscope Lab' },
    conceptTag: { zh: '全元件开放 · 实时万用表与示波器', en: 'All Analog Parts · Live Scope' },
    storyBrief: {
      zh: '自由实验台！所有电池、电阻、滑变、灯泡、电容、二极管、继电器与 MOSFET 全部解锁，支持实时示波器监测。',
      en: 'Freeform lab! Experiment with batteries, resistors, rheostats, bulbs, capacitors, diodes, relays, and MOSFETs.',
    },
    taskPrompt: {
      zh: '自由放置元件并连线实验；点击元件可在右侧面板调整电压、阻值或电容参数。',
      en: 'Place and wire any components freely; click any part to edit voltage, resistance, or capacitance.',
    },
    allowedAnalog: [
      'battery',
      'gnd',
      'resistor',
      'rheostat',
      'bulb',
      'switch',
      'spdt',
      'ammeter',
      'voltmeter',
      'capacitor',
      'diode',
      'relay',
      'nmos',
      'pmos',
      'probe_in',
      'probe_out',
    ],
    initialAnalog: {
      components: [
        { id: 'bat1', type: 'battery', x: 5, y: 6, voltage: 9, internalResistance: 0.1, label: '9V' },
        { id: 'sw1', type: 'switch', x: 10, y: 3, closed: true, label: 'SW' },
        { id: 'r1', type: 'resistor', x: 15, y: 3, resistance: 10, label: '10Ω' },
        { id: 'bulb1', type: 'bulb', x: 18, y: 7, resistance: 10, ratedCurrent: 0.5, maxCurrent: 1.0, label: 'L1' },
      ],
      wires: [
        { id: 'w1', fromComp: 'bat1', fromPin: 0, toComp: 'sw1', toPin: 0 },
        { id: 'w2', fromComp: 'sw1', fromPin: 1, toComp: 'r1', toPin: 0 },
        { id: 'w3', fromComp: 'r1', fromPin: 1, toComp: 'bulb1', toPin: 0 },
        { id: 'w4', fromComp: 'bulb1', fromPin: 1, toComp: 'bat1', toPin: 1 },
      ],
    },
    objective: { kind: 'sandbox' },
    hints: [
      {
        title: { zh: '快捷操作', en: 'Controls' },
        body: { zh: '拖拽引脚之间连线，右键剪断导线，点击元件调节参数或开关状态。', en: 'Drag between pins to wire, right-click wires to cut, click parts to configure.' },
      },
      {
        title: { zh: '示波器', en: 'Oscilloscope' },
        body: { zh: '放置探针 OUT 并接入任意节点，即可在右侧实时示波器观测电压波形。', en: 'Attach a Probe OUT to any node to plot its live voltage on the oscilloscope.' },
      },
      {
        title: { zh: '重置实验台', en: 'Reset Bench' },
        body: { zh: '点击顶部“重置”按钮可随时恢复默认演示电路。', en: 'Use the Reset button in the top bar anytime.' },
      },
    ],
    benchmarkCost: 0,
    benchmarkMetric: 0,
  },
  {
    id: 'sandbox-digital',
    code: 'LAB-D',
    chapterId: 3,
    era: 'pcb',
    engine: 'digital',
    title: { zh: '数字逻辑自由沙盒', en: 'Digital Logic Sandbox' },
    subtitle: { zh: '自由搭建组合逻辑、算术单元与时序电路', en: 'Freeform Logic Gates, Adders & Sequential Lab' },
    conceptTag: { zh: '全数字门开放 · 支持 NAND 微观透视', en: 'All Gates · CMOS X-Ray Peek' },
    storyBrief: {
      zh: '自由数字蓝图画布！所有基础门、半加器、选择器与时钟延迟线全部开放，随时测试你的创意电路。',
      en: 'Freeform digital canvas! Experiment with NAND, XOR, MUX, Half Adders, and clocked Delay Lines.',
    },
    taskPrompt: {
      zh: '自由组合逻辑门与输入输出，点击时钟步进推进时序状态，点击 NAND 门可开启微观 4 管透视。',
      en: 'Place gates, toggle inputs, step the clock, and inspect any NAND gate with CMOS X-Ray Peek.',
    },
    allowedDigital: [
      'in_bit',
      'out_bit',
      'nand',
      'not',
      'and',
      'or',
      'nor',
      'xor',
      'xnor',
      'mux',
      'half_adder',
      'delay',
      'const_high',
      'const_low',
    ],
    initialDigital: {
      components: [
        { id: 'inA', type: 'in_bit', x: 4, y: 4, value: 1, label: 'A' },
        { id: 'inB', type: 'in_bit', x: 4, y: 8, value: 0, label: 'B' },
        { id: 'g1', type: 'nand', x: 11, y: 6 },
        { id: 'out1', type: 'out_bit', x: 18, y: 6, label: 'OUT' },
      ],
      wires: [
        { id: 'w1', fromComp: 'inA', fromPin: 0, toComp: 'g1', toPin: 0 },
        { id: 'w2', fromComp: 'inB', fromPin: 0, toComp: 'g1', toPin: 1 },
        { id: 'w3', fromComp: 'g1', fromPin: 2, toComp: 'out1', toPin: 0 },
      ],
    },
    objective: { kind: 'sandbox' },
    hints: [
      {
        title: { zh: '连线与删除', en: 'Wiring' },
        body: { zh: '从输出引脚（右侧）拖向输入引脚（左侧），右键导线即可断开。', en: 'Drag from output pins to input pins; right-click any wire to delete it.' },
      },
      {
        title: { zh: '微观透视', en: 'CMOS X-Ray' },
        body: { zh: '点击画布上的 NAND 门并按右侧“微观透视”，直接透视其内部的 4 颗 MOSFET 晶体管！', en: 'Select any NAND gate and click CMOS X-Ray to inspect its 4 MOSFET transistors.' },
      },
      {
        title: { zh: '时钟步进', en: 'Clock Step' },
        body: { zh: '放置 DELAY 元件后，点击顶部“单步时钟”推进一个节拍。', en: 'Place a Delay Line and use Step Clock to advance sequential ticks.' },
      },
    ],
    benchmarkCost: 0,
    benchmarkMetric: 0,
  },
];

/** All 1,000 playable campaign stages: 160 handcrafted + 840 Electric Kingdom parametric labs */
export const ALL_1000_CAMPAIGN_LEVELS: GameLevel[] = [
  ...LEVELS.filter((l) => l.objective.kind !== 'sandbox'),
  ...ELECTRIC_KINGDOM_LEVELS,
];

const LEVEL_BY_ID_MAP = new Map<string, GameLevel>();
for (const lvl of LEVELS) {
  LEVEL_BY_ID_MAP.set(lvl.id, lvl);
}
for (const lvl of ELECTRIC_KINGDOM_LEVELS) {
  LEVEL_BY_ID_MAP.set(lvl.id, lvl);
}
for (const lvl of CHESTERTON_FENCE_LEVELS) {
  LEVEL_BY_ID_MAP.set(lvl.id, lvl);
}

export { CHESTERTON_FENCE_LEVELS };

export function getLevelById(id: string): GameLevel {
  return LEVEL_BY_ID_MAP.get(id) ?? LEVELS[0];
}

const DIGITAL_COMPUTER_HANDCRAFTED_IDS = LEVELS.filter(
  (l) => l.objective.kind !== 'sandbox' && l.chapterId >= 3 && l.chapterId <= 13
).map((l) => l.id);

export function getDistrictHandcraftedIds(districtId: DistrictId): string[] {
  if (districtId === 'p11_digital_computers') {
    return DIGITAL_COMPUTER_HANDCRAFTED_IDS;
  }
  const d = ELECTRIC_DISTRICTS.find((item) => item.id === districtId);
  return d ? d.handcraftedIds : [];
}
