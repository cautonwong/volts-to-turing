import { BiText } from '../sim/types';

export interface CodexEntry {
  id: string;
  era: 'workbench' | 'breadboard' | 'pcb';
  chapterTag: BiText;
  title: BiText;
  formula: string;
  summary: BiText;
  realWorldNote: BiText;
}

export const CODEX_ENTRIES: CodexEntry[] = [
  {
    id: 'ohm',
    era: 'workbench',
    chapterTag: { zh: '初中物理 · 第一篇', en: 'Ch. 1 · Middle School Physics' },
    title: { zh: '欧姆定律与电功率', en: 'Ohm’s Law & Electrical Power' },
    formula: 'I = U / R   ·   P = U·I = I²·R',
    summary: {
      zh: '导体中的电流与两端电压成正比，与电阻成反比。串联电阻可以有效限制电流，防止额定电流较小的灯泡或 LED 过载烧毁。',
      en: 'Current through a conductor is proportional to voltage and inversely proportional to resistance. Series resistors limit current to protect delicate loads.',
    },
    realWorldNote: {
      zh: '实物形态：色环碳膜电阻（4 环或 5 环彩色条纹标识阻值）与主板上的贴片 0603 电阻。',
      en: 'Real hardware: axial color-banded resistors on breadboards and tiny SMD 0603 resistors on modern PCBs.',
    },
  },
  {
    id: 'divider',
    era: 'breadboard',
    chapterTag: { zh: '高中物理 · 第二篇', en: 'Ch. 2 · High School Physics' },
    title: { zh: '滑变分压式接法', en: 'Potentiometer Voltage Divider' },
    formula: 'U_out = U_in · (R₂ / (R₁ + R₂))',
    summary: {
      zh: '将滑动变阻器两端接在电源与地之间，从滑片引出电压，即可获得从 0V 到电源电压连续可调的输出，是模拟电路基准电压的核心结构。',
      en: 'Connecting both end terminals across supply and ground lets the wiper sweep continuously from 0V to full supply voltage.',
    },
    realWorldNote: {
      zh: '实物形态：音响旋转音量电位器、精密蓝白多圈微调电位器。',
      en: 'Real hardware: rotary audio volume knobs and blue multi-turn trimpots.',
    },
  },
  {
    id: 'rc',
    era: 'breadboard',
    chapterTag: { zh: '大学电路 · 第二篇', en: 'Ch. 2 · Circuit Theory' },
    title: { zh: 'RC 一阶暂态响应', en: 'RC First-Order Transient' },
    formula: 'V_c(t) = V₀ · (1 - e^(-t / RC))   ·   τ = R·C',
    summary: {
      zh: '电容器两端电压不能突变。经过 1 个时间常数 τ=RC 后，电压充至终值的 63.2%；经过 5τ 后基本充满。',
      en: 'Capacitor voltage cannot jump instantaneously. After one time constant τ=RC, voltage reaches 63.2% of target.',
    },
    realWorldNote: {
      zh: '实物形态：圆柱形铝电解电容、黄色钽电容以及芯片旁常见的陶瓷退耦电容。',
      en: 'Real hardware: cylindrical electrolytic capacitors and ceramic decoupling caps beside every CPU.',
    },
  },
  {
    id: 'cmos',
    era: 'breadboard',
    chapterTag: { zh: '模拟电子 · 破壁里程碑', en: 'Ch. 2 · The Abstraction Leap' },
    title: { zh: 'CMOS 与非门（4 管晶体管）', en: 'CMOS NAND Gate (4 MOSFETs)' },
    formula: 'PMOS (Parallel Pull-Up) + NMOS (Series Pull-Down)',
    summary: {
      zh: '互补金属氧化物半导体（CMOS）将并联 PMOS 上拉与串联 NMOS 下拉结合，稳态下永远不存在从 +5V 直通 GND 的通路，静态功耗几乎为零！',
      en: 'CMOS pairs parallel PMOS pull-ups with series NMOS pull-downs so no direct path between +5V and GND exists at rest—yielding near-zero static power!',
    },
    realWorldNote: {
      zh: '实物形态：现代 3nm 手机与电脑处理器内部集成着上百亿颗这种微缩 MOSFET 晶体管。',
      en: 'Real hardware: modern 3nm CPUs pack tens of billions of nanoscale MOSFETs using this exact topology.',
    },
  },
  {
    id: 'nand',
    era: 'pcb',
    chapterTag: { zh: '数字逻辑 · 第三篇', en: 'Ch. 3 · Digital Logic' },
    title: { zh: '与非门的功能完备性', en: 'Functional Completeness of NAND' },
    formula: 'NOT(A) = NAND(A,A)   ·   A OR B = NAND(¬A, ¬B)',
    summary: {
      zh: '仅凭与非门（NAND）一种元件，就能推导构建出 NOT、AND、OR、XOR、全加器、寄存器乃至整台图灵完备的现代计算机。',
      en: 'From NAND alone, Boolean algebra lets us construct NOT, AND, OR, XOR, adders, memory, and an entire Turing-complete CPU.',
    },
    realWorldNote: {
      zh: '实物形态：经典 74HC00 四路 2 输入与非门 DIP-14 集成电路芯片。',
      en: 'Real hardware: the legendary 74HC00 quad 2-input NAND DIP-14 integrated circuit.',
    },
  },
  {
    id: 'arc8',
    era: 'pcb',
    chapterTag: { zh: '计算机组成 · 第六～十篇', en: 'Ch. 6–10 · Computer Architecture' },
    title: { zh: 'ARC-8 冯·诺依曼架构', en: 'ARC-8 Von Neumann Architecture' },
    formula: '00:IMM  ·  01:ALU(R1,R2→R3)  ·  10:MOV  ·  11:JMP(R3?→R0)',
    summary: {
      zh: 'ARC-8 将 8 位指令高 2 位分为 4 大类操作：加载立即数、算术逻辑运算、寄存器/IO 搬运与条件分支跳转，具备完整的图灵完备性。',
      en: 'ARC-8 decodes the top 2 bits of each 8-bit instruction into Immediate Load, ALU Compute, Register/IO Copy, and Conditional Branching.',
    },
    realWorldNote: {
      zh: '实物形态：早期 8 位微处理器（如 Intel 8080 / MOS 6502 / Z80）与现代嵌入式 MCU 的精简蓝本。',
      en: 'Real hardware: spiritual sibling to early 8-bit microprocessors (6502, Z80) and modern RISC microcontrollers.',
    },
  },
];
