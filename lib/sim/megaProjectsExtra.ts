import {
  BiText,
  CircuitWire,
  DigitalComponent,
} from './types';
import { evaluateDigitalCircuit } from './digitalSolver';
import { assembleArc8, createArc8State, stepArc8 } from './arc8Cpu';
import type {
  MegaProjectDef,
  MegaProjectId,
  MegaProjectRecord,
  MegaTickSnapshot,
  MegaTrialSummary,
  MegaWaveOutcome,
} from './megaProjects';

/* ============================================================================
 * MEGA-05 (2-Bit Microgrid ALU Adder) & MEGA-06 (ARC-8 Mars Rover CPU)
 * Completes the 6-Chapter "Volts to Turing" Grand Engineering Campaign (18★)
 * ============================================================================ */

export interface DataGridTickScenario {
  waveIndex: 1 | 2 | 3 | 4;
  a1: 0 | 1;
  a0: 0 | 1;
  b1: 0 | 1;
  b0: 0 | 1;
  eventLabel: BiText;
}

export const DATAGRID_SCENARIO_TICKS: DataGridTickScenario[] = [
  // Wave 1: Morning light load (0..2 MW, no carry overflow)
  { waveIndex: 1, a1: 0, a0: 0, b1: 0, b0: 0, eventLabel: { zh: '清晨待机：光伏 0MW + 风电 0MW = 0MW', en: 'Dawn Idle: Solar 0MW + Wind 0MW = 0MW' } },
  { waveIndex: 1, a1: 0, a0: 1, b1: 0, b0: 0, eventLabel: { zh: '早高峰启动：光伏 1MW + 风电 0MW = 1MW', en: 'Morning Ramp: Solar 1MW + Wind 0MW = 1MW' } },
  { waveIndex: 1, a1: 0, a0: 0, b1: 1, b0: 0, eventLabel: { zh: '海风并网：光伏 0MW + 风电 2MW = 2MW', en: 'Coastal Breeze: Solar 0MW + Wind 2MW = 2MW' } },
  { waveIndex: 1, a1: 0, a0: 1, b1: 0, b0: 1, eventLabel: { zh: '低位进位考验：1MW + 1MW = 2MW（10₂）', en: 'Low-Bit Carry: 1MW + 1MW = 2MW (10₂)' } },
  // Wave 2: Noon full rated capacity (exact 3 MW -> MUST NOT falsely trip!)
  { waveIndex: 2, a1: 0, a0: 1, b1: 1, b0: 0, eventLabel: { zh: '正午满载：光伏 1MW + 风电 2MW = 3MW（安全上限）', en: 'Noon Full Load: 1MW + 2MW = 3MW (Max Safe)' } },
  { waveIndex: 2, a1: 1, a0: 0, b1: 0, b0: 1, eventLabel: { zh: '双区平衡：光伏 2MW + 风电 1MW = 3MW（禁止误跳闸）', en: 'Balanced Peak: 2MW + 1MW = 3MW (No False Trip)' } },
  { waveIndex: 2, a1: 1, a0: 1, b1: 0, b0: 0, eventLabel: { zh: '光伏满发：光伏 3MW + 风电 0MW = 3MW', en: 'Solar Peak: 3MW + 0MW = 3MW' } },
  { waveIndex: 2, a1: 0, a0: 0, b1: 1, b0: 1, eventLabel: { zh: '风电满发：光伏 0MW + 风电 3MW = 3MW', en: 'Wind Peak: 0MW + 3MW = 3MW' } },
  // Wave 3: Afternoon overload & ripple-carry cascade (4..5 MW -> TRIP=1!)
  { waveIndex: 3, a1: 1, a0: 0, b1: 1, b0: 0, eventLabel: { zh: '高位直冲超载：2MW + 2MW = 4MW → 断路器跳闸！', en: 'MSB Overload: 2MW + 2MW = 4MW → TRIP!' } },
  { waveIndex: 3, a1: 1, a0: 1, b1: 0, b0: 1, eventLabel: { zh: '级联进位超载：3MW + 1MW = 4MW（进位串联触发跳闸）', en: 'Ripple-Carry Trip: 3MW + 1MW = 4MW!' } },
  { waveIndex: 3, a1: 0, a0: 1, b1: 1, b0: 1, eventLabel: { zh: '反向级联进位：1MW + 3MW = 4MW → 精确报 100₂！', en: 'Reverse Cascade: 1MW + 3MW = 4MW (100₂)!' } },
  { waveIndex: 3, a1: 1, a0: 0, b1: 1, b0: 1, eventLabel: { zh: '午后高峰冲击：2MW + 3MW = 5MW（101₂）→ 跳闸保护！', en: 'Afternoon Surge: 2MW + 3MW = 5MW (101₂)!' } },
  // Wave 4: Extreme heatwave 6 MW stress & clean recovery
  { waveIndex: 4, a1: 1, a0: 1, b1: 1, b0: 0, eventLabel: { zh: '酷暑双区超载：3MW + 2MW = 5MW（101₂）', en: 'Heatwave Surge: 3MW + 2MW = 5MW (101₂)' } },
  { waveIndex: 4, a1: 1, a0: 1, b1: 1, b0: 1, eventLabel: { zh: '极限峰值：3MW + 3MW = 6MW（110₂）→ 满负荷保护！', en: 'Extreme Peak: 3MW + 3MW = 6MW (110₂)!' } },
  { waveIndex: 4, a1: 1, a0: 0, b1: 0, b0: 1, eventLabel: { zh: '削峰回落：2MW + 1MW = 3MW → 立刻恢复并网！', en: 'Peak Shaved: 2MW + 1MW = 3MW → Back Online!' } },
  { waveIndex: 4, a1: 1, a0: 1, b1: 1, b0: 1, eventLabel: { zh: '终极复测：3MW + 3MW = 6MW（TRIP=1, S1=1, S0=0）', en: 'Final Stress: 3MW + 3MW = 6MW (TRIP=1, S1=1, S0=0)' } },
];

export interface RoverCraterWave {
  waveIndex: 1 | 2 | 3 | 4;
  name: BiText;
  grid: number[][];
  startX: number;
  startY: number;
  startDir: 0 | 1 | 2 | 3;
  maxTicks: number;
}

