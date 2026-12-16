import { GameLevel } from '../sim/types';

/**
 * Chapter 14: Everything About Electricity (电与电磁全景篇 · 8 关)
 * Covers all 4 pillars from the "电与电磁" engineering panorama:
 *   I.   EM & Circuit Theory (14-01 Transmission Line 50Ω Impedance Matching)
 *   II.  Electrical Energy & Power Systems (14-02 HVDC Line Loss, 14-08 Smart Microgrid EMS Boss)
 *   III. Electric Machines & EM Drives (14-04 Isolated Relay Driver, 14-05 H-Bridge Interlock, 14-06 3-Phase BLDC Commutator)
 *   IV.  Electronic Devices & Power Semiconductors (14-03 AC Rectifier & Cap Filter, 14-07 Digital PWM Buck Chopper)
 */
export const ELECTRICITY_ALL_LEVELS: GameLevel[] = [
  /* ===================== 14-01: 50Ω 传输线阻抗匹配 ===================== */
  {
    id: '14-01',
    code: '14-01',
    chapterId: 14,
    era: 'breadboard',
    engine: 'analog',
    title: {
      zh: '传输线与 50Ω 阻抗匹配',
      en: 'Transmission Line & 50Ω Matching',
    },
    subtitle: {
      zh: '分布参数 · 消除信号反射 · 最大功率传输',
      en: 'Distributed Lines · Zero Reflection · Max Power',
    },
    conceptTag: {
      zh: '电磁与电路 · Z_L = Z₀ = 50Ω',
      en: 'EM & Circuits · Z_L = Z₀ = 50Ω',
    },
    storyBrief: {
      zh: '高速射频与微波信号在同轴传输线中传播时，线缆特性阻抗为 Z₀ = 50Ω。若终端负载不匹配，信号会在末端来回反射造成严重振铃与能量损耗！',
      en: 'RF and high-speed signals travel down a 50Ω coaxial line. Any load mismatch reflects wave energy back down the line, causing ringing and power loss!',
    },
    taskPrompt: {
      zh: '调节终端负载电阻 R_L，使其与 50Ω 信号源/传输线特性阻抗完美匹配，将负载吸收功率推升至峰值（≥ 1.95W）！',
      en: 'Tune the termination resistor R_L to match the 50Ω source/line impedance so delivered load power reaches its peak (≥ 1.95W)!',
    },
    allowedAnalog: ['resistor'],
    initialAnalog: {
      components: [
        { id: 'bat1', type: 'battery', x: 3, y: 6, voltage: 20, label: 'RF 20V', locked: true },
        { id: 'r_src', type: 'resistor', x: 9, y: 4, resistance: 50, label: 'Z₀ 50Ω', locked: true },
        { id: 'r_load', type: 'resistor', x: 15, y: 6, resistance: 10, label: 'R_L', locked: false },
        { id: 'gnd1', type: 'gnd', x: 9, y: 9, label: 'GND', locked: true },
      ],
      wires: [
        { id: 'w1', fromComp: 'bat1', fromPin: 0, toComp: 'r_src', toPin: 0 },
        { id: 'w2', fromComp: 'r_src', fromPin: 1, toComp: 'r_load', toPin: 0 },
        { id: 'w3', fromComp: 'r_load', fromPin: 1, toComp: 'gnd1', toPin: 0 },
        { id: 'w4', fromComp: 'bat1', fromPin: 1, toComp: 'gnd1', toPin: 0 },
      ],
    },
    solutionAnalog: {
      components: [
        { id: 'bat1', type: 'battery', x: 3, y: 6, voltage: 20, label: 'RF 20V', locked: true },
        { id: 'r_src', type: 'resistor', x: 9, y: 4, resistance: 50, label: 'Z₀ 50Ω', locked: true },
        { id: 'r_load', type: 'resistor', x: 15, y: 6, resistance: 50, label: 'R_L', locked: false },
        { id: 'gnd1', type: 'gnd', x: 9, y: 9, label: 'GND', locked: true },
      ],
      wires: [
        { id: 'w1', fromComp: 'bat1', fromPin: 0, toComp: 'r_src', toPin: 0 },
        { id: 'w2', fromComp: 'r_src', fromPin: 1, toComp: 'r_load', toPin: 0 },
        { id: 'w3', fromComp: 'r_load', fromPin: 1, toComp: 'gnd1', toPin: 0 },
        { id: 'w4', fromComp: 'bat1', fromPin: 1, toComp: 'gnd1', toPin: 0 },
      ],
    },
    objective: { kind: 'analog_max_power', targetMin: 1.95 },
    hints: [
      {
        title: { zh: 'L1 · 反射系数公式', en: 'L1 · Reflection Formula' },
        body: {
          zh: '反射系数 Γ = (R_L - Z₀)/(R_L + Z₀)。只有 R_L = Z₀ 时反射完全归零，全部有效功率被负载吸收！',
          en: 'Reflection Γ = (R_L - Z₀)/(R_L + Z₀) vanishes only when R_L = Z₀.',
        },
      },
      {
        title: { zh: 'L2 · 峰值功率计算', en: 'L2 · Peak Power Math' },
        body: {
          zh: 'P_max = U² / (4·Z₀) = 20² / (4×50) = 2.00W。选中右侧负载电阻 R_L 并在属性面板将其调至 50Ω。',
          en: 'P_max = 20² / (4×50) = 2.00W. Click R_L and set its resistance to 50Ω.',
        },
      },
      {
        title: { zh: 'L3 · 一键示范', en: 'L3 · Demo Solution' },
        body: {
          zh: '点击下方按钮直接将 R_L 调至 50Ω 实现完美阻抗匹配。',
          en: 'Click below to load the matched 50Ω termination.',
        },
      },
    ],
    benchmarkCost: 4,
    benchmarkMetric: 20,
  },

  /* ===================== 14-02: 高压直流输电减损实验 (HVDC) ===================== */
  {
    id: '14-02',
    code: '14-02',
    chapterId: 14,
    era: 'workbench',
    engine: 'analog',
    title: {
      zh: '高压直流输电减损 (HVDC)',
      en: 'High-Voltage DC Transmission (HVDC)',
    },
    subtitle: {
      zh: '电能形态与电力系统 · 升压降流与 P_loss = I²R',
      en: 'Power Systems · High Voltage Cuts Line Loss',
    },
    conceptTag: {
      zh: '电力系统 · 特高压直流干线',
      en: 'Power Grid · HVDC Line Efficiency',
    },
    storyBrief: {
      zh: '远距离跨海与“西电东送”为何要修建 ±800kV / ±1100kV 特高压直流线路？因为线路发热损耗 P_loss = I²·R_line，抬高母线电压才能高效输送澎湃电力！',
      en: 'Why do continents build ±1100kV UHVDC corridors? Because line heat loss scales as I²·R_line—stepping up bus voltage delivers massive load power at high efficiency!',
    },
    taskPrompt: {
      zh: '将两节 12V 直流电站串联升压为 24V 高压直流母线，经输电线阻 R_line(2Ω) 向城市负荷 R_load(22Ω) 供电（负荷功率 ≥ 19.5W，输电效率 ≥ 88%）！',
      en: 'Series-stack both 12V stations into a 24V HVDC bus feeding R_line (2Ω) and city load R_load (22Ω) to deliver ≥ 19.5W at ≥ 88% efficiency!',
    },
    allowedAnalog: ['battery'],
    initialAnalog: {
      components: [
        { id: 'bat1', type: 'battery', x: 3, y: 4, voltage: 12, label: 'DC 12V #1', locked: true },
        { id: 'bat2', type: 'battery', x: 3, y: 8, voltage: 12, label: 'DC 12V #2', locked: true },
        { id: 'r_line', type: 'resistor', x: 11, y: 4, resistance: 2, label: 'R_line 2Ω', locked: true },
        { id: 'r_load', type: 'resistor', x: 17, y: 6, resistance: 22, label: 'R_load 22Ω', locked: true },
      ],
      wires: [
        { id: 'w1', fromComp: 'bat1', fromPin: 0, toComp: 'r_line', toPin: 0 },
        { id: 'w2', fromComp: 'r_line', fromPin: 1, toComp: 'r_load', toPin: 0 },
        { id: 'w3', fromComp: 'r_load', fromPin: 1, toComp: 'bat1', toPin: 1 },
      ],
    },
    solutionAnalog: {
      components: [
        { id: 'bat1', type: 'battery', x: 3, y: 4, voltage: 12, label: 'DC 12V #1', locked: true },
        { id: 'bat2', type: 'battery', x: 3, y: 8, voltage: 12, label: 'DC 12V #2', locked: true },
        { id: 'r_line', type: 'resistor', x: 11, y: 4, resistance: 2, label: 'R_line 2Ω', locked: true },
        { id: 'r_load', type: 'resistor', x: 17, y: 6, resistance: 22, label: 'R_load 22Ω', locked: true },
      ],
      wires: [
        { id: 'w1', fromComp: 'bat1', fromPin: 0, toComp: 'r_line', toPin: 0 },
        { id: 'w2', fromComp: 'r_line', fromPin: 1, toComp: 'r_load', toPin: 0 },
        { id: 'w3', fromComp: 'r_load', fromPin: 1, toComp: 'bat2', toPin: 1 },
        { id: 'w4', fromComp: 'bat2', fromPin: 0, toComp: 'bat1', toPin: 1 },
      ],
    },
    objective: { kind: 'analog_hvdc_efficiency', targetMin: 19.5 },
    hints: [
      {
        title: { zh: 'L1 · 电源串联升压', en: 'L1 · Series Voltage Stacking' },
        body: {
          zh: '单节 12V 仅能给 22Ω 负荷输送 5.5W。右键剪断 R_load 到 #1 负极的导线，把 #2 电源串联进主回路！',
          en: 'One 12V battery only delivers 5.5W. Cut the return wire and stack battery #2 in series!',
        },
      },
      {
        title: { zh: 'L2 · 正负首尾相连', en: 'L2 · Head-to-Tail Polarity' },
        body: {
          zh: '连线方式：bat1(+) → R_line → R_load → bat2(-)，再将 bat2(+) 连至 bat1(-)，总母线电压 24V，输出功率跃升 4 倍达 22W，效率 91.7%！',
          en: 'Wire bat1(+) → R_line → R_load → bat2(-), and bat2(+) → bat1(-) for 24V DC, 22W delivered at 91.7% efficiency.',
        },
      },
      {
        title: { zh: 'L3 · 一键示范', en: 'L3 · Demo Solution' },
        body: {
          zh: '点击下方按钮加载 24V 串联 HVDC 输电拓扑。',
          en: 'Click below to load the 24V stacked HVDC circuit.',
        },
      },
    ],
    benchmarkCost: 4,
    benchmarkMetric: 917,
  },

  /* ===================== 14-03: 交流整流与电容滤波电源 ===================== */
  {
    id: '14-03',
    code: '14-03',
    chapterId: 14,
    era: 'breadboard',
    engine: 'analog',
    title: {
      zh: '交流整流与电容滤波电源',
      en: 'AC-to-DC Rectifier & Cap Filter',
    },
    subtitle: {
      zh: '电力电子变换拓扑 · 二极管整流 + 电容稳压母线',
      en: 'Power Electronics · Diode Rectification + Bus Smoothing',
    },
    conceptTag: {
      zh: '电力电子 · AC → DC 整流滤波',
      en: 'Power Electronics · AC→DC Filter',
    },
    storyBrief: {
      zh: '墙上插座送来的是方向周期反转的交流电，而芯片只认平稳直流！电力电子最基础的魔法就是用功率二极管单向整流，再由滤波电容储存能量、在负半周撑住直流母线电压！',
      en: 'Wall power alternates polarity, yet digital chips need steady DC! Power diodes block reverse cycles while a smoothing capacitor holds up the DC bus!',
    },
    taskPrompt: {
      zh: '按 交流源(+) → 功率二极管(A→K) → 限流电阻 → 滤波电容 → GND 完成整流滤波电源，并将 OUT 探针接在电容正端（正半周充至 ≥ 6.5V，负半周无反灌）！',
      en: 'Wire Source(+) → Diode(A→K) → Resistor → Capacitor → GND with OUT on Cap(+), charging to ≥ 6.5V and holding voltage on reverse half-cycles!',
    },
    allowedAnalog: ['diode', 'resistor', 'capacitor'],
    initialAnalog: {
      components: [
        { id: 'bat1', type: 'battery', x: 2, y: 6, voltage: 9, label: 'AC±9V', locked: true },
        { id: 'd1', type: 'diode', x: 7, y: 4, label: 'D1', locked: true },
        { id: 'r1', type: 'resistor', x: 12, y: 4, resistance: 10, label: 'R 10Ω', locked: true },
        { id: 'c1', type: 'capacitor', x: 16, y: 6, capacitance: 0.03, label: 'C 30mF', locked: true },
        { id: 'out1', type: 'probe_out', x: 20, y: 4, label: 'OUT', locked: true },
        { id: 'gnd1', type: 'gnd', x: 9, y: 9, label: 'GND', locked: true },
      ],
      wires: [
        { id: 'w1', fromComp: 'bat1', fromPin: 1, toComp: 'gnd1', toPin: 0 },
        { id: 'w2', fromComp: 'c1', fromPin: 1, toComp: 'gnd1', toPin: 0 },
      ],
    },
    solutionAnalog: {
      components: [
        { id: 'bat1', type: 'battery', x: 2, y: 6, voltage: 9, label: 'AC±9V', locked: true },
        { id: 'd1', type: 'diode', x: 7, y: 4, label: 'D1', locked: true },
        { id: 'r1', type: 'resistor', x: 12, y: 4, resistance: 10, label: 'R 10Ω', locked: true },
        { id: 'c1', type: 'capacitor', x: 16, y: 6, capacitance: 0.03, label: 'C 30mF', locked: true },
        { id: 'out1', type: 'probe_out', x: 20, y: 4, label: 'OUT', locked: true },
        { id: 'gnd1', type: 'gnd', x: 9, y: 9, label: 'GND', locked: true },
      ],
      wires: [
        { id: 'w1', fromComp: 'bat1', fromPin: 1, toComp: 'gnd1', toPin: 0 },
        { id: 'w2', fromComp: 'c1', fromPin: 1, toComp: 'gnd1', toPin: 0 },
        { id: 'w3', fromComp: 'bat1', fromPin: 0, toComp: 'd1', toPin: 0 },
        { id: 'w4', fromComp: 'd1', fromPin: 1, toComp: 'r1', toPin: 0 },
        { id: 'w5', fromComp: 'r1', fromPin: 1, toComp: 'c1', toPin: 0 },
        { id: 'w6', fromComp: 'c1', fromPin: 0, toComp: 'out1', toPin: 0 },
      ],
    },
    objective: { kind: 'analog_rectifier_filter', targetMin: 6.5 },
    hints: [
      {
        title: { zh: 'L1 · 二极管方向', en: 'L1 · Diode Polarity' },
        body: {
          zh: '电源正极连二极管左端正极 A(+)，二极管右端负极 K(-) 连限流电阻 R，确保正半周导通、负半周截断。',
          en: 'Connect Source(+) to Diode Anode A(+) and Cathode K(-) to Resistor R.',
        },
      },
      {
        title: { zh: 'L2 · 滤波电容稳压', en: 'L2 · Smoothing Bus' },
        body: {
          zh: '电阻右端接入电容正极（上引脚）并引出至 OUT 探针。验证时引擎会自动翻转电源极性检测防反灌！',
          en: 'Wire R output to Capacitor top pin and to OUT probe. The verifier tests both positive charge and negative hold-up!',
        },
      },
      {
        title: { zh: 'L3 · 一键示范', en: 'L3 · Demo Solution' },
        body: {
          zh: '点击下方按钮直接加载完整半波整流滤波电源。',
          en: 'Click below to load the reference rectifier-filter circuit.',
        },
      },
    ],
    benchmarkCost: 6,
    benchmarkMetric: 80,
  },

  /* ===================== 14-04: 强弱电隔离继电器驱动级 ===================== */
  {
    id: '14-04',
    code: '14-04',
    chapterId: 14,
    era: 'breadboard',
    engine: 'analog',
    title: {
      zh: '强弱电隔离与驱动级',
      en: 'Galvanic Isolation & Relay Driver',
    },
    subtitle: {
      zh: '强弱电隔离桥梁 · 电磁执行器隔空操控高压负载',
      en: 'Safety Isolation Bridge · Weak Logic Driving HV Bus',
    },
    conceptTag: {
      zh: '隔离驱动与执行器 · 弱电控强电',
      en: 'Isolation & Actuator · Galvanic Barrier',
    },
    storyBrief: {
      zh: '3.3V/5V 微控制器绝不能与高压强电主回路直接共地！工业中通过光耦、隔离驱动芯片或电磁继电器构筑物理电气隔离屏障，实现“弱电发出指令、强电安全通断”。',
      en: 'Delicate 3.3V logic must stay galvanically isolated from high-voltage power buses. Electromagnetic relays and opto-isolators form a physical safety barrier!',
    },
    taskPrompt: {
      zh: '构建完全电气隔离的双回路：左侧 3V 弱电开关驱动继电器线圈 (C+/C-)，右侧 18V 强电负载灯经继电器常开触点 (S1/S2) 独立成环！',
      en: 'Build two galvanically isolated loops: left 3V control switch driving Relay coil (C+/C-), right 18V load lamp switched via contacts (S1/S2)!',
    },
    allowedAnalog: ['switch', 'relay'],
    initialAnalog: {
      components: [
        { id: 'bat_lo', type: 'battery', x: 2, y: 6, voltage: 3, label: 'MCU 3V', locked: true },
        { id: 'sw_ctrl', type: 'switch', x: 6, y: 4, closed: true, label: 'CTRL', locked: true },
        { id: 'rel1', type: 'relay', x: 11, y: 6, label: 'ISO-RLY', locked: true },
        { id: 'bat_hi', type: 'battery', x: 19, y: 8, voltage: 18, label: 'HV 18V', locked: true },
        { id: 'bulb_hv', type: 'bulb', x: 16, y: 3, resistance: 12, maxCurrent: 2.2, label: 'HV LOAD', locked: true },
      ],
      wires: [
        { id: 'w1', fromComp: 'bat_lo', fromPin: 0, toComp: 'sw_ctrl', toPin: 0 },
      ],
    },
    solutionAnalog: {
      components: [
        { id: 'bat_lo', type: 'battery', x: 2, y: 6, voltage: 3, label: 'MCU 3V', locked: true },
        { id: 'sw_ctrl', type: 'switch', x: 6, y: 4, closed: true, label: 'CTRL', locked: true },
        { id: 'rel1', type: 'relay', x: 11, y: 6, label: 'ISO-RLY', locked: true },
        { id: 'bat_hi', type: 'battery', x: 19, y: 8, voltage: 18, label: 'HV 18V', locked: true },
        { id: 'bulb_hv', type: 'bulb', x: 16, y: 3, resistance: 12, maxCurrent: 2.2, label: 'HV LOAD', locked: true },
      ],
      wires: [
        { id: 'w1', fromComp: 'bat_lo', fromPin: 0, toComp: 'sw_ctrl', toPin: 0 },
        { id: 'w2', fromComp: 'sw_ctrl', fromPin: 1, toComp: 'rel1', toPin: 0 },
        { id: 'w3', fromComp: 'rel1', fromPin: 1, toComp: 'bat_lo', toPin: 1 },
        { id: 'w4', fromComp: 'bat_hi', fromPin: 0, toComp: 'rel1', toPin: 2 },
        { id: 'w5', fromComp: 'rel1', fromPin: 3, toComp: 'bulb_hv', toPin: 0 },
        { id: 'w6', fromComp: 'bulb_hv', fromPin: 1, toComp: 'bat_hi', toPin: 1 },
      ],
    },
    objective: { kind: 'analog_relay_control' },
    hints: [
      {
        title: { zh: 'L1 · 弱电控制侧', en: 'L1 · Low-Voltage Coil Loop' },
        body: {
          zh: '将 3V 电池 → 开关 CTRL → 继电器左侧线圈 C+ / C- → 回到 3V 电池负极。',
          en: 'Complete the 3V loop: MCU 3V(+) → CTRL → Relay C+ / C- → MCU 3V(-).',
        },
      },
      {
        title: { zh: 'L2 · 强电执行侧', en: 'L2 · High-Voltage Contact Loop' },
        body: {
          zh: '右侧独立成环：HV 18V(+) → 触点 S1 / S2 → 高压负载灯 → HV 18V(-)，两侧导线互不碰触！',
          en: 'Complete the isolated HV loop: HV 18V(+) → Relay S1 / S2 → HV LOAD → HV 18V(-).',
        },
      },
      {
        title: { zh: 'L3 · 一键示范', en: 'L3 · Demo Solution' },
        body: {
          zh: '点击下方按钮加载强弱电完全隔离驱动拓扑。',
          en: 'Click below to load the isolated relay driver.',
        },
      },
    ],
    benchmarkCost: 5,
    benchmarkMetric: 270,
  },

  /* ===================== 14-05: H 桥正反转与防直通互锁 ===================== */
  {
    id: '14-05',
    code: '14-05',
    chapterId: 14,
    era: 'pcb',
    engine: 'digital',
    title: {
      zh: 'H 桥正反转与防直通互锁',
      en: 'H-Bridge & Shoot-Through Interlock',
    },
    subtitle: {
      zh: '直流电机与全控功率桥 · 硬件死区互锁防炸管',
      en: 'DC Motor & Power MOSFET Bridge · Anti-Short Interlock',
    },
    conceptTag: {
      zh: '电机驱动与 IGBT/MOSFET · 防直通互锁',
      en: 'Motor Drive · Hardware Shoot-Through Guard',
    },
    storyBrief: {
      zh: '直流电机正反转靠四颗 MOSFET/IGBT 组成的 H 桥：正转导通对角管 A，反转导通对角管 B。一旦 FWD 和 REV 同时误触发，上下桥臂直通短路就会瞬间“炸管”！',
      en: 'H-bridges reverse DC motors via diagonal MOSFET pairs. If FWD and REV ever assert simultaneously, upper and lower switches short the bus and explode!',
    },
    taskPrompt: {
      zh: '搭出带硬件防直通互锁的 H 桥前级逻辑：当且仅当 FWD=1, REV=0 时驱动对角臂 M_FWD=1；当且仅当 FWD=0, REV=1 时驱动 M_REV=1；两者同为 1 时强制双关断（0, 0）并点亮 FAULT=1 告警！',
      en: 'Build an H-bridge interlock: M_FWD = FWD·¬REV, M_REV = ¬FWD·REV, and FAULT = FWD·REV (force both bridge arms OFF when both inputs are 1)!',
    },
    allowedDigital: ['not', 'and', 'nand', 'xor'],
    initialDigital: {
      components: [
        { id: 'inF', type: 'in_bit', x: 3, y: 4, value: 1, label: 'FWD', locked: true },
        { id: 'inR', type: 'in_bit', x: 3, y: 8, value: 0, label: 'REV', locked: true },
        { id: 'outF', type: 'out_bit', x: 19, y: 3, label: 'M_FWD', locked: true },
        { id: 'outR', type: 'out_bit', x: 19, y: 6, label: 'M_REV', locked: true },
        { id: 'outE', type: 'out_bit', x: 19, y: 9, label: 'FAULT', locked: true },
      ],
      wires: [],
    },
    solutionDigital: {
      components: [
        { id: 'inF', type: 'in_bit', x: 3, y: 4, value: 1, label: 'FWD', locked: true },
        { id: 'inR', type: 'in_bit', x: 3, y: 8, value: 0, label: 'REV', locked: true },
        { id: 'nF', type: 'not', x: 8, y: 6 },
        { id: 'nR', type: 'not', x: 8, y: 3 },
        { id: 'aF', type: 'and', x: 13, y: 3 },
        { id: 'aR', type: 'and', x: 13, y: 6 },
        { id: 'aE', type: 'and', x: 13, y: 9 },
        { id: 'outF', type: 'out_bit', x: 19, y: 3, label: 'M_FWD', locked: true },
        { id: 'outR', type: 'out_bit', x: 19, y: 6, label: 'M_REV', locked: true },
        { id: 'outE', type: 'out_bit', x: 19, y: 9, label: 'FAULT', locked: true },
      ],
      wires: [
        { id: 'w1', fromComp: 'inR', fromPin: 0, toComp: 'nR', toPin: 0 },
        { id: 'w2', fromComp: 'inF', fromPin: 0, toComp: 'nF', toPin: 0 },
        { id: 'w3', fromComp: 'inF', fromPin: 0, toComp: 'aF', toPin: 0 },
        { id: 'w4', fromComp: 'nR', fromPin: 1, toComp: 'aF', toPin: 1 },
        { id: 'w5', fromComp: 'nF', fromPin: 1, toComp: 'aR', toPin: 0 },
        { id: 'w6', fromComp: 'inR', fromPin: 0, toComp: 'aR', toPin: 1 },
        { id: 'w7', fromComp: 'inF', fromPin: 0, toComp: 'aE', toPin: 0 },
        { id: 'w8', fromComp: 'inR', fromPin: 0, toComp: 'aE', toPin: 1 },
        { id: 'w9', fromComp: 'aF', fromPin: 2, toComp: 'outF', toPin: 0 },
        { id: 'w10', fromComp: 'aR', fromPin: 2, toComp: 'outR', toPin: 0 },
        { id: 'w11', fromComp: 'aE', fromPin: 2, toComp: 'outE', toPin: 0 },
      ],
    },
    objective: {
      kind: 'digital_truth_table',
      truthTable: [
        { inputs: { FWD: 0, REV: 0 }, expected: { M_FWD: 0, M_REV: 0, FAULT: 0 } },
        { inputs: { FWD: 1, REV: 0 }, expected: { M_FWD: 1, M_REV: 0, FAULT: 0 } },
        { inputs: { FWD: 0, REV: 1 }, expected: { M_FWD: 0, M_REV: 1, FAULT: 0 } },
        { inputs: { FWD: 1, REV: 1 }, expected: { M_FWD: 0, M_REV: 0, FAULT: 1 } },
      ],
    },
    hints: [
      {
        title: { zh: 'L1 · 互锁布尔式', en: 'L1 · Interlock Equations' },
        body: {
          zh: 'M_FWD = FWD AND (NOT REV)；M_REV = (NOT FWD) AND REV；FAULT = FWD AND REV。',
          en: 'M_FWD = FWD AND (NOT REV); M_REV = (NOT FWD) AND REV; FAULT = FWD AND REV.',
        },
      },
      {
        title: { zh: 'L2 · 元件清单', en: 'L2 · Gate Count' },
        body: {
          zh: '只需 2 个 NOT 门与 3 个 AND 门，即可在任何异常指令下硬件锁死 H 桥避免炸管！',
          en: 'Just 2 NOT gates and 3 AND gates guarantee hardware shoot-through protection.',
        },
      },
      {
        title: { zh: 'L3 · 一键示范', en: 'L3 · Demo Solution' },
        body: {
          zh: '点击下方按钮直接加载 H 桥硬件互锁电路。',
          en: 'Click below to load the H-bridge interlock reference.',
        },
      },
    ],
    benchmarkCost: 5,
    benchmarkMetric: 2,
  },

  /* ===================== 14-06: 三相无刷电机电子换向器 (BLDC) ===================== */
  {
    id: '14-06',
    code: '14-06',
    chapterId: 14,
    era: 'pcb',
    engine: 'digital',
    title: {
      zh: '三相无刷电机电子换向器 (BLDC)',
      en: '3-Phase BLDC Electronic Commutator',
    },
    subtitle: {
      zh: '三相交流与永磁无刷 · U → V → W 旋转磁场发生器',
      en: '3-Phase & BLDC · Rotating Stator Field Sequencer',
    },
    conceptTag: {
      zh: '电机与驱动 · 三相环形换向器',
      en: 'Motors & Drives · 3-Phase Ring Sequencer',
    },
    storyBrief: {
      zh: '无刷直流电机（BLDC）与永磁同步电机（PMSM）抛弃了机械碳刷，全靠电子换向器按严格节拍轮流激励 U、V、W 三相定子绕组，拖曳永磁转子飞速旋转！',
      en: 'Brushless motors (BLDC/PMSM) ditch mechanical brushes—an electronic commutator energizes U, V, and W stator coils in rotation to spin the permanent-magnet rotor!',
    },
    taskPrompt: {
      zh: '搭建自启动三相电子换向器：无需外部输入，U、V、W 随每个时钟节拍严格按 100 → 010 → 001 → 100 循环轮转（可开启顶部「自动时钟」在右侧逻辑分析仪观看三相行波！）',
      en: 'Build a self-starting 3-phase commutator so U, V, W rotate 100 → 010 → 001 → 100 every clock tick (run Auto CLK to watch 3-phase waves in the Logic Analyzer)!',
    },
    allowedDigital: ['nor', 'not', 'and', 'or', 'delay'],
    initialDigital: {
      components: [
        { id: 'outU', type: 'out_bit', x: 19, y: 3, label: 'U', locked: true },
        { id: 'outV', type: 'out_bit', x: 19, y: 6, label: 'V', locked: true },
        { id: 'outW', type: 'out_bit', x: 19, y: 9, label: 'W', locked: true },
      ],
      wires: [],
    },
    solutionDigital: {
      components: [
        { id: 'nor1', type: 'nor', x: 6, y: 3 },
        { id: 'd1', type: 'delay', x: 10, y: 6 },
        { id: 'd2', type: 'delay', x: 14, y: 9 },
        { id: 'outU', type: 'out_bit', x: 19, y: 3, label: 'U', locked: true },
        { id: 'outV', type: 'out_bit', x: 19, y: 6, label: 'V', locked: true },
        { id: 'outW', type: 'out_bit', x: 19, y: 9, label: 'W', locked: true },
      ],
      wires: [
        { id: 'w1', fromComp: 'nor1', fromPin: 2, toComp: 'outU', toPin: 0 },
        { id: 'w2', fromComp: 'nor1', fromPin: 2, toComp: 'd1', toPin: 0 },
        { id: 'w3', fromComp: 'd1', fromPin: 1, toComp: 'outV', toPin: 0 },
        { id: 'w4', fromComp: 'd1', fromPin: 1, toComp: 'd2', toPin: 0 },
        { id: 'w5', fromComp: 'd2', fromPin: 1, toComp: 'outW', toPin: 0 },
        { id: 'w6', fromComp: 'd1', fromPin: 1, toComp: 'nor1', toPin: 0 },
        { id: 'w7', fromComp: 'd2', fromPin: 1, toComp: 'nor1', toPin: 1 },
      ],
    },
    objective: { kind: 'digital_bldc_3phase' },
    hints: [
      {
        title: { zh: 'L1 · 自启动三相环', en: 'L1 · Self-Starting 3-Phase Ring' },
        body: {
          zh: '巧妙利用初始态 D1=0、D2=0：让 U = NOR(D1, D2)，这样第 0 拍 U 自动为 1，其余两相为 0！',
          en: 'Because D1=0 and D2=0 at tick 0, setting U = NOR(D1, D2) automatically starts at 100!',
        },
      },
      {
        title: { zh: 'L2 · 两级移位传递', en: 'L2 · 2-Stage Shift Chain' },
        body: {
          zh: '把 U 接进 DELAY1（输出接 V），再把 DELAY1 输出接进 DELAY2（输出接 W），并将 V 和 W 反馈回 NOR 的两个输入端。仅需 3 个元件！',
          en: 'Feed U into DELAY1 (to V), DELAY1 into DELAY2 (to W), and feed both V and W back into the NOR gate.',
        },
      },
      {
        title: { zh: 'L3 · 一键示范', en: 'L3 · Demo Solution' },
        body: {
          zh: '点击下方按钮加载极简 3 元件三相无刷换向器，然后点击「自动时钟」观察 U→V→W 旋转行波！',
          en: 'Click below to load the 3-part BLDC commutator and run Auto CLK!',
        },
      },
    ],
    benchmarkCost: 3,
    benchmarkMetric: 2,
  },

  /* ===================== 14-07: 数字 PWM 斩波调压控制器 (ARC-8) ===================== */
  {
    id: '14-07',
    code: '14-07',
    chapterId: 14,
    era: 'pcb',
    engine: 'assembly',
    title: {
      zh: '数字 PWM 斩波调压控制器',
      en: 'Digital PWM Buck Chopper (ARC-8)',
    },
    subtitle: {
      zh: '电力电子斩波 + 信息 MCU · 8 拍占空比脉宽调制',
      en: 'DC-DC Chopper + MCU · 8-Slot PWM Gate Generator',
    },
    conceptTag: {
      zh: '功率变换与 MCU · V_out = D · V_in',
      en: 'Power & MCU · PWM Duty Cycle',
    },
    storyBrief: {
      zh: '现代开关电源、SiC/GaN 快充与电机调速的核心都是脉宽调制（PWM）：微控制器在一个固定周期内控制功率管导通的占空比 D，实现效率超 95% 的无损调压！',
      en: 'Modern Buck converters, GaN chargers, and motor drives rely on PWM: the MCU varies switch duty cycle D over each period for >95% efficient voltage scaling!',
    },
    taskPrompt: {
      zh: '从 IN 读取占空比目标值 D（0～8），向 OUT 连续输出 1 个 8 拍 PWM 周期：前 D 拍输出 1（功率管开通），剩余 8-D 拍输出 0（功率管关断）！',
      en: 'Read duty target D (0..8) from IN and emit an 8-tick PWM frame to OUT: D ones (switch ON) followed by (8 - D) zeros (switch OFF)!',
    },
    starterAssembly: `; 14-07 数字 PWM 斩波器 (8拍周期)
; 输入 IN = 占空比 D (0..8)
; 输出 OUT = D 个 1，后接 (8-D) 个 0
MOV IN, R4
; 在此编写 8 拍 PWM 比较循环
`,
    solutionAssembly: `; 14-07 Digital PWM Buck Chopper (8-tick period)
; R4 = remaining ON ticks (0..8), R5 = remaining total ticks (8..0)
MOV IN, R4
IMM 8
MOV R0, R5
PWM_LOOP:
MOV R5, R3
JEQ DONE
; Check if R4 > 0 (emit 1) else emit 0
MOV R4, R3
JLE EMIT_LOW
; Emit HIGH (1) and decrement R4
IMM 1
MOV R0, OUT
MOV R4, R1
IMM 1
MOV R0, R2
SUB
MOV R3, R4
JMP DEC_TICK
EMIT_LOW:
IMM 0
MOV R0, OUT
DEC_TICK:
MOV R5, R1
IMM 1
MOV R0, R2
SUB
MOV R3, R5
JMP PWM_LOOP
DONE:
`,
    objective: {
      kind: 'assembly_io',
      ioTests: [
        { inputs: [0], expectedOutputs: [0, 0, 0, 0, 0, 0, 0, 0] },
        { inputs: [3], expectedOutputs: [1, 1, 1, 0, 0, 0, 0, 0] },
        { inputs: [5], expectedOutputs: [1, 1, 1, 1, 1, 0, 0, 0] },
        { inputs: [8], expectedOutputs: [1, 1, 1, 1, 1, 1, 1, 1] },
      ],
    },
    hints: [
      {
        title: { zh: 'L1 · 计数与比较', en: 'L1 · Counter & Duty' },
        body: {
          zh: '用 R5 记录剩余拍数（初值 8），用 R4 记录剩余高电平拍数（初值 IN）。每拍若 R4 > 0 输出 1 并将 R4 减 1，否则输出 0！',
          en: 'Hold remaining ticks in R5 (start 8) and remaining ON pulses in R4 (from IN). Emit 1 & decrement R4 while R4 > 0, else emit 0.',
        },
      },
      {
        title: { zh: 'L2 · R3 运算与分支寄存器', en: 'L2 · R3 ALU & Branch Register' },
        body: {
          zh: 'ARC-8 的 SUB 把 R1 - R2 写入 R3，且 JEQ / JLE 也是判断 R3 的值；因此把计数暂存在 R4 和 R5，避免被 SUB 覆盖！',
          en: 'ARC-8 SUB writes R1 - R2 into R3, and JEQ/JLE test R3; keep your two counters safe in R4 and R5.',
        },
      },
      {
        title: { zh: 'L3 · 一键示范', en: 'L3 · Demo Solution' },
        body: {
          zh: '点击下方按钮直接加载完整 8 拍 PWM 斩波固件。',
          en: 'Click below to load the reference PWM generator assembly.',
        },
      },
    ],
    benchmarkCost: 26,
    benchmarkMetric: 220,
  },

  /* ===================== 14-08: 微电网风光储智能调度器 (BOSS · ARC-8) ===================== */
  {
    id: '14-08',
    code: '14-08',
    chapterId: 14,
    era: 'pcb',
    engine: 'assembly',
    isBoss: true,
    title: {
      zh: '微电网风光储智能调度器',
      en: 'Smart Microgrid EMS Dispatcher',
    },
    subtitle: {
      zh: '第十四篇收官 BOSS · 发电 · 储能 · 负荷实时功率平衡',
      en: 'Ch. 14 Boss · Real-Time Solar, Storage & Load Balancing',
    },
    conceptTag: {
      zh: '电力网络与信息大脑 · 源网荷储协同',
      en: 'Smart Grid · Generation-Storage-Load EMS',
    },
    storyBrief: {
      zh: '全景终章！电力系统的终极法则就是发用电瞬时平衡：当光伏发电大于负荷时将余电充入储能电池，当夜晚或用电高峰发电不足时立即调用储能放电兜底！',
      en: 'Grand Finale of Electricity! Grid physics demands instantaneous power balance: charge the battery on solar surplus, and discharge immediately when load exceeds generation!',
    },
    taskPrompt: {
      zh: '依次从 IN 读取 [光伏发电 solar, 城市负荷 load]，向 OUT 输出调度指令 [模式 mode, 储能功率 delta]：若 solar ≥ load，输出 mode=1（充电）与 delta=solar-load；若 solar < load，输出 mode=2（放电）与 delta=load-solar！',
      en: 'Read [solar, load] from IN and output [mode, delta]: if solar ≥ load output [1, solar - load] (Charge); if solar < load output [2, load - solar] (Discharge)!',
    },
    starterAssembly: `; 14-08 微电网风光储智能调度器 (BOSS)
; 输入 IN: solar, load
; 输出 OUT: mode (1=充电, 2=放电), delta (|solar - load|)
MOV IN, R4
MOV IN, R5
; 在此实现发用电平衡判定与储能调度指令
`,
    solutionAssembly: `; 14-08 Smart Microgrid EMS Dispatcher
; R4 = solar generation, R5 = load demand
MOV IN, R4
MOV IN, R5
MOV R4, R1
MOV R5, R2
SUB
; R3 = solar - load (signed check via JLT)
JLT DEFICIT
; Surplus or balanced: mode=1 (Charge), delta=R3
IMM 1
MOV R0, OUT
MOV R3, OUT
JMP END_EMS
DEFICIT:
; Deficit: mode=2 (Discharge), delta = load - solar
IMM 2
MOV R0, OUT
MOV R5, R1
MOV R4, R2
SUB
MOV R3, OUT
END_EMS:
`,
    objective: {
      kind: 'assembly_io',
      ioTests: [
        { inputs: [80, 50], expectedOutputs: [1, 30] },
        { inputs: [40, 40], expectedOutputs: [1, 0] },
        { inputs: [25, 70], expectedOutputs: [2, 45] },
        { inputs: [0, 120], expectedOutputs: [2, 120] },
      ],
    },
    hints: [
      {
        title: { zh: 'L1 · 差值符号判断', en: 'L1 · Signed Balance Check' },
        body: {
          zh: '先算 R3 = solar - load：若结果 < 0（直接用 JLT 跳转），说明发电不足需放电；否则余电充足，输出 mode=1 与 R3！',
          en: 'Compute R3 = solar - load via SUB. Use JLT (checks signed R3 < 0) to branch to Discharge mode.',
        },
      },
      {
        title: { zh: 'L2 · 放电功率计算', en: 'L2 · Discharge Delta' },
        body: {
          zh: '在放电分支中输出 mode=2，再把 load 放 R1、solar 放 R2 执行 SUB 即可得到正的放电缺口 R3 = load - solar！',
          en: 'In the Deficit branch, output 2, then compute R3 = load - solar via SUB and output R3.',
        },
      },
      {
        title: { zh: 'L3 · 一键示范', en: 'L3 · Demo Solution' },
        body: {
          zh: '点击下方按钮直接加载微电网风光储智能调度固件。',
          en: 'Click below to load the microgrid EMS reference firmware.',
        },
      },
    ],
    benchmarkCost: 17,
    benchmarkMetric: 40,
  },
];
