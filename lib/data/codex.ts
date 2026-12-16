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
    id: 'diode_relay',
    era: 'breadboard',
    chapterTag: { zh: '模拟电子 · 第二篇', en: 'Ch. 2 · Analog & Switching' },
    title: { zh: '二极管单向阀与电磁继电器逻辑', en: 'Diode Valve & Relay Logic' },
    formula: 'V_f ≈ 0.65V (Forward)  ·  I_rev ≈ 0 (Reverse)',
    summary: {
      zh: 'PN 结二极管只允许电流从阳极 A 流向阴极 K，可用于防反接保护与整流；而常闭型电磁继电器则能在晶体管诞生前用机械触点实现“非门”等早期逻辑电路。',
      en: 'A PN diode conducts only from Anode to Cathode (protecting circuits from reversed polarity), while electromagnetic relays built the earliest mechanical logic gates before silicon.',
    },
    realWorldNote: {
      zh: '实物形态：1N4148 玻璃封装二极管、1N4007 整流管，以及 1940 年代 Zuse Z3 继电器计算机。',
      en: 'Real hardware: 1N4007 rectifier diodes, LEDs, and Konrad Zuse’s historic 1941 Z3 relay computer.',
    },
  },
  {
    id: 'demorgan_mux',
    era: 'pcb',
    chapterTag: { zh: '数字逻辑 · 第三～六篇', en: 'Ch. 3–6 · Boolean & CPU Datapath' },
    title: { zh: '德摩根定律、多路选择器与译码器', en: 'De Morgan’s Law, MUX & Opcode Decoder' },
    formula: '¬(A · B) = ¬A + ¬B   ·   MUX: Q = (¬S·D0) + (S·D1)',
    summary: {
      zh: '德摩根定律是仅用 NAND 构造 OR/NOR 门的代数钥匙；多路选择器（MUX）和指令译码器则是 CPU 内部路由数据、解析操作码的交通枢纽。',
      en: 'De Morgan’s theorems unlock OR/NOR from NAND alone; Multiplexers and Decoders act as the traffic controllers inside every CPU datapath.',
    },
    realWorldNote: {
      zh: '实物形态：74HC138 3-8 译码器与 74HC157 多路数据选择器芯片。',
      en: 'Real hardware: 74HC138 decoders and 74HC157 multiplexers found in classic computer motherboards.',
    },
  },
  {
    id: 'sequential_pc',
    era: 'pcb',
    chapterTag: { zh: '时序逻辑 · 第五篇', en: 'Ch. 5 · Sequential Logic' },
    title: { zh: '锁存器与翻转计数器（PC 雏形）', en: 'Memory Latch & Toggle Counter' },
    formula: 'Q(t+1) = SAVE ? VAL : Q(t)   ·   Toggle: Q(t+1) = ¬Q(t)',
    summary: {
      zh: '引入 1-Tick 延迟线后，电路获得状态记忆能力：反馈回路接 MUX 即可构成 1 位寄存器，反馈回路接 NOT 即可构成每拍自动翻转的二进制分频计数器。',
      en: 'Breaking feedback loops with a 1-Tick Delay yields memory: feeding back through a MUX creates a 1-bit register, while feeding back through NOT creates a binary frequency divider.',
    },
    realWorldNote: {
      zh: '实物形态：D 触发器（74HC74）级联构成现代 CPU 的程序计数器（PC）与高速缓存寄存器。',
      en: 'Real hardware: cascaded D flip-flops (74HC74) form CPU Program Counters and register banks.',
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
  {
    id: 'kcl_bridge_power',
    era: 'breadboard',
    chapterTag: { zh: '大学电路 · 第二篇', en: 'Ch. 2 · Network Theorems' },
    title: { zh: '基尔霍夫分流、惠斯通电桥与最大功率传输', en: 'KCL, Wheatstone Bridge & Max Power' },
    formula: 'ΣI_in = ΣI_out  ·  R1/R2 = R3/R4  ·  P_max ⇔ R_L = r',
    summary: {
      zh: '并联节点满足电流守恒（KCL），支路电流与阻值成反比；惠斯通电桥在比例相等时桥间电压归零；当负载电阻等于电源内阻（阻抗匹配）时，负载获得最大输出功率。',
      en: 'Current entering a junction equals current leaving (KCL); a Wheatstone bridge nulls at equal ratios; maximum power transfers to a load when R_L equals source internal resistance r.',
    },
    realWorldNote: {
      zh: '实物形态：电子秤应变片电桥传感器、射频天线 50Ω 阻抗匹配网络与精密电流采样电路。',
      en: 'Real hardware: load-cell bridge sensors in digital scales and 50Ω RF impedance matching networks.',
    },
  },
  {
    id: 'counters_branch',
    era: 'pcb',
    chapterTag: { zh: '时序与架构 · 第五～六篇', en: 'Ch. 5–6 · Counters & Branching' },
    title: { zh: '边沿检测、二进制计数器与条件分支单元', en: 'Edge Detectors, Binary Counters & Branch Units' },
    formula: 'Rise: A ∧ ¬A_prev  ·  Q1(t+1) = Q1 ⊕ Q0  ·  JMP = fn(Zero, Neg)',
    summary: {
      zh: '将输入与延迟一拍的历史值对比，即可提取上升沿、下降沿或双边沿脉冲；级联翻转单元构成二进制程序计数器（PC），配合条件跳转判定电路让 CPU 实现 if 与循环。',
      en: 'Comparing current input against its 1-tick delayed history detects signal edges; cascading toggle bits forms a binary Program Counter (PC), while branch condition logic powers CPU loops.',
    },
    realWorldNote: {
      zh: '实物形态：74HC161 同步二进制计数器、按键消抖脉冲整形电路以及现代 CPU 分支执行单元。',
      en: 'Real hardware: 74HC161 synchronous counters, hardware edge triggers, and CPU branch evaluation units.',
    },
  },
  {
    id: 'kvl_rc_discharge',
    era: 'breadboard',
    chapterTag: { zh: '电路原理 · 第二篇完结', en: 'Ch. 2 Complete · KVL & Decay' },
    title: { zh: '基尔霍夫电压定律与 RC 指数衰减', en: 'Kirchhoff’s Voltage Law & RC Discharge' },
    formula: 'ΣU_loop = E  ·  V_c(t) = V₀ · e^(-t / RC)',
    summary: {
      zh: '沿闭合回路绕行一周，各串联电阻压降之和严格等于电源电动势（KVL）；预充电容经泄放电阻接地时，电压按指数曲线平滑衰减，在 1τ 后剩余 36.8%。',
      en: 'Series voltage drops around any closed loop sum exactly to the source EMF (KVL); a charged capacitor bleeds exponentially through a resistor, retaining 36.8% after 1τ.',
    },
    realWorldNote: {
      zh: '实物形态：高精度分压采样链、开关电源安规泄放电阻与电梯灯光缓灭延时模块。',
      en: 'Real hardware: precision divider chains, safety bleeder resistors in power supplies, and fade-out dimmers.',
    },
  },
  {
    id: 'subtractor_accumulator',
    era: 'pcb',
    chapterTag: { zh: '算术与架构 · 第四～六篇', en: 'Ch. 4–6 · Subtractor, PC & Accumulator' },
    title: { zh: '二进制减法器、复位 PC 与累加器数据通路', en: 'Subtractor, Resettable PC & Accumulator' },
    formula: 'D = A ⊕ B ⊕ Bin  ·  PC(t+1) = RST ? 0 : PC+1  ·  ACC ← ACC + A',
    summary: {
      zh: '带借位减法器与数值比较器赋予硅片完整算术判断能力；将加法器与可写寄存器首尾闭环连接，便诞生了现代处理器核心——累加器（Accumulator）数据通路！',
      en: 'Borrow subtractors and magnitude comparators complete binary arithmetic; closing the feedback loop between an adder and a register creates the classic CPU Accumulator datapath!',
    },
    realWorldNote: {
      zh: '实物形态：早期 EDSAC 与 MOS 6502 处理器均以累加器（A 寄存器）为核心运算枢纽。',
      en: 'Real hardware: historic architectures like EDSAC and MOS 6502 centered all arithmetic around an Accumulator register.',
    },
  },
  {
    id: 'control_unit_irq',
    era: 'pcb',
    chapterTag: { zh: '处理器内核 · 第六篇完结', en: 'Ch. 6 Complete · CPU Control & IRQ' },
    title: { zh: '主控单元 (CU)、桶形移位器与优先中断', en: 'Control Unit (CU), Barrel Shifter & Priority IRQ' },
    formula: 'OVF = (SA≡SB)∧(SA⊕SR)  ·  B1 = I3+I2  ·  CU = ¬HALT ∧ Dec(OP)',
    summary: {
      zh: '控制单元将机器码高 2 位翻译为写寄存器、ALU、总线搬运与跳转使能线；桶形移位器单拍完成 ×2；优先中断编码器确保多外设告警时最高优先级通道先获响应。',
      en: 'The Control Unit translates opcodes into datapath control lines gated by HALT; barrel shifters multiply by 2 in one cycle; priority encoders arbitrate simultaneous hardware IRQs.',
    },
    realWorldNote: {
      zh: '实物形态：74HC148 优先编码器、RISC-V 硬连线译码控制单元与现代 ARM Cortex-M NVIC 中断控制器。',
      en: 'Real hardware: 74HC148 priority encoders, RISC-V hardwired control units, and ARM Cortex-M NVIC interrupt controllers.',
    },
  },
  {
    id: 'compression_bithacks',
    era: 'pcb',
    chapterTag: { zh: '算法与系统 · 第七～九篇完结', en: 'Ch. 7–9 Complete · Systems & Compression' },
    title: { zh: '位运算神技、游程/差分编码与中值滤波', en: 'Bit Hacks, Delta/RLE Encoding & Median-3' },
    formula: 'Pow2 ⇔ x&(x-1)==0  ·  N² = Σ(2k-1)  ·  Δx = x[i] - x[i-1]',
    summary: {
      zh: '仅凭 8 位寄存器与极简指令集，也能实现 O(1) 2 的幂判定、无乘法器平方运算、航天遥测差分/游程压缩，以及滤除宇宙射线脉冲干扰的三样本中位数滤波器！',
      en: 'Even on an 8-bit CPU, classic algorithms unlock O(1) power-of-two checks, multiplier-free squares, Delta/RLE telemetry compression, and cosmic-ray-proof Median-3 filtering!',
    },
    realWorldNote: {
      zh: '实物形态：PNG/FLAC 差分预测编码、BMP/TIFF 游程压缩，以及深空探测器三模冗余抗辐射滤波固件。',
      en: 'Real hardware: PNG/FLAC delta predictors, TIFF RLE streams, and triple-modular radiation-hardened spacecraft firmware.',
    },
  },
];