// Uniform 9x5 Martian Crater Mazes (0 = open canyon, 1 = basalt wall, 2 = rescue beacon)
export const ROVER_CRATER_WAVES: RoverCraterWave[] = [
  {
    waveIndex: 1,
    name: { zh: '奥林帕斯直谷', en: 'Olympus Straight Canyon' },
    grid: [
      [1, 1, 1, 1, 1, 1, 1, 1, 1],
      [1, 1, 1, 1, 1, 1, 1, 1, 1],
      [1, 0, 0, 0, 0, 0, 0, 2, 1],
      [1, 1, 1, 1, 1, 1, 1, 1, 1],
      [1, 1, 1, 1, 1, 1, 1, 1, 1],
    ],
    startX: 1,
    startY: 2,
    startDir: 1,
    maxTicks: 180,
  },
  {
    waveIndex: 2,
    name: { zh: '熔岩 L 型断崖', en: 'Lava L-Turn Ridge' },
    grid: [
      [1, 1, 1, 1, 1, 1, 1, 1, 1],
      [1, 1, 1, 1, 1, 2, 1, 1, 1],
      [1, 1, 1, 1, 1, 0, 1, 1, 1],
      [1, 0, 0, 0, 0, 0, 1, 1, 1],
      [1, 1, 1, 1, 1, 1, 1, 1, 1],
    ],
    startX: 1,
    startY: 3,
    startDir: 1,
    maxTicks: 220,
  },
  {
    waveIndex: 3,
    name: { zh: '陨石 S 型回廊', en: 'Meteor S-Bend Corridor' },
    grid: [
      [1, 1, 1, 1, 1, 1, 1, 1, 1],
      [1, 0, 0, 0, 1, 0, 0, 2, 1],
      [1, 1, 1, 0, 1, 0, 1, 1, 1],
      [1, 1, 1, 0, 0, 0, 1, 1, 1],
      [1, 1, 1, 1, 1, 1, 1, 1, 1],
    ],
    startX: 1,
    startY: 1,
    startDir: 1,
    maxTicks: 260,
  },
  {
    waveIndex: 4,
    name: { zh: '死胡同深渊迷宫', en: 'Dead-End Abyss Labyrinth' },
    grid: [
      [1, 1, 1, 1, 1, 1, 1, 1, 1],
      [1, 0, 0, 0, 0, 1, 0, 0, 1],
      [1, 1, 0, 1, 1, 1, 0, 1, 1],
      [1, 0, 0, 0, 0, 0, 0, 2, 1],
      [1, 1, 1, 1, 1, 1, 1, 1, 1],
    ],
    startX: 1,
    startY: 1,
    startDir: 1,
    maxTicks: 320,
  },
];

export const ROVER_STARTER_CODE = `; 旧版火星车固件：只会一直直行（遇到陨石墙立刻卡死！）
; 雷达输入 IN: 0=通路, 1=岩壁, 2=救援信标
; 马达输出 OUT: 0=左转, 1=前进, 2=右转
loop:
  IMM 1
  MOV R0, OUT
  JMP loop`;

export const ROVER_GOLD_CODE = `; ARC-8 右手法则通用巡航内核（仅 16 条机器指令 · ★★★ 金星）
; 思路：每走一步先向右探路；若前方是岩壁 (IN==1) 就左转继续扫描，通路就直行！
loop:
  IMM 2
  MOV R0, OUT       ; 1. 先右转贴紧右壁
check:
  MOV IN, R1        ; 2. 读取前方激光雷达 (0=空, 1=墙, 2=信标)
  IMM 1
  MOV R0, R2
  SUB               ; 3. R3 = IN - 1 (等于 0 说明前方撞墙!)
  JEQ blocked       ; 4. 若前方是墙，跳去左转重扫
  IMM 1
  MOV R0, OUT       ; 5. 前方畅通或到达信标 -> 立刻前进！
  JMP loop
blocked:
  IMM 0
  MOV R0, OUT       ; 6. 原地左转 90° 再测雷达
  JMP check`;

