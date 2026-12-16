import { GameLevel } from '../sim/types';

/**
 * Wave 2 Expansion Campaign Levels (21 handcrafted milestones).
 * Completes 100% of Chapter 1 (12/12) and enriches Chapters 2–6 + Chapter 8 Advanced ARC-8 Algorithms.
 */
export const EXPANSION_LEVELS_W2: Record<string, GameLevel> = {
  /* ======================= CHAPTER 1 COMPLETION (12/12) ======================= */
  '1-09': {
    id: '1-09',
    code: '1-09',
    chapterId: 1,
    era: 'workbench',
    engine: 'analog',
    title: { zh: '谁更亮？电功率之谜', en: 'Which Bulb Shines Brighter?' },
    subtitle: { zh: '串联电功率对比：P = I²R 实证实验', en: 'Series Electrical Power: P = I²R' },
    conceptTag: { zh: '电功率 P = I²R · 串联分压规律', en: 'Power P = I²R · Series Voltage Drop' },
    storyBrief: {
      zh: '实验台上有两盏不同灯丝电阻的小灯泡：L1（5Ω）和 L2（20Ω）。很多人以为电阻小的更亮——串联接进 10V 电源，亲眼看看谁更耀眼！',
      en: 'Two lamps sit on the bench: L1 (5Ω) and L2 (20Ω). Wire them in series across 10V and discover why higher resistance glows 4× brighter!',
    },
    taskPrompt: {
      zh: '将 5Ω 灯泡 L1 与 20Ω 灯泡 L2 串联接入 10V 电源形成单一回路，验证串联时高阻灯泡 L2 功率远大于 L1。',
      en: 'Connect L1 (5Ω) and L2 (20Ω) strictly in series with the 10V battery to prove L2 dissipates 4× the power of L1.',
    },
    allowedAnalog: ['bulb', 'ammeter', 'voltmeter'],
    initialAnalog: {
      components: [
        { id: 'bat1', type: 'battery', x: 4, y: 6, voltage: 10, internalResistance: 0.1, locked: true, label: '10V' },
        { id: 'bulb1', type: 'bulb', x: 11, y: 4, resistance: 5, ratedCurrent: 0.4, maxCurrent: 1.5, locked: true, label: '5Ω L1' },
        { id: 'bulb2', type: 'bulb', x: 17, y: 6, resistance: 20, ratedCurrent: 0.4, maxCurrent: 1.5, locked: true, label: '20Ω L2' },
      ],
      wires: [
        { id: 'w1', fromComp: 'bat1', fromPin: 0, toComp: 'bulb1', toPin: 0 },
      ],
    },
    solutionAnalog: {
      components: [
        { id: 'bat1', type: 'battery', x: 4, y: 6, voltage: 10, internalResistance: 0.1, locked: true, label: '10V' },
        { id: 'bulb1', type: 'bulb', x: 11, y: 4, resistance: 5, ratedCurrent: 0.4, maxCurrent: 1.5, locked: true, label: '5Ω L1' },
        { id: 'bulb2', type: 'bulb', x: 17, y: 6, resistance: 20, ratedCurrent: 0.4, maxCurrent: 1.5, locked: true, label: '20Ω L2' },
      ],
      wires: [
        { id: 'w1', fromComp: 'bat1', fromPin: 0, toComp: 'bulb1', toPin: 0 },
        { id: 'w2', fromComp: 'bulb1', fromPin: 1, toComp: 'bulb2', toPin: 0 },
        { id: 'w3', fromComp: 'bulb2', fromPin: 1, toComp: 'bat1', toPin: 1 },
      ],
    },
    objective: { kind: 'analog_power_compare' },
    hints: [
      {
        title: { zh: '第 1 级：串联电流相等', en: 'Hint 1: Same Current in Series' },
        body: {
          zh: '串联回路中电流 I 处处相等（0.40A）。由 P = I²R 得：L1 功率 = 0.8W，L2 功率 = 3.2W，整整亮 4 倍！',
          en: 'Series current is identical (0.40A) in both lamps. By P = I²R, L2 gets 3.2W vs L1’s 0.8W!',
        },
      },
      {
        title: { zh: '第 2 级：补齐两条线', en: 'Hint 2: Two Wires' },
        body: {
          zh: '把 L1 右端连到 L2 左端，再把 L2 右端连回 10V 电池负极（-）。',
          en: 'Connect L1 right pin → L2 left pin, and L2 right pin → Battery (-).',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Circuit' },
        body: { zh: '加载两灯串联功率对比电路，点击两盏灯查看右侧功率读数。', en: 'Load the series power comparison circuit.' },
      },
    ],
    benchmarkCost: 3,
    benchmarkMetric: 32,
  },

  '1-10': {
    id: '1-10',
    code: '1-10',
    chapterId: 1,
    era: 'workbench',
    engine: 'analog',
    title: { zh: '伏安法测电阻', en: 'Volt-Ammeter Lab' },
    subtitle: { zh: '中考必考实验：电流表串联、电压表并联', en: 'Classic Lab: Ammeter in Series, Voltmeter in Parallel' },
    conceptTag: { zh: '伏安法 · Rx = U / I · 仪表接法', en: 'Volt-Ammeter · Rx = V / I' },
    storyBrief: {
      zh: '工程师从货舱拆出一颗无标号定值电阻 Rx。用一只电流表和一只电压表同时测出它的电流与电压，精确标定阻值！',
      en: 'Measure an unmarked resistor Rx using both an ammeter and a voltmeter wired properly into a 10V circuit.',
    },
    taskPrompt: {
      zh: '将电流表（A）串联进主回路、电压表（V）并联在 Rx 两端，使实测读数达到 A ≈ 0.50A、V ≈ 10.0V！',
      en: 'Wire the Ammeter in series with Rx and the Voltmeter in parallel across Rx so A ≈ 0.50A and V ≈ 10.0V.',
    },
    allowedAnalog: ['ammeter', 'voltmeter'],
    initialAnalog: {
      components: [
        { id: 'bat1', type: 'battery', x: 4, y: 6, voltage: 10, internalResistance: 0, locked: true, label: '10V' },
        { id: 'amm1', type: 'ammeter', x: 9, y: 3, locked: true, label: 'A' },
        { id: 'rx', type: 'resistor', x: 16, y: 5, resistance: 20, locked: true, label: 'Rx=20Ω' },
        { id: 'vm1', type: 'voltmeter', x: 16, y: 9, locked: true, label: 'V' },
      ],
      wires: [
        { id: 'w1', fromComp: 'bat1', fromPin: 0, toComp: 'amm1', toPin: 0 },
        { id: 'w3', fromComp: 'rx', fromPin: 1, toComp: 'bat1', toPin: 1 },
      ],
    },
    solutionAnalog: {
      components: [
        { id: 'bat1', type: 'battery', x: 4, y: 6, voltage: 10, internalResistance: 0, locked: true, label: '10V' },
        { id: 'amm1', type: 'ammeter', x: 9, y: 3, locked: true, label: 'A' },
        { id: 'rx', type: 'resistor', x: 16, y: 5, resistance: 20, locked: true, label: 'Rx=20Ω' },
        { id: 'vm1', type: 'voltmeter', x: 16, y: 9, locked: true, label: 'V' },
      ],
      wires: [
        { id: 'w1', fromComp: 'bat1', fromPin: 0, toComp: 'amm1', toPin: 0 },
        { id: 'w2', fromComp: 'amm1', fromPin: 1, toComp: 'rx', toPin: 0 },
        { id: 'w3', fromComp: 'rx', fromPin: 1, toComp: 'bat1', toPin: 1 },
        { id: 'w4', fromComp: 'vm1', fromPin: 0, toComp: 'rx', toPin: 0 },
        { id: 'w5', fromComp: 'vm1', fromPin: 1, toComp: 'rx', toPin: 1 },
      ],
    },
    objective: { kind: 'analog_meter_measure' },
    hints: [
      {
        title: { zh: '第 1 级：两表接线铁律', en: 'Hint 1: Golden Rule of Meters' },
        body: {
          zh: '电流表内阻极小，必须串联在回路中；电压表内阻极大，必须并联跨接在被测电阻两端！',
          en: 'Ammeters have near-zero resistance (wire in series); voltmeters have mega-ohm resistance (wire in parallel across Rx).',
        },
      },
      {
        title: { zh: '第 2 级：三条连线', en: 'Hint 2: 3 Missing Wires' },
        body: {
          zh: '1) A 右端 → Rx 左端；2) V 左端 → Rx 左端；3) V 右端 → Rx 右端。',
          en: 'Wire A(right)→Rx(left), V(left)→Rx(left), and V(right)→Rx(right).',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Circuit' },
        body: { zh: '加载标准伏安法测电阻实验接线。', en: 'Load the standard volt-ammeter test bench.' },
      },
    ],
    benchmarkCost: 4,
    benchmarkMetric: 50,
  },

  '1-11': {
    id: '1-11',
    code: '1-11',
    chapterId: 1,
    era: 'workbench',
    engine: 'analog',
    title: { zh: '电磁起重机', en: 'Electromagnet Crane' },
    subtitle: { zh: '电池串联升压，增强电磁铁吸力', en: 'Boost Coil Current with Series Batteries' },
    conceptTag: { zh: '电池串联升压 · 电流磁效应强度', en: 'Series Cells · Magnetic Force' },
    storyBrief: {
      zh: '货舱电磁起重机需要至少 0.30A 电流才能产生足够磁力吸合铁块！单节 6V 电池仅能提供 0.20A，必须把两节 6V 电池串联升压！',
      en: 'The crane coil (30Ω) requires ≥ 0.30A to pull its armature. One 6V cell only gives 0.20A—wire two 6V cells in series for 12V!',
    },
    taskPrompt: {
      zh: '将两节 6V 电池正负首尾串联（6V + 6V = 12V）接入电磁线圈（C+/C-），让线圈电流达到 ≥ 0.30A 成功吸合！',
      en: 'Connect both 6V batteries in series aiding (12V total) across relay coil pins C+ and C- to energize the magnet (≥ 0.30A).',
    },
    allowedAnalog: ['battery', 'ammeter'],
    initialAnalog: {
      components: [
        { id: 'bat1', type: 'battery', x: 5, y: 4, voltage: 6, internalResistance: 0.1, locked: true, label: '6V-A' },
        { id: 'bat2', type: 'battery', x: 5, y: 9, voltage: 6, internalResistance: 0.1, locked: true, label: '6V-B' },
        { id: 'rel1', type: 'relay', x: 15, y: 6, thresholdCurrent: 0.3, locked: true, label: 'CRANE' },
      ],
      wires: [
        { id: 'w1', fromComp: 'bat1', fromPin: 0, toComp: 'rel1', toPin: 0 },
        { id: 'w2', fromComp: 'rel1', fromPin: 1, toComp: 'bat1', toPin: 1 },
      ],
    },
    solutionAnalog: {
      components: [
        { id: 'bat1', type: 'battery', x: 5, y: 4, voltage: 6, internalResistance: 0.1, locked: true, label: '6V-A' },
        { id: 'bat2', type: 'battery', x: 5, y: 9, voltage: 6, internalResistance: 0.1, locked: true, label: '6V-B' },
        { id: 'rel1', type: 'relay', x: 15, y: 6, thresholdCurrent: 0.3, locked: true, label: 'CRANE' },
      ],
      wires: [
        { id: 'w1', fromComp: 'bat1', fromPin: 0, toComp: 'rel1', toPin: 0 },
        { id: 'w2', fromComp: 'rel1', fromPin: 1, toComp: 'bat2', toPin: 1 },
        { id: 'w3', fromComp: 'bat2', fromPin: 0, toComp: 'bat1', toPin: 1 },
      ],
    },
    objective: { kind: 'analog_coil_energized' },
    hints: [
      {
        title: { zh: '第 1 级：电压叠加原理', en: 'Hint 1: Series Voltage Addition' },
        body: {
          zh: '把两节电池首尾相连（6V-B 的正极接 6V-A 的负极），总电动势叠加为 12V，流过 30Ω 线圈电流达 0.40A！',
          en: 'Connect 6V-B(+) to 6V-A(-), then send 6V-A(+) to C+ and C- to 6V-B(-). Total 12V drives 0.40A through the 30Ω coil!',
        },
      },
      {
        title: { zh: '第 2 级：改接步骤', en: 'Hint 2: Rewiring Steps' },
        body: {
          zh: '先右键剪断 C- 到 6V-A(-) 的旧线，然后连线：C- → 6V-B(-)，6V-B(+) → 6V-A(-)。',
          en: 'Right-click the wire from C- to 6V-A(-), then connect C- → 6V-B(-) and 6V-B(+) → 6V-A(-).',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Circuit' },
        body: { zh: '加载双电池串联强磁吸合电路。', en: 'Load the dual-battery series electromagnet circuit.' },
      },
    ],
    benchmarkCost: 3,
    benchmarkMetric: 40,
  },

  /* ======================= CHAPTER 2 EXPANSION ======================= */
  '2-02': {
    id: '2-02',
    code: '2-02',
    chapterId: 2,
    era: 'breadboard',
    engine: 'analog',
    title: { zh: '闭合电路欧姆定律', en: 'Internal Resistance & Terminal Voltage' },
    subtitle: { zh: '高中物理核心：电动势 E、内阻 r 与路端电压 U = E - Ir', en: 'High School Physics: U = E - I·r' },
    conceptTag: { zh: '闭合电路欧姆定律 · U = E·R/(R+r)', en: 'Closed-Circuit Ohm’s Law · E & r' },
    storyBrief: {
      zh: '真实电源都存在内阻 r！这台旧发电机电动势 E = 12V，内阻高达 r = 4Ω。外电阻过小时，电压几乎全耗在内阻上！',
      en: 'Real power sources have internal resistance r! This 12V generator has r = 4Ω. Tune external load R so terminal voltage reaches 8.0V.',
    },
    taskPrompt: {
      zh: '点击外接电阻 R外 调整其阻值，使电压表测得的路端电压精准落在 7.6V ～ 8.4V（目标 8.0V）！',
      en: 'Click the external resistor R_load and adjust its resistance so the terminal voltmeter reads 7.6V–8.4V (target 8.0V).',
    },
    allowedAnalog: ['resistor', 'voltmeter', 'ammeter'],
    initialAnalog: {
      components: [
        { id: 'bat1', type: 'battery', x: 4, y: 6, voltage: 12, internalResistance: 4, locked: true, label: 'E=12V r=4Ω' },
        { id: 'r1', type: 'resistor', x: 15, y: 4, resistance: 2, locked: false, label: 'R外=2Ω' },
        { id: 'vm1', type: 'voltmeter', x: 12, y: 9, locked: true, label: 'V_端' },
      ],
      wires: [
        { id: 'w1', fromComp: 'bat1', fromPin: 0, toComp: 'r1', toPin: 0 },
        { id: 'w2', fromComp: 'r1', fromPin: 1, toComp: 'bat1', toPin: 1 },
        { id: 'w3', fromComp: 'bat1', fromPin: 0, toComp: 'vm1', toPin: 0 },
        { id: 'w4', fromComp: 'bat1', fromPin: 1, toComp: 'vm1', toPin: 1 },
      ],
    },
    solutionAnalog: {
      components: [
        { id: 'bat1', type: 'battery', x: 4, y: 6, voltage: 12, internalResistance: 4, locked: true, label: 'E=12V r=4Ω' },
        { id: 'r1', type: 'resistor', x: 15, y: 4, resistance: 8, locked: false, label: 'R外=8Ω' },
        { id: 'vm1', type: 'voltmeter', x: 12, y: 9, locked: true, label: 'V_端' },
      ],
      wires: [
        { id: 'w1', fromComp: 'bat1', fromPin: 0, toComp: 'r1', toPin: 0 },
        { id: 'w2', fromComp: 'r1', fromPin: 1, toComp: 'bat1', toPin: 1 },
        { id: 'w3', fromComp: 'bat1', fromPin: 0, toComp: 'vm1', toPin: 0 },
        { id: 'w4', fromComp: 'bat1', fromPin: 1, toComp: 'vm1', toPin: 1 },
      ],
    },
    objective: { kind: 'analog_voltmeter_target', targetMin: 7.6, targetMax: 8.4 },
    hints: [
      {
        title: { zh: '第 1 级：分压比例计算', en: 'Hint 1: Voltage Split Formula' },
        body: {
          zh: '路端电压 U = E × R / (R + r)。要让 12V 分出 8V，需要 R / (R + 4) = 2/3，解得 R = 8Ω！',
          en: 'U = 12 × R / (R + 4) = 8V → R / (R + 4) = 2/3 → R = 8Ω!',
        },
      },
      {
        title: { zh: '第 2 级：调节阻值', en: 'Hint 2: Tune Resistor' },
        body: {
          zh: '点击画布上的 R外 电阻，在右侧参数滑块中将阻值调至 8Ω。',
          en: 'Select the external resistor on the canvas and drag its Resistance slider to 8Ω.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Circuit' },
        body: { zh: '加载 R = 8Ω 精准校准回路。', en: 'Load the calibrated R = 8Ω reference circuit.' },
      },
    ],
    benchmarkCost: 3,
    benchmarkMetric: 80,
  },

  '2-05': {
    id: '2-05',
    code: '2-05',
    chapterId: 2,
    era: 'breadboard',
    engine: 'analog',
    title: { zh: '惠斯通电桥', en: 'Wheatstone Bridge' },
    subtitle: { zh: '大学电路经典：零差精密电桥平衡 R1/R2 = R3/Rx', en: 'Precision Null Measurement: R1/R2 = R3/Rx' },
    conceptTag: { zh: '惠斯通电桥 · 等电位平衡 ΔV = 0V', en: 'Wheatstone Bridge · Null Balance' },
    storyBrief: {
      zh: '惠斯通电桥是精密传感器的基石！四颗电阻构成菱形桥臂：R1=10Ω、R2=20Ω、R3=15Ω，右下角 Rx 为可调电阻。',
      en: 'A Wheatstone bridge detects tiny imbalances with zero current draw at null! Three arms are fixed (10Ω, 20Ω, 15Ω); balance the 4th arm Rx.',
    },
    taskPrompt: {
      zh: '根据电桥平衡条件 R1/R2 = R3/Rx，点击并调节右下角可调电阻 Rx，使中间桥路电压表 ΔV 归零（< 0.25V）！',
      en: 'Click bottom-right resistor Rx and tune its Ω value using R1/R2 = R3/Rx until the center voltmeter ΔV drops below 0.25V!',
    },
    allowedAnalog: ['resistor', 'voltmeter'],
    initialAnalog: {
      components: [
        { id: 'bat1', type: 'battery', x: 4, y: 6, voltage: 12, internalResistance: 0.1, rotation: 90, locked: true, label: '12V' },
        { id: 'r1', type: 'resistor', x: 10, y: 3, resistance: 10, rotation: 90, locked: true, label: 'R1=10Ω' },
        { id: 'r2', type: 'resistor', x: 10, y: 9, resistance: 20, rotation: 90, locked: true, label: 'R2=20Ω' },
        { id: 'r3', type: 'resistor', x: 18, y: 3, resistance: 15, rotation: 90, locked: true, label: 'R3=15Ω' },
        { id: 'r4', type: 'resistor', x: 18, y: 9, resistance: 10, rotation: 90, locked: false, label: 'Rx' },
        { id: 'vm1', type: 'voltmeter', x: 14, y: 6, rotation: 0, locked: true, label: 'ΔV' },
      ],
      wires: [
        { id: 'w1', fromComp: 'bat1', fromPin: 0, toComp: 'r1', toPin: 0 },
        { id: 'w2', fromComp: 'r1', fromPin: 0, toComp: 'r3', toPin: 0 },
        { id: 'w3', fromComp: 'r1', fromPin: 1, toComp: 'r2', toPin: 0 },
        { id: 'w4', fromComp: 'r3', fromPin: 1, toComp: 'r4', toPin: 0 },
        { id: 'w5', fromComp: 'r2', fromPin: 1, toComp: 'bat1', toPin: 1 },
        { id: 'w6', fromComp: 'r4', fromPin: 1, toComp: 'r2', toPin: 1 },
        { id: 'w7', fromComp: 'vm1', fromPin: 0, toComp: 'r1', toPin: 1 },
        { id: 'w8', fromComp: 'vm1', fromPin: 1, toComp: 'r3', toPin: 1 },
      ],
    },
    solutionAnalog: {
      components: [
        { id: 'bat1', type: 'battery', x: 4, y: 6, voltage: 12, internalResistance: 0.1, rotation: 90, locked: true, label: '12V' },
        { id: 'r1', type: 'resistor', x: 10, y: 3, resistance: 10, rotation: 90, locked: true, label: 'R1=10Ω' },
        { id: 'r2', type: 'resistor', x: 10, y: 9, resistance: 20, rotation: 90, locked: true, label: 'R2=20Ω' },
        { id: 'r3', type: 'resistor', x: 18, y: 3, resistance: 15, rotation: 90, locked: true, label: 'R3=15Ω' },
        { id: 'r4', type: 'resistor', x: 18, y: 9, resistance: 30, rotation: 90, locked: false, label: 'Rx=30Ω' },
        { id: 'vm1', type: 'voltmeter', x: 14, y: 6, rotation: 0, locked: true, label: 'ΔV' },
      ],
      wires: [
        { id: 'w1', fromComp: 'bat1', fromPin: 0, toComp: 'r1', toPin: 0 },
        { id: 'w2', fromComp: 'r1', fromPin: 0, toComp: 'r3', toPin: 0 },
        { id: 'w3', fromComp: 'r1', fromPin: 1, toComp: 'r2', toPin: 0 },
        { id: 'w4', fromComp: 'r3', fromPin: 1, toComp: 'r4', toPin: 0 },
        { id: 'w5', fromComp: 'r2', fromPin: 1, toComp: 'bat1', toPin: 1 },
        { id: 'w6', fromComp: 'r4', fromPin: 1, toComp: 'r2', toPin: 1 },
        { id: 'w7', fromComp: 'vm1', fromPin: 0, toComp: 'r1', toPin: 1 },
        { id: 'w8', fromComp: 'vm1', fromPin: 1, toComp: 'r3', toPin: 1 },
      ],
    },
    objective: { kind: 'analog_bridge_balance' },
    hints: [
      {
        title: { zh: '第 1 级：电桥平衡公式', en: 'Hint 1: Bridge Ratio' },
        body: {
          zh: '当上下两条支路分压比相等时，中点电位完全一致（ΔV = 0）：R1/R2 = R3/Rx → 10/20 = 15/Rx → Rx = 30Ω！',
          en: 'Balance occurs when R1/R2 = R3/Rx → 10/20 = 15/Rx → Rx = 30Ω!',
        },
      },
      {
        title: { zh: '第 2 级：调节操作', en: 'Hint 2: Tune Rx' },
        body: {
          zh: '单击右下角 Rx 电阻，将右侧参数滑块拉至 30Ω，观察桥路电压表 ΔV 精准归 0.00V！',
          en: 'Click Rx in the bottom right and slide its resistance to 30Ω to see ΔV drop to 0.00V!',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Circuit' },
        body: { zh: '加载平衡态惠斯通电桥（Rx = 30Ω）。', en: 'Load the balanced Wheatstone bridge (Rx = 30Ω).' },
      },
    ],
    benchmarkCost: 6,
    benchmarkMetric: 0,
  },

  '2-11': {
    id: '2-11',
    code: '2-11',
    chapterId: 2,
    era: 'breadboard',
    engine: 'analog',
    title: { zh: '二极管逻辑或门', en: 'Diode Logic OR Gate' },
    subtitle: { zh: '1950s 二极管逻辑（DL）：无晶体管也能做布尔运算！', en: '1950s Diode Logic: Boolean OR from PN Junctions' },
    conceptTag: { zh: '二极管逻辑 · DL-OR · 下拉电阻', en: 'Diode Logic · Pull-Down Resistor' },
    storyBrief: {
      zh: '在晶体管普及前，早期电子计算机用二极管就能搭出逻辑或门！两颗二极管既允许高电平汇总到 OUT，又防止 A、B 信号互相倒灌短路！',
      en: 'Before MOSFETs, diodes built basic logic! Two diodes let either 5V input pull OUT high while blocking back-feed between A and B.',
    },
    taskPrompt: {
      zh: '将 A、B 分别经 D1、D2 正向（A→K）汇接到输出 OUT，并经 100Ω 下拉电阻接地，通过四态电压真值测试！',
      en: 'Wire A→D1→OUT and B→D2→OUT, plus the 100Ω pull-down resistor from OUT to GND, passing all 4 OR truth-table states!',
    },
    allowedAnalog: ['diode', 'resistor', 'gnd'],
    initialAnalog: {
      components: [
        { id: 'inA', type: 'probe_in', x: 4, y: 4, voltage: 0, locked: true, label: 'A' },
        { id: 'inB', type: 'probe_in', x: 4, y: 8, voltage: 0, locked: true, label: 'B' },
        { id: 'd1', type: 'diode', x: 10, y: 4, locked: true, label: 'D1' },
        { id: 'd2', type: 'diode', x: 10, y: 8, locked: true, label: 'D2' },
        { id: 'rpd', type: 'resistor', x: 15, y: 9, resistance: 100, rotation: 90, locked: true, label: '100Ω 下拉' },
        { id: 'gnd1', type: 'gnd', x: 15, y: 12, locked: true, label: 'GND' },
        { id: 'out1', type: 'probe_out', x: 19, y: 6, locked: true, label: 'OUT' },
      ],
      wires: [
        { id: 'w1', fromComp: 'inA', fromPin: 0, toComp: 'd1', toPin: 0 },
        { id: 'w6', fromComp: 'rpd', fromPin: 1, toComp: 'gnd1', toPin: 0 },
      ],
    },
    solutionAnalog: {
      components: [
        { id: 'inA', type: 'probe_in', x: 4, y: 4, voltage: 0, locked: true, label: 'A' },
        { id: 'inB', type: 'probe_in', x: 4, y: 8, voltage: 0, locked: true, label: 'B' },
        { id: 'd1', type: 'diode', x: 10, y: 4, locked: true, label: 'D1' },
        { id: 'd2', type: 'diode', x: 10, y: 8, locked: true, label: 'D2' },
        { id: 'rpd', type: 'resistor', x: 15, y: 9, resistance: 100, rotation: 90, locked: true, label: '100Ω 下拉' },
        { id: 'gnd1', type: 'gnd', x: 15, y: 12, locked: true, label: 'GND' },
        { id: 'out1', type: 'probe_out', x: 19, y: 6, locked: true, label: 'OUT' },
      ],
      wires: [
        { id: 'w1', fromComp: 'inA', fromPin: 0, toComp: 'd1', toPin: 0 },
        { id: 'w2', fromComp: 'inB', fromPin: 0, toComp: 'd2', toPin: 0 },
        { id: 'w3', fromComp: 'd1', fromPin: 1, toComp: 'out1', toPin: 0 },
        { id: 'w4', fromComp: 'd2', fromPin: 1, toComp: 'out1', toPin: 0 },
        { id: 'w5', fromComp: 'out1', fromPin: 0, toComp: 'rpd', toPin: 0 },
        { id: 'w6', fromComp: 'rpd', fromPin: 1, toComp: 'gnd1', toPin: 0 },
      ],
    },
    objective: { kind: 'analog_diode_or' },
    hints: [
      {
        title: { zh: '第 1 级：二极管压降观察', en: 'Hint 1: Forward Drop' },
        body: {
          zh: '任一输入给 5V 时，对应二极管正向导通，OUT 升至约 4.3V（扣除 0.65V 硅管压降，仍属于逻辑 1）；全 0V 时靠下拉电阻拉回 0V！',
          en: 'When A or B is 5V, its diode conducts and pulls OUT to ~4.3V (Logic 1). When both are 0V, the pull-down resistor anchors OUT to 0V.',
        },
      },
      {
        title: { zh: '第 2 级：补齐 4 条线', en: 'Hint 2: 4 Missing Wires' },
        body: {
          zh: 'B → D2(A+)，D1(K-) → OUT，D2(K-) → OUT，OUT → 100Ω 电阻上端。',
          en: 'Wire B→D2(A), D1(K)→OUT, D2(K)→OUT, and OUT→100Ω(top).',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Circuit' },
        body: { zh: '加载完整二极管逻辑或门电路。', en: 'Load the Diode Logic OR gate reference circuit.' },
      },
    ],
    benchmarkCost: 7,
    benchmarkMetric: 190,
  },

  '2-13': {
    id: '2-13',
    code: '2-13',
    chapterId: 2,
    era: 'breadboard',
    engine: 'analog',
    title: { zh: 'NMOS 反相器', en: 'NMOS Resistor-Load Inverter' },
    subtitle: { zh: '1970s 早期芯片工艺：体会静态功耗为何催生 CMOS！', en: '1970s NMOS Logic: Why Static Power Led to CMOS' },
    conceptTag: { zh: '单管 NMOS + 上拉电阻 · 静态功耗 245mW', en: 'NMOS Inverter · Static Power Tradeoff' },
    storyBrief: {
      zh: '只用 1 颗 NMOS 晶体管和 1 颗上拉电阻就能造出高速电子非门！但注意观察 A=5V 时的发热功耗——这就是 1970 年代芯片发烫的根源！',
      en: 'One NMOS transistor plus one pull-up resistor builds a real solid-state NOT gate—but watch its 245mW static power burn when A=5V!',
    },
    taskPrompt: {
      zh: '把输入 A 接 NMOS 栅极（G），将上拉电阻下端、NMOS 漏极（D）与输出 OUT 连在一起，验证反相逻辑并观察静态功耗！',
      en: 'Wire Input A to NMOS Gate (G), and join Pull-Up bottom, NMOS Drain (D), and OUT to verify inversion.',
    },
    allowedAnalog: ['nmos', 'resistor', 'gnd'],
    initialAnalog: {
      components: [
        { id: 'vdd', type: 'battery', x: 4, y: 6, voltage: 5, internalResistance: 0, locked: true, label: '+5V' },
        { id: 'gnd1', type: 'gnd', x: 4, y: 10, locked: true, label: 'GND' },
        { id: 'inA', type: 'probe_in', x: 7, y: 8, voltage: 0, locked: true, label: 'A' },
        { id: 'rpu', type: 'resistor', x: 13, y: 3, resistance: 100, rotation: 90, locked: true, label: '100Ω 上拉' },
        { id: 'n1', type: 'nmos', x: 13, y: 8, locked: true, label: 'NMOS' },
        { id: 'out1', type: 'probe_out', x: 19, y: 6, locked: true, label: 'OUT' },
      ],
      wires: [
        { id: 'w0', fromComp: 'vdd', fromPin: 1, toComp: 'gnd1', toPin: 0 },
        { id: 'w1', fromComp: 'vdd', fromPin: 0, toComp: 'rpu', toPin: 0 },
        { id: 'w2', fromComp: 'n1', fromPin: 2, toComp: 'gnd1', toPin: 0 },
      ],
    },
    solutionAnalog: {
      components: [
        { id: 'vdd', type: 'battery', x: 4, y: 6, voltage: 5, internalResistance: 0, locked: true, label: '+5V' },
        { id: 'gnd1', type: 'gnd', x: 4, y: 10, locked: true, label: 'GND' },
        { id: 'inA', type: 'probe_in', x: 7, y: 8, voltage: 0, locked: true, label: 'A' },
        { id: 'rpu', type: 'resistor', x: 13, y: 3, resistance: 100, rotation: 90, locked: true, label: '100Ω 上拉' },
        { id: 'n1', type: 'nmos', x: 13, y: 8, locked: true, label: 'NMOS' },
        { id: 'out1', type: 'probe_out', x: 19, y: 6, locked: true, label: 'OUT' },
      ],
      wires: [
        { id: 'w0', fromComp: 'vdd', fromPin: 1, toComp: 'gnd1', toPin: 0 },
        { id: 'w1', fromComp: 'vdd', fromPin: 0, toComp: 'rpu', toPin: 0 },
        { id: 'w2', fromComp: 'n1', fromPin: 2, toComp: 'gnd1', toPin: 0 },
        { id: 'w3', fromComp: 'inA', fromPin: 0, toComp: 'n1', toPin: 0 },
        { id: 'w4', fromComp: 'rpu', fromPin: 1, toComp: 'n1', toPin: 1 },
        { id: 'w5', fromComp: 'n1', fromPin: 1, toComp: 'out1', toPin: 0 },
      ],
    },
    objective: { kind: 'analog_cmos_not' },
    hints: [
      {
        title: { zh: '第 1 级：上拉电阻反相原理', en: 'Hint 1: Resistor Pull-Up' },
        body: {
          zh: '当 A=0V 时 NMOS 截止，电阻把 OUT 拉到 5V；当 A=5V 时 NMOS 导通把 OUT 拉低到 ~0.05V，但电阻持续通过 50mA 电流发热！',
          en: 'A=0V turns NMOS off so the resistor pulls OUT to 5V; A=5V turns NMOS on to pull OUT to ~0.05V while dissipating ~247mW!',
        },
      },
      {
        title: { zh: '第 2 级：3 根连线', en: 'Hint 2: 3 Missing Wires' },
        body: {
          zh: 'A → NMOS(G)，100Ω 电阻下端 → NMOS(D)，NMOS(D) → OUT。',
          en: 'Wire A→NMOS(G), 100Ω(bottom)→NMOS(D), and NMOS(D)→OUT.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Circuit' },
        body: { zh: '加载 1970s 风格 NMOS 反相器，对比后续 CMOS 的 0mW 革命！', en: 'Load the NMOS inverter reference circuit.' },
      },
    ],
    benchmarkCost: 1,
    benchmarkMetric: 248,
  },

  /* ======================= CHAPTER 3 EXPANSION ======================= */
  '3-01': {
    id: '3-01',
    code: '3-01',
    chapterId: 3,
    era: 'pcb',
    engine: 'digital',
    title: { zh: '恒定逻辑源', en: 'Constant Logic Rails' },
    subtitle: { zh: '数字纪元第一课：认识高电平 1 与低电平 0', en: 'First Digital Step: Constant HIGH (1) & LOW (0)' },
    conceptTag: { zh: '常量信号 · HIGH(1) / LOW(0)', en: 'Logic Constants · 1 & 0' },
    storyBrief: {
      zh: '欢迎正式登陆绿色 PCB 数字世界！在这里我们不再纠结伏特和毫安，先用常量源为电路板提供稳定的逻辑 1（HI）与逻辑 0（LO）基准轨。',
      en: 'Welcome to the digital PCB! Provide a constant Logic 1 to HI and a constant Logic 0 to LO to calibrate the logic bus.',
    },
    taskPrompt: {
      zh: '从工具栏放置常量 1（CONST 1）和常量 0（CONST 0），分别连接到输出端 HI（期望 1）与 LO（期望 0）。',
      en: 'Place CONST 1 and CONST 0 sources and wire them to HI (expect 1) and LO (expect 0).',
    },
    allowedDigital: ['const_high', 'const_low'],
    initialDigital: {
      components: [
        { id: 'outHi', type: 'out_bit', x: 18, y: 4, locked: true, label: 'HI' },
        { id: 'outLo', type: 'out_bit', x: 18, y: 8, locked: true, label: 'LO' },
      ],
      wires: [],
    },
    solutionDigital: {
      components: [
        { id: 'c1', type: 'const_high', x: 8, y: 4 },
        { id: 'c0', type: 'const_low', x: 8, y: 8 },
        { id: 'outHi', type: 'out_bit', x: 18, y: 4, locked: true, label: 'HI' },
        { id: 'outLo', type: 'out_bit', x: 18, y: 8, locked: true, label: 'LO' },
      ],
      wires: [
        { id: 'w1', fromComp: 'c1', fromPin: 0, toComp: 'outHi', toPin: 0 },
        { id: 'w2', fromComp: 'c0', fromPin: 0, toComp: 'outLo', toPin: 0 },
      ],
    },
    objective: {
      kind: 'digital_truth_table',
      truthTable: [{ inputs: {}, expected: { HI: 1, LO: 0 } }],
    },
    hints: [
      {
        title: { zh: '第 1 级：数字信号抽象', en: 'Hint 1: Logic Rails' },
        body: {
          zh: '常量 1 代表稳定的 +5V 高电平，常量 0 代表稳定的 GND 低电平。',
          en: 'CONST 1 represents a fixed HIGH (1) rail; CONST 0 represents a fixed LOW (0) rail.',
        },
      },
      {
        title: { zh: '第 2 级：直连输出', en: 'Hint 2: Wire Directly' },
        body: {
          zh: '把 CONST 1 连到 HI，把 CONST 0 连到 LO，点击“运行验证”。',
          en: 'Wire CONST 1 → HI and CONST 0 → LO.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Circuit' },
        body: { zh: '加载常量信号参考接线。', en: 'Load the constant rail reference circuit.' },
      },
    ],
    benchmarkCost: 0,
    benchmarkMetric: 0,
  },

  '3-04': {
    id: '3-04',
    code: '3-04',
    chapterId: 3,
    era: 'pcb',
    engine: 'digital',
    title: { zh: '三输入与门 (3-Input AND)', en: '3-Input AND Gate' },
    subtitle: { zh: '级联扩展多输入逻辑：结合律 (A·B)·C', en: 'Cascading Logic via Associativity: (A·B)·C' },
    conceptTag: { zh: '多输入级联 · 布尔结合律', en: 'Gate Cascading · Associativity' },
    storyBrief: {
      zh: '主引擎点火需要三把独立安全钥匙 A、B、C 同时处于 1 状态！利用两输入 AND 门级联出三输入联锁电路。',
      en: 'Main engine ignition requires all three safety interlocks A, B, and C to be 1 simultaneously.',
    },
    taskPrompt: {
      zh: '使用 AND 门搭建三输入与门：当且仅当 A=1、B=1 且 C=1 时输出 1。',
      en: 'Cascade AND gates so OUT = 1 if and only if A=1, B=1, and C=1.',
    },
    allowedDigital: ['and', 'nand', 'not'],
    initialDigital: {
      components: [
        { id: 'inA', type: 'in_bit', x: 4, y: 3, value: 1, locked: true, label: 'A' },
        { id: 'inB', type: 'in_bit', x: 4, y: 6, value: 1, locked: true, label: 'B' },
        { id: 'inC', type: 'in_bit', x: 4, y: 9, value: 1, locked: true, label: 'C' },
        { id: 'outQ', type: 'out_bit', x: 20, y: 6, locked: true, label: 'OUT' },
      ],
      wires: [],
    },
    solutionDigital: {
      components: [
        { id: 'inA', type: 'in_bit', x: 4, y: 3, value: 1, locked: true, label: 'A' },
        { id: 'inB', type: 'in_bit', x: 4, y: 6, value: 1, locked: true, label: 'B' },
        { id: 'inC', type: 'in_bit', x: 4, y: 9, value: 1, locked: true, label: 'C' },
        { id: 'g1', type: 'and', x: 10, y: 4 },
        { id: 'g2', type: 'and', x: 15, y: 6 },
        { id: 'outQ', type: 'out_bit', x: 20, y: 6, locked: true, label: 'OUT' },
      ],
      wires: [
        { id: 'w1', fromComp: 'inA', fromPin: 0, toComp: 'g1', toPin: 0 },
        { id: 'w2', fromComp: 'inB', fromPin: 0, toComp: 'g1', toPin: 1 },
        { id: 'w3', fromComp: 'g1', fromPin: 2, toComp: 'g2', toPin: 0 },
        { id: 'w4', fromComp: 'inC', fromPin: 0, toComp: 'g2', toPin: 1 },
        { id: 'w5', fromComp: 'g2', fromPin: 2, toComp: 'outQ', toPin: 0 },
      ],
    },
    objective: {
      kind: 'digital_truth_table',
      truthTable: [
        { inputs: { A: 0, B: 0, C: 0 }, expected: { OUT: 0 } },
        { inputs: { A: 0, B: 0, C: 1 }, expected: { OUT: 0 } },
        { inputs: { A: 0, B: 1, C: 0 }, expected: { OUT: 0 } },
        { inputs: { A: 0, B: 1, C: 1 }, expected: { OUT: 0 } },
        { inputs: { A: 1, B: 0, C: 0 }, expected: { OUT: 0 } },
        { inputs: { A: 1, B: 0, C: 1 }, expected: { OUT: 0 } },
        { inputs: { A: 1, B: 1, C: 0 }, expected: { OUT: 0 } },
        { inputs: { A: 1, B: 1, C: 1 }, expected: { OUT: 1 } },
      ],
    },
    hints: [
      {
        title: { zh: '第 1 级：两级级联', en: 'Hint 1: Two-Stage Cascade' },
        body: {
          zh: '先用第一个 AND 门计算 A AND B，再把结果和 C 送入第二个 AND 门。',
          en: 'Compute (A AND B) with the first AND gate, then AND that output with C.',
        },
      },
      {
        title: { zh: '第 2 级：仅需 2 个 AND 门', en: 'Hint 2: Just 2 AND Gates' },
        body: {
          zh: '放置两颗 AND 门：A,B→AND1，AND1,C→AND2→OUT。',
          en: 'Place 2 AND gates: A,B→AND1, AND1,C→AND2→OUT.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Circuit' },
        body: { zh: '加载 2 门级联三输入与门电路。', en: 'Load the 3-input AND reference circuit.' },
      },
    ],
    benchmarkCost: 6,
    benchmarkMetric: 6,
  },

  '3-11': {
    id: '3-11',
    code: '3-11',
    chapterId: 3,
    era: 'pcb',
    engine: 'digital',
    title: { zh: '多数表决器 (Majority Vote)', en: 'Majority Voter (TMR)' },
    subtitle: { zh: '航天三模冗余容错核心：少数服从多数', en: 'Aerospace Triple Modular Redundancy' },
    conceptTag: { zh: '多数表决 · AB + BC + AC · 全加器进位伏笔', en: 'Majority · AB + BC + AC' },
    storyBrief: {
      zh: '深空宇宙射线偶尔会翻转单个传感器位！方舟号采用航天级三模冗余：A、B、C 三个传感器中只要有至少 2 个为 1，表决器就输出 1！',
      en: 'Cosmic rays can flip a single sensor bit! Aerospace systems use Triple Modular Redundancy: output 1 whenever at least 2 of A, B, C are 1.',
    },
    taskPrompt: {
      zh: '用 AND 和 OR 门搭建三输入多数表决器：至少 2 个输入为 1 时 OUT = 1（恰好也是全加器进位的数学公式！）。',
      en: 'Build a 3-input Majority Voter using AND and OR gates: OUT = 1 when 2 or more inputs are 1.',
    },
    allowedDigital: ['and', 'or', 'nand', 'not'],
    initialDigital: {
      components: [
        { id: 'inA', type: 'in_bit', x: 3, y: 3, value: 1, locked: true, label: 'A' },
        { id: 'inB', type: 'in_bit', x: 3, y: 6, value: 1, locked: true, label: 'B' },
        { id: 'inC', type: 'in_bit', x: 3, y: 9, value: 0, locked: true, label: 'C' },
        { id: 'outQ', type: 'out_bit', x: 21, y: 6, locked: true, label: 'OUT' },
      ],
      wires: [],
    },
    solutionDigital: {
      components: [
        { id: 'inA', type: 'in_bit', x: 3, y: 3, value: 1, locked: true, label: 'A' },
        { id: 'inB', type: 'in_bit', x: 3, y: 6, value: 1, locked: true, label: 'B' },
        { id: 'inC', type: 'in_bit', x: 3, y: 9, value: 0, locked: true, label: 'C' },
        { id: 'ab', type: 'and', x: 9, y: 3 },
        { id: 'bc', type: 'and', x: 9, y: 6 },
        { id: 'ac', type: 'and', x: 9, y: 9 },
        { id: 'o1', type: 'or', x: 14, y: 4 },
        { id: 'o2', type: 'or', x: 17, y: 7 },
        { id: 'outQ', type: 'out_bit', x: 21, y: 6, locked: true, label: 'OUT' },
      ],
      wires: [
        { id: 'w1', fromComp: 'inA', fromPin: 0, toComp: 'ab', toPin: 0 },
        { id: 'w2', fromComp: 'inB', fromPin: 0, toComp: 'ab', toPin: 1 },
        { id: 'w3', fromComp: 'inB', fromPin: 0, toComp: 'bc', toPin: 0 },
        { id: 'w4', fromComp: 'inC', fromPin: 0, toComp: 'bc', toPin: 1 },
        { id: 'w5', fromComp: 'inA', fromPin: 0, toComp: 'ac', toPin: 0 },
        { id: 'w6', fromComp: 'inC', fromPin: 0, toComp: 'ac', toPin: 1 },
        { id: 'w7', fromComp: 'ab', fromPin: 2, toComp: 'o1', toPin: 0 },
        { id: 'w8', fromComp: 'bc', fromPin: 2, toComp: 'o1', toPin: 1 },
        { id: 'w9', fromComp: 'o1', fromPin: 2, toComp: 'o2', toPin: 0 },
        { id: 'w10', fromComp: 'ac', fromPin: 2, toComp: 'o2', toPin: 1 },
        { id: 'w11', fromComp: 'o2', fromPin: 2, toComp: 'outQ', toPin: 0 },
      ],
    },
    objective: {
      kind: 'digital_truth_table',
      truthTable: [
        { inputs: { A: 0, B: 0, C: 0 }, expected: { OUT: 0 } },
        { inputs: { A: 0, B: 0, C: 1 }, expected: { OUT: 0 } },
        { inputs: { A: 0, B: 1, C: 0 }, expected: { OUT: 0 } },
        { inputs: { A: 0, B: 1, C: 1 }, expected: { OUT: 1 } },
        { inputs: { A: 1, B: 0, C: 0 }, expected: { OUT: 0 } },
        { inputs: { A: 1, B: 0, C: 1 }, expected: { OUT: 1 } },
        { inputs: { A: 1, B: 1, C: 0 }, expected: { OUT: 1 } },
        { inputs: { A: 1, B: 1, C: 1 }, expected: { OUT: 1 } },
      ],
    },
    hints: [
      {
        title: { zh: '第 1 级：两两成对', en: 'Hint 1: Pairwise ANDs' },
        body: {
          zh: '“至少有两个为 1”等价于 (A·B) OR (B·C) OR (A·C)！用 3 个 AND 门配对，再用 2 个 OR 门合并。',
          en: 'At least two 1s equals (A·B) OR (B·C) OR (A·C). Use 3 AND gates and 2 OR gates.',
        },
      },
      {
        title: { zh: '第 2 级：合并方式', en: 'Hint 2: Combine Pairs' },
        body: {
          zh: 'OR1 合并 (A·B) 与 (B·C)，OR2 合并 OR1 与 (A·C)，输出连向 OUT。',
          en: 'Feed (A·B) and (B·C) into OR1, then OR1 and (A·C) into OR2 → OUT.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Circuit' },
        body: { zh: '加载航天级多数表决器参考电路。', en: 'Load the Majority Voter reference circuit.' },
      },
    ],
    benchmarkCost: 15,
    benchmarkMetric: 9,
  },

  /* ======================= CHAPTER 4 EXPANSION ======================= */
  '4-02': {
    id: '4-02',
    code: '4-02',
    chapterId: 4,
    era: 'pcb',
    engine: 'digital',
    title: { zh: '3位偶校验生成器', en: '3-Bit Parity Generator' },
    subtitle: { zh: '通信检错原理：用 XOR 链统计 1 的奇偶性', en: 'Error Detection via Chained XOR' },
    conceptTag: { zh: '奇偶校验 · A ⊕ B ⊕ C', en: 'Parity Check · A ⊕ B ⊕ C' },
    storyBrief: {
      zh: '星际无线电数据包在传输末尾需要附带 1 位偶校验位 PARITY：当数据位中 1 的个数为奇数时输出 1，使总 1 个数凑成偶数！',
      en: 'Attach an even-parity bit PARITY so that total 1s across A, B, C, and PARITY is always even (i.e., PARITY = A ⊕ B ⊕ C).',
    },
    taskPrompt: {
      zh: '用 XOR 门搭建 3 位校验生成器：当输入 A, B, C 中有奇数个 1 时输出 PARITY = 1，否则输出 0。',
      en: 'Wire XOR gates so PARITY = 1 when an odd number of inputs (A, B, C) are 1.',
    },
    allowedDigital: ['xor', 'xnor', 'and', 'or', 'not'],
    initialDigital: {
      components: [
        { id: 'inA', type: 'in_bit', x: 4, y: 3, value: 1, locked: true, label: 'A' },
        { id: 'inB', type: 'in_bit', x: 4, y: 6, value: 0, locked: true, label: 'B' },
        { id: 'inC', type: 'in_bit', x: 4, y: 9, value: 0, locked: true, label: 'C' },
        { id: 'outP', type: 'out_bit', x: 20, y: 6, locked: true, label: 'PARITY' },
      ],
      wires: [],
    },
    solutionDigital: {
      components: [
        { id: 'inA', type: 'in_bit', x: 4, y: 3, value: 1, locked: true, label: 'A' },
        { id: 'inB', type: 'in_bit', x: 4, y: 6, value: 0, locked: true, label: 'B' },
        { id: 'inC', type: 'in_bit', x: 4, y: 9, value: 0, locked: true, label: 'C' },
        { id: 'x1', type: 'xor', x: 10, y: 4 },
        { id: 'x2', type: 'xor', x: 15, y: 6 },
        { id: 'outP', type: 'out_bit', x: 20, y: 6, locked: true, label: 'PARITY' },
      ],
      wires: [
        { id: 'w1', fromComp: 'inA', fromPin: 0, toComp: 'x1', toPin: 0 },
        { id: 'w2', fromComp: 'inB', fromPin: 0, toComp: 'x1', toPin: 1 },
        { id: 'w3', fromComp: 'x1', fromPin: 2, toComp: 'x2', toPin: 0 },
        { id: 'w4', fromComp: 'inC', fromPin: 0, toComp: 'x2', toPin: 1 },
        { id: 'w5', fromComp: 'x2', fromPin: 2, toComp: 'outP', toPin: 0 },
      ],
    },
    objective: {
      kind: 'digital_truth_table',
      truthTable: [
        { inputs: { A: 0, B: 0, C: 0 }, expected: { PARITY: 0 } },
        { inputs: { A: 0, B: 0, C: 1 }, expected: { PARITY: 1 } },
        { inputs: { A: 0, B: 1, C: 0 }, expected: { PARITY: 1 } },
        { inputs: { A: 0, B: 1, C: 1 }, expected: { PARITY: 0 } },
        { inputs: { A: 1, B: 0, C: 0 }, expected: { PARITY: 1 } },
        { inputs: { A: 1, B: 0, C: 1 }, expected: { PARITY: 0 } },
        { inputs: { A: 1, B: 1, C: 0 }, expected: { PARITY: 0 } },
        { inputs: { A: 1, B: 1, C: 1 }, expected: { PARITY: 1 } },
      ],
    },
    hints: [
      {
        title: { zh: '第 1 级：异或即模 2 加法', en: 'Hint 1: XOR is Mod-2 Sum' },
        body: {
          zh: 'XOR 满足结合律：每多一个 1 就翻转一次结果，所以 (A XOR B) XOR C 完美检测奇数个 1！',
          en: 'Chaining two XOR gates computes (A ⊕ B) ⊕ C, outputting 1 iff the count of 1s is odd.',
        },
      },
      {
        title: { zh: '第 2 级：双 XOR 级联', en: 'Hint 2: Two XOR Gates' },
        body: {
          zh: 'A, B → XOR1，XOR1, C → XOR2 → PARITY。',
          en: 'Wire A, B → XOR1, then XOR1, C → XOR2 → PARITY.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Circuit' },
        body: { zh: '加载 3 位偶校验生成器电路。', en: 'Load the 3-bit parity generator circuit.' },
      },
    ],
    benchmarkCost: 10,
    benchmarkMetric: 8,
  },

  '4-06': {
    id: '4-06',
    code: '4-06',
    chapterId: 4,
    era: 'pcb',
    engine: 'digital',
    title: { zh: '数据分配器 (1-to-2 DEMUX)', en: '1-to-2 Demultiplexer' },
    subtitle: { zh: '多路选择器的逆操作：按控制位将信号分流', en: 'Inverse of MUX: Route DATA to Y0 or Y1' },
    conceptTag: { zh: 'DEMUX 分流 · Y0 = ¬SEL·DATA · Y1 = SEL·DATA', en: 'Demultiplexer · Signal Routing' },
    storyBrief: {
      zh: 'MUX 把多路数据合并为一路，而 DEMUX 就像铁路道岔，根据控制位 SEL 把输入信号 DATA 精准分流到 Y0 或 Y1 通道！',
      en: 'Like a railway switch, a Demultiplexer routes DATA to Y0 when SEL=0, or to Y1 when SEL=1, keeping the unselected channel at 0.',
    },
    taskPrompt: {
      zh: '用 NOT 和 AND 门搭建 1 选 2 数据分配器：SEL=0 时 Y0=DATA、Y1=0；SEL=1 时 Y0=0、Y1=DATA。',
      en: 'Build a 1-to-2 DEMUX using NOT and AND gates: SEL=0 routes DATA to Y0; SEL=1 routes DATA to Y1.',
    },
    allowedDigital: ['not', 'and', 'or'],
    initialDigital: {
      components: [
        { id: 'inSel', type: 'in_bit', x: 4, y: 4, value: 0, locked: true, label: 'SEL' },
        { id: 'inData', type: 'in_bit', x: 4, y: 8, value: 1, locked: true, label: 'DATA' },
        { id: 'out0', type: 'out_bit', x: 20, y: 4, locked: true, label: 'Y0' },
        { id: 'out1', type: 'out_bit', x: 20, y: 8, locked: true, label: 'Y1' },
      ],
      wires: [],
    },
    solutionDigital: {
      components: [
        { id: 'inSel', type: 'in_bit', x: 4, y: 4, value: 0, locked: true, label: 'SEL' },
        { id: 'inData', type: 'in_bit', x: 4, y: 8, value: 1, locked: true, label: 'DATA' },
        { id: 'n1', type: 'not', x: 9, y: 3 },
        { id: 'a0', type: 'and', x: 14, y: 4 },
        { id: 'a1', type: 'and', x: 14, y: 8 },
        { id: 'out0', type: 'out_bit', x: 20, y: 4, locked: true, label: 'Y0' },
        { id: 'out1', type: 'out_bit', x: 20, y: 8, locked: true, label: 'Y1' },
      ],
      wires: [
        { id: 'w1', fromComp: 'inSel', fromPin: 0, toComp: 'n1', toPin: 0 },
        { id: 'w2', fromComp: 'n1', fromPin: 1, toComp: 'a0', toPin: 0 },
        { id: 'w3', fromComp: 'inData', fromPin: 0, toComp: 'a0', toPin: 1 },
        { id: 'w4', fromComp: 'a0', fromPin: 2, toComp: 'out0', toPin: 0 },
        { id: 'w5', fromComp: 'inSel', fromPin: 0, toComp: 'a1', toPin: 0 },
        { id: 'w6', fromComp: 'inData', fromPin: 0, toComp: 'a1', toPin: 1 },
        { id: 'w7', fromComp: 'a1', fromPin: 2, toComp: 'out1', toPin: 0 },
      ],
    },
    objective: {
      kind: 'digital_truth_table',
      truthTable: [
        { inputs: { SEL: 0, DATA: 0 }, expected: { Y0: 0, Y1: 0 } },
        { inputs: { SEL: 0, DATA: 1 }, expected: { Y0: 1, Y1: 0 } },
        { inputs: { SEL: 1, DATA: 0 }, expected: { Y0: 0, Y1: 0 } },
        { inputs: { SEL: 1, DATA: 1 }, expected: { Y0: 0, Y1: 1 } },
      ],
    },
    hints: [
      {
        title: { zh: '第 1 级：两路门控', en: 'Hint 1: Dual Gating' },
        body: {
          zh: '用 NOT(SEL) 门控上路 AND 输出 Y0；直接用 SEL 门控下路 AND 输出 Y1。',
          en: 'Gate DATA with NOT(SEL) for Y0, and gate DATA with SEL for Y1.',
        },
      },
      {
        title: { zh: '第 2 级：门配置', en: 'Hint 2: 3 Gates Total' },
        body: {
          zh: '1 个 NOT 门 + 2 个 AND 门即可完成全部四态真值表。',
          en: 'Place 1 NOT gate and 2 AND gates.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Circuit' },
        body: { zh: '加载 1-to-2 数据分配器参考电路。', en: 'Load the 1-to-2 DEMUX reference circuit.' },
      },
    ],
    benchmarkCost: 8,
    benchmarkMetric: 4,
  },

  '4-12': {
    id: '4-12',
    code: '4-12',
    chapterId: 4,
    era: 'pcb',
    engine: 'digital',
    title: { zh: '2位大小比较器 (A > B)', en: '2-Bit Magnitude Comparator' },
    subtitle: { zh: '让硬件直接判断两位二进制数谁更大', en: 'Hardware Greater-Than Circuit (A > B)' },
    conceptTag: { zh: '高位优先比较 · (A1·¬B1) + (A1⊙B1)·(A0·¬B0)', en: '2-Bit Comparator · MSB-First' },
    storyBrief: {
      zh: '要实现条件分支跳转，硬件必须能比较两个二进制数 A=[A1,A0] 和 B=[B1,B0] 的大小！先比高位，高位相等再比低位！',
      en: 'Compare two 2-bit numbers A=[A1,A0] and B=[B1,B0]: A > B if A1 > B1, OR if A1 == B1 and A0 > B0!',
    },
    taskPrompt: {
      zh: '搭建 2 位比较器：当无符号数 A（A1·2 + A0）严格大于 B（B1·2 + B0）时，输出 GT = 1，通过全部 16 组真值表测试！',
      en: 'Build a 2-bit comparator where GT = 1 iff unsigned A > B across all 16 combinations.',
    },
    allowedDigital: ['not', 'and', 'or', 'xnor', 'xor'],
    initialDigital: {
      components: [
        { id: 'inA1', type: 'in_bit', x: 3, y: 2, value: 1, locked: true, label: 'A1' },
        { id: 'inA0', type: 'in_bit', x: 3, y: 5, value: 0, locked: true, label: 'A0' },
        { id: 'inB1', type: 'in_bit', x: 3, y: 8, value: 0, locked: true, label: 'B1' },
        { id: 'inB0', type: 'in_bit', x: 3, y: 11, value: 1, locked: true, label: 'B0' },
        { id: 'outGt', type: 'out_bit', x: 21, y: 6, locked: true, label: 'GT' },
      ],
      wires: [],
    },
    solutionDigital: {
      components: [
        { id: 'inA1', type: 'in_bit', x: 3, y: 2, value: 1, locked: true, label: 'A1' },
        { id: 'inA0', type: 'in_bit', x: 3, y: 5, value: 0, locked: true, label: 'A0' },
        { id: 'inB1', type: 'in_bit', x: 3, y: 8, value: 0, locked: true, label: 'B1' },
        { id: 'inB0', type: 'in_bit', x: 3, y: 11, value: 1, locked: true, label: 'B0' },
        { id: 'nb1', type: 'not', x: 8, y: 8 },
        { id: 'nb0', type: 'not', x: 8, y: 11 },
        { id: 'hi', type: 'and', x: 13, y: 3 },
        { id: 'eq1', type: 'xnor', x: 9, y: 5 },
        { id: 'lo1', type: 'and', x: 13, y: 10 },
        { id: 'lo', type: 'and', x: 16, y: 8 },
        { id: 'res', type: 'or', x: 18, y: 5 },
        { id: 'outGt', type: 'out_bit', x: 21, y: 6, locked: true, label: 'GT' },
      ],
      wires: [
        { id: 'w1', fromComp: 'inB1', fromPin: 0, toComp: 'nb1', toPin: 0 },
        { id: 'w2', fromComp: 'inB0', fromPin: 0, toComp: 'nb0', toPin: 0 },
        { id: 'w3', fromComp: 'inA1', fromPin: 0, toComp: 'hi', toPin: 0 },
        { id: 'w4', fromComp: 'nb1', fromPin: 1, toComp: 'hi', toPin: 1 },
        { id: 'w5', fromComp: 'inA1', fromPin: 0, toComp: 'eq1', toPin: 0 },
        { id: 'w6', fromComp: 'inB1', fromPin: 0, toComp: 'eq1', toPin: 1 },
        { id: 'w7', fromComp: 'inA0', fromPin: 0, toComp: 'lo1', toPin: 0 },
        { id: 'w8', fromComp: 'nb0', fromPin: 1, toComp: 'lo1', toPin: 1 },
        { id: 'w9', fromComp: 'eq1', fromPin: 2, toComp: 'lo', toPin: 0 },
        { id: 'w10', fromComp: 'lo1', fromPin: 2, toComp: 'lo', toPin: 1 },
        { id: 'w11', fromComp: 'hi', fromPin: 2, toComp: 'res', toPin: 0 },
        { id: 'w12', fromComp: 'lo', fromPin: 2, toComp: 'res', toPin: 1 },
        { id: 'w13', fromComp: 'res', fromPin: 2, toComp: 'outGt', toPin: 0 },
      ],
    },
    objective: {
      kind: 'digital_truth_table',
      truthTable: [
        { inputs: { A1: 0, A0: 0, B1: 0, B0: 0 }, expected: { GT: 0 } },
        { inputs: { A1: 0, A0: 0, B1: 0, B0: 1 }, expected: { GT: 0 } },
        { inputs: { A1: 0, A0: 0, B1: 1, B0: 0 }, expected: { GT: 0 } },
        { inputs: { A1: 0, A0: 0, B1: 1, B0: 1 }, expected: { GT: 0 } },
        { inputs: { A1: 0, A0: 1, B1: 0, B0: 0 }, expected: { GT: 1 } },
        { inputs: { A1: 0, A0: 1, B1: 0, B0: 1 }, expected: { GT: 0 } },
        { inputs: { A1: 0, A0: 1, B1: 1, B0: 0 }, expected: { GT: 0 } },
        { inputs: { A1: 0, A0: 1, B1: 1, B0: 1 }, expected: { GT: 0 } },
        { inputs: { A1: 1, A0: 0, B1: 0, B0: 0 }, expected: { GT: 1 } },
        { inputs: { A1: 1, A0: 0, B1: 0, B0: 1 }, expected: { GT: 1 } },
        { inputs: { A1: 1, A0: 0, B1: 1, B0: 0 }, expected: { GT: 0 } },
        { inputs: { A1: 1, A0: 0, B1: 1, B0: 1 }, expected: { GT: 0 } },
        { inputs: { A1: 1, A0: 1, B1: 0, B0: 0 }, expected: { GT: 1 } },
        { inputs: { A1: 1, A0: 1, B1: 0, B0: 1 }, expected: { GT: 1 } },
        { inputs: { A1: 1, A0: 1, B1: 1, B0: 0 }, expected: { GT: 1 } },
        { inputs: { A1: 1, A0: 1, B1: 1, B0: 1 }, expected: { GT: 0 } },
      ],
    },
    hints: [
      {
        title: { zh: '第 1 级：高位优先法则', en: 'Hint 1: MSB-First Rule' },
        body: {
          zh: '满足 A > B 有两种情况：1) 高位 A1=1 且 B1=0（A1·¬B1）；2) 高位相等（XNOR(A1,B1)）且低位 A0=1, B0=0！',
          en: 'A > B iff (A1 & !B1) OR (XNOR(A1, B1) & A0 & !B0).',
        },
      },
      {
        title: { zh: '第 2 级：用 XNOR 判等', en: 'Hint 2: Equality with XNOR' },
        body: {
          zh: 'XNOR 门在两输入相同时输出 1，正是天然的“1 位相等比较器”！',
          en: 'An XNOR gate outputs 1 whenever A1 == B1.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Circuit' },
        body: { zh: '加载 7 门标准 2 位比较器参考电路。', en: 'Load the 2-bit comparator reference circuit.' },
      },
    ],
    benchmarkCost: 22,
    benchmarkMetric: 12,
  },

  /* ======================= CHAPTER 5 EXPANSION ======================= */
  '5-04': {
    id: '5-04',
    code: '5-04',
    chapterId: 5,
    era: 'pcb',
    engine: 'digital',
    title: { zh: '上升沿脉冲检测器', en: 'Rising-Edge Detector' },
    subtitle: { zh: '把长按信号转化为精确的 1-Tick 触发脉冲', en: 'Convert Level Signals into Single-Tick Pulses' },
    conceptTag: { zh: '边沿检测 · IN AND NOT(DELAY(IN))', en: 'Edge Detection · Clock Sync' },
    storyBrief: {
      zh: '当按钮一直按住（IN=1）时，如果直接触发计数器就会每拍狂加！用延迟线记住上一拍的状态，只在 0 变 1 的瞬间发射 1 拍脉冲！',
      en: 'Holding a button high shouldn’t fire every tick! Compare current IN with previous DELAY(IN) to emit a 1-tick pulse only on 0→1 transitions.',
    },
    taskPrompt: {
      zh: '使用 DELAY、NOT 与 AND 搭建上升沿检测器：仅当本拍 IN=1 且上一拍 IN=0 时输出 OUT = 1！',
      en: 'Wire DELAY, NOT, and AND so OUT = 1 only on the exact tick where IN rises from 0 to 1.',
    },
    allowedDigital: ['delay', 'not', 'and'],
    initialDigital: {
      components: [
        { id: 'inSig', type: 'in_bit', x: 4, y: 6, value: 0, locked: true, label: 'IN' },
        { id: 'outQ', type: 'out_bit', x: 20, y: 6, locked: true, label: 'OUT' },
      ],
      wires: [],
    },
    solutionDigital: {
      components: [
        { id: 'inSig', type: 'in_bit', x: 4, y: 6, value: 0, locked: true, label: 'IN' },
        { id: 'd1', type: 'delay', x: 9, y: 8 },
        { id: 'n1', type: 'not', x: 13, y: 8 },
        { id: 'a1', type: 'and', x: 16, y: 6 },
        { id: 'outQ', type: 'out_bit', x: 20, y: 6, locked: true, label: 'OUT' },
      ],
      wires: [
        { id: 'w1', fromComp: 'inSig', fromPin: 0, toComp: 'a1', toPin: 0 },
        { id: 'w2', fromComp: 'inSig', fromPin: 0, toComp: 'd1', toPin: 0 },
        { id: 'w3', fromComp: 'd1', fromPin: 1, toComp: 'n1', toPin: 0 },
        { id: 'w4', fromComp: 'n1', fromPin: 1, toComp: 'a1', toPin: 1 },
        { id: 'w5', fromComp: 'a1', fromPin: 2, toComp: 'outQ', toPin: 0 },
      ],
    },
    objective: { kind: 'digital_rising_edge' },
    hints: [
      {
        title: { zh: '第 1 级：时间差分思想', en: 'Hint 1: Temporal Difference' },
        body: {
          zh: '“刚刚从 0 变成 1” = “现在是 1（IN）” 且 “上一拍是 0（NOT(DELAY(IN))）”！',
          en: 'Rising edge means (IN is 1 NOW) AND (DELAY(IN) was 0 LAST TICK).',
        },
      },
      {
        title: { zh: '第 2 级：三元件接法', en: 'Hint 2: 3 Parts' },
        body: {
          zh: 'IN 一路直连 AND 上输入，另一路经 DELAY → NOT 连入 AND 下输入，AND 输出接 OUT。',
          en: 'Wire IN directly to AND(in0), and IN → DELAY → NOT → AND(in1), then AND → OUT.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Circuit' },
        body: { zh: '加载上升沿脉冲检测器电路。', en: 'Load the Rising-Edge Detector reference circuit.' },
      },
    ],
    benchmarkCost: 9,
    benchmarkMetric: 4,
  },

  '5-09': {
    id: '5-09',
    code: '5-09',
    chapterId: 5,
    era: 'pcb',
    engine: 'digital',
    title: { zh: '2位串行移位寄存器', en: '2-Bit Shift Register' },
    subtitle: { zh: '串行通信核心：让数据像传送带一样逐拍平移', en: 'Serial Data Pipeline: Shift Bits Each Clock Tick' },
    conceptTag: { zh: '移位寄存器 · Q1=IN(t-1) · Q2=IN(t-2)', en: 'Shift Register · Clocked Pipeline' },
    storyBrief: {
      zh: '深空天线只有一根串行数据线 IN。把两级延迟线首尾相接，每来一个时钟节拍，比特流就会依次推入 Q1 与 Q2，实现串转并！',
      en: 'Deep-space telemetry arrives 1 bit per tick on wire IN. Cascade two Delay Lines to shift each bit from Q1 into Q2!',
    },
    taskPrompt: {
      zh: '级联两颗 DELAY 延迟线：每步时钟将 IN 移入 Q1，并将上一拍的 Q1 移入 Q2！',
      en: 'Cascade two DELAY lines so Q1 holds IN(t-1) and Q2 holds IN(t-2) across clock ticks.',
    },
    allowedDigital: ['delay'],
    initialDigital: {
      components: [
        { id: 'inSig', type: 'in_bit', x: 4, y: 6, value: 1, locked: true, label: 'IN' },
        { id: 'out1', type: 'out_bit', x: 13, y: 3, locked: true, label: 'Q1' },
        { id: 'out2', type: 'out_bit', x: 20, y: 6, locked: true, label: 'Q2' },
      ],
      wires: [],
    },
    solutionDigital: {
      components: [
        { id: 'inSig', type: 'in_bit', x: 4, y: 6, value: 1, locked: true, label: 'IN' },
        { id: 'd1', type: 'delay', x: 10, y: 6 },
        { id: 'd2', type: 'delay', x: 15, y: 6 },
        { id: 'out1', type: 'out_bit', x: 13, y: 3, locked: true, label: 'Q1' },
        { id: 'out2', type: 'out_bit', x: 20, y: 6, locked: true, label: 'Q2' },
      ],
      wires: [
        { id: 'w1', fromComp: 'inSig', fromPin: 0, toComp: 'd1', toPin: 0 },
        { id: 'w2', fromComp: 'd1', fromPin: 1, toComp: 'out1', toPin: 0 },
        { id: 'w3', fromComp: 'd1', fromPin: 1, toComp: 'd2', toPin: 0 },
        { id: 'w4', fromComp: 'd2', fromPin: 1, toComp: 'out2', toPin: 0 },
      ],
    },
    objective: { kind: 'digital_shift_2bit' },
    hints: [
      {
        title: { zh: '第 1 级：两级流水线', en: 'Hint 1: Two-Stage Pipeline' },
        body: {
          zh: '第一级 DELAY 延迟 1 拍输出 Q1，第二级 DELAY 再延迟 1 拍输出 Q2！',
          en: 'Stage 1 DELAY shifts IN to Q1 after 1 tick; Stage 2 DELAY shifts Q1 to Q2 after another tick.',
        },
      },
      {
        title: { zh: '第 2 级：4 根连线', en: 'Hint 2: 4 Wires' },
        body: {
          zh: 'IN → D1(D)，D1(Q) → Q1，D1(Q) → D2(D)，D2(Q) → Q2。',
          en: 'Wire IN→D1(D), D1(Q)→Q1, D1(Q)→D2(D), and D2(Q)→Q2.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Circuit' },
        body: { zh: '加载 2 位串行移位寄存器电路。', en: 'Load the 2-bit shift register reference circuit.' },
      },
    ],
    benchmarkCost: 8,
    benchmarkMetric: 0,
  },

  /* ======================= CHAPTER 6 EXPANSION ======================= */
  '6-02': {
    id: '6-02',
    code: '6-02',
    chapterId: 6,
    era: 'pcb',
    engine: 'digital',
    title: { zh: 'ARC-8 零标志检测器 (Zero Flag)', en: 'ARC-8 Zero-Flag Detector' },
    subtitle: { zh: 'JEQ 条件跳转的硬件之眼：全零判定电路', en: 'Hardware Behind JEQ: Detect All-Zero Bus' },
    conceptTag: { zh: '零标志位 ZF · ¬(B3 + B2 + B1 + B0)', en: 'Zero Flag · 4-Bit NOR Tree' },
    storyBrief: {
      zh: 'CPU 执行 `JEQ` 指令时，如何一瞬间知道寄存器 R3 的所有位全都是 0？答案就是用 OR / NOR 门树搭出零标志检测器（Zero Flag）！',
      en: 'How does JEQ know in one clock cycle if a register equals 0? A fast OR/NOR reduction tree sets ZERO = 1 only when every bit is 0!',
    },
    taskPrompt: {
      zh: '用 OR 和 NOR 门检测 4 位总线 [B3, B2, B1, B0]：当且仅当 4 位全部为 0 时输出 ZERO = 1！',
      en: 'Use OR and NOR gates so ZERO = 1 if and only if B3=B2=B1=B0=0.',
    },
    allowedDigital: ['or', 'nor', 'not'],
    initialDigital: {
      components: [
        { id: 'in3', type: 'in_bit', x: 4, y: 2, value: 0, locked: true, label: 'B3' },
        { id: 'in2', type: 'in_bit', x: 4, y: 5, value: 0, locked: true, label: 'B2' },
        { id: 'in1', type: 'in_bit', x: 4, y: 8, value: 0, locked: true, label: 'B1' },
        { id: 'in0', type: 'in_bit', x: 4, y: 11, value: 0, locked: true, label: 'B0' },
        { id: 'outZ', type: 'out_bit', x: 20, y: 6, locked: true, label: 'ZERO' },
      ],
      wires: [],
    },
    solutionDigital: {
      components: [
        { id: 'in3', type: 'in_bit', x: 4, y: 2, value: 0, locked: true, label: 'B3' },
        { id: 'in2', type: 'in_bit', x: 4, y: 5, value: 0, locked: true, label: 'B2' },
        { id: 'in1', type: 'in_bit', x: 4, y: 8, value: 0, locked: true, label: 'B1' },
        { id: 'in0', type: 'in_bit', x: 4, y: 11, value: 0, locked: true, label: 'B0' },
        { id: 'o1', type: 'or', x: 10, y: 4 },
        { id: 'o2', type: 'or', x: 10, y: 9 },
        { id: 'n1', type: 'nor', x: 15, y: 6 },
        { id: 'outZ', type: 'out_bit', x: 20, y: 6, locked: true, label: 'ZERO' },
      ],
      wires: [
        { id: 'w1', fromComp: 'in3', fromPin: 0, toComp: 'o1', toPin: 0 },
        { id: 'w2', fromComp: 'in2', fromPin: 0, toComp: 'o1', toPin: 1 },
        { id: 'w3', fromComp: 'in1', fromPin: 0, toComp: 'o2', toPin: 0 },
        { id: 'w4', fromComp: 'in0', fromPin: 0, toComp: 'o2', toPin: 1 },
        { id: 'w5', fromComp: 'o1', fromPin: 2, toComp: 'n1', toPin: 0 },
        { id: 'w6', fromComp: 'o2', fromPin: 2, toComp: 'n1', toPin: 1 },
        { id: 'w7', fromComp: 'n1', fromPin: 2, toComp: 'outZ', toPin: 0 },
      ],
    },
    objective: {
      kind: 'digital_truth_table',
      truthTable: [
        { inputs: { B3: 0, B2: 0, B1: 0, B0: 0 }, expected: { ZERO: 1 } },
        { inputs: { B3: 0, B2: 0, B1: 0, B0: 1 }, expected: { ZERO: 0 } },
        { inputs: { B3: 0, B2: 0, B1: 1, B0: 0 }, expected: { ZERO: 0 } },
        { inputs: { B3: 0, B2: 1, B1: 0, B0: 0 }, expected: { ZERO: 0 } },
        { inputs: { B3: 1, B2: 0, B1: 0, B0: 0 }, expected: { ZERO: 0 } },
        { inputs: { B3: 0, B2: 1, B1: 0, B0: 1 }, expected: { ZERO: 0 } },
        { inputs: { B3: 1, B2: 0, B1: 1, B0: 0 }, expected: { ZERO: 0 } },
        { inputs: { B3: 1, B2: 1, B1: 1, B0: 1 }, expected: { ZERO: 0 } },
      ],
    },
    hints: [
      {
        title: { zh: '第 1 级：二叉树规约', en: 'Hint 1: Binary Reduction Tree' },
        body: {
          zh: '先用 2 个 OR 门分别合并 (B3, B2) 和 (B1, B0)，再把两个结果送入 1 个 NOR 门，既快又省门！',
          en: 'OR (B3, B2) and OR (B1, B0) in parallel, then feed both into a single NOR gate!',
        },
      },
      {
        title: { zh: '第 2 级：仅需 3 颗门', en: 'Hint 2: Only 3 Gates' },
        body: {
          zh: '2 个 OR 门 + 1 个 NOR 门，总传播延迟仅 5！',
          en: '2 OR gates + 1 NOR gate achieve optimal delay.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Circuit' },
        body: { zh: '加载 ARC-8 零标志检测器电路。', en: 'Load the Zero-Flag Detector reference circuit.' },
      },
    ],
    benchmarkCost: 9,
    benchmarkMetric: 5,
  },

  '6-03': {
    id: '6-03',
    code: '6-03',
    chapterId: 6,
    era: 'pcb',
    engine: 'digital',
    title: { zh: 'ARC-8 2位寄存器单元', en: 'ARC-8 2-Bit Register Cell' },
    subtitle: { zh: '寄存器组 R0–R5 的微缩原型：共享写使能 LOAD', en: 'Parallel Latch with Shared Write-Enable LOAD' },
    conceptTag: { zh: '并行寄存器 · 写使能 LOAD · 2×(MUX+DELAY)', en: 'Parallel Register · Write-Enable' },
    storyBrief: {
      zh: 'ARC-8 处理器拥有 R0～R5 六组寄存器。每一组寄存器都由多个共享同一条写使能线 LOAD 的 1 位锁存器并行组成！',
      en: 'Every ARC-8 register (R0–R5) is built from parallel 1-bit latches sharing a single Write-Enable line (LOAD).',
    },
    taskPrompt: {
      zh: '用 2 组 (MUX + DELAY) 搭建 2 位并行寄存器：LOAD=1 时同步锁存 (D1, D0) 至 (Q1, Q0)；LOAD=0 时保持旧值不变！',
      en: 'Wire two parallel (MUX + DELAY) cells sharing LOAD: latch (D1, D0) when LOAD=1, hold (Q1, Q0) when LOAD=0.',
    },
    allowedDigital: ['mux', 'delay'],
    initialDigital: {
      components: [
        { id: 'inLoad', type: 'in_bit', x: 3, y: 2, value: 1, locked: true, label: 'LOAD' },
        { id: 'inD1', type: 'in_bit', x: 3, y: 5, value: 1, locked: true, label: 'D1' },
        { id: 'inD0', type: 'in_bit', x: 3, y: 10, value: 0, locked: true, label: 'D0' },
        { id: 'outQ1', type: 'out_bit', x: 20, y: 5, locked: true, label: 'Q1' },
        { id: 'outQ0', type: 'out_bit', x: 20, y: 10, locked: true, label: 'Q0' },
      ],
      wires: [],
    },
    solutionDigital: {
      components: [
        { id: 'inLoad', type: 'in_bit', x: 3, y: 2, value: 1, locked: true, label: 'LOAD' },
        { id: 'inD1', type: 'in_bit', x: 3, y: 5, value: 1, locked: true, label: 'D1' },
        { id: 'inD0', type: 'in_bit', x: 3, y: 10, value: 0, locked: true, label: 'D0' },
        { id: 'm1', type: 'mux', x: 10, y: 5 },
        { id: 'd1', type: 'delay', x: 15, y: 5 },
        { id: 'm0', type: 'mux', x: 10, y: 10 },
        { id: 'd0', type: 'delay', x: 15, y: 10 },
        { id: 'outQ1', type: 'out_bit', x: 20, y: 5, locked: true, label: 'Q1' },
        { id: 'outQ0', type: 'out_bit', x: 20, y: 10, locked: true, label: 'Q0' },
      ],
      wires: [
        // Bit 1
        { id: 'w1', fromComp: 'inLoad', fromPin: 0, toComp: 'm1', toPin: 0 },
        { id: 'w2', fromComp: 'd1', fromPin: 1, toComp: 'm1', toPin: 1 },
        { id: 'w3', fromComp: 'inD1', fromPin: 0, toComp: 'm1', toPin: 2 },
        { id: 'w4', fromComp: 'm1', fromPin: 3, toComp: 'd1', toPin: 0 },
        { id: 'w5', fromComp: 'd1', fromPin: 1, toComp: 'outQ1', toPin: 0 },
        // Bit 0
        { id: 'w6', fromComp: 'inLoad', fromPin: 0, toComp: 'm0', toPin: 0 },
        { id: 'w7', fromComp: 'd0', fromPin: 1, toComp: 'm0', toPin: 1 },
        { id: 'w8', fromComp: 'inD0', fromPin: 0, toComp: 'm0', toPin: 2 },
        { id: 'w9', fromComp: 'm0', fromPin: 3, toComp: 'd0', toPin: 0 },
        { id: 'w10', fromComp: 'd0', fromPin: 1, toComp: 'outQ0', toPin: 0 },
      ],
    },
    objective: { kind: 'digital_reg_2bit' },
    hints: [
      {
        title: { zh: '第 1 级：复制 5-08 的结构', en: 'Hint 1: Parallel 1-Bit Latches' },
        body: {
          zh: '还记得 5-08 的 1 位存储单元吗？上下并行放置两套 MUX+DELAY，把同一个 LOAD 同时连到两个 MUX 的 SEL 端！',
          en: 'Build two copies of the 5-08 1-bit latch (one for D1→Q1, one for D0→Q0), both driven by LOAD on SEL!',
        },
      },
      {
        title: { zh: '第 2 级：每路 5 根线', en: 'Hint 2: Per-Bit Wiring' },
        body: {
          zh: '每路：LOAD→MUX(SEL)，D→MUX(D1)，DELAY(Q)→MUX(D0)，MUX(Q)→DELAY(D)，DELAY(Q)→输出 Q。',
          en: 'For each bit: LOAD→MUX(SEL), D→MUX(D1), DLY(Q)→MUX(D0), MUX(Q)→DLY(D), DLY(Q)→Q.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Circuit' },
        body: { zh: '加载 2 位寄存器写使能单元参考电路。', en: 'Load the 2-bit loadable register reference circuit.' },
      },
    ],
    benchmarkCost: 20,
    benchmarkMetric: 4,
  },

  /* ======================= CHAPTER 8: ADVANCED ARC-8 ALGORITHMS ======================= */
  '8-01': {
    id: '8-01',
    code: '8-01',
    chapterId: 8,
    era: 'pcb',
    engine: 'assembly',
    title: { zh: '比特计数 (Popcount)', en: 'Bit Count (Popcount)' },
    subtitle: { zh: '统计一个 8 位字节中有多少个二进制 1', en: 'Count Set Bits Using SHL & Signed Sign-Bit Check' },
    conceptTag: { zh: '左移 SHL · 符号位检测 JGE · 位运算算法', en: 'SHL · Sign-Bit Testing · Popcount' },
    storyBrief: {
      zh: '方舟号通信解码器需要计算每个 8 位状态字节的汉明重量（即二进制里 1 的个数）。利用左移 SHL 与符号位判断 JGE，逐位扫描计数！',
      en: 'Count the number of 1 bits (Hamming weight) in an 8-bit byte! In ARC-8, JGE jumps when bit 7 is 0 (signed ≥ 0), and SHL shifts the next bit up!',
    },
    taskPrompt: {
      zh: '从 IN 读取 1 个 8 位无符号整数，统计其二进制中 1 的个数并输出到 OUT（例如 255→8，0→0）。',
      en: 'Read an 8-bit integer from IN, count how many bits are 1, and output the count to OUT.',
    },
    starterAssembly: `; 比特计数 Popcount：统计 IN 中二进制 1 的个数
; 技巧：ARC-8 的 JGE 检查 R3 的最高位（bit 7 == 0 时跳转）！
MOV IN, R4        ; R4 = 待统计字节 x
IMM 0
MOV R0, R5        ; R5 = 计数器 count = 0
loop:
  MOV R4, R3
  JEQ done        ; x 已经全移成 0，结束
  JGE shift       ; 最高位为 0 -> 跳过计数
  ; TODO: 将 R5 加 1（count++）
shift:
  MOV R4, R1
  SHL             ; R3 = (R1 << 1) & 0xff
  MOV R3, R4
  JMP loop
done:
  MOV R5, OUT`,
    solutionAssembly: `; 比特计数 Popcount 参考解法
MOV IN, R4        ; R4 = x
IMM 0
MOV R0, R5        ; R5 = count = 0
loop:
  MOV R4, R3
  JEQ done        ; x == 0 结束
  JGE shift       ; 最高位为 0（有符号 >= 0）则跳过加一
  MOV R5, R1
  IMM 1
  MOV R0, R2
  ADD             ; count = count + 1
  MOV R3, R5
shift:
  MOV R4, R1
  SHL             ; 左移 1 位检验下一位
  MOV R3, R4
  JMP loop
done:
  MOV R5, OUT`,
    objective: {
      kind: 'assembly_io',
      ioTests: [
        { inputs: [0], expectedOutputs: [0] },
        { inputs: [0b10110100], expectedOutputs: [4] },
        { inputs: [255], expectedOutputs: [8] },
        { inputs: [0b01010101], expectedOutputs: [4] },
      ],
    },
    hints: [
      {
        title: { zh: '第 1 级：最高位即符号位', en: 'Hint 1: MSB Is the Sign Bit' },
        body: {
          zh: '8 位有符号数中，bit 7 = 1 等价于负数（< 0），bit 7 = 0 等价于非负数（≥ 0）。所以 JGE 刚好在 bit 7 = 0 时跳过加一！',
          en: 'In 8-bit two’s complement, bit 7 = 0 iff signed value ≥ 0. JGE cleanly skips incrementing when MSB is 0!',
        },
      },
      {
        title: { zh: '第 2 级：补齐 count++', en: 'Hint 2: Increment R5' },
        body: {
          zh: '在 JGE shift 下方填入：MOV R5, R1 / IMM 1 / MOV R0, R2 / ADD / MOV R3, R5。',
          en: 'Insert: MOV R5, R1, IMM 1, MOV R0, R2, ADD, MOV R3, R5.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Code' },
        body: { zh: '加载完整 Popcount 比特计数程序。', en: 'Load the Popcount reference solution.' },
      },
    ],
    benchmarkCost: 17,
    benchmarkMetric: 280,
  },

  '8-02': {
    id: '8-02',
    code: '8-02',
    chapterId: 8,
    era: 'pcb',
    engine: 'assembly',
    title: { zh: '软件整数除法器', en: 'Integer Division (A / B)' },
    subtitle: { zh: '用重复减法与寄存器腾挪实现 floor(A / B)', en: 'Compute Quotient floor(A / B) via Repeated Subtraction' },
    conceptTag: { zh: '整数除法 · 寄存器复用技巧 · SUB + JLT', en: 'Integer Division · Register Spilling' },
    storyBrief: {
      zh: '燃料配给模块需要将总能量 A 均分给 B 个推进器，求出整数商 floor(A / B)。只有 6 个通用寄存器，合理腾挪 R0～R5！',
      en: 'Compute the integer quotient floor(A / B) using repeated subtraction while carefully juggling ARC-8’s 6 registers!',
    },
    taskPrompt: {
      zh: '从 IN 读取被除数 A 和除数 B（B > 0），计算整数商 floor(A / B) 并输出到 OUT。',
      en: 'Read A and B (B > 0) from IN and output floor(A / B) to OUT.',
    },
    starterAssembly: `; 软件整数除法：计算 floor(A / B)
; R4 = 剩余被除数 A, R2 = 除数 B, R5 = 商 q
MOV IN, R4
MOV IN, R2
IMM 0
MOV R0, R5        ; q = 0
loop:
  MOV R4, R1      ; R1 = A
  SUB             ; R3 = A - B
  JLT done        ; 若 A < B 则结束
  MOV R3, R4      ; A = A - B
  ; TODO: 将 q (R5) 加 1，同时保护 R2 中的除数 B，然后 JMP loop
done:
  MOV R5, OUT`,
    solutionAssembly: `; 软件整数除法参考解法
MOV IN, R4        ; R4 = A
MOV IN, R2        ; R2 = B
IMM 0
MOV R0, R5        ; R5 = q = 0
loop:
  MOV R4, R1      ; R1 = A
  SUB             ; R3 = A - B
  JLT done        ; A < B -> 结束
  MOV R3, R4      ; A = A - B
  MOV R2, R1      ; 暂存 B 到 R1
  IMM 1
  MOV R0, R2      ; R2 = 1
  MOV R1, R0      ; 把 B 移入空闲的 R0
  MOV R5, R1      ; R1 = q
  ADD             ; R3 = q + 1
  MOV R3, R5      ; q = q + 1
  MOV R0, R2      ; 跳回前将 B 还原到 R2
  JMP loop
done:
  MOV R5, OUT`,
    objective: {
      kind: 'assembly_io',
      ioTests: [
        { inputs: [17, 5], expectedOutputs: [3] },
        { inputs: [24, 6], expectedOutputs: [4] },
        { inputs: [4, 7], expectedOutputs: [0] },
        { inputs: [35, 4], expectedOutputs: [8] },
      ],
    },
    hints: [
      {
        title: { zh: '第 1 级：保护除数 B', en: 'Hint 1: Preserve Divisor B' },
        body: {
          zh: '因为 IMM 1 会覆盖 R0，先把 B 从 R2 暂存到 R1，等 IMM 1 / MOV R0, R2 把 1 放进 R2 后，再把 B 从 R1 放到空闲的 R0！',
          en: 'Stash B in R1, execute IMM 1 / MOV R0, R2, move B from R1 into the now-free R0, add 1 to R5, then restore R0 → R2 before JMP loop!',
        },
      },
      {
        title: { zh: '第 2 级：完整递增片段', en: 'Hint 2: Increment & Restore' },
        body: {
          zh: '依次写：MOV R2, R1 / IMM 1 / MOV R0, R2 / MOV R1, R0 / MOV R5, R1 / ADD / MOV R3, R5 / MOV R0, R2 / JMP loop。',
          en: 'Use: MOV R2,R1 / IMM 1 / MOV R0,R2 / MOV R1,R0 / MOV R5,R1 / ADD / MOV R3,R5 / MOV R0,R2 / JMP loop.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Code' },
        body: { zh: '加载整数除法器参考汇编。', en: 'Load the integer division reference solution.' },
      },
    ],
    benchmarkCost: 22,
    benchmarkMetric: 320,
  },

  '8-03': {
    id: '8-03',
    code: '8-03',
    chapterId: 8,
    era: 'pcb',
    engine: 'assembly',
    title: { zh: '欧几里得最大公约数 (GCD)', en: 'Euclidean GCD Algorithm' },
    subtitle: { zh: '跨越两千三百年的经典算法：更相减损术', en: 'Classic 2300-Year-Old Algorithm in 16 Instructions' },
    conceptTag: { zh: '欧几里得算法 · 更相减损 · 双分支循环', en: 'Euclidean GCD · Dual Branch Loop' },
    storyBrief: {
      zh: '双轨脉冲同步器需要求出两个周期 A 和 B 的最大公约数 GCD(A, B)。用大数减去小数，直到两数相等，即得最大公约数！',
      en: 'Find the Greatest Common Divisor of two orbital periods A and B! Repeatedly subtract the smaller from the larger until A == B.',
    },
    taskPrompt: {
      zh: '从 IN 读取两个正整数 A 和 B，使用更相减损法计算 GCD(A, B) 并输出到 OUT。',
      en: 'Read positive integers A and B from IN and output GCD(A, B) to OUT.',
    },
    starterAssembly: `; 欧几里得最大公约数 GCD(A, B)（更相减损术）
; R4 = A, R5 = B
MOV IN, R4
MOV IN, R5
loop:
  MOV R4, R1
  MOV R5, R2
  SUB             ; R3 = A - B
  JEQ done        ; A == B -> 找到最大公约数！
  JLT b_bigger    ; A < B -> 转去算 B = B - A
  MOV R3, R4      ; A > B -> A = A - B
  JMP loop
b_bigger:
  ; TODO: 计算 R5 = R5 - R4，再跳回 loop
done:
  MOV R4, OUT`,
    solutionAssembly: `; 欧几里得最大公约数参考解法
MOV IN, R4        ; R4 = A
MOV IN, R5        ; R5 = B
loop:
  MOV R4, R1
  MOV R5, R2
  SUB             ; R3 = A - B
  JEQ done        ; A == B -> 结束
  JLT b_bigger    ; A < B -> 跳转处理 B = B - A
  MOV R3, R4      ; A = A - B
  JMP loop
b_bigger:
  MOV R5, R1
  MOV R4, R2
  SUB             ; R3 = B - A
  MOV R3, R5      ; B = B - A
  JMP loop
done:
  MOV R4, OUT`,
    objective: {
      kind: 'assembly_io',
      ioTests: [
        { inputs: [24, 18], expectedOutputs: [6] },
        { inputs: [35, 14], expectedOutputs: [7] },
        { inputs: [13, 9], expectedOutputs: [1] },
        { inputs: [48, 36], expectedOutputs: [12] },
      ],
    },
    hints: [
      {
        title: { zh: '第 1 级：对称分支', en: 'Hint 1: Symmetric Branch' },
        body: {
          zh: '当 A < B 进入 b_bigger 分支时，把 R5(B) 放进 R1、R4(A) 放进 R2，执行 SUB 得到 B - A 并存回 R5！',
          en: 'In b_bigger, put R5 into R1 and R4 into R2, run SUB, store R3 back into R5, and JMP loop.',
        },
      },
      {
        title: { zh: '第 2 级：5 行代码补齐', en: 'Hint 2: 5 Lines' },
        body: {
          zh: '在 b_bigger: 下写：MOV R5, R1 / MOV R4, R2 / SUB / MOV R3, R5 / JMP loop。',
          en: 'Under b_bigger:, write: MOV R5, R1 / MOV R4, R2 / SUB / MOV R3, R5 / JMP loop.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Code' },
        body: { zh: '加载 16 指令经典欧几里得 GCD 汇编。', en: 'Load the Euclidean GCD reference solution.' },
      },
    ],
    benchmarkCost: 17,
    benchmarkMetric: 180,
  },

  '8-04': {
    id: '8-04',
    code: '8-04',
    chapterId: 8,
    era: 'pcb',
    engine: 'assembly',
    title: { zh: '星际异或流加密 (XOR Cipher)', en: 'Interstellar XOR Stream Cipher' },
    subtitle: { zh: '现代密码学基石：A ⊕ K ⊕ K = A 对称加解密', en: 'Symmetric Encryption via Self-Inverse XOR' },
    conceptTag: { zh: 'XOR 对称加密 · 流密码 · 密钥 42', en: 'XOR Cipher · Key = 42' },
    storyBrief: {
      zh: '方舟号深空广播必须加密传输！异或运算具备完美的自反性：明文与密钥 42 做一次 XOR 得到密文，再做一次 XOR 就能无损还原！',
      en: 'Encrypt the deep-space telemetry stream with key 42! Because (x XOR 42) XOR 42 = x, the exact same 6-line loop both encrypts and decrypts!',
    },
    taskPrompt: {
      zh: '循环读取输入字节流，将每个字节与常量密钥 42 执行按位 XOR 后写入输出端口 OUT。',
      en: 'Loop over the input stream, XOR each byte with key 42, and send the encrypted byte to OUT.',
    },
    starterAssembly: `; 星际 XOR 流加密：对每个输入字节执行 x XOR 42
loop:
  MOV IN, R1
  ; TODO: 加载密钥 42 到 R2，执行 XOR，输出 R3 到 OUT，再 JMP loop
`,
    solutionAssembly: `; 星际 XOR 流加密参考解法
loop:
  MOV IN, R1
  IMM 42
  MOV R0, R2
  XOR
  MOV R3, OUT
  JMP loop`,
    objective: {
      kind: 'assembly_io',
      ioTests: [
        { inputs: [42, 43, 0, 100], expectedOutputs: [0, 1, 42, 78] },
      ],
    },
    hints: [
      {
        title: { zh: '第 1 级：6 位立即数范围', en: 'Hint 1: Immediate Constant' },
        body: {
          zh: 'ARC-8 的 IMM 支持 0～63 常量，密钥 42 可以直接用 IMM 42 装入 R0 再搬到 R2！',
          en: 'IMM 42 loads 42 into R0 directly, then MOV R0, R2 prepares the second ALU operand.',
        },
      },
      {
        title: { zh: '第 2 级：补齐循环体', en: 'Hint 2: Complete the Loop' },
        body: {
          zh: '在 MOV IN, R1 后添加：IMM 42 / MOV R0, R2 / XOR / MOV R3, OUT / JMP loop。',
          en: 'Append: IMM 42, MOV R0, R2, XOR, MOV R3, OUT, JMP loop.',
        },
      },
      {
        title: { zh: '第 3 级：教学示范', en: 'Hint 3: Load Reference Code' },
        body: { zh: '加载 6 指令 XOR 流加密参考程序。', en: 'Load the XOR cipher reference solution.' },
      },
    ],
    benchmarkCost: 7,
    benchmarkMetric: 32,
  },
};
