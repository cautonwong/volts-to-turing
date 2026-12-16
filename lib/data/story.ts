import { BiText, StoryScene, StorySpeakerId } from '../sim/types';

export interface StorySpeakerMeta {
  id: StorySpeakerId;
  name: BiText;
  role: BiText;
  accent: string;
}

export const STORY_SPEAKERS: Record<StorySpeakerId, StorySpeakerMeta> = {
  chief_lin: {
    id: 'chief_lin',
    name: { zh: '总工程师 · 林澈', en: 'Chief Eng. Lin' },
    role: { zh: '方舟号动力与芯片架构师', en: 'Ark Propulsion & Silicon Architect' },
    accent: '#e0a84b',
  },
  spark_ai: {
    id: 'spark_ai',
    name: { zh: '休眠舱日志 · 火种', en: 'Ark Log · SPARK' },
    role: { zh: '低功耗应急记录仪', en: 'Low-Power Recovery Beacon' },
    accent: '#38bdf8',
  },
  nav_xia: {
    id: 'nav_xia',
    name: { zh: '领航员 · 夏岚', en: 'Navigator Xia' },
    role: { zh: '星际航线与自动化专家', en: 'Astrogation & Robotics Lead' },
    accent: '#22c55e',
  },
};

export const STORY_SCENES: Record<string, StoryScene> = {
  ch0_intro: {
    id: 'ch0_intro',
    era: 'workbench',
    chapterBadge: { zh: '第零篇 · 万物皆电的微观起点', en: 'PROLOGUE · ORIGIN OF ELECTRICITY' },
    title: { zh: '从一颗原子与一颗电子开始', en: 'Beginning with a Single Atom & Electron' },
    lines: [
      {
        speaker: 'chief_lin',
        text: {
          zh: '在接通任何一节电池、写下任何一行代码之前，先问一个最本质的问题：“电”究竟是什么？把显微镜放大一亿倍——它藏在每一颗原子的质子与绕核电子之间！',
          en: 'Before wiring a single battery or writing a line of code, ask the deepest question: what IS electricity? Zoom in 100 million times—it lives between every atom’s protons and orbiting electrons!',
        },
      },
      {
        speaker: 'spark_ai',
        text: {
          zh: '【微观全景模式已启动】本篇将带你走完“关于电的一切”的完整物理链条：原子电离 → 自由电子海 → 库仑静电场 → 电子漂移电流 → 电生磁 → 磁生电 → 硅 PN 结 → 麦克斯韦电磁波！',
          en: '[MICRO-PHYSICS LAB ONLINE] Trace the complete origin chain: Ionization -> Free Electron Sea -> Coulomb Field -> Electron Drift -> Solenoid -> AC Induction -> Silicon PN Junction -> Maxwell Wave!',
        },
      },
      {
        speaker: 'nav_xia',
        text: {
          zh: '当你亲手剥离出第一颗自由电子、看懂铜线为何导电与硅晶如何化作开关后，后面从灯泡、特高压电网、无刷电机直到 8 位图灵计算机，一切都会豁然贯通！',
          en: 'Once you free your first valence electron and see why copper conducts and silicon switches, everything from lamps and HVDC grids to motors and CPUs will click into place!',
        },
      },
    ],
  },
  ch1_intro: {
    id: 'ch1_intro',
    era: 'workbench',
    chapterBadge: { zh: '序章 · 文明火种苏醒', en: 'PROLOGUE · THE SPARK AWAKENS' },
    title: { zh: '从一节化学电池开始', en: 'Starting from a Single Cell' },
    lines: [
      {
        speaker: 'spark_ai',
        text: {
          zh: '【应急广播】深空远征舰“方舟号”休眠舱遭遇微陨石撞击，主控计算机与能源总线全面损毁，仅剩手工维修实验台可用。',
          en: '[EMERGENCY] Ark Expedition sleeper deck suffered micrometeorite damage. Mainframe and power buses are offline; only the oak repair bench remains.',
        },
      },
      {
        speaker: 'chief_lin',
        text: {
          zh: '别慌。只要我们掌握物理定律，就能从零重建整个人类电子文明——先用这节 6V 电池和铜线点亮应急灯，找回电学的第一缕光！',
          en: 'Stay calm. As long as we know the laws of physics, we can rebuild electronics from scratch—starting by lighting our first tungsten lamp with a 6V cell!',
        },
      },
      {
        speaker: 'nav_xia',
        text: {
          zh: '记住：先掌握闭合回路、短路防护、串并联、欧姆定律与电磁继电器。只有打牢基础，我们才能一步步造出重返航线的计算机。',
          en: 'Master closed loops, short-circuit safety, series/parallel networks, Ohm’s Law, and relays. Every step brings us closer to restoring ship navigation.',
        },
      },
    ],
  },
  ch2_intro: {
    id: 'ch2_intro',
    era: 'breadboard',
    chapterBadge: { zh: '第二篇 · 模拟电路与半导体', en: 'CHAPTER 2 · ANALOG & SEMICONDUCTORS' },
    title: { zh: '踏入面包板与硅晶体时代', en: 'Into the Breadboard & Silicon Era' },
    lines: [
      {
        speaker: 'chief_lin',
        text: {
          zh: '太棒了！照明与电磁继电器已经恢复。现在我们搬到精密实验面包板上，启动实时示波器，进入真正的电子工程领域。',
          en: 'Lighting and electromagnetic relays are back online! Now we move onto the precision breadboard with a live oscilloscope.',
        },
      },
      {
        speaker: 'spark_ai',
        text: {
          zh: '【技术蓝图已解码】本阶段需攻克：三端分压器、RC 电容充放电、二极管单向导电、机械继电器逻辑门，以及终极的 4 管 CMOS 与非门！',
          en: '[BLUEPRINT DECODED] Objectives: Voltage Dividers, RC Transients, Diode Valves, Mechanical Relay Logic, and the 4-MOSFET CMOS NAND Gate!',
        },
      },
      {
        speaker: 'chief_lin',
        text: {
          zh: '一旦用硅基 MOSFET 铸造出零静态功耗的 CMOS 与非门，我们就能把连续电压封装成纯粹的 0 与 1，跨入数字计算机纪元！',
          en: 'Once we forge a near-zero static power CMOS NAND gate out of MOSFETs, we can abstract continuous voltage into pure 0s and 1s!',
        },
      },
    ],
  },
  ch3_intro: {
    id: 'ch3_intro',
    era: 'pcb',
    chapterBadge: { zh: '第三篇 · 数字抽象纪元', en: 'CHAPTER 3 · THE DIGITAL ERA' },
    title: { zh: '万物皆由与非门（NAND）而生', en: 'Everything Built from NAND' },
    lines: [
      {
        speaker: 'nav_xia',
        text: {
          zh: '我们做到了！绿色 PCB 蓝图已上线，0V 成为逻辑 0，5V 成为逻辑 1——而且你随时可以透视任意 NAND 门内部的 4 颗真实晶体管！',
          en: 'We made it! Our dark PCB blueprint is live: 0V is 0, 5V is 1—and you can X-Ray any NAND gate anytime to inspect its 4 live MOSFETs!',
        },
      },
      {
        speaker: 'chief_lin',
        text: {
          zh: '根据功能完备性定理，只凭 NAND 一种门，我们就能推导构造出 NOT、AND、OR、NOR、XOR 与 XNOR 全部基础逻辑砖块。出发吧！',
          en: 'By functional completeness, NAND alone lets us derive NOT, AND, OR, NOR, XOR, and XNOR. Let’s forge our digital toolkit!',
        },
      },
    ],
  },
  ch4_intro: {
    id: 'ch4_intro',
    era: 'pcb',
    chapterBadge: { zh: '第四篇 · 二进制与算术', en: 'CHAPTER 4 · BINARY ARITHMETIC' },
    title: { zh: '教会硅片做数学运算', en: 'Teaching Silicon to Calculate' },
    lines: [
      {
        speaker: 'chief_lin',
        text: {
          zh: '逻辑门已经齐备。接下来我们要搭建数据选择器（MUX）、半加器、全加器与多位行波加法器——让电流第一次真正理解“1 + 1 = 10”！',
          en: 'Our logic gates are ready. Next: Multiplexers, Half Adders, Full Adders, and Ripple Adders—teaching electricity to compute 1 + 1 = 10!',
        },
      },
    ],
  },
  ch5_intro: {
    id: 'ch5_intro',
    era: 'pcb',
    chapterBadge: { zh: '第五篇 · 时序逻辑与记忆', en: 'CHAPTER 5 · SEQUENTIAL MEMORY' },
    title: { zh: '赋予电路“时间”与“记忆”', en: 'Giving Silicon Time & Memory' },
    lines: [
      {
        speaker: 'spark_ai',
        text: {
          zh: '【告警提示】纯组合逻辑没有记忆，且直接首尾相连会引发零延迟死循环。接入 1-Tick 延迟线（DELAY），打破时间悖论！',
          en: '[NOTICE] Combinational logic forgets instantly and direct loops cause zero-delay cycles. Use a 1-Tick Delay Line to introduce clocked state!',
        },
      },
      {
        speaker: 'nav_xia',
        text: {
          zh: '有了 1 位存储单元（锁存器）和翻转计数器（程序计数器 PC 的雏形），计算机终于能记住数据并一步步推进节拍了！',
          en: 'With a 1-bit Memory Latch and a Toggle Counter (the seed of a Program Counter), our machine can remember state and tick forward!',
        },
      },
    ],
  },
  ch6_intro: {
    id: 'ch6_intro',
    era: 'pcb',
    chapterBadge: { zh: '第六篇 · ARC-8 硬件架构', en: 'CHAPTER 6 · ARC-8 CPU HARDWARE' },
    title: { zh: '亲手拼装飞船主控处理器', en: 'Wiring the Ship’s Mainframe CPU' },
    lines: [
      {
        speaker: 'chief_lin',
        text: {
          zh: '所有积木已集齐：逻辑门、加法器、选择器与存储单元！现在正式组装我们的自研 8 位冯·诺依曼架构处理器——ARC-8！',
          en: 'Every building block is ready: gates, adders, muxes, and latches! Now let’s wire the core subsystems of our own 8-bit CPU—ARC-8!',
        },
      },
      {
        speaker: 'nav_xia',
        text: {
          zh: '先造出 2-4 指令译码器（把机器码高 2 位译码为 IMM / ALU / MOV / JMP 控制信号），再拼出可编程 ALU 切片！',
          en: 'First build the 2-to-4 Opcode Decoder (decoding IMM, ALU, MOV, JMP), then wire a Programmable ALU Slice!',
        },
      },
    ],
  },
  ch7_intro: {
    id: 'ch7_intro',
    era: 'pcb',
    chapterBadge: { zh: '第七篇 · ARC-8 汇编启蒙', en: 'CHAPTER 7 · ARC-8 ASSEMBLY BASICS' },
    title: { zh: 'ARC-8 启动！编写你的机器程序', en: 'ARC-8 Online! Write Machine Programs' },
    lines: [
      {
        speaker: 'spark_ai',
        text: {
          zh: '【系统自检通过】ARC-8 8 位计算机全线通电：6 组通用寄存器（R0–R5）、ALU 与 I/O 外设总线运行正常！',
          en: '[SELF-TEST OK] ARC-8 8-bit computer powered up: registers R0–R5, ALU, and I/O bus nominal!',
        },
      },
      {
        speaker: 'nav_xia',
        text: {
          zh: '先掌握 ARC-8 汇编四大核心招式：立即数加五、条件分支比较、传感器位掩码与软件循环乘法！',
          en: 'Master the four fundamentals of ARC-8 assembly: immediate math, conditional branching, sensor bitmasking, and loop multiplication!',
        },
      },
    ],
  },
  ch8_intro: {
    id: 'ch8_intro',
    era: 'pcb',
    chapterBadge: { zh: '第八篇 · 经典算法工程', en: 'CHAPTER 8 · CLASSIC ALGORITHMS' },
    title: { zh: '图灵完备的威力：用极简指令征服经典算法', en: 'Turing Completeness Unleashed' },
    lines: [
      {
        speaker: 'chief_lin',
        text: {
          zh: '你亲手造出的 ARC-8 虽只有 6 个寄存器和 8 位总线，但它已经具备完整的图灵完备算力——足以运行人类文明最经典的数学与通信算法！',
          en: 'Your homemade ARC-8 has only 6 registers and an 8-bit bus, yet it is fully Turing-complete—capable of running classic mathematical and cipher algorithms!',
        },
      },
      {
        speaker: 'nav_xia',
        text: {
          zh: '本篇试炼：比特计数 Popcount、软件整数除法、欧几里得最大公约数 GCD、星际异或流加密，以及斐波那契星图数列！',
          en: 'Chapter gauntlet: Bit Popcount, Software Integer Division, Euclidean GCD, XOR Stream Cipher, and the Fibonacci Starmap!',
        },
      },
    ],
  },
  ch9_intro: {
    id: 'ch9_intro',
    era: 'pcb',
    chapterBadge: { zh: '第九篇 · 算法进阶与星际突围', en: 'CHAPTER 9 · DATA STRUCTURES & ESCAPE' },
    title: { zh: '从数据流排序到自主迷宫突围', en: 'From Data Streams to Autonomous Escape' },
    lines: [
      {
        speaker: 'spark_ai',
        text: {
          zh: '【导航警报】方舟号深空跃迁协议已进入最终阶段，需要对传感器数据流完成有符号绝对值、取模周期、位权映射、流式极值与升序排序校验。',
          en: '[NAV ALERT] Deep-space jump calibration entering final phase: signed absolute value, modulo cycles, 2^N bit masks, streaming max, and sorting required.',
        },
      },
      {
        speaker: 'nav_xia',
        text: {
          zh: '全部数据算法通过后，我们将把 ARC-8 接入主控维修机器人——用你自己写出的汇编程序，带它独自走出受损管道迷宫，重燃方舟星际航线！',
          en: 'Once data routines pass, we link ARC-8 into the maintenance rover—guiding it autonomously out of the damaged conduit maze to rekindle our voyage!',
        },
      },
    ],
  },
  ch10_intro: {
    id: 'ch10_intro',
    era: 'pcb',
    chapterBadge: { zh: '第十篇 · 经典典籍《编码》', en: 'CHAPTER 10 · CODE BY CHARLES PETZOLD' },
    title: { zh: '隐匿在软硬件背后的语言', en: 'The Hidden Language of Computer Hardware' },
    lines: [
      {
        speaker: 'spark_ai',
        text: {
          zh: '【文明典籍库解锁】第一卷：《编码》（Charles Petzold）已解密。它记录了人类如何从摩尔斯电报、继电器与手电筒，一步步演化出时钟振荡器、补码、RAM 阵列与 ASCII 字符编码。',
          en: '[ARCHIVE UNLOCKED] Volume I: CODE by Charles Petzold. Trace how flashlights, Morse code, and relays evolve into oscillators, two’s complement, RAM arrays, and ASCII.',
        },
      },
      {
        speaker: 'chief_lin',
        text: {
          zh: '让我们从电报中继站与 Petzold 最经典的“选猫布尔逻辑”出发，把书页上的每一张原理图都在方舟实验台亲手跑通！',
          en: 'From the Telegraph Relay Repeater and Petzold’s Cat-Selector Boolean logic to an ASCII Bit-5 telegraph decoder—let’s build every single milestone live!',
        },
      },
    ],
  },
  ch11_intro: {
    id: 'ch11_intro',
    era: 'pcb',
    chapterBadge: { zh: '第十一篇 · 经典典籍《Nand2Tetris》', en: 'CHAPTER 11 · NAND2TETRIS' },
    title: { zh: '从一颗与非门到俄罗斯方块', en: 'The Elements of Computing Systems' },
    lines: [
      {
        speaker: 'spark_ai',
        text: {
          zh: '【文明典籍库解锁】第二卷：《The Elements of Computing Systems (Nand2Tetris)》已解密！本篇完整覆盖 Hack 平台的灵魂模块：Mux4Way、DMux4Way、6 控制位 Hack ALU、三级优先 PC、C-指令跳转单元、栈虚拟机 VM 与 Mult/Fill 汇编。',
          en: '[ARCHIVE UNLOCKED] Volume II: Nand2Tetris! Build the iconic Hack platform stack: Mux4Way, DMux4Way, the 6-bit-control Hack ALU, Priority PC, Jump Unit, Stack VM, and Mult/Fill.',
        },
      },
      {
        speaker: 'nav_xia',
        text: {
          zh: '最震撼的莫过于 Hack ALU：仅靠 zx/nx/f/no 几根控制线就能变出 18 种算术逻辑运算，而栈虚拟机则是连接高级语言与底层汇编的黄金桥梁！',
          en: 'Wait until you wire the Hack ALU and run our live Stack VM bytecode evaluator—you will see the entire hardware-to-software stack click into place!',
        },
      },
    ],
  },
  ch12_intro: {
    id: 'ch12_intro',
    era: 'pcb',
    chapterBadge: { zh: '第十二篇 · 《But How Do It Know?》', en: 'CHAPTER 12 · BUT HOW DO IT KNOW?' },
    title: { zh: '计算机到底怎么知道该干嘛？', en: 'How CPU & RAM Really Work Together' },
    lines: [
      {
        speaker: 'chief_lin',
        text: {
          zh: '很多人学会了逻辑门，却始终卡在最后一层窗户纸：CPU 和内存挤在同一条总线上，它到底“怎么知道”哪一拍取指、哪一拍加一、哪一拍执行？',
          en: 'Many learners build gates yet still wonder: how do the CPU and RAM coordinate on one shared bus—how does the machine actually KNOW what to do next?',
        },
      },
      {
        speaker: 'spark_ai',
        text: {
          zh: '【文明典籍库解锁】第三卷：《But How Do It Know?》（J. Clark Scott）给出最直白的硬件真相：Set/Enable 双控锁存、MAR 行列矩阵寻址、共享总线、Bus 1 自增巧计，以及永不停歇的四拍步进器（Stepper）！',
          en: '[ARCHIVE UNLOCKED] Volume III: But How Do It Know? (J. Clark Scott). Build Set/Enable bits, the MAR matrix grid, Shared Bus, the Bus 1 trick, the 4-Phase Stepper, and Fetch-Decode-Execute!',
        },
      },
    ],
  },
  ch13_intro: {
    id: 'ch13_intro',
    era: 'pcb',
    chapterBadge: { zh: '第十三篇 · 《The Pattern on the Stone》', en: 'CHAPTER 13 · THE PATTERN ON THE STONE' },
    title: { zh: '石头上的图案：抽象、图灵机与涌现', en: 'Boolean Rules, Turing Machines & Emergence' },
    lines: [
      {
        speaker: 'nav_xia',
        text: {
          zh: '读完前面三卷硬件深潜后，让我们借 W. Daniel Hillis 的《The Pattern on the Stone》升维复盘：计算的本质不是硅或铜，而是镌刻在物质之上的逻辑图案！',
          en: 'After mastering the hardware, W. Daniel Hillis’s The Pattern on the Stone zooms out: computation isn’t silicon or copper—it’s the logical pattern etched onto stone!',
        },
      },
      {
        speaker: 'chief_lin',
        text: {
          zh: '从希利斯的木积木井字棋计算机、汉明纠错码、1-0-1 有限状态机、并行超前进位，到 1936 年通用图灵机纸带、考拉兹停机边界与 Rule 60 谢尔宾斯基分形——收官之战，启程！',
          en: 'From Tinkertoy Tic-Tac-Toe, Hamming Parity, 1-0-1 FSM, and Parallel Carry Lookahead to a Turing Machine tape adder, Collatz orbits, and Rule-60 fractals—let’s finish strong!',
        },
      },
    ],
  },
  ch14_intro: {
    id: 'ch14_intro',
    era: 'breadboard',
    chapterBadge: { zh: '第十四篇 · 关于电的一切', en: 'CHAPTER 14 · EVERYTHING ABOUT ELECTRICITY' },
    title: { zh: '万物皆电：能量与信息的统一载体', en: 'One Force, Two Worlds: Power & Information' },
    lines: [
      {
        speaker: 'chief_lin',
        text: {
          zh: '把视角拉到最高处看，“电与电磁”其实是人类文明最壮阔的四重交响：底层电磁场与电路理论、绵延千里的强电电力系统、把电变成动力的电机与电磁驱动，以及控制能量与信息的半导体电子技术！',
          en: 'Zooming out to the grandest scale, Electricity unites four monumental disciplines: EM & circuit theory, continental power grids, electric motors & drives, and power/information semiconductors!',
        },
      },
      {
        speaker: 'spark_ai',
        text: {
          zh: '【电磁全景实验台已解锁】在本篇 8 道跨领域实操关中，你将亲手完成 50Ω 传输线匹配、高压直流输电、交流整流滤波、强弱电隔离、H 桥防直通、三相无刷电机电子换向、PWM 斩波与微电网风光储智能调度！',
          en: '[ELECTRICITY PANORAMA UNLOCKED] Across 8 cross-domain labs, master 50Ω matching, HVDC transmission, AC-DC filtering, galvanic isolation, H-bridge interlocks, 3-phase BLDC commutation, PWM chopping, and microgrid EMS!',
        },
      },
    ],
  },
  grand_finale: {
    id: 'grand_finale',
    era: 'pcb',
    chapterBadge: { zh: '终章 · 文明火种重燃', en: 'EPILOGUE · CIVILIZATION REKINDLED' },
    title: { zh: '从一节电池，到一台可编程计算机', en: 'From a Single Battery to a Programmable Computer' },
    lines: [
      {
        speaker: 'nav_xia',
        text: {
          zh: '维修机器人成功穿过受损管道抵达主控闸口！星际跃迁导航引擎已重新锁定家园坐标！',
          en: 'The maintenance rover navigated the damaged conduit and reached the main lock! Interstellar navigation is back online!',
        },
      },
      {
        speaker: 'chief_lin',
        text: {
          zh: '回望来路，简直不可思议：我们从木桌上的一节 6V 电池和钨丝灯泡出发，亲手验证欧姆定律、RC 暂态与 4 管 CMOS，一路铸造出属于自己的 ARC-8 计算机并用汇编让它自主思考。',
          en: 'Look how far we’ve come: from one 6V battery and tungsten lamp, through Ohm’s Law, RC curves, and 4-MOSFET CMOS, all the way to programming our own ARC-8 computer.',
        },
      },
      {
        speaker: 'spark_ai',
        text: {
          zh: '【方舟号最高荣誉授予】首席架构师勋章已点亮。物理电学与数字逻辑双自由沙盒永久开放，继续你的无限创造吧！',
          en: '[ARK HIGHEST HONOR] Golden Silicon Architect badge awarded. Both Analog and Digital Sandboxes remain open for your next inventions!',
        },
      },
    ],
  },
};

export function getStoryScene(id?: string): StoryScene | null {
  if (!id) return null;
  return STORY_SCENES[id] ?? null;
}