export const EXTRA_MEGA_PROJECTS: MegaProjectDef[] = [
  {
    id: 'mega-datagrid',
    code: 'MEGA-05',
    engine: 'digital',
    title: {
      zh: '城市微电网 2-Bit 算术负荷调度器',
      en: 'City Microgrid 2-Bit ALU Load Dispatcher',
    },
    subtitle: {
      zh: '2 位硬件二进制行波加法器 × 进位级联传递 × 4MW 超载跳闸断路器',
      en: '2-Bit Hardware Ripple-Carry Adder · Carry Propagation · 4MW Overload Breaker',
    },
    estimatedMinutes: '20–30 min',
    trueGoal: {
      zh: '用纯数字硬件实时计算光伏区 A（A1,A0 = 0~3MW）与风电区 B（B1,B0 = 0~3MW）的二进制精确总和：输出低两位 S1, S0 与超载跳闸信号 TRIP（进位 C2）。总功率 0~3MW 保持平稳并网（TRIP=0），一旦达到 4~6MW 必须精准拉响 TRIP=1 保护城市主变电站！',
      en: 'Compute the exact binary sum of Solar A (A1,A0 = 0..3MW) + Wind B (B1,B0 = 0..3MW) in pure hardware: drive S1, S0 and Overload Breaker TRIP (Carry C2). Keep TRIP=0 at 0..3MW and fire TRIP=1 at 4..6MW to save the city transformer!',
    },
    storyBrief: {
      zh: '新能源大市的光伏与风电并入同一座 3MW 城市变电站！旧调度箱只给最低位接了半加器，既不算高位加法，也不传递低位进位——结果 1+1=2MW 算成 0MW、3+1=4MW 根本不跳闸，变电站差点当场炸毁！请亲手搭建 2 位硬件二进制加法器（现代 CPU ALU 的核心心脏）！',
      en: 'Solar and Wind districts share a 3MW city transformer! The legacy panel only wired bit 0 and ignored carry propagation—so 3MW+1MW never trips the breaker! Build a real 2-bit hardware ripple-carry adder—the beating heart of every CPU ALU!',
    },
    starRules: {
      star1: { zh: '★ 铜星：16 拍全负荷工况下二进制和（S1,S0）与跳闸（TRIP）100% 精准', en: '★ Bronze: 100% exact binary sum (S1,S0) & breaker (TRIP) across all 16 load ticks' },
      star2: { zh: '★★ 银星：逻辑元件总数 ≤ 6 颗（善用半加器模块化复用）', en: '★★ Silver: Total logic elements ≤ 6' },
      star3: { zh: '★★★ 金星：第一性极简 4 元件行波加法器（3 颗 HALF + 1 颗 OR）', en: '★★★ Gold: Minimal 4-element ripple-carry ALU (3× HALF + 1× OR!)' },
    },
    allowedDigital: ['half_adder', 'xor', 'and', 'or'],
    partCosts: {
      in_bit: 0,
      out_bit: 0,
      half_adder: 1,
      xor: 1,
      and: 1,
      or: 1,
    },
    silverBudget: 6,
    goldBudget: 4,
    waves: [
      {
        id: 'dg-w1',
        index: 1,
        title: { zh: '第 1 波 · 清晨轻载与低位进位', en: 'Wave 1 · Dawn Load & Bit-0 Carry' },
        subtitle: { zh: '0+0、1+0、0+2、1+1=2MW（检验低位向高位进位）', en: '0..2MW including 1+1=2MW carry into S1' },
        durationTicks: 4,
      },
      {
        id: 'dg-w2',
        index: 2,
        title: { zh: '第 2 波 · 正午 3MW 满载极限', en: 'Wave 2 · Noon 3MW Rated Limit' },
        subtitle: { zh: '1+2、2+1、3+0、0+3 全部正好 3MW，严禁误跳闸！', en: 'All exact 3MW combos — must stay online (TRIP=0)' },
        durationTicks: 4,
      },
      {
        id: 'dg-w3',
        index: 3,
        title: { zh: '第 3 波 · 午后级联进位超载（4~5MW）', en: 'Wave 3 · Ripple-Carry Overload (4–5MW)' },
        subtitle: { zh: '2+2、3+1、1+3、2+3 考验行波进位准确触发 TRIP=1', en: '3+1 & 1+3 ripple carries must trip breaker immediately' },
        durationTicks: 4,
      },
      {
        id: 'dg-w4',
        index: 4,
        title: { zh: '第 4 波 · 酷暑 6MW 极值与削峰复电', en: 'Wave 4 · 6MW Peak & Recovery' },
        subtitle: { zh: '3+3=6MW（110₂）满负荷保护，随后回落 3MW 秒级恢复', en: 'Handle 3+3=6MW (110₂) and cleanly recover to 3MW' },
        durationTicks: 4,
      },
    ],
    // Starter board: Only wires A0, B0 into one half_adder -> S0 (missing S1, carry chain, TRIP!)
    initialDigital: {
      components: [
        { id: 'inA0', type: 'in_bit', x: 3, y: 2, value: 0, locked: true, label: 'A0' },
        { id: 'inB0', type: 'in_bit', x: 3, y: 5, value: 0, locked: true, label: 'B0' },
        { id: 'inA1', type: 'in_bit', x: 3, y: 8, value: 0, locked: true, label: 'A1' },
        { id: 'inB1', type: 'in_bit', x: 3, y: 11, value: 0, locked: true, label: 'B1' },
        { id: 'ha0', type: 'half_adder', x: 9, y: 3, label: 'HA0' },
        { id: 'outS0', type: 'out_bit', x: 21, y: 2, locked: true, label: 'S0' },
        { id: 'outS1', type: 'out_bit', x: 21, y: 7, locked: true, label: 'S1' },
        { id: 'outTrip', type: 'out_bit', x: 21, y: 11, locked: true, label: 'TRIP' },
      ],
      wires: [
        { id: 'w1', fromComp: 'inA0', fromPin: 0, toComp: 'ha0', toPin: 0 },
        { id: 'w2', fromComp: 'inB0', fromPin: 0, toComp: 'ha0', toPin: 1 },
        { id: 'w3', fromComp: 'ha0', fromPin: 2, toComp: 'outS0', toPin: 0 },
      ],
    },
    // Gold ★★★ Solution: 4 elements! HA0(A0,B0)->(S0,C0), HA1(A1,B1)->(P1,G1), HA2(P1,C0)->(S1,G2), OR(G1,G2)->TRIP!
    solutionDigital: {
      components: [
        { id: 'inA0', type: 'in_bit', x: 3, y: 2, value: 0, locked: true, label: 'A0' },
        { id: 'inB0', type: 'in_bit', x: 3, y: 5, value: 0, locked: true, label: 'B0' },
        { id: 'inA1', type: 'in_bit', x: 3, y: 8, value: 0, locked: true, label: 'A1' },
        { id: 'inB1', type: 'in_bit', x: 3, y: 11, value: 0, locked: true, label: 'B1' },
        { id: 'ha0', type: 'half_adder', x: 9, y: 3, label: 'HA0' },
        { id: 'ha1', type: 'half_adder', x: 9, y: 9, label: 'HA1' },
        { id: 'ha2', type: 'half_adder', x: 14, y: 7, label: 'HA2' },
        { id: 'orCarry', type: 'or', x: 17, y: 11, label: 'OR' },
        { id: 'outS0', type: 'out_bit', x: 21, y: 2, locked: true, label: 'S0' },
        { id: 'outS1', type: 'out_bit', x: 21, y: 7, locked: true, label: 'S1' },
        { id: 'outTrip', type: 'out_bit', x: 21, y: 11, locked: true, label: 'TRIP' },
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
        { id: 'w9', fromComp: 'ha1', fromPin: 3, toComp: 'orCarry', toPin: 0 },
        { id: 'w10', fromComp: 'ha2', fromPin: 3, toComp: 'orCarry', toPin: 1 },
        { id: 'w11', fromComp: 'orCarry', fromPin: 2, toComp: 'outTrip', toPin: 0 },
      ],
    },
    hints: [
      {
        title: { zh: 'L1 · 拆解真底：什么是“全加器（Full Adder）”？', en: 'L1 · First Principles: Decomposing a Full Adder' },
        body: {
          zh: '最低位只有 A0 和 B0 两个输入，1 颗半加器（HA0）就够算出 S0 和低位进位 C0！但高位（2MW 位）有 3 个输入：A1、B1 和来自低位的进位 C0——这就是必须搭出“全加器”的原因！',
          en: 'Bit 0 only adds 2 inputs (A0, B0) using 1 Half Adder (HA0 -> S0, C0). Bit 1 must add 3 inputs: A1, B1, AND Carry C0 from Bit 0 — that’s a Full Adder!',
        },
      },
      {
        title: { zh: 'L2 · 两颗半加器 + 一颗或门 = 一颗标准全加器！', en: 'L2 · 2 Half Adders + 1 OR Gate = 1 Full Adder!' },
        body: {
          zh: '先把 A1、B1 送进 HA1，得到局部和 P1 与进位 G1；再把 P1 和低位进位 C0 送进 HA2，得到的 SUM 就是最终的 S1！只要 G1 或 HA2 的进位 G2 任意一个为 1（用 OR 门合起来），总和就一定 ≥ 4MW，立刻触发 TRIP=1！',
          en: 'Feed A1, B1 into HA1 -> (P1, G1). Then feed P1 and C0 into HA2 -> (S1, G2). Finally OR(G1, G2) gives the exact 4MW carry-out breaker TRIP!',
        },
      },
      {
        title: { zh: 'L3 · 4 元件极简 2-Bit 行波加法器（★★★）', en: 'L3 · 4-Element Gold 2-Bit Ripple-Carry ALU (★★★)' },
        body: {
          zh: 'HA0(A0,B0)→S0 & C0；HA1(A1,B1)→P1 & G1；HA2(P1,C0)→S1 & G2；OR(G1,G2)→TRIP！仅仅 4 颗元件就能把电路变成一台真正的二进制算术计算机！',
          en: 'HA0(A0,B0)→S0,C0; HA1(A1,B1)→P1,G1; HA2(P1,C0)→S1,G2; OR(G1,G2)→TRIP! Just 4 elements for a full ★★★ Gold binary ALU!',
        },
      },
    ],
    feynmanQuestion: {
      prompt: {
        zh: '【工程复盘 · 费曼验真】为什么 3MW（11₂）+ 1MW（01₂）= 4MW（100₂）时，哪怕高位原本是 1 和 0（没发生 1+1），断路器 TRIP 依然能准确跳闸？',
        en: '[Feynman Debrief] When adding 3MW (11₂) + 1MW (01₂) = 4MW (100₂), neither A1 nor B1 are both 1—so how does the breaker TRIP still fire?',
      },
      options: [
        {
          kind: 'truth',
          text: {
            zh: '因为低位 1+1 产生的进位 C0=1 像多米诺骨牌一样传给了高位第二颗半加器 HA2，与高位局部和 P1=1 相遇再次满二进一，通过最外层 OR 门把进位推出到 TRIP=1！',
            en: 'Bit 0’s carry (C0=1) ripples like a domino into Bit 1’s second half-adder HA2, meets P1=1 to generate a second carry G2=1, and drives TRIP=1 through the OR gate!',
          },
          feedback: {
            zh: '彻底贯通！这就是“行波进位加法器（Ripple-Carry Adder）”的本质——把这种 1-bit 全加器串联 64 级，就是你手机和电脑里 64 位 CPU 算术单元的底层原理！',
            en: 'Complete mastery! Chain 64 of these exact full-adder stages together and you have the core arithmetic engine inside every modern 64-bit CPU!',
          },
        },
        {
          kind: 'jargon',
          text: {
            zh: '因为异或门在高维布尔向量空间中自动完成了超前进位映射。',
            en: 'XOR gates automatically execute carry-lookahead mapping in high-dimensional Boolean space.',
          },
          feedback: {
            zh: '黑话警报！单靠 XOR 根本没有进位能力，真正把 3+1 推到 4 的是半加器的进位引脚逐级传递（C0 → HA2 → OR → TRIP）。',
            en: 'Jargon alert! XOR alone cannot carry—it is the physical carry cascade (C0 → HA2 → OR → TRIP) that turns 3+1 into 4!',
          },
        },
        {
          kind: 'myth',
          text: {
            zh: '只需要把 A1 和 B1 用 AND 门连到 TRIP，就能检测出所有 ≥ 4MW 的超载。',
            en: 'A single AND(A1, B1) gate wired to TRIP is enough to catch every ≥ 4MW overload.',
          },
          feedback: {
            zh: '经典漏算误区！AND(A1, B1) 只能抓到 2+2、2+3、3+3，会在第 3 波 3+1=4MW（A1=1, B1=0）时漏掉级联进位，直接烧毁主变压器！',
            en: 'Classic trap! AND(A1, B1) misses 3+1=4MW and 1+3=4MW where the overflow comes from a ripple carry out of bit 0!',
          },
        },
      ],
    },
  },

  {
    id: 'mega-rover',
    code: 'MEGA-06',
    engine: 'cpu',
    title: {
      zh: '深空火星车 ARC-8 自主巡航计算中枢',
      en: 'Mars Rover ARC-8 Autonomous CPU Capstone',
    },
    subtitle: {
      zh: '终极图灵收官战役 × 真实 ARC-8 汇编指令 × 4 大火星陨坑迷宫自主搜救',
      en: 'Grand Turing Capstone · Real ARC-8 Assembly · 4 Autonomous Martian Crater Mazes',
    },
    estimatedMinutes: '25–40 min',
    trueGoal: {
      zh: '用我们亲手造出来的 8 位图灵机（ARC-8 CPU）编写一套通用自主导航汇编内核：通过读取激光雷达 IN（0=通路, 1=岩壁, 2=信标）并驱动马达 OUT（0=左转, 1=前进, 2=右转），在不写死路径的前提下，靠同一份代码连续穿越 4 座越来越复杂的火星陨坑迷宫！',
      en: 'Write ONE general-purpose ARC-8 assembly navigation kernel using Radar IN (0=open, 1=wall, 2=beacon) and Motor OUT (0=left, 1=forward, 2=right) to autonomously rescue all 4 escalating Martian crater mazes without hardcoding turns!',
    },
    storyBrief: {
      zh: '地球到火星有 20 分钟通信延迟，人工遥控根本来不及！旧版火星车固件只会死板直行，第 2 座断崖一拐弯就会撞墙趴窝。作为《伏特到图灵》的终极收官战役，请直接用寄存器、ALU 减法与条件跳转指令，让硅基大脑自己“看路、思考、脱困、找回信标”！',
      en: 'With a 20-minute Mars signal delay, remote control is impossible! The legacy firmware only drives straight and crashes on Wave 2’s cliff. For our Volts-to-Turing grand finale, program the ARC-8 CPU using registers, ALU SUB, and conditional jumps so the rover navigates all 4 craters on its own!',
    },
    starRules: {
      star1: { zh: '★ 铜星：同一套 ARC-8 汇编程序自主通关全部 4 座火星陨坑迷宫', en: '★ Bronze: One ARC-8 program autonomously clears all 4 Martian crater mazes' },
      star2: { zh: '★★ 银星：编译后机器指令数 ≤ 26 条（严控航天 ROM 体积）', en: '★★ Silver: Compiled machine code ≤ 26 instructions' },
      star3: { zh: '★★★ 金星：第一性极简右手法则内核（≤ 18 条指令，横扫一切迷宫！）', en: '★★★ Gold: Minimal First Principles Right-Hand Rule kernel (≤ 18 instructions!)' },
    },
    partCosts: {},
    silverBudget: 26,
    goldBudget: 18,
    waves: [
      {
        id: 'rv-w1',
        index: 1,
        title: { zh: '第 1 波 · 奥林帕斯直谷试驾', en: 'Wave 1 · Olympus Straight Canyon' },
        subtitle: { zh: '直线通道校验前进马达（OUT=1）与信标停机', en: 'Verify forward drive (OUT=1) and beacon lock' },
        durationTicks: 8,
      },
      {
        id: 'rv-w2',
        index: 2,
        title: { zh: '第 2 波 · 熔岩 L 型断崖', en: 'Wave 2 · Lava L-Turn Ridge' },
        subtitle: { zh: '遇墙必须读雷达 IN==1 并转向，禁止硬撞死循环', en: 'Read radar IN==1 and turn cleanly around cliffs' },
        durationTicks: 10,
      },
      {
        id: 'rv-w3',
        index: 3,
        title: { zh: '第 3 波 · 陨石 S 型回廊', en: 'Wave 3 · Meteor S-Bend Corridor' },
        subtitle: { zh: '左右连续弯道：只会单向转弯的假算法会立刻卡死', en: 'Both left & right bends — breaks naive one-way turns' },
        durationTicks: 12,
      },
      {
        id: 'rv-w4',
        index: 4,
        title: { zh: '第 4 波 · 死胡同深渊迷宫', en: 'Wave 4 · Dead-End Abyss Labyrinth' },
        subtitle: { zh: '包含诱导死胡同与 U 型掉头，检验真正通用图灵算法', en: 'Includes dead-end pockets requiring autonomous U-turns' },
        durationTicks: 14,
      },
    ],
    initialCpuCode: ROVER_STARTER_CODE,
    solutionCpuCode: ROVER_GOLD_CODE,
    hints: [
      {
        title: { zh: 'L1 · 为什么“背步骤”抄作业在火星行不通？', en: 'L1 · Why Hardcoding Moves Fails on Mars' },
        body: {
          zh: '同一套代码必须连续跑过 4 张完全不同的未知地图！所以不要写死“走 3 步左转”，而是用传感器闭环：先读前方雷达 MOV IN, R1，再用 IMM 1; MOV R0, R2; SUB 算出 R3 = IN - 1，只要 JEQ 成立就说明前方是岩壁！',
          en: 'One program must solve 4 different maps! Build a closed-loop sensor check: MOV IN, R1 then subtract 1 (IMM 1; MOV R0, R2; SUB) — if JEQ triggers, a wall is directly ahead!',
        },
      },
      {
        title: { zh: 'L2 · 极简第一性算法：右手法则（贴墙巡航）', en: 'L2 · First Principles Algorithm: Right-Hand Wall Follower' },
        body: {
          zh: '任何连通迷宫都有一条绝不迷路的铁律：每走完 1 步，先右转（OUT=2）试探右侧有没有新路；如果前方是墙（IN==1），就原地左转（OUT=0）再看雷达，直到前方不再是墙，立刻前进 1 步（OUT=1）并回到开头循环！遇到死胡同会自动连转三次掉头脱困！',
          en: 'The Right-Hand Rule beats every simply-connected maze: after each move, turn right (OUT=2); while front radar IN==1, turn left (OUT=0) and re-check; once clear, step forward (OUT=1) and loop! It even escapes dead ends automatically!',
        },
      },
      {
        title: { zh: 'L3 · 16 指令极简航天级 ARC-8 内核（★★★）', en: 'L3 · 16-Instruction Gold ARC-8 Kernel (★★★)' },
        body: {
          zh: 'loop: IMM 2; MOV R0, OUT → check: MOV IN, R1; IMM 1; MOV R0, R2; SUB; JEQ blocked; IMM 1; MOV R0, OUT; JMP loop → blocked: IMM 0; MOV R0, OUT; JMP check。仅 16 条 8 位机器码，通杀全部 4 座火星迷宫！',
          en: 'loop: turn right → check: read IN, SUB 1, JEQ blocked, else move forward & JMP loop → blocked: turn left & JMP check. Only 16 machine instructions for all 4 craters!',
        },
      },
    ],
    feynmanQuestion: {
      prompt: {
        zh: '【终极复盘 · 费曼验真】从第 1 关的灯塔电瓶到第 6 关的火星车汇编，为什么这 16 条极简机器指令能替代无数专用电路、通杀所有未知迷宫？',
        en: '[Grand Capstone Debrief] From Wave 1’s Lighthouse battery to this 16-instruction Mars Rover, why can stored software solve every unseen maze without rewiring hardware?',
      },
      options: [
        {
          kind: 'truth',
          text: {
            zh: '因为“存储程序 + ALU 比较 + 条件跳转（JEQ/JMP）”让同一块硬件拥有了反馈闭环与图灵完备性：CPU 不断读取真实传感器（IN）并动态改写下一步指令指针（PC），把物理世界的万千变化统一成了极简规则！',
            en: 'Stored instructions + ALU comparison + conditional jumps (JEQ/JMP) create a Turing-complete feedback loop: the same silicon reads live sensors (IN) and dynamically redirects PC to handle unseen worlds!',
          },
          feedback: {
            zh: '恭喜毕业！你已经真正走完了从“伏特（电子与欧姆定律）”→“逻辑门”→“硬件记忆”→“二进制算术”→“图灵通用计算机”的完整第一性之旅！',
            en: 'Grand Graduation! You have mastered the complete First Principles arc from Volts & Ohm’s Law → Logic Gates → Hardware Memory → Binary ALU → Universal Turing Computing!',
          },
        },
        {
          kind: 'jargon',
          text: {
            zh: '因为 8 位寄存器堆在冯·诺依曼瓶颈下通过指令流水线预测了地形拓扑。',
            en: 'The 8-bit register file predicts terrain topology via speculative Von Neumann pipelining.',
          },
          feedback: {
            zh: '黑话警报！ARC-8 既没有流水线也没有预测器，它靠的是“读传感器 → 减法判零 → 条件跳转”这一最朴素的反馈控制循环。',
            en: 'Jargon alert! ARC-8 has no speculative predictor—its power comes purely from Sense → Compare → Conditional Branch!',
          },
        },
        {
          kind: 'myth',
          text: {
            zh: '其实只需要一直发 IMM 1 和 MOV R0, OUT，不用任何条件跳转也能走出所有迷宫。',
            en: 'Just repeating IMM 1 and MOV R0, OUT with zero conditional jumps can solve any maze.',
          },
          feedback: {
            zh: '没有条件跳转的 CPU 只是一个死板节拍器，遇上第一面拐角岩壁就会原地撞到天荒地老！条件分支才是“计算智能”诞生的瞬间。',
            en: 'Without conditional branching, a CPU is just a blind metronome that slams into the first wall forever! Branching is where computation truly comes alive.',
          },
        },
      ],
    },
  },
];

