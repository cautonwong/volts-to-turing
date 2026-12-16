import { BiText } from '../sim/types';

export type ElectricityDomainId =
  | 'atomic_origin'
  | 'em_theory'
  | 'power_grid'
  | 'motors_drives'
  | 'semiconductors';

export interface AtlasLeafNode {
  id: string;
  domainId: ElectricityDomainId;
  groupTitle: BiText;
  title: BiText;
  subtitle: BiText;
  formula: string;
  principle: BiText;
  applications: BiText;
  keyMetrics: BiText;
  relatedLevels: Array<{ id: string; label: BiText }>;
}

export interface AtlasGroup {
  id: string;
  title: BiText;
  summary: BiText;
  items: AtlasLeafNode[];
}

export interface AtlasDomain {
  id: ElectricityDomainId;
  indexLabel: BiText;
  title: BiText;
  subtitle: BiText;
  accentHex: string;
  softBgClass: string;
  borderClass: string;
  textClass: string;
  groups: AtlasGroup[];
}

export const ELECTRICITY_ATLAS: AtlasDomain[] = [
  {
    id: 'atomic_origin',
    indexLabel: { zh: '〇、原子与电子', en: '0. Atoms & e⁻' },
    title: { zh: '〇、微观起源：原子、电子与能带', en: '0. Micro-Origin: Atoms, Electrons & Bands' },
    subtitle: { zh: '万物皆电的第一性原理起点（第 0 篇实操）', en: 'First-Principles Subatomic Origin (Chapter 0)' },
    accentHex: '#22c55e',
    softBgClass: 'bg-[#052e16]/40',
    borderClass: 'border-[#22c55e]/50',
    textClass: 'text-[#86efac]',
    groups: [
      {
        id: 'micro_foundations',
        title: { zh: '从原子核到半导体载流子', en: 'From Nuclei to Semiconductor Carriers' },
        summary: { zh: '电荷量子化 · 自由电子海 · 电子漂移 · 硅晶格 PN 结', en: 'Quantized Charge · Electron Sea · Drift · Silicon PN Junction' },
        items: [
          {
            id: 'atom_charge_origin',
            domainId: 'atomic_origin',
            groupTitle: { zh: '微观起源', en: 'Micro-Origin' },
            title: { zh: '原子结构与元电荷电离', en: 'Atomic Structure & Ionization' },
            subtitle: { zh: '质子 (+e) · 核外电子壳层 (-e) · 离子与自由电子', en: 'Protons (+e) · Electron Shells (-e) · Free Carriers' },
            formula: 'q = (Z - N_e) · e   ·   e = 1.602 × 10⁻¹⁹ C',
            principle: {
              zh: '中性原子质子数等于电子数；当最外层弱束缚价电子（如钠 2-8-1 的第 3 层电子）受能挣脱原子核，便同时产生带正电的离子与可自由移动的自由电子。',
              en: 'Neutral atoms balance protons and electrons. Stripping a loosely bound outer valence electron (like Sodium’s 3s electron) creates a positive ion and a mobile free electron.',
            },
            applications: {
              zh: '摩擦起电、化学电池电极氧化还原、阴极射线管、等离子体显示与电离推进器。',
              en: 'Triboelectric charging, electrochemical cells, electron beams, plasma displays, and ion thrusters.',
            },
            keyMetrics: {
              zh: '元电荷 e = 1.602×10⁻¹⁹ C · 1 库仑 ≈ 6.24×10¹⁸ 个电子电荷总和',
              en: '1 Coulomb ≈ 6.24 × 10¹⁸ elementary charges',
            },
            relatedLevels: [
              { id: '0-01', label: { zh: '0-01 原子与电荷起源', en: '0-01 Atom & Charge Origin' } },
            ],
          },
          {
            id: 'band_free_electrons',
            domainId: 'atomic_origin',
            groupTitle: { zh: '微观起源', en: 'Micro-Origin' },
            title: { zh: '导体、绝缘体与自由电子海', en: 'Conductors, Insulators & Band Gap' },
            subtitle: { zh: '固体能带 · 禁带宽度 E_g · 铜 vs 硅 vs 玻璃', en: 'Solid Band Gap E_g · Copper vs Silicon vs Glass' },
            formula: 'E_g(Cu)=0 eV  <  E_g(Si)=1.12 eV  <  E_g(SiO₂)≈9 eV',
            principle: {
              zh: '金属导体导带与价带重叠，外层电子脱离单个原子共享成「自由电子海」；绝缘体禁带过宽难以跃迁；半导体适中禁带赋予人类精准操控导电能力的钥匙。',
              en: 'Metals overlap valence and conduction bands into a free-electron sea; insulators trap electrons behind a huge gap; semiconductors sit at the sweet spot enabling controllable switches.',
            },
            applications: {
              zh: '无氧铜输电导线、陶瓷/交联聚乙烯高压绝缘子、单晶硅晶圆与第三代 SiC/GaN 芯片。',
              en: 'Copper wiring, HV ceramic/XLPE insulators, monocrystalline silicon wafers, and SiC/GaN dies.',
            },
            keyMetrics: {
              zh: '铜自由电子密度 n ≈ 8.5×10²⁸ m⁻³ · 室温电导率 σ ≈ 5.96×10⁷ S/m',
              en: 'Copper carrier density n ≈ 8.5×10²⁸ m⁻³',
            },
            relatedLevels: [
              { id: '0-02', label: { zh: '0-02 自由电子海与能带', en: '0-02 Electron Sea & Bands' } },
            ],
          },
          {
            id: 'electron_drift_ohm',
            domainId: 'atomic_origin',
            groupTitle: { zh: '微观起源', en: 'Micro-Origin' },
            title: { zh: '电子漂移、电阻与焦耳热本质', en: 'Electron Drift, Resistance & Joule Heat' },
            subtitle: { zh: '电子逆流 (-→+) · 晶格声子碰撞 · 宏观欧姆定律涌现', en: 'Electron Drift (-→+) · Lattice Collisions · Microscopic Ohm' },
            formula: 'I = n·e·A·v_d = U / R   ·   P = I²·R',
            principle: {
              zh: '电场建立以接近光速传播，但导线内自由电子的定向漂移速率仅约毫米/秒。电子在加速途中不断撞击热振动的金属晶格离子，将电能转化为热能（焦耳热）——这正是电阻的微观来源。',
              en: 'Electric fields propagate near light speed, while electrons drift millimeters per second from - to +. Collisions with thermally vibrating lattice ions convert kinetic energy into Joule heat—the microscopic origin of resistance.',
            },
            applications: {
              zh: '电热丝、钨丝白炽灯、熔断器保护、低温超导零电阻磁体与芯片散热热设计。',
              en: 'Heating coils, tungsten bulbs, fuses, superconducting magnets, and CPU thermal design.',
            },
            keyMetrics: {
              zh: '铜线 1A 电流下电子漂移速率仅 ~0.07 mm/s，但电磁场信号传播速达 ~2×10⁸ m/s',
              en: 'Drift speed ~0.07 mm/s vs EM wave signal speed ~2×10⁸ m/s',
            },
            relatedLevels: [
              { id: '0-04', label: { zh: '0-04 电子漂移与电流诞生', en: '0-04 Electron Drift' } },
              { id: '1-06', label: { zh: '1-06 欧姆的法则', en: '1-06 Ohm’s Law' } },
            ],
          },
          {
            id: 'silicon_pn_doping',
            domainId: 'atomic_origin',
            groupTitle: { zh: '微观起源', en: 'Micro-Origin' },
            title: { zh: '硅晶格掺杂与 PN 结势垒', en: 'Silicon Doping & PN Junction Barrier' },
            subtitle: { zh: 'P 型硼空穴 + N 型磷电子 · 0.7V 内建耗尽层', en: 'P-Type Boron Holes + N-Type Phosphorus Electrons' },
            formula: 'I_d = I_s · (e^(V / nV_T) - 1)   ·   V_bi ≈ 0.7 V (Si)',
            principle: {
              zh: '在纯硅中掺硼（三价）制造可移动空穴（P 型），掺磷（五价）注入多余电子（N 型）。二者结合形成空间电荷耗尽层：正向偏压压扁势垒导通，反向偏压拉宽势垒截止！',
              en: 'Boron doping creates mobile holes (P-type) and Phosphorus donates electrons (N-type). Their junction forms a 0.7V depletion barrier that conducts under forward bias and blocks under reverse bias.',
            },
            applications: {
              zh: '整流二极管、LED 发光与光伏太阳电池、BJT 晶体管及现代亿万门 CMOS 芯片基石。',
              en: 'Rectifier diodes, LEDs, solar cells, BJTs, and the foundation of every CMOS transistor.',
            },
            keyMetrics: {
              zh: '硅 PN 结正向导通压降 ~0.7V · 碳化硅/LED 势垒 2V–3.3V',
              en: 'Silicon V_f ≈ 0.7V · SiC/LED barrier 2–3.3V',
            },
            relatedLevels: [
              { id: '0-07', label: { zh: '0-07 硅掺杂与 PN 结', en: '0-07 Silicon PN Junction' } },
              { id: '2-16', label: { zh: '2-16 创世 4 管 CMOS', en: '2-16 4-MOSFET CMOS' } },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'em_theory',
    indexLabel: { zh: '一、电磁与电路', en: 'I. EM & Circuits' },
    title: { zh: '一、电磁学与电路理论', en: 'I. Electromagnetism & Circuit Theory' },
    subtitle: { zh: '底层物理与数学基石', en: 'Physical Laws & Mathematical Foundations' },
    accentHex: '#8b5cf6',
    softBgClass: 'bg-[#2e1065]/35',
    borderClass: 'border-[#8b5cf6]/50',
    textClass: 'text-[#c4b5fd]',
    groups: [
      {
        id: 'em_foundations',
        title: { zh: '电磁场与电路核心支柱', en: 'Core Pillars of Fields & Circuits' },
        summary: { zh: '从静电场、时变麦克斯韦方程到集总/分布参数电路', en: 'From electrostatics and Maxwell’s equations to lumped & distributed circuits' },
        items: [
          {
            id: 'static_fields',
            domainId: 'em_theory',
            groupTitle: { zh: '电磁学与电路理论', en: 'EM & Circuit Theory' },
            title: { zh: '静电场与恒定磁场', en: 'Electrostatics & Magnetostatics' },
            subtitle: { zh: '库仑定律 · 高斯定理 · 安培环路定理', en: 'Coulomb · Gauss · Ampère Circuital Law' },
            formula: 'F = k·q₁q₂/r²   ·   ∮E·dA = Q/ε₀   ·   ∮B·dl = μ₀I',
            principle: {
              zh: '静止电荷激发静电场，恒定电流激发恒定磁场。高斯定理揭示电场线起止于电荷，而磁场无单极子（∮B·dA = 0），磁感线永远闭合。',
              en: 'Stationary charges generate electric fields; steady currents generate magnetic fields. Electric flux terminates on charges while magnetic field lines always form closed loops.',
            },
            applications: {
              zh: '高压绝缘设计、静电除尘、电容器储能结构、直流电磁铁与亥姆霍兹线圈。',
              en: 'HV insulation design, electrostatic precipitators, capacitor geometry, DC electromagnets, and Helmholtz coils.',
            },
            keyMetrics: {
              zh: '真空介电常数 ε₀ ≈ 8.85×10⁻¹² F/m · 真空磁导率 μ₀ = 4π×10⁻⁷ H/m',
              en: 'ε₀ ≈ 8.85×10⁻¹² F/m · μ₀ = 4π×10⁻⁷ H/m',
            },
            relatedLevels: [
              { id: '0-03', label: { zh: '0-03 库仑定律与静电场', en: '0-03 Coulomb Field' } },
              { id: '0-05', label: { zh: '0-05 奥斯特效应与电磁铁', en: '0-05 Oersted Solenoid' } },
              { id: '1-11', label: { zh: '1-11 电磁起重机', en: '1-11 Electromagnet' } },
            ],
          },
          {
            id: 'time_varying_em',
            domainId: 'em_theory',
            groupTitle: { zh: '电磁学与电路理论', en: 'EM & Circuit Theory' },
            title: { zh: '时变电磁场', en: 'Time-Varying Electromagnetic Fields' },
            subtitle: { zh: '法拉第电磁感应 · 麦克斯韦方程组', en: 'Faraday Induction · Maxwell’s Equations' },
            formula: 'ε = -N·(dΦ/dt)   ·   ∇×E = -∂B/∂t   ·   ∇×H = J + ∂D/∂t',
            principle: {
              zh: '变化的磁场感应涡旋电场（法拉第定律），变化的电场又以位移电流激发磁场（麦克斯韦补全）。二者相互激发并以光速 c = 1/√(μ₀ε₀) 在空间传播电磁波。',
              en: 'Changing magnetic flux induces EMF (Faraday), while changing electric flux creates displacement current (Maxwell). Together they propagate electromagnetic waves at c = 1/√(μ₀ε₀).',
            },
            applications: {
              zh: '交流发电机、电力变压器、无线充电、雷达天线、5G 射频通信与光纤光学。',
              en: 'AC generators, power transformers, inductive wireless charging, antennas, 5G RF, and photonics.',
            },
            keyMetrics: {
              zh: '真空电磁波速 c ≈ 2.998×10⁸ m/s · 趋肤深度 δ = √(2 / ωμσ)',
              en: 'Speed of light c ≈ 2.998×10⁸ m/s · Skin depth δ = √(2 / ωμσ)',
            },
            relatedLevels: [
              { id: '0-06', label: { zh: '0-06 法拉第交流发电机', en: '0-06 Faraday AC Gen' } },
              { id: '0-08', label: { zh: '0-08 麦克斯韦电磁波 BOSS', en: '0-08 Maxwell Wave Boss' } },
              { id: '2-04', label: { zh: '2-04 RC 一阶暂态', en: '2-04 RC Transient' } },
            ],
          },
          {
            id: 'circuit_magnetic_theory',
            domainId: 'em_theory',
            groupTitle: { zh: '电磁学与电路理论', en: 'EM & Circuit Theory' },
            title: { zh: '电路与磁路理论', en: 'Circuit & Magnetic Circuit Theory' },
            subtitle: { zh: '欧姆/基尔霍夫 · 暂态稳态 · 磁通与磁阻', en: 'Ohm/Kirchhoff · Transients · Flux & Reluctance' },
            formula: 'ΣI = 0 (KCL)  ·  ΣU = 0 (KVL)  ·  Φ = N·I / R_m',
            principle: {
              zh: '当电路尺寸远小于电磁波波长时，可用集总元件（R/L/C）和节点电压法（MNA）精确求解稳态与暂态。磁路欧姆定律将磁动势 NI 与磁阻 R_m 类比于电路分析。',
              en: 'When circuit dimensions are much smaller than wavelength, lumped R/L/C models and Kirchhoff/MNA equations solve both steady-state and RC/RL transients; magnetic circuits obey Φ = NI / R_m.',
            },
            applications: {
              zh: '模拟电路 SPICE/MNA 仿真、滤波器设计、铁芯电感与变压器磁饱和核算。',
              en: 'SPICE/MNA circuit simulation, filter design, and magnetic core saturation analysis.',
            },
            keyMetrics: {
              zh: '时间常数 τ = R·C 或 L/R · 5τ 后进入 99.3% 稳态',
              en: 'Time constant τ = RC or L/R · 99.3% settled at 5τ',
            },
            relatedLevels: [
              { id: '1-06', label: { zh: '1-06 欧姆的法则', en: '1-06 Ohm’s Law' } },
              { id: '2-06', label: { zh: '2-06 基尔霍夫电流定律', en: '2-06 KCL' } },
              { id: '2-07', label: { zh: '2-07 基尔霍夫电压定律', en: '2-07 KVL' } },
            ],
          },
          {
            id: 'transmission_lines',
            domainId: 'em_theory',
            groupTitle: { zh: '电磁学与电路理论', en: 'EM & Circuit Theory' },
            title: { zh: '分布参数与传输线', en: 'Distributed Parameters & Transmission Lines' },
            subtitle: { zh: '阻抗匹配 · 信号完整性 · 射频微波基础', en: 'Impedance Matching · Signal Integrity · RF/Microwave' },
            formula: 'Z₀ = √(L’/C’)   ·   Γ = (Z_L - Z₀)/(Z_L + Z₀)   ·   P_max @ Z_L = Z_S*',
            principle: {
              zh: '高频下导线不再是等势节点，而表现为连续分布的电感 L’ 与电容 C’。只有当负载阻抗等于特性阻抗 Z₀（如 50Ω）时，反射系数 Γ=0，信号无振铃且传输功率最大。',
              en: 'At high frequencies, wires behave as distributed L’ and C’ lines. Matching Z_L = Z₀ drives reflection Γ to zero, eliminating ringing and maximizing power transfer.',
            },
            applications: {
              zh: 'DDR5/PCIe 高速 PCB 差分走线、50Ω 同轴射频馈线、以太网 100Ω 双绞线与特高压长线波过程。',
              en: 'DDR5/PCIe PCB differential pairs, 50Ω coax RF feeds, 100Ω Ethernet, and long HV lines.',
            },
            keyMetrics: {
              zh: '常见标准特性阻抗：射频 50Ω · 视频 75Ω · USB/以太网差分 90Ω–100Ω',
              en: 'Standard Z₀: 50Ω RF · 75Ω Video · 90–100Ω USB/Ethernet differential',
            },
            relatedLevels: [
              { id: '14-01', label: { zh: '14-01 传输线阻抗匹配', en: '14-01 Impedance Matching' } },
              { id: '2-08', label: { zh: '2-08 最大输出功率定理', en: '2-08 Max Power Transfer' } },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'power_grid',
    indexLabel: { zh: '二、电能与电力', en: 'II. Power & Grid' },
    title: { zh: '二、电能形态与电力系统', en: 'II. Electrical Energy & Power Systems' },
    subtitle: { zh: '强电大动脉：发 · 输 · 变 · 配 · 用', en: 'High-Power Artery: Generation to Grid Control' },
    accentHex: '#f59e0b',
    softBgClass: 'bg-[#451a03]/45',
    borderClass: 'border-[#f59e0b]/50',
    textClass: 'text-[#fcd34d]',
    groups: [
      {
        id: 'dc_forms',
        title: { zh: '直流 (DC)', en: 'Direct Current (DC)' },
        summary: { zh: '方向恒定 · 储能与远距输电优势', en: 'Constant polarity · Storage & ultra-long transmission' },
        items: [
          {
            id: 'lv_mv_dc',
            domainId: 'power_grid',
            groupTitle: { zh: '直流 (DC)', en: 'Direct Current (DC)' },
            title: { zh: '低压 / 中压直流', en: 'Low & Medium Voltage DC' },
            subtitle: { zh: '电池储能 · 直流微网 · 数据中心 · 机内供电', en: 'Batteries · DC Microgrids · Data Centers · Board Rails' },
            formula: 'P = U·I   ·   E = ∫U·I dt (Wh)   ·   V_bus ∈ {1.2V, 5V, 48V, 400V, 800V}',
            principle: {
              zh: '电子芯片、锂电池与光伏电池天然工作在直流形态。减少交-直重复转换可显著提升效率，现代 AI 数据中心与电动汽车正全面迈向 48V / 800V 高效直流母线。',
              en: 'Semiconductors, Li-ion batteries, and solar PV operate natively in DC. Skipping redundant AC-DC stages raises efficiency in 48V AI racks and 800V EV architectures.',
            },
            applications: {
              zh: '主板多相 VRM 供电、USB-PD 快充、800V 新能源汽车平台、48V 通信/算力机房。',
              en: 'Motherboard VRMs, USB-PD fast charging, 800V EV drivetrains, and 48V server racks.',
            },
            keyMetrics: {
              zh: '数据中心 HVDC 240V/380V 效率可达 96%–98%',
              en: 'Data-center 240V/380V DC distribution reaches 96%–98% efficiency',
            },
            relatedLevels: [
              { id: '1-04', label: { zh: '1-04 家庭并联供电', en: '1-04 Parallel Distribution' } },
              { id: '14-07', label: { zh: '14-07 数字 PWM 斩波调压', en: '14-07 Digital PWM Buck' } },
            ],
          },
          {
            id: 'hvdc',
            domainId: 'power_grid',
            groupTitle: { zh: '直流 (DC)', en: 'Direct Current (DC)' },
            title: { zh: '高压直流 (HVDC)', en: 'High-Voltage Direct Current (HVDC)' },
            subtitle: { zh: '跨海电缆 · 特高压 / 柔性直流远距输电', en: 'Subsea Cables · UHVDC & VSC-HVDC Long-Haul' },
            formula: 'I = P / U   ·   P_loss = I²·R_line = (P / U)²·R_line',
            principle: {
              zh: '输送相同功率 P 时，将电压提高 N 倍，线路电流降至 1/N，线损骤降至 1/N²！且直流输电无交流充电电容电流与集肤效应，是跨海电缆与上千公里“西电东送”的首选。',
              en: 'Raising voltage N× cuts current to 1/N and resistive line loss to 1/N². Without AC capacitive charging current or skin effect, HVDC excels for subsea and 1,000+ km corridors.',
            },
            applications: {
              zh: '±800kV / ±1100kV 特高压直流干线、海上风电柔直并网、异步电网互联。',
              en: '±800kV/±1100kV UHVDC corridors, offshore wind VSC-HVDC links, asynchronous grid ties.',
            },
            keyMetrics: {
              zh: '±1100kV 线路单回输电能力可达 12 GW，3000 公里线损 < 7%',
              en: '±1100kV bipolar lines carry up to 12 GW with <7% loss over 3,000 km',
            },
            relatedLevels: [
              { id: '14-02', label: { zh: '14-02 高压直流输电减损', en: '14-02 HVDC Line Loss' } },
            ],
          },
        ],
      },
      {
        id: 'ac_forms',
        title: { zh: '交流 (AC)', en: 'Alternating Current (AC)' },
        summary: { zh: '易于变压 · 旋转磁场天然基础', en: 'Easy voltage step-up/down · Native rotating magnetic fields' },
        items: [
          {
            id: 'single_phase_ac',
            domainId: 'power_grid',
            groupTitle: { zh: '交流 (AC)', en: 'Alternating Current (AC)' },
            title: { zh: '单相交流', en: 'Single-Phase AC' },
            subtitle: { zh: '民用照明与家电 (220V/110V, 50/60Hz)', en: 'Residential Power (220V/110V, 50/60Hz)' },
            formula: 'u(t) = √2·U_rms·sin(2πft)   ·   P = U·I·cosφ',
            principle: {
              zh: '由火线（L）与零线（N）构成，电压按正弦规律周期交变，天然适配电磁变压器升降压，并配有保护地线（PE）与漏电断路器保障人身安全。',
              en: 'Carried via Live (L) and Neutral (N) conductors with sinusoidal voltage for effortless transformer scaling, paired with Protective Earth (PE) and RCD breakers.',
            },
            applications: {
              zh: '家庭插座、照明、空调、开关电源前端整流输入。',
              en: 'Home outlets, lighting, appliances, and switch-mode power supply front-ends.',
            },
            keyMetrics: {
              zh: '中国/欧洲 220–230V 50Hz（峰值 ~311V）· 北美/日本 100–120V 60Hz',
              en: '220–230V 50Hz (~311V peak) in CN/EU · 100–120V 60Hz in US/JP',
            },
            relatedLevels: [
              { id: '14-03', label: { zh: '14-03 整流与电容滤波电源', en: '14-03 Rectifier & Filter' } },
            ],
          },
          {
            id: 'three_phase_ac',
            domainId: 'power_grid',
            groupTitle: { zh: '交流 (AC)', en: 'Alternating Current (AC)' },
            title: { zh: '三相交流', en: 'Three-Phase AC' },
            subtitle: { zh: '工业动力 · 电网主干（功率恒定 · 旋转磁场）', en: 'Industrial Power & Grid Backbone (Constant Power & Rotating Field)' },
            formula: 'U_line = √3·U_phase   ·   P_3φ = √3·U_L·I_L·cosφ (恒定无脉动)',
            principle: {
              zh: '三路幅值相等、相位互差 120° 的正弦电源组合，瞬时总功率恒定不变（电机转矩平顺无抖动），且用更少导线即可直接产生圆形旋转磁场。',
              en: 'Three sinusoids spaced 120° apart deliver constant instantaneous total power with zero torque ripple and directly establish a smooth rotating magnetic field.',
            },
            applications: {
              zh: '国家级交流输电骨干网、工厂 380V/400V 动力母线、大型水火核发电机与感应电机。',
              en: 'National AC transmission grids, 380V/400V factory buses, large generators, and industrial motors.',
            },
            keyMetrics: {
              zh: '线电压 380V = √3 × 相电压 220V · 对称负载中性线电流为 0',
              en: '380V line-to-line = √3 × 220V phase · Balanced neutral current = 0',
            },
            relatedLevels: [
              { id: '14-06', label: { zh: '14-06 三相 6 步电子换向', en: '14-06 3-Phase Commutation' } },
            ],
          },
        ],
      },
      {
        id: 'grid_core',
        title: { zh: '电力网络核心环节', en: 'Power Grid Core Stages' },
        summary: { zh: '发 · 变 · 输配储 · 用与控', en: 'Generation · Transformation · Transmission/Storage · Grid Control' },
        items: [
          {
            id: 'generation',
            domainId: 'power_grid',
            groupTitle: { zh: '电力网络核心环节', en: 'Power Grid Core Stages' },
            title: { zh: '发电环节', en: 'Power Generation' },
            subtitle: { zh: '交流（火/水/核/风）· 原生直流（光伏/燃料电池）', en: 'AC Turbines (Thermal/Hydro/Nuclear/Wind) · Native DC (PV/Fuel Cell)' },
            formula: 'f = (n · p) / 60   ·   η_total = P_elec / P_primary',
            principle: {
              zh: '一次能源通过汽轮机/水轮机/风轮驱动同步或双馈发电机产生交流电，而光伏电池（光电效应）与燃料电池（电化学）直接输出直流电，经逆变器并网。',
              en: 'Turbines drive AC generators synchronized to grid frequency, whereas PV panels and fuel cells generate native DC tied to the grid via inverters.',
            },
            applications: {
              zh: '大型水电站、核电机组、陆上/海上风电场、分布式屋顶光伏与氢燃料电站。',
              en: 'Hydro/nuclear plants, offshore wind farms, rooftop solar PV, and hydrogen fuel cells.',
            },
            keyMetrics: {
              zh: '电网同步频率严格控制在 50.00 ± 0.05 Hz 以维持系统惯量平衡',
              en: 'Grid frequency tightly held within 50.00 ± 0.05 Hz via rotational inertia',
            },
            relatedLevels: [
              { id: '14-08', label: { zh: '14-08 微电网风光储调度', en: '14-08 Smart Microgrid Dispatch' } },
            ],
          },
          {
            id: 'substation_primary',
            domainId: 'power_grid',
            groupTitle: { zh: '电力网络核心环节', en: 'Power Grid Core Stages' },
            title: { zh: '变电与一次装备', en: 'Substations & Primary Equipment' },
            subtitle: { zh: '电力变压器 · 互感器 CT/PT · 高压断路器', en: 'Power Transformers · CT/PT Sensors · HV Circuit Breakers' },
            formula: 'U₁ / U₂ = N₁ / N₂ = I₂ / I₁',
            principle: {
              zh: '升压变压器将发电机出口电压抬升至数百千伏减少线损，到达负荷中心再逐级降压；CT/PT 将高压大电流按比例隔离变换给保护仪表；断路器可在毫秒级熄弧切断短路电流。',
              en: 'Transformers step voltage up for transmission and down for distribution; CTs/PTs safely scale current/voltage for metering; HV breakers extinguish fault arcs in milliseconds.',
            },
            applications: {
              zh: 'GIS 气体绝缘变电站、SF₆/真空高压断路器、智能配电台区。',
              en: 'GIS substations, SF₆/vacuum HV breakers, and smart distribution transformers.',
            },
            keyMetrics: {
              zh: '大型电力变压器满载效率可达 99.5% 以上，故障开断时间 < 40 ms',
              en: 'Utility power transformers exceed 99.5% efficiency; breaker clearing < 40 ms',
            },
            relatedLevels: [
              { id: '1-02', label: { zh: '1-02 危险的捷径(短路保护)', en: '1-02 Short-Circuit Safety' } },
              { id: '14-04', label: { zh: '14-04 强弱电隔离继电器', en: '14-04 Galvanic Isolation' } },
            ],
          },
          {
            id: 'transmission_storage',
            domainId: 'power_grid',
            groupTitle: { zh: '电力网络核心环节', en: 'Power Grid Core Stages' },
            title: { zh: '输配电与储能', en: 'Transmission, Distribution & Energy Storage' },
            subtitle: { zh: '特高压电网 · 继电保护 · 抽蓄与电化学储能', en: 'UHV Grid · Protective Relaying · Pumped Hydro & BESS' },
            formula: 'P_gen + P_discharge = P_load + P_charge + P_loss',
            principle: {
              zh: '电网发用电必须瞬时平衡。继电保护在故障瞬间选择性切除病枝防止全网瓦解；抽水蓄能与锂电/液流储能平抑新能源间歇波动，实现削峰填谷。',
              en: 'Power generation and load must balance instantaneously. Protective relays isolate faults selectively, while pumped hydro and battery storage smooth renewable intermittency.',
            },
            applications: {
              zh: '区域联网特高压主网、变电站差动保护、电网侧集装箱磷酸铁锂储能站。',
              en: 'Regional UHV backbones, differential relay protection, and utility-scale LFP battery parks.',
            },
            keyMetrics: {
              zh: '抽水蓄能往返效率 ~75–80% · 锂电储能往返效率 ~88–92%',
              en: 'Pumped hydro ~75–80% round-trip · Li-ion BESS ~88–92% round-trip',
            },
            relatedLevels: [
              { id: '14-02', label: { zh: '14-02 高压直流输电减损', en: '14-02 HVDC Line Loss' } },
              { id: '14-08', label: { zh: '14-08 微电网风光储调度', en: '14-08 Smart Microgrid Dispatch' } },
            ],
          },
          {
            id: 'load_grid_control',
            domainId: 'power_grid',
            groupTitle: { zh: '电力网络核心环节', en: 'Power Grid Core Stages' },
            title: { zh: '用电与电网控制', en: 'Loads & Smart Grid Control' },
            subtitle: { zh: '工业负荷 · 无功补偿 · 谐波治理 · 微网调度', en: 'Industrial Loads · Reactive Compensation · Harmonics · Microgrids' },
            formula: 'S = √(P² + Q²)   ·   PF = P / S = cosφ',
            principle: {
              zh: '感性负荷（电机/变压器）吸收无功功率 Q 降低功率因数，需通过电容器组/SVG 就地补偿；有源滤波器（APF）治理非线性电力电子谐波；微网控制器协调源网荷储自主运行。',
              en: 'Inductive loads draw reactive power Q, corrected via capacitor banks/SVGs; active filters suppress switching harmonics; microgrid controllers coordinate local generation, storage, and loads.',
            },
            applications: {
              zh: 'SVG 静止无功发生器、虚拟电厂（VPP）、零碳园区微电网能量管理系统（EMS）。',
              en: 'Static VAR Generators (SVG), Virtual Power Plants (VPP), and campus microgrid EMS.',
            },
            keyMetrics: {
              zh: '工业考核功率因数通常要求 cosφ ≥ 0.90–0.95',
              en: 'Industrial power factor typically regulated to PF ≥ 0.90–0.95',
            },
            relatedLevels: [
              { id: '14-08', label: { zh: '14-08 微电网风光储调度', en: '14-08 Smart Microgrid Dispatch' } },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'motors_drives',
    indexLabel: { zh: '三、电机与驱动', en: 'III. Motors & Drives' },
    title: { zh: '三、电机与电磁驱动', en: 'III. Electric Machines & Electromagnetic Drives' },
    subtitle: { zh: '机 - 电能量转换核心', en: 'Electromechanical Energy Conversion Core' },
    accentHex: '#10b981',
    softBgClass: 'bg-[#064e3b]/40',
    borderClass: 'border-[#10b981]/50',
    textClass: 'text-[#6ee7b7]',
    groups: [
      {
        id: 'generators',
        title: { zh: '发电机 (机械能 → 电能)', en: 'Generators (Mechanical → Electrical)' },
        summary: { zh: '原动机驱动转子切割磁感线', en: 'Prime mover rotates rotor through magnetic flux' },
        items: [
          {
            id: 'ac_generator',
            domainId: 'motors_drives',
            groupTitle: { zh: '发电机', en: 'Generators' },
            title: { zh: '交流发电机', en: 'AC Generators' },
            subtitle: { zh: '同步发电机（火/水/核）· 双馈异步（风电）', en: 'Synchronous (Thermal/Hydro/Nuclear) · DFIG (Wind)' },
            formula: 'E = 4.44 · f · N · Φ_m · k_w',
            principle: {
              zh: '励磁转子旋转时，定子三相绕组切割交变磁通感应出对称三相电动势。同步机转速严格锁定电网频率；风电双馈异步机（DFIG）则通过转子变频励磁实现变速恒频发电。',
              en: 'A magnetized spinning rotor induces balanced 3-phase EMF in stator windings. Synchronous machines lock to grid frequency, while wind DFIGs vary speed at constant output frequency.',
            },
            applications: {
              zh: '百万千瓦级火电/核电汽轮发电机、三峡大型水轮发电机、双馈风电机组。',
              en: 'GW-class steam/nuclear turbogenerators, hydro turbines, and DFIG wind turbines.',
            },
            keyMetrics: {
              zh: '2 极 50Hz 同步转速 3000 RPM · 4 极 1500 RPM',
              en: '50Hz synchronous speed: 3000 RPM (2-pole) · 1500 RPM (4-pole)',
            },
            relatedLevels: [
              { id: '14-03', label: { zh: '14-03 交流整流与滤波', en: '14-03 AC Rectification' } },
            ],
          },
          {
            id: 'dc_generator',
            domainId: 'motors_drives',
            groupTitle: { zh: '发电机', en: 'Generators' },
            title: { zh: '直流发电机', en: 'DC Generators' },
            subtitle: { zh: '他励 / 并励 / 串励 / 复励（多被交流+整流取代）', en: 'Separately/Shunt/Series/Compound Excited (Now Mostly AC+Rectifier)' },
            formula: 'E_a = K_e · Φ · n',
            principle: {
              zh: '电枢绕组内部感应的仍是交流电，通过机械换向器与电刷将输出整流为单向直流。现代汽车与工业电源已普遍改用无刷交流发电机 + 半导体二极管整流桥以消除电刷磨损。',
              en: 'Armature windings induce internal AC rectified mechanically by commutator & brushes; modern alternators pair brushless AC stators with diode rectifiers for reliability.',
            },
            applications: {
              zh: '历史直流牵引电站、实验室测速发电机；现今车载普遍升级为“交流发电机 + 整流桥”。',
              en: 'Legacy traction sets & tachogenerators; superseded in cars by AC alternators + rectifiers.',
            },
            keyMetrics: {
              zh: '机械换向受限电压电流，寿命低于固态整流桥',
              en: 'Brush wear limits maintenance interval compared to solid-state rectification',
            },
            relatedLevels: [
              { id: '14-03', label: { zh: '14-03 整流与电容滤波', en: '14-03 Rectifier Bridge' } },
            ],
          },
        ],
      },
      {
        id: 'motors',
        title: { zh: '电动机 (电能 → 机械能)', en: 'Motors (Electrical → Mechanical)' },
        summary: { zh: '通电导体在磁场中受安培力 / 磁阻转矩', en: 'Lorentz force & reluctance torque drive mechanical shaft' },
        items: [
          {
            id: 'brushed_dc_motor',
            domainId: 'motors_drives',
            groupTitle: { zh: '电动机', en: 'Motors' },
            title: { zh: '直流有刷电机', en: 'Brushed DC Motor' },
            subtitle: { zh: '碳刷机械换向 · 成本低但易磨损', en: 'Mechanical Commutation · Low Cost, Brush Wear' },
            formula: 'T = K_t · I_a   ·   U = E_a + I_a·R_a',
            principle: {
              zh: '通直流电即可在永磁或励磁磁场中受洛伦兹力旋转，改变电源极性即可正反转（常用 H 桥驱动），调压或 PWM 占空比即可线性调速，结构最简单。',
              en: 'Direct current produces torque proportional to current; flipping polarity via an H-bridge reverses direction, and PWM duty cycle controls speed linearly.',
            },
            applications: {
              zh: '玩具、电动牙刷、汽车雨刷/车窗升降器、低成本电动工具。',
              en: 'Toys, toothbrushes, car window lifts/wipers, and entry-level power tools.',
            },
            keyMetrics: {
              zh: '起动转矩大、无需复杂控制器，但碳刷易产生火花与电磁干扰',
              en: 'High starting torque and simple drive, limited by brush arcing & wear',
            },
            relatedLevels: [
              { id: '14-05', label: { zh: '14-05 H 桥正反转与防直通', en: '14-05 H-Bridge Interlock' } },
              { id: '14-07', label: { zh: '14-07 数字 PWM 斩波调速', en: '14-07 PWM Speed Drive' } },
            ],
          },
          {
            id: 'ac_induction_motor',
            domainId: 'motors_drives',
            groupTitle: { zh: '电动机', en: 'Motors' },
            title: { zh: '交流异步电机 (感应电机)', en: 'AC Induction (Asynchronous) Motor' },
            subtitle: { zh: '鼠笼 / 绕线式 · 工业绝对主力 · 坚固高可靠', en: 'Squirrel-Cage / Wound Rotor · Industrial Workhorse' },
            formula: 's = (n_s - n) / n_s   ·   n_s = 60f / p',
            principle: {
              zh: '尼古拉·特斯拉的伟大发明！三相定子旋转磁场切割闭合鼠笼转子导条，电磁感应出转子电流并产生拖曳转矩；转子转速永远略低于同步速（存在转差率 s）。',
              en: 'Tesla’s landmark invention: stator rotating field induces current in a brushless squirrel-cage rotor, producing torque at a small slip s below synchronous speed.',
            },
            applications: {
              zh: '工厂风机、水泵、压缩机、传送带、高铁牵引与部分电动汽车辅驱电机。',
              en: 'Industrial fans, pumps, compressors, conveyors, high-speed rail, and EV traction.',
            },
            keyMetrics: {
              zh: '消耗全球近半工业用电，无永磁体、耐高温、免维护寿命超 20 年',
              en: 'No rare-earth magnets, rugged 20+ year lifespan, powers ~45% of global electricity',
            },
            relatedLevels: [
              { id: '14-06', label: { zh: '14-06 三相旋转磁场换向', en: '14-06 3-Phase Rotating Field' } },
            ],
          },
          {
            id: 'pmsm_bldc',
            domainId: 'motors_drives',
            groupTitle: { zh: '电动机', en: 'Motors' },
            title: { zh: '永磁同步 (PMSM) 与无刷直流 (BLDC)', en: 'PMSM & Brushless DC (BLDC)' },
            subtitle: { zh: '同源结构 · FOC 正弦 vs 六步方波 · 电车 / 航模主力', en: 'Shared Hardware · Sinusoidal FOC vs 6-Step · EV & Drone Leader' },
            formula: 'T = 1.5·p·[ψ_f·i_q + (L_d - L_q)·i_d·i_q]',
            principle: {
              zh: '定子通电、转子贴永磁体，彻底抛弃机械电刷，改由电子逆变桥按转子位置换向！方波六步换向即为 BLDC（控制简洁），结合 Clarke/Park 坐标变换的正弦磁场定向控制（FOC）即为 PMSM，效率与静音性登峰造极。',
              en: 'Permanent-magnet rotors replace brushes with electronic 3-phase commutation: 6-step trapezoidal drive gives BLDC, while sinusoidal Field-Oriented Control (FOC) unlocks peak PMSM efficiency.',
            },
            applications: {
              zh: '新能源汽车主驱电机、无人机多旋翼、变频空调压缩机、扫地机与高速吹风机。',
              en: 'EV traction drives, drones, inverter AC compressors, robotics, and high-RPM fans.',
            },
            keyMetrics: {
              zh: '峰值效率可达 96%–97%，功率密度远超异步电机',
              en: 'Peak efficiency up to 96%–97% with top-tier torque-to-weight density',
            },
            relatedLevels: [
              { id: '14-06', label: { zh: '14-06 三相无刷 6 步换向器', en: '14-06 BLDC 3-Phase Sequencer' } },
            ],
          },
          {
            id: 'special_precision_motors',
            domainId: 'motors_drives',
            groupTitle: { zh: '电动机', en: 'Motors' },
            title: { zh: '特种与精密控制电机', en: 'Special & Precision Control Motors' },
            subtitle: { zh: '步进 · 伺服 · 直线电机（磁悬浮 / 精密平台）', en: 'Stepper · Servo · Linear Motors (Maglev / Lithography)' },
            formula: 'θ_step = 360° / (N_phases · N_teeth)   ·   u = K_p·e + K_i∫e + K_d·ė',
            principle: {
              zh: '步进电机按脉冲节拍开环精确定位；伺服系统在电机尾部加装高分辨率编码器形成电流/速度/位置三闭环 PID 控制；直线电机将定子展平，直接输出无丝杠背隙的纳米级直线推力。',
              en: 'Steppers index cleanly per pulse; servos close current/velocity/position PID loops via encoders; linear motors unroll the stator for zero-backlash nanometer motion.',
            },
            applications: {
              zh: '3D 打印机（步进）、工业机械臂与 CNC（伺服）、光刻机工件台与磁悬浮列车（直线）。',
              en: '3D printers (steppers), robot arms & CNC (servos), wafer stages & maglev (linear).',
            },
            keyMetrics: {
              zh: '精密伺服编码器分辨率可达 23-bit（单圈 838 万脉冲）',
              en: 'Modern servo encoders reach 23-bit resolution (8.38M counts/rev)',
            },
            relatedLevels: [
              { id: '12-05', label: { zh: '12-05 四拍步进器逻辑', en: '12-05 4-Phase Stepper' } },
              { id: '14-06', label: { zh: '14-06 三相步进换向序列', en: '14-06 3-Phase Sequencer' } },
            ],
          },
        ],
      },
      {
        id: 'actuators',
        title: { zh: '电磁执行器', en: 'Electromagnetic Actuators' },
        summary: { zh: '以电磁吸力实现精准开关、夹持与阀门驱动', en: 'Direct electromagnetic force for switching & actuation' },
        items: [
          {
            id: 'em_actuators',
            domainId: 'motors_drives',
            groupTitle: { zh: '电磁执行器', en: 'Electromagnetic Actuators' },
            title: { zh: '继电器 · 接触器 · 电磁阀 · 电磁铁', en: 'Relays, Contactors, Solenoid Valves & Electromagnets' },
            subtitle: { zh: '弱电指令到机械动作与强电通断的经典执行机构', en: 'Classic electromechanical switching and linear actuation' },
            formula: 'F_mag = (B² · A) / (2μ₀)   ·   Φ ∝ N·I',
            principle: {
              zh: '线圈通电产生电磁吸力拉动衔铁：继电器实现小电流控大电流与物理电气隔离；接触器加装灭弧罩用于工业三相大功率频繁启停；电磁阀直接驱动流体管路通断。',
              en: 'Energized coils pull ferromagnetic armatures: relays provide galvanic switching, contactors handle high-current 3-phase loads with arc chutes, and solenoids gate fluid valves.',
            },
            applications: {
              zh: '汽车配电盒、工业 PLC 控制柜、洗衣机/燃气电磁阀、起重电磁铁与电报中继站。',
              en: 'Automotive fuse boxes, PLC panels, solenoid valves, lifting magnets, and telegraph repeaters.',
            },
            keyMetrics: {
              zh: '典型继电器机械寿命 10⁶–10⁷ 次，动作响应 5–15 ms',
              en: 'Mechanical endurance 10⁶–10⁷ cycles, actuation time 5–15 ms',
            },
            relatedLevels: [
              { id: '1-11', label: { zh: '1-11 电磁起重机', en: '1-11 Electromagnet' } },
              { id: '1-12', label: { zh: '1-12 远程高压控制', en: '1-12 Relay Control' } },
              { id: '10-01', label: { zh: '10-01 跨洲电报中继站', en: '10-01 Relay Repeater' } },
              { id: '14-04', label: { zh: '14-04 强弱电隔离驱动', en: '14-04 Isolated Relay Driver' } },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'semiconductors',
    indexLabel: { zh: '四、电子与半导体', en: 'IV. Electronics & IC' },
    title: { zh: '四、电子器件与半导体技术', en: 'IV. Electronic Devices & Semiconductor Tech' },
    subtitle: { zh: '电能变换与信息处理', en: 'Power Conversion & Information Processing' },
    accentHex: '#0ea5e9',
    softBgClass: 'bg-[#082f49]/45',
    borderClass: 'border-[#0ea5e9]/50',
    textClass: 'text-[#7dd3fc]',
    groups: [
      {
        id: 'power_electronics',
        title: { zh: '1. 电力电子与电能变换', en: '1. Power Electronics & Conversion' },
        summary: { zh: '强电控制核心 —— 电能的“搬运工与变形器”', en: 'High-power switching devices & converter topologies' },
        items: [
          {
            id: 'uncontrolled_semi',
            domainId: 'semiconductors',
            groupTitle: { zh: '电力电子与电能变换', en: 'Power Electronics' },
            title: { zh: '不可控与半控器件', en: 'Uncontrolled & Semi-Controlled Devices' },
            subtitle: { zh: '功率二极管 · 晶闸管 / 可控硅 (SCR)', en: 'Power Diodes · Thyristors / SCR' },
            formula: 'I_D = I_S·(e^(V_D / nV_T) - 1)   ·   V_out(SCR) ∝ (1 + cosα)/2',
            principle: {
              zh: '功率二极管仅凭外加电压极性自然导通或截断（不可控），构成单相/三相整流桥；晶闸管（SCR）可用门极触发角 α 控制开通时刻，但需电流过零才能关断（半控），至今仍是特高压直流换流阀的巨无霸主力。',
              en: 'Power diodes conduct strictly by polarity; SCRs add gate phase-angle triggering (α) while turning off at current zero-crossing, powering multi-GW HVDC converter valves.',
            },
            applications: {
              zh: '工业整流桥、特高压直流换流站、大功率调光/软启动器。',
              en: 'Industrial rectifiers, UHVDC converter stations, dimmers, and motor soft-starters.',
            },
            keyMetrics: {
              zh: '单片 6 英寸晶闸管耐压可达 8.5 kV、通态电流超 5000 A',
              en: 'Single 6-inch SCR wafers block 8.5 kV and carry >5,000 A',
            },
            relatedLevels: [
              { id: '2-05', label: { zh: '2-05 单向电流阀(二极管)', en: '2-05 Diode Valve' } },
              { id: '14-03', label: { zh: '14-03 交流整流与电容滤波', en: '14-03 Rectifier & Filter' } },
            ],
          },
          {
            id: 'fully_controlled_power',
            domainId: 'semiconductors',
            groupTitle: { zh: '电力电子与电能变换', en: 'Power Electronics' },
            title: { zh: '全控型功率器件', en: 'Fully Controlled Power Devices' },
            subtitle: { zh: 'MOSFET（高频低压）· IGBT（中高压大电流）· GTO', en: 'MOSFET (High-Freq) · IGBT (High-Power) · GTO' },
            formula: 'P_cond = I²·R_DS(on)   ·   P_sw = 0.5·V·I·(t_r + t_f)·f_sw',
            principle: {
              zh: '门极信号既能精准开通也能随时强行关断！MOSFET 开关频率高达数百 kHz，适合低压高频开关电源；IGBT 融合了 MOSFET 的电压驱动与 BJT 的低饱和压降，统治 600V–6500V 中高压工业变频与高铁牵引。',
              en: 'Gate voltage controls both turn-on and turn-off: MOSFETs switch at 100s of kHz for low-voltage converters, while IGBTs combine MOS gates with bipolar low-loss conduction for 600V–6500V traction.',
            },
            applications: {
              zh: '电脑电源、工业变频器、光伏逆变器、新能源汽车逆变桥与高铁牵引变流器。',
              en: 'PC PSUs, VFDs, solar inverters, EV traction inverters, and rail converters.',
            },
            keyMetrics: {
              zh: 'Si MOSFET: 20V–650V / 100kHz+ · IGBT: 600V–6.5kV / 2–20kHz',
              en: 'Si MOSFET: 20–650V @ 100kHz+ · IGBT: 600V–6.5kV @ 2–20kHz',
            },
            relatedLevels: [
              { id: '2-15', label: { zh: '2-15 硅基开关(CMOS非门)', en: '2-15 CMOS MOSFET' } },
              { id: '14-05', label: { zh: '14-05 H 桥全控防直通逻辑', en: '14-05 H-Bridge Control' } },
            ],
          },
          {
            id: 'wide_bandgap',
            domainId: 'semiconductors',
            groupTitle: { zh: '电力电子与电能变换', en: 'Power Electronics' },
            title: { zh: '第三代宽禁带半导体', en: '3rd-Gen Wide-Bandgap Semiconductors' },
            subtitle: { zh: '碳化硅 (SiC) · 氮化镓 (GaN)', en: 'Silicon Carbide (SiC) · Gallium Nitride (GaN)' },
            formula: 'E_g: Si (1.12 eV)  <  SiC (3.26 eV)  <  GaN (3.4 eV)',
            principle: {
              zh: '禁带宽度达到硅的 3 倍，临界击穿场强高出近 10 倍！SiC MOSFET 在 800V–1700V 高压下兼具极低导通电阻与耐高温特性（提升电车续航 5–10%）；GaN HEMT 开关频率突破 MHz，让百瓦快充头缩小至口红大小。',
              en: '3× wider bandgaps yield ~10× higher breakdown fields: SiC excels at 800V–1700V EV/solar inverters, while MHz-speed GaN HEMTs shrink 100W+ chargers to pocket size.',
            },
            applications: {
              zh: '800V 电车 SiC 主驱逆变器、超充桩、GaN 百瓦氮化镓快充、AI 服务器钛金电源。',
              en: '800V EV SiC inverters, DC fast chargers, compact GaN adapters, and titanium AI server PSUs.',
            },
            keyMetrics: {
              zh: 'SiC 结温可达 175–200°C · GaN 开关速度可达 Si MOSFET 的 5–10 倍',
              en: 'SiC Tj up to 175–200°C · GaN switches 5–10× faster than silicon',
            },
            relatedLevels: [
              { id: '2-16', label: { zh: '2-16 创世 CMOS NAND', en: '2-16 CMOS Silicon Leap' } },
              { id: '14-07', label: { zh: '14-07 高频 PWM 斩波调压', en: '14-07 High-Freq PWM' } },
            ],
          },
          {
            id: 'power_topologies',
            domainId: 'semiconductors',
            groupTitle: { zh: '电力电子与电能变换', en: 'Power Electronics' },
            title: { zh: '电能变换拓扑 (电路级)', en: 'Power Conversion Topologies' },
            subtitle: { zh: '整流 (AC→DC) · 逆变 (DC→AC) · 斩波 (DC→DC) · 交-交', en: 'Rectifier · Inverter · DC-DC Chopper · AC-AC' },
            formula: 'Buck: V_out = D·V_in   ·   Boost: V_out = V_in / (1 - D)',
            principle: {
              zh: '四大电能变形术：整流器将交流变直流；逆变器通过 SPWM/SVPWM 将直流变可控频率交流；DC-DC 斩波器靠开关占空比 D 实现高效升降压；工业变频器本质多为“整流 + 直流母线 + 逆变”的交-直-交架构。',
              en: 'Four canonical conversions: AC→DC rectification, DC→AC inversion (SPWM/SVPWM), DC→DC Buck/Boost chopping via duty cycle D, and AC-DC-AC variable-frequency drives.',
            },
            applications: {
              zh: '手机快充、CPU 多相降压 Buck、光伏并网逆变器、空调/电梯交-直-交变频器。',
              en: 'Fast chargers, CPU Buck VRMs, solar grid inverters, and AC-DC-AC motor VFDs.',
            },
            keyMetrics: {
              zh: '同步整流 Buck 转换效率可达 95%+，远胜线性稳压器 LDO',
              en: 'Synchronous Buck converters reach 95%+ efficiency vs dissipative linear regulators',
            },
            relatedLevels: [
              { id: '14-03', label: { zh: '14-03 整流与滤波拓扑', en: '14-03 Rectifier Topology' } },
              { id: '14-07', label: { zh: '14-07 数字 PWM 斩波器', en: '14-07 PWM Chopper' } },
            ],
          },
        ],
      },
      {
        id: 'isolation_gate_drive',
        title: { zh: '2. 强弱电隔离与驱动', en: '2. Galvanic Isolation & Gate Drivers' },
        summary: { zh: '安全与控制桥梁 —— 保护脆弱 3.3V 大脑免受千伏浪涌击穿', en: 'Safety bridge between 3.3V logic and kV power stages' },
        items: [
          {
            id: 'isolation_drivers',
            domainId: 'semiconductors',
            groupTitle: { zh: '强弱电隔离与驱动', en: 'Isolation & Gate Drivers' },
            title: { zh: '隔离与门极驱动器件', en: 'Optocouplers, Digital Isolators & Gate Drivers' },
            subtitle: { zh: '光耦 · 磁/容数字隔离器 · 隔离门极驱动芯片', en: 'Optocouplers · Capacitive/Magnetic Isolators · Isolated Gate Drivers' },
            formula: 'I_gate = C_iss · (dV_GS / dt)   ·   CMTI > 100 kV/μs',
            principle: {
              zh: 'MCU 输出只有 3.3V/5mA，既扛不住强电侧数百伏共模瞬变，也无法瞬间充放 IGBT/SiC 门极电容。光耦、片上微变压器/电容隔离器切断地环路，隔离驱动芯片则提供数安培瞬间栅极驱动电流与退饱和短路保护。',
              en: 'Microcontrollers output 3.3V/mA and cannot survive HV transients or charge large gate capacitance directly. Opto/digital isolators break ground loops while isolated gate drivers deliver multi-amp switching pulses with DESAT protection.',
            },
            applications: {
              zh: '电车 BMS 与主驱高压隔离、医疗设备安全隔离、工业 PLC I/O 模块、开关电源反馈环。',
              en: 'EV BMS/inverter isolation, medical safety barriers, PLC I/O, and SMPS feedback loops.',
            },
            keyMetrics: {
              zh: '增强型绝缘耐压 V_ISO ≥ 5 kVrms · 共模瞬态抗扰度 CMTI ≥ 100–200 kV/μs',
              en: 'Reinforced isolation ≥ 5 kVrms · CMTI ≥ 100–200 kV/μs',
            },
            relatedLevels: [
              { id: '14-04', label: { zh: '14-04 强弱电隔离驱动级', en: '14-04 Galvanic Isolation Stage' } },
              { id: '14-05', label: { zh: '14-05 H 桥死区防直通', en: '14-05 H-Bridge Interlock' } },
            ],
          },
        ],
      },
      {
        id: 'info_electronics',
        title: { zh: '3. 信息电子器件', en: '3. Information Electronics & ICs' },
        summary: { zh: '弱电控制大脑 —— 信号的“感知、处理与传输”', en: 'Sensing, computation, mixed-signal & RF communications' },
        items: [
          {
            id: 'passive_components',
            domainId: 'semiconductors',
            groupTitle: { zh: '信息电子器件', en: 'Information Electronics' },
            title: { zh: '无源 / 被动器件', en: 'Passive Components' },
            subtitle: { zh: '电阻 (R) · 电容 (C) · 电感 (L) · 晶振 · 滤波器', en: 'Resistors · Capacitors · Inductors · Crystals · Filters' },
            formula: 'X_C = 1/(2πfC)   ·   X_L = 2πfL   ·   f_0 = 1/(2π√(LC))',
            principle: {
              zh: '无需外部供电即可对电信号限流、分压、储能、选频与提供时钟基准。石英晶振利用压电效应提供百万分之几（ppm）级稳定时钟，是所有数字 CPU 心跳的源泉。',
              en: 'Passive elements limit current, store energy, filter bands, and provide ppm-accurate crystal clock references that beat the heartbeat of every digital processor.',
            },
            applications: {
              zh: '主板退耦电容阵、LC 谐振滤波、32.768kHz 实时时钟晶振、EMI 共模电感。',
              en: 'PCB decoupling caps, LC filters, 32.768kHz RTC crystals, and EMI common-mode chokes.',
            },
            keyMetrics: {
              zh: '一部现代智能手机主板上集成超过 1,000 颗 0201/01005 贴片 MLCC 电容',
              en: 'A modern smartphone packs 1,000+ microscopic MLCC capacitors',
            },
            relatedLevels: [
              { id: '2-01', label: { zh: '2-01 滑变分压电路', en: '2-01 Voltage Divider' } },
              { id: '2-04', label: { zh: '2-04 RC 暂态滤波', en: '2-04 RC Filter' } },
              { id: '10-03', label: { zh: '10-03 时钟振荡器', en: '10-03 Clock Oscillator' } },
            ],
          },
          {
            id: 'discrete_opto',
            domainId: 'semiconductors',
            groupTitle: { zh: '信息电子器件', en: 'Information Electronics' },
            title: { zh: '分立有源与光电子', en: 'Discrete Active & Optoelectronics' },
            subtitle: { zh: '晶体管 (BJT / FET) · 光电子（光电管 / LED / 激光）', en: 'Transistors (BJT/FET) · Optoelectronics (LED / Photodiode / Laser)' },
            formula: 'I_C = β·I_B (BJT)   ·   E_photon = h·ν = h·c / λ',
            principle: {
              zh: '晶体管用微弱基极/栅极信号控制大电流，实现信号放大与纳秒级电子开关；光电子器件架起电子与光子的桥梁：LED/激光器电致发光，光电二极管将光脉冲还原为高速电流信号。',
              en: 'Transistors amplify analog signals and switch digitally in nanoseconds; LEDs/lasers convert electrons to photons while photodiodes recover optical pulses back into current.',
            },
            applications: {
              zh: '音频功放级、激光雷达（LiDAR）、光纤收发模块、OLED/MicroLED 显示屏。',
              en: 'Audio amplifiers, LiDAR, fiber-optic transceivers, and OLED/MicroLED displays.',
            },
            keyMetrics: {
              zh: '现代光模块单通道速率已突破 200 Gbps，驱动全球云算力互联',
              en: 'Optical transceiver lanes exceed 200 Gbps across cloud data centers',
            },
            relatedLevels: [
              { id: '2-15', label: { zh: '2-15 CMOS 反相器', en: '2-15 CMOS Inverter' } },
              { id: '2-16', label: { zh: '2-16 4 管 CMOS NAND', en: '2-16 CMOS NAND' } },
            ],
          },
          {
            id: 'sensors_mems',
            domainId: 'semiconductors',
            groupTitle: { zh: '信息电子器件', en: 'Information Electronics' },
            title: { zh: '传感器 (弱电感知)', en: 'Sensors & Weak-Signal Acquisition' },
            subtitle: { zh: '霍尔电流/位置 · 编码器测转速 · MEMS 传感器', en: 'Hall Current/Position · Encoders · MEMS Inertial/Pressure' },
            formula: 'V_H = (I · B) / (n · e · d)   ·   ΔR / R₀ = G_F · ε',
            principle: {
              zh: '将物理世界（磁场、电流、转速、加速度、温度、气压）转化为微弱电信号：霍尔效应实现非接触相电流与转子角度检测；惠斯通电桥放大微小电阻变化；硅微加工 MEMS 将陀螺仪缩至毫米级。',
              en: 'Transducers convert physical quantities into electrical signals: Hall sensors measure current/rotor angle without contact, Wheatstone bridges resolve tiny ΔR shifts, and MEMS shrink gyros to millimeter silicon.',
            },
            applications: {
              zh: '无刷电机霍尔/磁编码器、电子秤应变电桥、无人机 IMU 六轴陀螺仪、麦克风。',
              en: 'BLDC Hall/magnetic encoders, load-cell bridges, drone 6-axis IMUs, and MEMS mics.',
            },
            keyMetrics: {
              zh: '霍尔闭环电流传感器精度可达 ±0.2%，带宽超 200 kHz',
              en: 'Closed-loop Hall current sensors reach ±0.2% accuracy & >200 kHz bandwidth',
            },
            relatedLevels: [
              { id: '2-03', label: { zh: '2-03 惠斯通电桥平衡', en: '2-03 Wheatstone Bridge' } },
              { id: '1-10', label: { zh: '1-10 伏安法精密测阻', en: '1-10 Volt-Amp Metering' } },
            ],
          },
          {
            id: 'ic_analog_mixed',
            domainId: 'semiconductors',
            groupTitle: { zh: '集成电路 (IC / 芯片)', en: 'Integrated Circuits (ICs)' },
            title: { zh: '模拟与混合信号芯片', en: 'Analog & Mixed-Signal ICs' },
            subtitle: { zh: '运算放大器 · 电源管理 (PMIC) · ADC / DAC', en: 'Op-Amps · Power Management (PMIC) · ADC / DAC' },
            formula: 'f_sample ≥ 2·f_max (Nyquist)   ·   SNR ≈ 6.02·N + 1.76 dB',
            principle: {
              zh: '连接连续物理世界与离散 0/1 数字世界的翻译官：运放对微弱传感信号滤波放大；ADC 按奈奎斯特采样定理将其量化为 N 位二进制数；PMIC 统一协调芯片内部数十路精密供电轨。',
              en: 'Bridging continuous physics and binary logic: Op-Amps condition weak signals, ADCs quantize waveforms per Nyquist, and PMICs sequence dozens of precision power rails.',
            },
            applications: {
              zh: '示波器高速采集前端、Hi-Fi 音频 DAC、手机电源管理芯片、工业 PLC 模拟量模块。',
              en: 'Oscilloscope front-ends, Hi-Fi DACs, smartphone PMICs, and industrial analog I/O.',
            },
            keyMetrics: {
              zh: '24-bit Σ-Δ ADC 可分辨纳伏级微弱信号；高速采样率可达数十 GSPS',
              en: '24-bit Σ-Δ ADCs resolve nanovolts; RF ADCs sample at tens of GSPS',
            },
            relatedLevels: [
              { id: '2-02', label: { zh: '2-02 精密基准分压', en: '2-02 Precision Divider' } },
              { id: '9-11', label: { zh: '9-11 中位数抗噪滤波', en: '9-11 Median-3 DSP Filter' } },
            ],
          },
          {
            id: 'ic_digital_compute',
            domainId: 'semiconductors',
            groupTitle: { zh: '集成电路 (IC / 芯片)', en: 'Integrated Circuits (ICs)' },
            title: { zh: '数字与计算芯片', en: 'Digital & Computing Chips' },
            subtitle: { zh: '逻辑门 · MCU · DSP · FPGA · ASIC/SoC · CPU/GPU', en: 'Logic Gates · MCU · DSP · FPGA · ASIC/SoC · CPU/GPU' },
            formula: 'NAND → Gates → ALU + RAM + Control → Stored-Program CPU',
            principle: {
              zh: '这正是《伏特到图灵》全书主线！从单个 4 管 CMOS 与非门出发，逐层抽象出算术逻辑单元（ALU）、触发器存储（RAM）、程序计数器与控制部，最终构建出通用可编程处理器（MCU/CPU/GPU/FPGA）！',
              en: 'The heart of Volts to Turing! Starting from one 4-MOSFET CMOS NAND gate, layered abstraction builds ALUs, flip-flop RAM, control units, and programmable MCUs, CPUs, FPGAs, and GPUs.',
            },
            applications: {
              zh: '电机控制 MCU/DSP、人工智能训练 GPU/TPU、可重构 FPGA、个人电脑与服务器 CPU。',
              en: 'Motor-control MCUs/DSPs, AI GPUs/TPUs, reconfigurable FPGAs, and server CPUs.',
            },
            keyMetrics: {
              zh: '先进制程单颗芯片已集成超过 1,000 亿颗纳米级晶体管',
              en: 'Leading-edge SoCs integrate >100 billion nanoscale transistors',
            },
            relatedLevels: [
              { id: '3-01', label: { zh: '3-01 万能与非门起点', en: '3-01 Universal NAND' } },
              { id: '6-14', label: { zh: '6-14 主控译码总成', en: '6-14 Master Control Unit' } },
              { id: '11-04', label: { zh: '11-04 Hack ALU 核', en: '11-04 Hack ALU' } },
              { id: '12-07', label: { zh: '12-07 Scott-CPU 内核', en: '12-07 Scott-CPU Core' } },
            ],
          },
          {
            id: 'ic_rf_comm',
            domainId: 'semiconductors',
            groupTitle: { zh: '集成电路 (IC / 芯片)', en: 'Integrated Circuits (ICs)' },
            title: { zh: '射频与通信芯片', en: 'RF & Communications ICs' },
            subtitle: { zh: 'Wi-Fi · 蓝牙 · 5G 基带 · 工业总线收发器 (CAN/RS-485)', en: 'Wi-Fi · Bluetooth · 5G Baseband · CAN/RS-485 Transceivers' },
            formula: 'C = B · log₂(1 + S/N) (香农极限 Shannon Capacity)',
            principle: {
              zh: '将二进制比特流调制到高频电磁波（OFDM/QAM）或抗干扰差分双绞线（CAN/RS-485/Ethernet）上，在噪声信道中结合汉明码/LDPC 纠错实现高速可靠通信。',
              en: 'Modulates binary streams onto RF carriers (OFDM/QAM) or noise-immune differential buses (CAN/RS-485/Ethernet), protected by Hamming/LDPC error-correcting codes.',
            },
            applications: {
              zh: '5G 射频前端与基带、Wi-Fi 7 芯片、新能源汽车 CAN-FD 车载网络、卫星通信。',
              en: '5G RF/baseband, Wi-Fi 7, automotive CAN-FD networks, and satellite links.',
            },
            keyMetrics: {
              zh: 'Wi-Fi 7 理论峰值超 30 Gbps · CAN-FD 车规级抗强电磁干扰',
              en: 'Wi-Fi 7 peaks >30 Gbps · Automotive CAN-FD resists harsh motor EMI',
            },
            relatedLevels: [
              { id: '13-02', label: { zh: '13-02 汉明纠错奇偶校验', en: '13-02 Hamming Parity' } },
              { id: '14-01', label: { zh: '14-01 50Ω 传输线匹配', en: '14-01 50Ω Matching' } },
            ],
          },
        ],
      },
    ],
  },
];

export const ALL_ATLAS_NODES: AtlasLeafNode[] = ELECTRICITY_ATLAS.flatMap((d) =>
  d.groups.flatMap((g) => g.items)
);
