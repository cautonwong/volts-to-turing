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
  {
    id: 'book_code_petzold',
    era: 'pcb',
    chapterTag: { zh: '经典专篇 · 第十篇《编码》', en: 'Ch. 10 · CODE (Charles Petzold)' },
    title: { zh: '《编码》核心脉络：电报 → 补码 → RAM → ASCII', en: 'CODE Core Arc: Telegraph → 2’s Complement → RAM → ASCII' },
    formula: '-A = ~A + 1   ·   ASCII Upper = c & ~32 (0b11011111)',
    summary: {
      zh: 'Charles Petzold 从手电筒与摩尔斯电码出发，借电磁继电器中继站引入开关逻辑（选猫布尔题）、负反馈时钟振荡器、九的补数到二进制补码、D 型触发器、RAM 地址译码、自动累加器与 ASCII 第 5 比特大小写编码。',
      en: 'Charles Petzold builds from flashlights and relay repeaters through Boolean cat-selection, feedback oscillators, two’s complement, D-type latches, RAM decoders, automated accumulators, and ASCII bit-5 casing.',
    },
    realWorldNote: {
      zh: '推荐搭配：在本作第十篇（10-01 至 10-08）中亲手逐关复现《编码》全书最精华的 8 个硬件与编码里程碑。',
      en: 'Play along in Chapter 10 (Stages 10-01 to 10-08) to wire and run 8 signature milestones from CODE.',
    },
  },
  {
    id: 'book_nand2tetris',
    era: 'pcb',
    chapterTag: { zh: '经典专篇 · 第十一篇《Nand2Tetris》', en: 'Ch. 11 · Nand2Tetris' },
    title: { zh: '《The Elements of Computing Systems》Hack 架构', en: 'Nand2Tetris: Hack ALU, PC, CPU & Stack VM' },
    formula: 'ALU(zx,nx,zy,ny,f,no)  ·  PC: reset > load > inc  ·  C-Jump(j1,j2,j3)',
    summary: {
      zh: 'Nisan & Schocken 设计的 Hack 计算机堪称教学艺术品：从 Mux4Way/DMux4Way 到仅凭 6 控制位实现 18 种运算的 Hack ALU、严格三级优先的 PC、3 位编码全部 8 种跳转的 C-指令译码器，再到两级编译的栈虚拟机 VM。',
      en: 'Nisan & Schocken’s Hack platform spans Mux4Way/DMux4Way, the 6-control-bit Hack ALU, strict reset>load>inc PC, 3-bit C-instruction jump decoder, and the Stack Virtual Machine.',
    },
    realWorldNote: {
      zh: '推荐搭配：在第十一篇（11-01 至 11-08）完整实操 Hack 硬件芯片、栈虚拟机字节码求值与 Mult/Fill 经典汇编。',
      en: 'Play Chapter 11 (Stages 11-01 to 11-08) to build Hack chips, run the Stack VM, and conquer Mult & Screen Fill.',
    },
  },
  {
    id: 'book_but_how_do_it_know',
    era: 'pcb',
    chapterTag: { zh: '经典专篇 · 第十二篇《But How Do It Know?》', en: 'Ch. 12 · But How Do It Know?' },
    title: { zh: 'Scott-CPU 与内存协同：Set/Enable、Bus 1 与步进器', en: 'Scott-CPU Synergy: Set/Enable, Bus 1 & Stepper' },
    formula: 'BUS = (EN_A∧A) ∨ (EN_B∧B)  ·  Bus1: (B1∧¬B1_EN, B0∨B1_EN)  ·  Stepper: S1→S2→S3→S4',
    summary: {
      zh: 'J. Clark Scott 用零门槛直觉拆解 CPU 与 RAM 的每一次握手：每个单元只有 Set（写入）和 Enable（上总线）；MAR 行列交叉网格选中唯一 RAM 单元；Bus 1 复用主 ALU 完成 IAR+1；4 拍 Stepper 周而复始驱动取指-译码-执行！',
      en: 'J. Clark Scott reveals how CPU and RAM coordinate: Set/Enable register bits, MAR row×col RAM selection, shared bus contention guards, the Bus 1 IAR+1 trick, and the 4-phase Stepper.',
    },
    realWorldNote: {
      zh: '推荐搭配：在第十二篇（12-01 至 12-07）从零搭完 Scott-CPU 核心控制部并运行取指-译码-执行微内核。',
      en: 'Play Chapter 12 (Stages 12-01 to 12-07) to wire Scott-CPU’s core bus/stepper and run Fetch-Decode-Execute.',
    },
  },
  {
    id: 'book_pattern_on_stone',
    era: 'pcb',
    chapterTag: { zh: '经典专篇 · 第十三篇《石头上的图案》', en: 'Ch. 13 · The Pattern on the Stone' },
    title: { zh: '《石头上的图案》：有限状态机、并行计算、图灵机与涌现', en: 'The Pattern on the Stone: FSM, Parallelism, Turing & Emergence' },
    formula: 'Hamming: P=D_i⊕D_j  ·  CLA: G1∨P1(G0∨P0·Cin)  ·  Rule60: S’ = S ⊕ (S≪1)',
    summary: {
      zh: 'W. Daniel Hillis 精炼串联计算机科学最深邃的抽象：木积木井字棋证明逻辑无关载体；汉明码赋予信息抗噪能力；FSM 与通用图灵机界定计算边界；超前进位展示并行威力；Rule 60 元胞自动机让极简规则涌现分形之美。',
      en: 'W. Daniel Hillis distills CS abstractions: Tinkertoy Boolean rules, Hamming error-correcting parity, FSMs, Parallel Carry Lookahead, Universal Turing Machines, Collatz halting, and emergent Rule-60 fractals.',
    },
    realWorldNote: {
      zh: '推荐搭配：在第十三篇（13-01 至 13-07）完成全部逻辑、图灵纸带与谢尔宾斯基元胞自动机复盘实战。',
      en: 'Play Chapter 13 (Stages 13-01 to 13-07) to master Hillis’s Boolean, Turing Machine, and emergent automaton milestones.',
    },
  },
  {
    id: 'elec_atomic_origin',
    era: 'workbench',
    chapterTag: { zh: '电与电磁全景 · 支柱零', en: 'Electricity Panorama · Pillar 0' },
    title: { zh: '〇、微观起源：原子、电子、能带与电磁波', en: '0. Micro-Origin: Atoms, Electrons, Bands & Waves' },
    formula: 'q = n·e (e = 1.602×10⁻¹⁹ C)  ·  I = n·e·A·v_d  ·  c = f·λ',
    summary: {
      zh: '一切电现象始于原子核（质子 +e）与核外电子（-e）。金属零禁带形成自由电子海；电荷激发静电场，电子逆流漂移形成电流；电流生磁、变化磁场生电；硅晶硼磷掺杂诞生 PN 结；交变 E⊥B 自持传播化作光与无线电波。',
      en: 'Electricity begins with protons (+e) and electrons (-e). Zero-gap metals form a free-electron sea; drifting electrons create current and magnetic fields; changing flux induces AC; doped silicon forms PN junctions; orthogonal E⊥B waves propagate at light speed c.',
    },
    realWorldNote: {
      zh: '推荐实操：从第零篇（0-01 至 0-08）亲手电离钠原子、观察电子海漂移、旋转发电机与调谐麦克斯韦电磁波！',
      en: 'Play Chapter 0 (Stages 0-01 to 0-08) to ionize Sodium, drive electron drift, spin an AC generator, and tune Maxwell waves!',
    },
  },
  {
    id: 'elec_em_theory',
    era: 'breadboard',
    chapterTag: { zh: '电与电磁全景 · 支柱一', en: 'Electricity Panorama · Pillar I' },
    title: { zh: '一、电磁学与电路理论（场 · 路 · 传输线）', en: 'I. Electromagnetism, Circuits & Transmission Lines' },
    formula: '∇×E = -∂B/∂t  ·  ∇×H = J + ∂D/∂t  ·  Z₀ = √(L’/C’)',
    summary: {
      zh: '涵盖静电场/恒定磁场（库仑、高斯、安培）、时变电磁场（法拉第感应与麦克斯韦方程组）、集总电路与磁路（KCL/KVL/暂态/磁阻），以及高频分布参数传输线与 50Ω 阻抗匹配。',
      en: 'Spans electrostatics/magnetostatics, time-varying Faraday/Maxwell fields, lumped circuits & magnetic reluctance, and high-frequency 50Ω transmission-line impedance matching.',
    },
    realWorldNote: {
      zh: '推荐实操：1-06 欧姆定律、2-06/2-07 基尔霍夫定律、14-01 传输线 50Ω 阻抗匹配。',
      en: 'Play along in Stages 1-06, 2-06, 2-07, and 14-01 (50Ω Transmission Line Matching).',
    },
  },
  {
    id: 'elec_power_grid',
    era: 'workbench',
    chapterTag: { zh: '电与电磁全景 · 支柱二', en: 'Electricity Panorama · Pillar II' },
    title: { zh: '二、电能形态与电力系统（DC/AC · 发输变配用）', en: 'II. DC/AC Power Forms & Continental Grids' },
    formula: 'P_loss = I²·R_line = (P/U)²·R  ·  P_3φ = √3·U_L·I_L·cosφ',
    summary: {
      zh: '强电大动脉由直流（低/中压直流微网与 ±1100kV 特高压直流 HVDC）和交流（单相 220V 与三相 380V 工业动力）协同构成，覆盖发电、变电与一次装备、输配电与储能及微网智能调度。',
      en: 'High-power arteries combine DC (48V/800V buses & UHVDC) and AC (single-phase & constant-power 3-phase) across generation, transformers/breakers, storage, and smart microgrid dispatch.',
    },
    realWorldNote: {
      zh: '推荐实操：14-02 高压直流输电减损（HVDC）与 14-08 微电网风光储智能调度 BOSS。',
      en: 'Play along in Stages 14-02 (HVDC Line Loss) and 14-08 (Smart Microgrid EMS Boss).',
    },
  },
  {
    id: 'elec_motors_drives',
    era: 'breadboard',
    chapterTag: { zh: '电与电磁全景 · 支柱三', en: 'Electricity Panorama · Pillar III' },
    title: { zh: '三、电机与电磁驱动（发电 · 电动 · 执行器）', en: 'III. Generators, Motors & Electromagnetic Actuators' },
    formula: 'E = 4.44·f·N·Φ_m  ·  n_s = 60f/p  ·  T = K_t·I',
    summary: {
      zh: '机电能量转换核心：交流同步/双馈与直流发电机把机械能化为电能；有刷直流、交流异步感应电机、永磁同步 PMSM / 无刷直流 BLDC 及步进/伺服/直线电机将电能化为精准机械动力；继电器/接触器/电磁阀实现电磁执行。',
      en: 'Electromechanical conversion spans AC/DC generators, brushed DC, rugged induction motors, high-efficiency PMSM/BLDC drives (FOC vs 6-step), precision steppers/servos, and relays/solenoids.',
    },
    realWorldNote: {
      zh: '推荐实操：14-04 隔离继电器、14-05 H 桥防直通互锁、14-06 三相无刷电机电子换向器。',
      en: 'Play along in Stages 14-04, 14-05 (H-Bridge), and 14-06 (3-Phase BLDC Commutator).',
    },
  },
  {
    id: 'elec_power_semi',
    era: 'pcb',
    chapterTag: { zh: '电与电磁全景 · 支柱四', en: 'Electricity Panorama · Pillar IV' },
    title: { zh: '四、电子器件与半导体（电力电子 · 隔离 · 信息 IC）', en: 'IV. Power Electronics, Isolation & Information ICs' },
    formula: 'Buck: V_out = D·V_in  ·  E_g: Si(1.1eV) < SiC(3.3eV) < GaN(3.4eV)',
    summary: {
      zh: '三大子域联动：1) 电力电子（二极管/SCR、MOSFET/IGBT、第三代 SiC/GaN 与整流/逆变/斩波拓扑）；2) 强弱电隔离与门极驱动（光耦/数字隔离器）；3) 信息电子（R/L/C、传感器、模数混合芯片与数字 CPU/GPU/FPGA 及射频芯片）。',
      en: 'Three synergistic tiers: power semiconductors (diodes/SCR, MOSFET/IGBT, SiC/GaN, rectifier/inverter/chopper), galvanic isolators & gate drivers, and information ICs (sensors, mixed-signal, CPU/FPGA, RF).',
    },
    realWorldNote: {
      zh: '推荐实操：2-16 CMOS NAND、14-03 整流滤波电源、14-07 数字 PWM 斩波调压控制器。',
      en: 'Play along in Stages 2-16 (CMOS NAND), 14-03 (Rectifier), and 14-07 (Digital PWM Chopper).',
    },
  },
];