export function runDataGridMegaTrial(
  comps: DigitalComponent[],
  wires: CircuitWire[]
): MegaTrialSummary {
  const project = EXTRA_MEGA_PROJECTS.find((p) => p.id === 'mega-datagrid')!;
  const gateCount = comps.filter(
    (c) => c.type !== 'in_bit' && c.type !== 'out_bit'
  ).length;
  const timeline: MegaTickSnapshot[] = [];
  const waveOutcomes: MegaWaveOutcome[] = project.waves.map((w) => ({
    waveIndex: w.index,
    status: 'pending',
    detailZh: w.subtitle.zh,
    detailEn: w.subtitle.en,
  }));

  const inA0 = comps.find((c) => c.label === 'A0' || c.id === 'inA0');
  const inA1 = comps.find((c) => c.label === 'A1' || c.id === 'inA1');
  const inB0 = comps.find((c) => c.label === 'B0' || c.id === 'inB0');
  const inB1 = comps.find((c) => c.label === 'B1' || c.id === 'inB1');
  const outS0 = comps.find((c) => c.label === 'S0' || c.id === 'outS0');
  const outS1 = comps.find((c) => c.label === 'S1' || c.id === 'outS1');
  const outTrip = comps.find((c) => c.label === 'TRIP' || c.id === 'outTrip');

  if (!inA0 || !inA1 || !inB0 || !inB1 || !outS0 || !outS1 || !outTrip) {
    return {
      passed: false,
      stars: 0,
      buildCost: gateCount,
      peakPowerW: 0,
      peakTempC: 30,
      gateCount,
      failedAtWave: 1,
      failReasonZh: '缺少微电网输入（A0/A1/B0/B1）或输出端口（S0/S1/TRIP），请重置大关恢复锁定引脚。',
      failReasonEn: 'Missing microgrid I/O pins (A0/A1/B0/B1/S0/S1/TRIP). Reset project to restore.',
      waveOutcomes,
      timeline,
    };
  }

  const totalTicks = DATAGRID_SCENARIO_TICKS.length;

  for (let idx = 0; idx < totalTicks; idx++) {
    const sc = DATAGRID_SCENARIO_TICKS[idx];
    const tickedComps = comps.map((c) => {
      if (c.id === inA0.id) return { ...c, value: sc.a0 };
      if (c.id === inA1.id) return { ...c, value: sc.a1 };
      if (c.id === inB0.id) return { ...c, value: sc.b0 };
      if (c.id === inB1.id) return { ...c, value: sc.b1 };
      return c;
    });

    const evalRes = evaluateDigitalCircuit(tickedComps, wires);
    if (evalRes.hasCycle) {
      const failReasonZh = '检测到组合逻辑零延迟死循环！2 位加法器是纯前向组合电路，不能把输出绕回输入！';
      const failReasonEn = 'Zero-delay combinational cycle detected! A 2-bit adder must be purely feed-forward!';
      waveOutcomes[sc.waveIndex - 1] = {
        waveIndex: sc.waveIndex,
        status: 'failed',
        detailZh: failReasonZh,
        detailEn: failReasonEn,
      };
      return {
        passed: false,
        stars: 0,
        buildCost: gateCount,
        peakPowerW: 0,
        peakTempC: 30,
        gateCount,
        failedAtWave: sc.waveIndex,
        failReasonZh,
        failReasonEn,
        waveOutcomes,
        timeline,
      };
    }

    const s0 = (evalRes.pinValues[`${outS0.id}:0`] ?? 0) as 0 | 1;
    const s1 = (evalRes.pinValues[`${outS1.id}:0`] ?? 0) as 0 | 1;
    const trip = (evalRes.pinValues[`${outTrip.id}:0`] ?? 0) as 0 | 1;

    const solarA = sc.a1 * 2 + sc.a0;
    const windB = sc.b1 * 2 + sc.b0;
    const expectedSum = solarA + windB;
    const expectedS0 = (expectedSum & 1) as 0 | 1;
    const expectedS1 = ((expectedSum >> 1) & 1) as 0 | 1;
    const expectedTrip = ((expectedSum >> 2) & 1) as 0 | 1;
    const actualSum = trip * 4 + s1 * 2 + s0;

    let failed = false;
    let failReasonZh: string | undefined;
    let failReasonEn: string | undefined;
    let gridOverloadFault = false;

    if (s0 !== expectedS0 || s1 !== expectedS1 || trip !== expectedTrip) {
      failed = true;
      if (expectedTrip === 1 && trip === 0) {
        gridOverloadFault = true;
        failReasonZh = `第 ${sc.waveIndex} 波变电站超载炸毁！${solarA}MW + ${windB}MW = ${expectedSum}MW（≥4MW），断路器 TRIP 却输出 0！请用 OR 门把高位两个进位汇入 TRIP！`;
        failReasonEn = `Wave ${sc.waveIndex}: Transformer overload! ${solarA}MW + ${windB}MW = ${expectedSum}MW (≥4MW), but TRIP=0! Combine MSB carries via OR into TRIP!`;
      } else if (expectedTrip === 0 && trip === 1) {
        failReasonZh = `第 ${sc.waveIndex} 波发生误跳闸停电！${solarA}MW + ${windB}MW = ${expectedSum}MW（≤3MW 安全），TRIP 却错误拉闸为 1！`;
        failReasonEn = `Wave ${sc.waveIndex}: False breaker trip! ${solarA}MW + ${windB}MW = ${expectedSum}MW is safe (≤3MW), yet TRIP=1!`;
      } else {
        failReasonZh = `第 ${sc.waveIndex} 波算术计量错误！${solarA}MW + ${windB}MW 应得 ${expectedSum}MW（TRIP=${expectedTrip}, S1=${expectedS1}, S0=${expectedS0}），实际输出 ${actualSum}MW（TRIP=${trip}, S1=${s1}, S0=${s0}）！请检查低位进位 C0 是否送入高位全加器！`;
        failReasonEn = `Wave ${sc.waveIndex}: Binary sum mismatch! ${solarA}+${windB} expects ${expectedSum}MW (TRIP=${expectedTrip}, S1=${expectedS1}, S0=${expectedS0}), got ${actualSum}MW! Check Bit-0 carry into Bit-1!`;
      }
    }

    timeline.push({
      tick: idx + 1,
      totalTicks,
      waveIndex: sc.waveIndex,
      failed,
      failReasonZh,
      failReasonEn,
      solarA,
      windB,
      expectedSum,
      actualSum,
      actualS0: s0,
      actualS1: s1,
      tripActive: trip === 1,
      gridOverloadFault,
      eventLabel: sc.eventLabel,
    });

    if (failed) {
      waveOutcomes[sc.waveIndex - 1] = {
        waveIndex: sc.waveIndex,
        status: 'failed',
        detailZh: failReasonZh ?? '算术调度错误',
        detailEn: failReasonEn ?? 'ALU dispatch mismatch',
      };
      return {
        passed: false,
        stars: 0,
        buildCost: gateCount,
        peakPowerW: expectedSum,
        peakTempC: gridOverloadFault ? 135 : 42,
        gateCount,
        failedAtWave: sc.waveIndex,
        failReasonZh,
        failReasonEn,
        waveOutcomes,
        timeline,
      };
    }

    const nextWave = DATAGRID_SCENARIO_TICKS[idx + 1]?.waveIndex;
    if (nextWave !== sc.waveIndex) {
      waveOutcomes[sc.waveIndex - 1] = {
        waveIndex: sc.waveIndex,
        status: 'passed',
        detailZh:
          sc.waveIndex === 2
            ? '3MW 满载全组合精确零误跳 ✓'
            : sc.waveIndex === 3
              ? '行波级联进位 4~5MW 秒级跳闸 ✓'
              : sc.waveIndex === 4
                ? '6MW 极值（110₂）与复电全部精准 ✓'
                : '低位进位与算术和 100% 精准 ✓',
        detailEn:
          sc.waveIndex === 2
            ? '3MW peak balanced · zero false trips ✓'
            : sc.waveIndex === 3
              ? 'Ripple-carry 4–5MW overload trip verified ✓'
              : sc.waveIndex === 4
                ? '6MW (110₂) peak & recovery verified ✓'
                : 'Low-bit sum & carry 100% verified ✓',
      };
    }
  }

  let stars: 1 | 2 | 3 = 1;
  if (gateCount <= project.silverBudget) stars = 2;
  if (gateCount <= project.goldBudget) stars = 3;

  return {
    passed: true,
    stars,
    buildCost: gateCount,
    peakPowerW: 6,
    peakTempC: 48,
    gateCount,
    waveOutcomes,
    timeline,
  };
}

