import { GameLevel } from '../sim/types';

/**
 * Chapter 0 (第零篇：微观起源 · 原子、电子与电磁场)
 * True first-principles origin of "关于电的一切" (Everything About Electricity):
 *   0-01 Atom & Charge Origin (Protons, Electrons & Ionization)
 *   0-02 Conductors, Insulators & Free Electron Sea (Band Gap)
 *   0-03 Coulomb's Law & Electrostatic Field Lines
 *   0-04 Potential Difference, Electron Drift & Microscopic Ohm's Law
 *   0-05 Oersted Effect & Ampère Solenoid Electromagnet
 *   0-06 Faraday's Law & AC Generator (Magnetic Flux -> Sine EMF)
 *   0-07 Silicon Lattice Doping & PN Junction Depletion Barrier
 *   0-08 Maxwell's Electromagnetic Wave (E ⊥ B ⊥ c · Boss)
 */
export const MICRO_ORIGIN_LEVELS: GameLevel[] = [
  /* ===================== 0-01: 原子与电荷起源 ===================== */
  {
    id: '0-01',
    code: '0-01',
    chapterId: 0,
    era: 'workbench',
    engine: 'micro',
    microLabType: 'atom_charge',
    title: {
      zh: '原子与电荷起源',
      en: 'Atoms & the Origin of Charge',
    },
    subtitle: {
      zh: '质子 · 电子壳层 · 电离与自由电子诞生',
      en: 'Protons, Electron Shells & Ionization',
    },
    conceptTag: {
      zh: '微观起源 · q = (Z - N_e) · e',
      en: 'Atomic Origin · Elementary Charge e',
    },
    storyBrief: {
      zh: '在点亮第一盏灯泡之前，让我们先把镜头放大一亿倍！宇宙中一切电现象，都源于原子内部带正电的质子（+e）与绕核旋转、带负电的电子（-e）。当最外层孤立电子挣脱束缚，自由电荷便诞生了！',
      en: 'Before lighting your first bulb, zoom in 100 million times! All electricity originates from positive protons (+e) and orbiting negative electrons (-e). When a loosely bound valence electron breaks free, charge carriers are born!',
    },
    taskPrompt: {
      zh: '观察电中性的 11 号钠原子（Na，电子排布 2-8-1）。点击「电离最外层电子」将第 3 层的孤立价电子剥离，形成稳定的 Na⁺ 阳离子（+1e）与 1 个自由电子！',
      en: 'Inspect neutral Sodium (Na, Z=11, shells 2-8-1). Strip its lone outer 3s valence electron to create a stable Na⁺ cation (+1e) and 1 free electron!',
    },
    initialMicro: { protons: 11, electrons: 11 },
    solutionMicro: { protons: 11, electrons: 10 },
    objective: { kind: 'micro_physics' },
    hints: [
      {
        title: { zh: 'L1 · 为什么钠极易失电子？', en: 'L1 · Why Sodium Ionizes Easily' },
        body: {
          zh: '钠原子（Z=11）的内两层已填满 2+8=10 个电子，第 3 壳层仅孤零零挂着 1 个 3s 价电子，受核束缚最弱！',
          en: 'Sodium (Z=11) has filled inner shells (2+8) and 1 lonely outer 3s electron that easily detaches.',
        },
      },
      {
        title: { zh: 'L2 · 目标配比', en: 'L2 · Target Configuration' },
        body: {
          zh: '保持质子数 Z = 11 不变，将束缚电子数从 11 减至 10，即可得到带 +1e 净电荷的 Na⁺ 阳离子！',
          en: 'Keep protons Z = 11 and reduce bound electrons from 11 to 10 to form Na⁺ (+1e).',
        },
      },
      {
        title: { zh: 'L3 · 一键示范', en: 'L3 · Demo Solution' },
        body: {
          zh: '点击下方按钮直接完成钠原子外层电子电离，观察自由电子飞离与 Na⁺ 形成。',
          en: 'Click below to ionize Sodium into Na⁺ + 1 free electron.',
        },
      },
    ],
    benchmarkCost: 1,
    benchmarkMetric: 1,
  },

  /* ===================== 0-02: 导体、绝缘体与自由电子海 ===================== */
  {
    id: '0-02',
    code: '0-02',
    chapterId: 0,
    era: 'workbench',
    engine: 'micro',
    microLabType: 'band_conductor',
    title: {
      zh: '导体、绝缘体与自由电子海',
      en: 'Conductors, Insulators & Electron Sea',
    },
    subtitle: {
      zh: '固体能带结构 · 禁带宽度 E_g 与载流子流动',
      en: 'Band Gap E_g & Free Electron Drift',
    },
    conceptTag: {
      zh: '能带理论 · 导体 vs 半导体 vs 绝缘体',
      en: 'Band Theory · Conductor vs Insulator',
    },
    storyBrief: {
      zh: '为什么铜线能输电，玻璃却死活不导电，而硅晶圆偏偏成了芯片基石？秘密藏在固体晶格的「禁带宽度 E_g」：金属导带与价带重叠，亿万外层电子汇聚成可自由流动的「自由电子海」！',
      en: 'Why does copper conduct, glass insulate, and silicon power microchips? The secret is the crystal band gap E_g: metals have zero gap, releasing a shimmering sea of free electrons!',
    },
    taskPrompt: {
      zh: '先切换对比玻璃绝缘体、本征硅半导体与铜导体的微观晶格，最后选定「铜导体」并将外加电场 E 调至 ≥ 6.0 V/m，唤醒自由电子海使电流密度 J ≥ 4.50 A/mm²！',
      en: 'Compare Glass, Silicon, and Copper lattices, then select Copper Conductor and apply electric field E ≥ 6.0 V/m to achieve drift current density J ≥ 4.50 A/mm²!',
    },
    initialMicro: { material: 'insulator', fieldStrength: 2.0, temperatureK: 300 },
    solutionMicro: { material: 'conductor', fieldStrength: 8.0, temperatureK: 300 },
    objective: { kind: 'micro_physics' },
    hints: [
      {
        title: { zh: 'L1 · 禁带决定导电性', en: 'L1 · Band Gap Governs Conduction' },
        body: {
          zh: '玻璃禁带 9.0 eV，无论电场多大都几乎没有自由电子；只有将材料切换为「铜导体（E_g = 0 eV）」才会涌现高密度自由电子海！',
          en: 'Glass has a 9.0 eV band gap and zero free carriers; switch to Copper (E_g = 0 eV) to unlock the free electron sea.',
        },
      },
      {
        title: { zh: 'L2 · 施加驱动电场', en: 'L2 · Apply Driving Field' },
        body: {
          zh: '选定「铜导体」后，将外加电场滑块 E 拉至 6.0～10.0 V/m（室温 300K），电流密度 J 将跃升超过 4.50 A/mm²。',
          en: 'With Copper selected at 300K, slide Electric Field E to 6.0–10.0 V/m so J exceeds 4.50 A/mm².',
        },
      },
      {
        title: { zh: 'L3 · 一键示范', en: 'L3 · Demo Solution' },
        body: {
          zh: '点击下方按钮直接加载铜导体 + 8.0 V/m 强电场配置。',
          en: 'Click below to configure Copper with E = 8.0 V/m.',
        },
      },
    ],
    benchmarkCost: 2,
    benchmarkMetric: 680,
  },

  /* ===================== 0-03: 库仑定律与静电场线 ===================== */
  {
    id: '0-03',
    code: '0-03',
    chapterId: 0,
    era: 'workbench',
    engine: 'micro',
    microLabType: 'coulomb_field',
    title: {
      zh: '库仑定律与静电场线',
      en: 'Coulomb’s Law & Electrostatic Field',
    },
    subtitle: {
      zh: '同性相斥 · 异性相吸 · 平方反比定律',
      en: 'Inverse-Square Force & Field Streamlines',
    },
    conceptTag: {
      zh: '静电场 · F = k · q₁q₂ / r²',
      en: 'Electrostatics · Coulomb Force',
    },
    storyBrief: {
      zh: '电荷不必直接接触就能隔空施力——它们在周围空间编织出无形的「静电场 E」。电场线从正电荷出发、止于负电荷，力的大小严格遵循平方反比定律 F = k·q₁q₂/r²！',
      en: 'Charges exert force across empty space via the electric field E. Field lines radiate from positive charges into negative ones with exact inverse-square strength F = k·q₁q₂/r²!',
    },
    taskPrompt: {
      zh: '调整 q₁、q₂ 的极性与电量，并调节电荷间距 r：令两电荷形成「异号相吸」，且静电吸引力大小 |F| 精准落在 35.0～45.0 mN 区间内！',
      en: 'Set q₁ and q₂ to opposite polarities (attraction) and tune distance r so Coulomb force magnitude |F| falls strictly within 35.0–45.0 mN!',
    },
    initialMicro: { q1: 2, q2: 2, distance: 3.0 },
    solutionMicro: { q1: 4, q2: -4, distance: 1.9 },
    objective: { kind: 'micro_physics' },
    hints: [
      {
        title: { zh: 'L1 · 先实现异性相吸', en: 'L1 · Create Attraction First' },
        body: {
          zh: '把其中一个电荷调为正（如 q₁ = +4 μC），另一个调为负（如 q₂ = -4 μC），观察电场线如何连成优雅的偶极子弧线！',
          en: 'Make one charge positive (e.g. +4 μC) and the other negative (e.g. -4 μC) so they attract.',
        },
      },
      {
        title: { zh: 'L2 · 平方反比微调间距', en: 'L2 · Inverse-Square Distance Tuning' },
        body: {
          zh: '当 q₁ = +4 μC、q₂ = -4 μC 时，将距离 r 调至约 1.90 m，|F| = 8.99 × 16 / 1.9² ≈ 39.8 mN，稳稳命中 35～45 mN！',
          en: 'With q₁=+4 μC and q₂=-4 μC, setting r ≈ 1.90 m gives |F| ≈ 39.8 mN right inside 35–45 mN!',
        },
      },
      {
        title: { zh: 'L3 · 一键示范', en: 'L3 · Demo Solution' },
        body: {
          zh: '点击下方按钮加载 +4 μC / -4 μC、间距 1.90 m 的精准偶极子场配置。',
          en: 'Click below to load the +4/-4 μC, 1.90 m dipole field setup.',
        },
      },
    ],
    benchmarkCost: 3,
    benchmarkMetric: 398,
  },

  /* ===================== 0-04: 电势差、漂移速度与电流诞生 ===================== */
  {
    id: '0-04',
    code: '0-04',
    chapterId: 0,
    era: 'workbench',
    engine: 'micro',
    microLabType: 'electron_drift',
    title: {
      zh: '电势差、电子漂移与电流诞生',
      en: 'Potential Difference & Electron Drift',
    },
    subtitle: {
      zh: '电子逆流（-→+）· 晶格碰撞发热 · 欧姆定律微观本质',
      en: 'Electron Drift (- → +) & Microscopic Ohm’s Law',
    },
    conceptTag: {
      zh: '电流本质 · I = n·e·A·v_d = V/R',
      en: 'Microscopic Current · Lattice Scattering',
    },
    storyBrief: {
      zh: '历史上有个经典趣闻：富兰克林早于电子发现一个世纪定义了「电流从正到负」；如今深入铜导线内部，你能亲眼看见自由电子其实是逆着电场从负极漂向正极，并在碰撞晶格时产生电阻与焦耳热！',
      en: 'Inside a copper wire, free electrons actually drift from Negative to Positive (opposite to conventional current + → -), colliding with vibrating lattice ions to create resistance and Joule heat!',
    },
    taskPrompt: {
      zh: '调节两端电势差 V、导线长度与晶格散射强度（温度）：在焦耳发热 P ≤ 18.0 W 的安全前提下，让微观定向漂移电流 I 稳定在 2.20～2.80 A！',
      en: 'Tune Voltage V, wire length, and lattice scattering so drift current stays in I ∈ [2.20, 2.80] A while Joule heat stays safe (P ≤ 18.0 W)!',
    },
    initialMicro: { voltage: 3.0, lengthFactor: 2.0, tempScattering: 2.5 },
    solutionMicro: { voltage: 6.0, lengthFactor: 1.0, tempScattering: 2.0 },
    objective: { kind: 'micro_physics' },
    hints: [
      {
        title: { zh: 'L1 · 降低电阻避免过热', en: 'L1 · Lower Resistance to Avoid Overheating' },
        body: {
          zh: '如果只一味拉高电压 V，虽然电流能涨到 2.5 A，但 P = V·I 会飙破 18 W！缩短导线长度并降低晶格热散射可显著降低电阻 R！',
          en: 'Cranking voltage alone pushes P = V·I above 18 W; shorten the wire and reduce lattice scattering to cut R first!',
        },
      },
      {
        title: { zh: 'L2 · 黄金参数组合', en: 'L2 · Balanced Target Values' },
        body: {
          zh: '例如设导线长度 = 1.0×、晶格散射 = 2.0×（R = 2.40 Ω），再设电势差 V = 6.0 V，此时 I = 2.50 A，焦耳热 P = 15.0 W ≤ 18 W！',
          en: 'Set Length = 1.0×, Scattering = 2.0× (R = 2.40 Ω), and V = 6.0 V -> I = 2.50 A and P = 15.0 W!',
        },
      },
      {
        title: { zh: 'L3 · 一键示范', en: 'L3 · Demo Solution' },
        body: {
          zh: '点击下方按钮直接加载 V=6.0V、R=2.40Ω 的安全高效漂移配置。',
          en: 'Click below to load the V=6.0V, R=2.40Ω safe drift configuration.',
        },
      },
    ],
    benchmarkCost: 3,
    benchmarkMetric: 150,
  },

  /* ===================== 0-05: 奥斯特效应与电磁铁 ===================== */
  {
    id: '0-05',
    code: '0-05',
    chapterId: 0,
    era: 'breadboard',
    engine: 'micro',
    microLabType: 'oersted_solenoid',
    title: {
      zh: '奥斯特效应与电磁铁（电生磁）',
      en: 'Oersted’s Discovery & Solenoid',
    },
    subtitle: {
      zh: '安培右手螺旋定则 · 软铁芯聚磁 · 继电器原理',
      en: 'Right-Hand Rule · Soft-Iron Core · B = μ₀μ_r·n·I',
    },
    conceptTag: {
      zh: '恒定磁场 · B = μ₀·μ_r·(N/L)·I',
      en: 'Magnetostatics · Solenoid Flux Density',
    },
    storyBrief: {
      zh: '1820 年奥斯特偶然发现通电导线能让指南针偏转——电与磁本是一体两面！把导线绕成螺线管并插入高磁导率软铁芯，微小电流就能化作强劲磁场，这就是继电器、接触器与电动机的心脏！',
      en: 'In 1820 Oersted discovered that current deflects a compass—electricity and magnetism are unified! Winding wire around a soft-iron core amplifies B by 50×, powering every relay and motor!',
    },
    taskPrompt: {
      zh: '插入「软铁芯（μ_r = 50）」并调节线圈匝数 N 与正向电流 I，按右手螺旋定则使螺线管右端呈 N 极且内部磁感应强度 B ≥ +250 mT，吸合右侧铁质衔铁！',
      en: 'Insert the Soft-Iron Core (μ_r=50) and tune coil turns N and positive current I so B ≥ +250 mT (North on right), pulling the relay armature closed!',
    },
    initialMicro: { current: 1.0, turns: 20, coreType: 'air' },
    solutionMicro: { current: 5.5, turns: 85, coreType: 'iron' },
    objective: { kind: 'micro_physics' },
    hints: [
      {
        title: { zh: 'L1 · 软铁芯放大 50 倍磁通', en: 'L1 · Soft-Iron Core Boosts B 50×' },
        body: {
          zh: '空心线圈（空气 μ_r=1）就算通 6A 电流也只有几个 mT，务必先切换为「软铁芯（μ_r = 50）」！',
          en: 'Air cores only reach a few mT; switch Core Type to Soft Iron (μ_r = 50) first!',
        },
      },
      {
        title: { zh: 'L2 · 正向电流 + 足够匝数', en: 'L2 · Positive Current & Turns' },
        body: {
          zh: '插入软铁芯后，将匝数调至 85 匝、正向电流调至 +5.5 A，磁场可达 B ≈ +294 mT（≥ 250 mT），牢牢吸合衔铁！',
          en: 'With Soft Iron, set Turns = 85 and Current = +5.5 A to reach B ≈ +294 mT (≥ 250 mT)!',
        },
      },
      {
        title: { zh: 'L3 · 一键示范', en: 'L3 · Demo Solution' },
        body: {
          zh: '点击下方按钮直接加载软铁芯 85 匝 +5.5A 强磁螺线管配置。',
          en: 'Click below to energize the soft-iron solenoid.',
        },
      },
    ],
    benchmarkCost: 3,
    benchmarkMetric: 294,
  },

  /* ===================== 0-06: 法拉第电磁感应与交流电诞生 ===================== */
  {
    id: '0-06',
    code: '0-06',
    chapterId: 0,
    era: 'breadboard',
    engine: 'micro',
    microLabType: 'faraday_induction',
    title: {
      zh: '法拉第电磁感应与交流电诞生',
      en: 'Faraday’s Law & AC Generator',
    },
    subtitle: {
      zh: '磁生电 · 切割磁感线 · 正弦交流电 e(t) = E_m·sin(ωt)',
      en: 'Magnetic Flux Change -> Sinusoidal AC Power',
    },
    conceptTag: {
      zh: '时变电磁场 · ε = -N · dΦ/dt',
      en: 'Electromagnetic Induction · AC Generation',
    },
    storyBrief: {
      zh: '既然电能生磁，磁能否生电？1831 年法拉第用十年苦索证明：只要穿过闭合线圈的磁通量随时间变化（旋转磁体切割磁感线），就能凭空感生出源源不断的正弦交流电——现代火电、水电、风电全部由此而来！',
      en: 'In 1831 Faraday proved the converse: spinning a magnet inside a stator coil continuously changes flux Φ(t), inducing pure sinusoidal AC voltage—the heartbeat of every power plant on Earth!',
    },
    taskPrompt: {
      zh: '调节转子角速度 ω、定子线圈匝数 N 与磁体磁感应强度 B，感生出符合并网指标的正弦交流电：峰值电动势 E_max ∈ [10.0, 14.0] V 且交流频率 f ∈ [8.0, 12.0] Hz！',
      en: 'Tune rotor speed ω, stator turns N, and magnet strength B to generate grid-ready AC with Peak EMF ∈ [10.0, 14.0] V and frequency f ∈ [8.0, 12.0] Hz!',
    },
    initialMicro: { omega: 15, coilTurns: 10, magnetB: 0.5 },
    solutionMicro: { omega: 63, coilTurns: 25, magnetB: 0.95 },
    objective: { kind: 'micro_physics' },
    hints: [
      {
        title: { zh: 'L1 · 先定频率 f = ω / 2π', en: 'L1 · Lock Frequency First' },
        body: {
          zh: '目标交流频率 10 Hz 对应角速度 ω = 2πf ≈ 63 rad/s（51～75 rad/s 均在 8～12 Hz 区间内）！',
          en: '10 Hz corresponds to ω = 2πf ≈ 63 rad/s (anywhere in 51–75 rad/s hits 8–12 Hz).',
        },
      },
      {
        title: { zh: 'L2 · 再调峰值电动势', en: 'L2 · Dial In Peak EMF' },
        body: {
          zh: '定好 ω = 63 rad/s 后，设线圈匝数 N = 25、磁体强度 B = 0.95 T，则 E_max = N·B·A·ω ≈ 12.0 V，完美命中 10～14 V！',
          en: 'At ω = 63 rad/s, set N = 25 and B = 0.95 T to induce E_max ≈ 12.0 V!',
        },
      },
      {
        title: { zh: 'L3 · 一键示范', en: 'L3 · Demo Solution' },
        body: {
          zh: '点击下方按钮直接加载 10 Hz / 12 V 同步正弦交流发电机参数。',
          en: 'Click below to load the synchronized 10 Hz / 12 V AC generator setup.',
        },
      },
    ],
    benchmarkCost: 3,
    benchmarkMetric: 120,
  },

  /* ===================== 0-07: 硅晶格掺杂与 PN 结 ===================== */
  {
    id: '0-07',
    code: '0-07',
    chapterId: 0,
    era: 'breadboard',
    engine: 'micro',
    microLabType: 'pn_junction',
    title: {
      zh: '硅晶格掺杂与 PN 结诞生',
      en: 'Silicon Doping & PN Junction',
    },
    subtitle: {
      zh: '硼（空穴 P 型）+ 磷（电子 N 型）· 耗尽层与单向导电阀',
      en: 'P-Type Holes + N-Type Electrons · Depletion Zone',
    },
    conceptTag: {
      zh: '半导体物理 · 0.7V 势垒与单向阀',
      en: 'Semiconductor Physics · PN Barrier',
    },
    storyBrief: {
      zh: '从强电跨向信息芯片的神奇桥梁就在一粒纯硅晶体里：左边掺入三价硼制造带正电的「空穴（P型）」，右边掺入五价磷注入多余「电子（N型）」。交界处自动形成 0.7V 耗尽层势垒——二极管、三极管与亿万 MOSFET 的共同祖先！',
      en: 'The bridge from power to microchips lies in doped silicon: Boron creates P-type Holes (+) on the left, Phosphorus donates N-type Electrons (-) on the right. Their meeting forms the 0.7V PN junction barrier!',
    },
    taskPrompt: {
      zh: '将左侧 P 型（硼）与右侧 N 型（磷）掺杂浓度均提升至 ≥ 3 级以形成完整 PN 结，然后施加正向偏压（≥ +0.85 V）压扁耗尽层，使正向导通电流 I_d 落在安全导通区间 15～120 mA！',
      en: 'Raise both P-type (Boron) and N-type (Phosphorus) doping to ≥ 3, then apply forward bias (≥ +0.85 V) to collapse the depletion barrier and achieve I_d ∈ [15, 120] mA!',
    },
    initialMicro: { pDoping: 1, nDoping: 1, biasVoltage: -1.0 },
    solutionMicro: { pDoping: 4, nDoping: 4, biasVoltage: 1.1 },
    objective: { kind: 'micro_physics' },
    hints: [
      {
        title: { zh: 'L1 · 先掺杂构筑 PN 结', en: 'L1 · Dope Both Sides First' },
        body: {
          zh: '把 P 型硼掺杂和 N 型磷掺杂都调到 3～5 级，观察中间自动长出的耗尽层势垒（内建电势 0.7V）；反向偏压会把它拉得更宽并彻底截断电流！',
          en: 'Raise both P-doping and N-doping to level 3–5 to build the 0.7V junction barrier.',
        },
      },
      {
        title: { zh: 'L2 · 跨越 0.7V 正向导通', en: 'L2 · Forward Bias Past 0.7V' },
        body: {
          zh: '将外加偏压滑块向右推至约 +1.10 V（注意不要推满 +2.0 V 防止热击穿），此时耗尽层变薄，结电流约 41 mA 稳定导通！',
          en: 'Slide bias voltage to about +1.10 V so the barrier shrinks and I_d ≈ 41 mA (safe 15–120 mA).',
        },
      },
      {
        title: { zh: 'L3 · 一键示范', en: 'L3 · Demo Solution' },
        body: {
          zh: '点击下方按钮直接加载 P4/N4 掺杂 + 1.10V 正向导通 PN 结。',
          en: 'Click below to load the forward-biased P4/N4 PN junction.',
        },
      },
    ],
    benchmarkCost: 3,
    benchmarkMetric: 41,
  },

  /* ===================== 0-08: 麦克斯韦电磁波统一 (BOSS) ===================== */
  {
    id: '0-08',
    code: '0-08',
    chapterId: 0,
    era: 'pcb',
    engine: 'micro',
    microLabType: 'maxwell_wave',
    isBoss: true,
    title: {
      zh: '麦克斯韦电磁波统一',
      en: 'Maxwell’s Electromagnetic Wave',
    },
    subtitle: {
      zh: '第零篇收官 BOSS · 交变电场 E ⊥ 交变磁场 B ⊥ 光速 c',
      en: 'Ch. 0 Boss · Transverse E ⊥ B Wave Propagation',
    },
    conceptTag: {
      zh: '麦克斯韦方程组 · λ = c / (f · √ε_r)',
      en: 'Maxwell Unification · Light & Radio Waves',
    },
    storyBrief: {
      zh: '微观起源终章！麦克斯韦将库仑、高斯、安培与法拉第定律写进四行绝美方程：变化的电场激发磁场，变化的磁场再激发电场，正交自持着以光速 c 穿越宇宙——无线电、Wi-Fi、5G 乃至可见光全都是电磁波！',
      en: 'Origin Finale! Maxwell united Coulomb, Gauss, Ampère, and Faraday into 4 immortal equations: oscillating E and B fields regenerate each other at light speed c—radio, Wi-Fi, 5G, and light itself!',
    },
    taskPrompt: {
      zh: '调节偶极子振荡频率 f、介质相对介电常数 ε_r 与发射振幅：辐射出波长精准锁定 λ ∈ [2.80, 3.20] m 且信号振幅 ≥ 6 的标准正交电磁横波！',
      en: 'Tune dipole frequency f, medium permittivity ε_r, and amplitude to radiate a clean transverse EM wave with λ ∈ [2.80, 3.20] m and amplitude ≥ 6!',
    },
    initialMicro: { frequencyMHz: 40, permittivity: 1.0, amplitude: 4 },
    solutionMicro: { frequencyMHz: 100, permittivity: 1.0, amplitude: 8 },
    objective: { kind: 'micro_physics' },
    hints: [
      {
        title: { zh: 'L1 · 电磁波波长公式', en: 'L1 · Wavelength Formula' },
        body: {
          zh: '电磁波在介质中的波速 v = c / √ε_r（真空中 c ≈ 300 m·MHz），波长 λ = v / f。要得到 λ = 3.00 m，真空中频率正好是 100 MHz（FM 广播频段）！',
          en: 'In vacuum (ε_r = 1), v = 300 m·MHz so f = 100 MHz yields λ = 3.00 m (FM radio band)!',
        },
      },
      {
        title: { zh: 'L2 · 别忘了增强信号振幅', en: 'L2 · Boost Radiation Amplitude' },
        body: {
          zh: '设 ε_r = 1.00、频率 f = 100 MHz（或 ε_r = 4.00、f = 50 MHz），再将辐射振幅调至 ≥ 6，即可看到强劲饱满的 E ⊥ B 正交行波！',
          en: 'Set ε_r = 1.00, f = 100 MHz (or ε_r = 4.00, f = 50 MHz) and raise amplitude ≥ 6.',
        },
      },
      {
        title: { zh: 'L3 · 一键示范', en: 'L3 · Demo Solution' },
        body: {
          zh: '点击下方按钮直接加载 100 MHz / 真空 / 振幅 8 的标准 3 米麦克斯韦电磁波！',
          en: 'Click below to launch the 100 MHz, λ = 3.00 m Maxwell wave!',
        },
      },
    ],
    benchmarkCost: 3,
    benchmarkMetric: 300,
  },
];