export function runRoverMegaTrial(source: string): MegaTrialSummary {
  const project = EXTRA_MEGA_PROJECTS.find((p) => p.id === 'mega-rover')!;
  const waveOutcomes: MegaWaveOutcome[] = project.waves.map((w) => ({
    waveIndex: w.index,
    status: 'pending',
    detailZh: w.subtitle.zh,
    detailEn: w.subtitle.en,
  }));

  const { instructions, errors } = assembleArc8(source);
  const instructionCount = instructions.length;

  if (errors.length > 0 || instructionCount === 0) {
    const firstErr = errors[0];
    const failReasonZh = firstErr
      ? `汇编编译错误（第 ${firstErr.line} 行）：${firstErr.message}`
      : '程序为空！请输入至少一条 ARC-8 汇编指令。';
    const failReasonEn = firstErr
      ? `Assembly error (line ${firstErr.line}): ${firstErr.message}`
      : 'Program is empty! Add ARC-8 assembly instructions.';
    waveOutcomes[0] = {
      waveIndex: 1,
      status: 'failed',
      detailZh: failReasonZh,
      detailEn: failReasonEn,
    };
    return {
      passed: false,
      stars: 0,
      buildCost: instructionCount,
      peakPowerW: 0,
      peakTempC: 0,
      gateCount: instructionCount,
      failedAtWave: 1,
      failReasonZh,
      failReasonEn,
      waveOutcomes,
      timeline: [],
    };
  }

  const timeline: MegaTickSnapshot[] = [];
  let globalTick = 0;

  for (const crater of ROVER_CRATER_WAVES) {
    let st = createArc8State([], {
      grid: crater.grid,
      startX: crater.startX,
      startY: crater.startY,
      startDir: crater.startDir,
    });

    // Capture initial frame + frames whenever rover moves or turns (sampled cleanly to ~10-16 frames per wave)
    const waveFrames: Array<{
      x: number;
      y: number;
      dir: 0 | 1 | 2 | 3;
      trail: Array<{ x: number; y: number }>;
      reachedExit: boolean;
      regs: { R0: number; R1: number; R2: number; R3: number; R4: number; R5: number };
      pc: number;
      lastLine: number | null;
      ticks: number;
    }> = [];

    const pushFrame = () => {
      if (!st.maze) return;
      waveFrames.push({
        x: st.maze.x,
        y: st.maze.y,
        dir: st.maze.dir,
        trail: st.maze.trail.map((pt) => ({ ...pt })),
        reachedExit: st.maze.reachedExit,
        regs: { ...st.regs },
        pc: st.pc,
        lastLine: st.lastExecutedLine,
        ticks: st.ticks,
      });
    };

    pushFrame();

    while (!st.halted && st.ticks < crater.maxTicks) {
      const prevX = st.maze?.x;
      const prevY = st.maze?.y;
      const prevDir = st.maze?.dir;
      st = stepArc8(st, instructions);
      if (
        st.maze &&
        (st.maze.x !== prevX ||
          st.maze.y !== prevY ||
          st.maze.dir !== prevDir ||
          st.maze.reachedExit)
      ) {
        pushFrame();
      }
    }

    const reached = Boolean(st.maze?.reachedExit);
    // Downsample frames per crater so live animation is punchy (max 14 frames per crater, always keeping first & last!)
    const maxFrames = 14;
    const selectedFrames =
      waveFrames.length <= maxFrames
        ? waveFrames
        : Array.from({ length: maxFrames }, (_, i) => {
            const idx = Math.round((i / (maxFrames - 1)) * (waveFrames.length - 1));
            return waveFrames[idx];
          });

    selectedFrames.forEach((f, fIdx) => {
      globalTick++;
      const isLast = fIdx === selectedFrames.length - 1;
      const failedHere = isLast && !reached;
      const failReasonZh = failedHere
        ? crater.waveIndex === 2
          ? `第 2 波火星车在熔岩断崖拐角卡死！（耗时 ${st.ticks} 拍未抵达信标）请读取前方雷达 MOV IN, R1，遇到岩壁（1）时转向避障！`
          : crater.waveIndex === 3
            ? `第 3 波 S 型回廊巡航失败！（耗时 ${st.ticks} 拍）单向转弯无法兼顾左右弯道，请用「右手法则」先右探路、遇墙左转！`
            : `第 ${crater.waveIndex} 波「${crater.name.zh}」超时未抵达信标！（已耗尽 ${st.ticks} 拍）请完善死胡同自动掉头逻辑！`
        : undefined;
      const failReasonEn = failedHere
        ? crater.waveIndex === 2
          ? `Wave 2: Rover stalled at the Lava L-Turn cliff after ${st.ticks} ticks! Read radar (MOV IN, R1) and turn when IN==1!`
          : crater.waveIndex === 3
            ? `Wave 3: Rover stalled in the S-Bend after ${st.ticks} ticks! Implement a general wall-follower (Right-Hand Rule) for both left & right bends!`
            : `Wave ${crater.waveIndex} (${crater.name.en}): Rover timed out after ${st.ticks} ticks before reaching the beacon!`
        : undefined;

      timeline.push({
        tick: globalTick,
        totalTicks: 0, // filled below
        waveIndex: crater.waveIndex,
        failed: failedHere,
        failReasonZh,
        failReasonEn,
        roverGrid: crater.grid,
        roverX: f.x,
        roverY: f.y,
        roverDir: f.dir,
        roverTrail: f.trail,
        roverReachedExit: f.reachedExit,
        roverRegs: f.regs,
        roverPc: f.pc,
        roverLastLine: f.lastLine,
        roverTicks: f.ticks,
        roverInstructionCount: instructionCount,
        eventLabel: {
          zh: f.reachedExit
            ? `第 ${crater.waveIndex} 波 · 成功抵达「${crater.name.zh}」救援信标！（${f.ticks} 拍）`
            : `第 ${crater.waveIndex} 波 · 巡航「${crater.name.zh}」(${f.x},${f.y}) · PC=${f.pc}`,
          en: f.reachedExit
            ? `Wave ${crater.waveIndex} · Beacon Reached in ${crater.name.en}! (${f.ticks} ticks)`
            : `Wave ${crater.waveIndex} · Navigating ${crater.name.en} (${f.x},${f.y}) · PC=${f.pc}`,
        },
      });
    });

    if (!reached) {
      const lastSnap = timeline[timeline.length - 1];
      timeline.forEach((s) => {
        s.totalTicks = timeline.length;
      });
      waveOutcomes[crater.waveIndex - 1] = {
        waveIndex: crater.waveIndex,
        status: 'failed',
        detailZh: lastSnap?.failReasonZh ?? '火星车未能抵达信标',
        detailEn: lastSnap?.failReasonEn ?? 'Rover failed to reach beacon',
      };
      return {
        passed: false,
        stars: 0,
        buildCost: instructionCount,
        peakPowerW: 0,
        peakTempC: 0,
        gateCount: instructionCount,
        failedAtWave: crater.waveIndex,
        failReasonZh: lastSnap?.failReasonZh,
        failReasonEn: lastSnap?.failReasonEn,
        waveOutcomes,
        timeline,
      };
    }

    waveOutcomes[crater.waveIndex - 1] = {
      waveIndex: crater.waveIndex,
      status: 'passed',
      detailZh: `自主抵达「${crater.name.zh}」信标（${st.ticks} 拍）✓`,
      detailEn: `Autonomous beacon lock in ${crater.name.en} (${st.ticks} ticks) ✓`,
    };
  }

  timeline.forEach((s) => {
    s.totalTicks = timeline.length;
  });

  let stars: 1 | 2 | 3 = 1;
  if (instructionCount <= project.silverBudget) stars = 2;
  if (instructionCount <= project.goldBudget) stars = 3;

  return {
    passed: true,
    stars,
    buildCost: instructionCount,
    peakPowerW: 0,
    peakTempC: 0,
    gateCount: instructionCount,
    waveOutcomes,
    timeline,
  };
}

/* ============================================================================
 * 6-CHAPTER CAMPAIGN MASTERY & CHIEF ENGINEER RANK CALCULATION (PURE LOGIC)
 * ============================================================================ */

export const MEGA_CAMPAIGN_ORDER: MegaProjectId[] = [
  'mega-lighthouse',
  'mega-railway',
  'mega-hospital',
  'mega-reactor',
  'mega-datagrid',
  'mega-rover',
];

export const MEGA_PROJECT_DOMAINS: Record<MegaProjectId, BiText> = {
  'mega-lighthouse': { zh: '模拟配电 · 欧姆与热护栏', en: 'Analog · Ohm & Thermal' },
  'mega-railway': { zh: '数字联锁 · 布尔极简化简', en: 'Digital · Safety Interlock' },
  'mega-hospital': { zh: '双源母线 · 零毫秒热备', en: 'Analog · 0ms Diode-OR' },
  'mega-reactor': { zh: '时序记忆 · 置位优先锁存', en: 'Sequential · SR-Latch' },
  'mega-datagrid': { zh: '算术核心 · 2-Bit 行波 ALU', en: 'Binary ALU · Ripple-Carry' },
  'mega-rover': { zh: '通用计算 · ARC-8 图灵汇编', en: 'Turing CPU · ARC-8 ASM' },
};

export interface MegaCampaignMastery {
  totalStars: number;
  maxStars: number;
  completedCount: number;
  totalProjects: number;
  feynmanCount: number;
  goldCount: number;
  isGraduated: boolean;
  isPerfect: boolean;
  rankTier: 1 | 2 | 3 | 4 | 5;
  rankTitle: BiText;
  nextMilestone: BiText;
}

export function computeMegaCampaignMastery(
  records: Record<string, MegaProjectRecord | undefined>
): MegaCampaignMastery {
  let totalStars = 0;
  let completedCount = 0;
  let feynmanCount = 0;
  let goldCount = 0;

  for (const id of MEGA_CAMPAIGN_ORDER) {
    const rec = records[id];
    if (!rec) continue;
    const clampedStars = Math.max(0, Math.min(3, rec.bestStars ?? 0));
    totalStars += clampedStars;
    if (rec.completed || clampedStars > 0) completedCount++;
    if (rec.feynmanPassed) feynmanCount++;
    if (clampedStars === 3) goldCount++;
  }

  const totalProjects = MEGA_CAMPAIGN_ORDER.length;
  const maxStars = totalProjects * 3;
  const isGraduated = completedCount === totalProjects;
  const isPerfect = totalStars === maxStars && feynmanCount === totalProjects;

  let rankTier: 1 | 2 | 3 | 4 | 5 = 1;
  let rankTitle: BiText = { zh: '见习电气技师', en: 'Apprentice Electrician' };
  let nextMilestone: BiText = {
    zh: `再夺 ${Math.max(1, 3 - totalStars)}★ 晋升「现场工程维护员」`,
    en: `Earn ${Math.max(1, 3 - totalStars)} more ★ for Field Maintenance Engineer`,
  };

  if (totalStars >= 18) {
    rankTier = 5;
    rankTitle = { zh: '伏特到图灵 · 殿堂总师', en: 'Volts-to-Turing Grandmaster' };
    nextMilestone = isPerfect
      ? {
          zh: '全 6 大战役 18/18★ 满星 + 6/6 费曼验真全部达成！',
          en: 'All 6 Campaigns 18/18★ Gold + 6/6 Feynman Proofs Complete!',
        }
      : {
          zh: `满星达成！补完剩余 ${totalProjects - feynmanCount} 项费曼复盘即可解锁完美毕业`,
          en: `18/18★ achieved! Complete ${totalProjects - feynmanCount} Feynman debrief(s) for Perfection`,
        };
  } else if (totalStars >= 12) {
    rankTier = 4;
    rankTitle = { zh: '首席系统架构师', en: 'Principal Systems Architect' };
    nextMilestone = {
      zh: `距离「殿堂总师（18★）」仅差 ${18 - totalStars}★`,
      en: `${18 - totalStars}★ away from Volts-to-Turing Grandmaster (18★)`,
    };
  } else if (totalStars >= 6) {
    rankTier = 3;
    rankTitle = { zh: '注册电气工程师', en: 'Chartered Electrical Engineer' };
    nextMilestone = {
      zh: `再夺 ${12 - totalStars}★ 晋升「首席系统架构师」`,
      en: `Earn ${12 - totalStars} more ★ for Principal Systems Architect`,
    };
  } else if (totalStars >= 3) {
    rankTier = 2;
    rankTitle = { zh: '现场工程维护员', en: 'Field Maintenance Engineer' };
    nextMilestone = {
      zh: `再夺 ${6 - totalStars}★ 晋升「注册电气工程师」`,
      en: `Earn ${6 - totalStars} more ★ for Chartered Electrical Engineer`,
    };
  }

  return {
    totalStars,
    maxStars,
    completedCount,
    totalProjects,
    feynmanCount,
    goldCount,
    isGraduated,
    isPerfect,
    rankTier,
    rankTitle,
    nextMilestone,
  };
}

