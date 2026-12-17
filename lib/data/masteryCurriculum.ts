import { evaluateParametricPhysics } from '../sim/parametricPhysics';
import {
  AcademicTier,
  BiText,
  FieldChallengeSpec,
  GameLevel,
  MasteryGrade,
  MasteryPredictionSpec,
  MasteryTakeawaySpec,
  ParametricFormulaKind,
  ParametricLabSpec,
  ParametricLabState,
} from '../sim/types';

/* ===================== 1. MASTERY GRADE CALCULATOR ===================== */

export function calculateMasteryGrade(params: {
  firstTryPrediction: boolean;
  usedHint: boolean;
}): MasteryGrade {
  return params.firstTryPrediction && !params.usedHint ? 'master' : 'engineer';
}

/* ===================== 2. DOMAIN KNOWLEDGE & REAL-WORLD TAKEAWAY CARDS ===================== */

interface FormulaCurriculumMeta {
  coreRule: BiText;
  realWorldApp: BiText;
  incidentTitles: Array<BiText>;
  incidentVerb: BiText;
  /** Preferred knob to lock as an external environmental disturbance in Step 3 */
  disturbanceKey: 'a' | 'b' | 'c';
  /** Preferred knob to perturb for the Step 1 POE causal prediction */
  predictKeys: Array<'a' | 'b' | 'c'>;
}

const FORMULA_CURRICULUM: Record<ParametricFormulaKind, FormulaCurriculumMeta> = {
  ohm_dc: {
    coreRule: {
      zh: '闭合回路电流 I = U / R：电压越高推力越强，电阻越大阻碍越强，发热功率 P = I²R 随电流平方暴涨。',
      en: 'Closed-loop current I = U / R: higher voltage pushes harder, higher resistance opposes flow, and heat P = I²R scales with current squared.',
    },
    realWorldApp: {
      zh: '家庭空气开关、手机充电线防发热、电热水壶加热管，全部依靠精确控制 R 与 I 来防止过载起火。',
      en: 'Home circuit breakers, USB charging cables, and electric kettle heating coils all rely on exact R and I control to prevent thermal overload.',
    },
    incidentTitles: [
      { zh: '晚高峰负载突增', en: 'Peak-Hour Load Surge' },
      { zh: '供电母线电压波动', en: 'Supply Bus Voltage Shift' },
    ],
    incidentVerb: {
      zh: '外部工况突变导致工作点偏移，请运用欧姆定律重新稳住目标电流！',
      en: 'External operating conditions shifted — apply Ohm’s Law to re-stabilize target current!',
    },
    disturbanceKey: 'a',
    predictKeys: ['b', 'a', 'c'],
  },
  resistivity_wire: {
    coreRule: {
      zh: '导线电阻 R = ρ·L / S：材料电阻率 ρ 越高、导线越长 L 电阻越大；截面积 S 越粗，电子通道越宽、电阻越小。',
      en: 'Wire resistance R = ρ·L / S: longer or higher-resistivity wires increase R, while thicker cross-sections S widen the electron path and lower R.',
    },
    realWorldApp: {
      zh: '这就是为什么家里 3 匹空调必须单走 4mm² 粗铜线、而手机耳机线用细铜丝——线太细会导致电阻发热烧毁绝缘层！',
      en: 'This is why heavy air conditioners require thick 4mm² copper mains while low-power earbuds use fine strands — undersized wires overheat!',
    },
    incidentTitles: [
      { zh: '机房布线距离拉长', en: 'Cable Run Extended' },
      { zh: '替换高阻合金线材', en: 'Alloy Conductor Swap' },
    ],
    incidentVerb: {
      zh: '现场施工改变了一项既定线材条件，请重新匹配其余参数让导线阻值达标！',
      en: 'Field constraints locked one cable parameter — adapt the remaining geometry to hit target R!',
    },
    disturbanceKey: 'b',
    predictKeys: ['b', 'c', 'a'],
  },
  coulomb_force: {
    coreRule: {
      zh: '库仑静电力 F = k·q₁q₂ / r²：与两电荷量乘积成正比，与距离的平方成反比——距离缩短一半，静电力瞬间暴涨 4 倍！',
      en: 'Coulomb force F = k·q₁q₂ / r² scales with product of charges and inverse square of distance — halving r quadruples the force!',
    },
    realWorldApp: {
      zh: '工业静电除尘塔、汽车静电喷漆、芯片车间防静电手环（ESD）与避雷针，本质上都是对静电场强与距离平方反比律的工程驾驭。',
      en: 'Industrial precipitators, electrostatic car painting, ESD wrist straps, and lightning rods all engineer around the inverse-square electric field law.',
    },
    incidentTitles: [
      { zh: '极间安全距离受限', en: 'Clearance Gap Constrained' },
      { zh: '环境静电电荷漂移', en: 'Ambient Charge Drift' },
    ],
    incidentVerb: {
      zh: '现场空间或带电量发生锁定变化，请根据平方反比规律迅速重新配平静电力！',
      en: 'Spacing or charge shifted in the field — rebalance electrostatic force using the inverse-square law!',
    },
    disturbanceKey: 'c',
    predictKeys: ['c', 'a', 'b'],
  },
  capacitor_geo: {
    coreRule: {
      zh: '平板电容 C = ε₀εᵣ·A / d：极板面积 A 越大、电介质常数 εᵣ 越高、间距 d 越薄，单位电压下储存的电荷就越多。',
      en: 'Parallel-plate capacitance C = ε₀εᵣ·A / d grows with plate area A and dielectric εᵣ, and rises sharply as plate gap d shrinks.',
    },
    realWorldApp: {
      zh: '手机电容触控屏（手指靠近改变局部电容）、主板贴片陶瓷电容（MLCC）与新能源汽车超级电容，全靠微米级极板间距与高 εᵣ 介质堆出惊人容量。',
      en: 'Smartphone touchscreens, multilayer ceramic capacitors (MLCCs), and EV supercapacitors all pack huge capacitance via micron gaps and high-εᵣ dielectrics.',
    },
    incidentTitles: [
      { zh: '介质批次更换', en: 'Dielectric Batch Swap' },
      { zh: '封装厚度上限收紧', en: 'Package Thickness Cap' },
    ],
    incidentVerb: {
      zh: '结构件尺寸或介质常数已固定，请调整其余几何参数重新命中目标电容量！',
      en: 'One structural dimension is now fixed — reshape the remaining capacitor geometry to hit target C!',
    },
    disturbanceKey: 'c',
    predictKeys: ['b', 'a', 'c'],
  },
  electrochem_cell: {
    coreRule: {
      zh: '真实电源端电压 U = E − I·r：内阻 r 会吃掉一部分电动势，负载电流越大端电压跌落越狠；当外电阻 R_L = r 时负载获得最大功率。',
      en: 'Real terminal voltage U = E − I·r sags under load due to internal resistance r; maximum power transfers to the load when R_L = r.',
    },
    realWorldApp: {
      zh: '冬天手机在低温下电量骤降关机、电动车冬天续航缩水，核心元凶就是低温导致锂电池内阻 r 暴增，大电流放电瞬间端电压跌破截止线。',
      en: 'Phones shutting down in freezing weather happen because cold spikes Li-ion internal resistance r, causing terminal voltage to sag below cutoff.',
    },
    incidentTitles: [
      { zh: '低温寒潮内阻飙升', en: 'Cold-Weather Internal r Spike' },
      { zh: '电池老化负载切换', en: 'Aged Cell Load Shift' },
    ],
    incidentVerb: {
      zh: '电芯工况受环境影响发生变化，请立刻调节参数稳住电池端电压！',
      en: 'Cell conditions shifted due to environment — compensate immediately to hold terminal voltage!',
    },
    disturbanceKey: 'b',
    predictKeys: ['b', 'c', 'a'],
  },
  faraday_emf: {
    coreRule: {
      zh: '法拉第电磁感应 E = N·B·A·ω：磁通量变化越快（转速 ω 越高、磁场 B 越强、线圈匝数 N 越多），产生的感应电动势就越高。',
      en: 'Faraday’s Law E = N·B·A·ω: faster rotation ω, stronger magnetic field B, and more coil turns N directly amplify induced EMF.',
    },
    realWorldApp: {
      zh: '三峡水电站巨型水轮发电机、风力发电机、新能源汽车松开油门时的动能回收制动，全部依赖线圈切割磁感线把机械能变成电能。',
      en: 'Hydroelectric turbines, wind generators, and EV regenerative braking all convert mechanical motion into electricity via Faraday induction.',
    },
    incidentTitles: [
      { zh: '风速骤降转速受限', en: 'Wind Drop / RPM Limited' },
      { zh: '并网目标电压上调', en: 'Grid Voltage Dispatch Shift' },
    ],
    incidentVerb: {
      zh: '原动机转速或磁场条件突变，请迅速重新配置参数稳住发电机感应电动势！',
      en: 'Prime-mover speed or flux changed — rebalance generator parameters to stabilize EMF!',
    },
    disturbanceKey: 'c',
    predictKeys: ['c', 'a', 'b'],
  },
  transformer_ac: {
    coreRule: {
      zh: '理想变压器 U₂ / U₁ = N₂ / N₁：副边与原边的电压比严格等于线圈匝数比；升压时电流按同比例减小，实现能量守恒。',
      en: 'Ideal transformer U₂ / U₁ = N₂ / N₁: voltage scales strictly with the turns ratio, while current scales inversely to conserve power.',
    },
    realWorldApp: {
      zh: '你家小区门口的 10kV 降 220V 配电变压器、手机充电器内部高频变压器、无线充电线圈，全靠匝数比实现高效升压与降压隔离。',
      en: 'Neighborhood 10kV-to-220V pole transformers, phone brick converters, and Qi wireless pads all rely on turns ratios for safe voltage scaling.',
    },
    incidentTitles: [
      { zh: '电网进线电压波动', en: 'Primary Grid Voltage Shift' },
      { zh: '副边目标电压改档', en: 'Secondary Tap Re-Target' },
    ],
    incidentVerb: {
      zh: '一次侧输入电压被电网锁定在新的数值，请重新调整匝数比稳住副边输出电压！',
      en: 'Primary voltage shifted on the grid — adjust coil turns ratio to maintain target secondary voltage!',
    },
    disturbanceKey: 'a',
    predictKeys: ['c', 'b', 'a'],
  },
  motor_drive: {
    coreRule: {
      zh: '直流/无刷电机稳态转速取决于输入电压与反电动势平衡：电压越高转速越快，负载转矩越大电流越高，适度弱磁可换取更高巡航转速。',
      en: 'Motor steady RPM balances supply voltage against back-EMF and load torque: higher voltage raises speed while heavier load pulls more current.',
    },
    realWorldApp: {
      zh: '无人机高速无刷电调、新能源汽车主驱电机（爬坡大扭矩 / 高速弱磁巡航）、工业机械臂伺服系统，都在实时求解这套机电平衡方程。',
      en: 'Drone BLDC ESCs, EV traction inverters (high-torque climb vs. field-weakened cruise), and robot servos solve this exact electro-mechanical balance.',
    },
    incidentTitles: [
      { zh: '机械臂突发重载爬坡', en: 'Sudden Heavy Torque Load' },
      { zh: '生产线节拍提速指令', en: 'Conveyor Speed-Up Order' },
    ],
    incidentVerb: {
      zh: '外部机械负载转矩已突变锁定，请调整电枢电压与励磁参数让电机稳住新目标转速！',
      en: 'External mechanical torque surged — retune drive voltage and flux to lock onto the target RPM!',
    },
    disturbanceKey: 'c',
    predictKeys: ['a', 'c', 'b'],
  },
  hv_transmission: {
    coreRule: {
      zh: '输电线损 P_loss = (P / U)²·R_line：把输电电压 U 提高 10 倍，线路电流降为 1/10，焦耳发热损耗直接暴跌 100 倍！',
      en: 'Grid line loss P_loss = (P / U)²·R_line: raising transmission voltage 10× cuts current 10× and slashes resistive heat loss by 100×!',
    },
    realWorldApp: {
      zh: '我国“西电东送”采用 ±800kV / ±1100kV 特高压输电，就是为了用超高电压压低电流，把西南水电与西北风光以 95%+ 效率送往东部城市。',
      en: 'Cross-continental ±800kV HVDC supergrids step voltage sky-high specifically so renewable power travels thousands of kilometers at >95% efficiency.',
    },
    incidentTitles: [
      { zh: '跨省晚高峰负荷翻倍', en: 'Evening Peak Demand Surge' },
      { zh: '高温天气线路阻值攀升', en: 'Hot-Weather Line R Rise' },
    ],
    incidentVerb: {
      zh: '受端用电负荷突增锁定，请运用高压减损原理迅速调整干线电压，保住输送效率！',
      en: 'Grid power demand spiked — use the high-voltage loss law to restore transmission efficiency!',
    },
    disturbanceKey: 'a',
    predictKeys: ['b', 'a', 'c'],
  },
  rlc_resonance: {
    coreRule: {
      zh: 'RLC 串联谐振频率 f₀ = 1 / (2π√LC)：当激励频率恰好命中 f₀ 时，感抗与容抗完美抵消，回路阻抗最小、选频响应达到顶峰。',
      en: 'RLC resonance f₀ = 1 / (2π√LC): when drive frequency hits f₀, inductive and capacitive reactance cancel out, peaking circuit response.',
    },
    realWorldApp: {
      zh: '调频收音机选台、手机 5G 射频滤波器、无线充电谐振线圈与电网谐波陷波器，全部靠精准匹配 L 与 C 从万千杂波中“抓出”唯一目标频率。',
      en: 'FM radio tuners, 5G RF front-end filters, resonant wireless chargers, and harmonic traps all match L and C to isolate one exact frequency.',
    },
    incidentTitles: [
      { zh: '电台载波频率切换', en: 'Carrier Frequency Retune' },
      { zh: '电感温漂导致失谐', en: 'Inductor Thermal Drift' },
    ],
    incidentVerb: {
      zh: '外部激励频点或元件感值发生切换，请重新调谐让回路再次锁定谐振目标！',
      en: 'Carrier frequency or inductance shifted — retune the tank circuit back onto the target response!',
    },
    disturbanceKey: 'a',
    predictKeys: ['c', 'a', 'b'],
  },
  buck_pwm: {
    coreRule: {
      zh: 'Buck 降压开关电源输出 V_out ≈ D·V_in：用高频开关的占空比 D（导通时间占比）精确切出目标电压，避免了电阻分压白白发热。',
      en: 'Buck DC-DC converter V_out ≈ D·V_in: high-frequency PWM duty cycle D steps voltage down cleanly without burning excess energy as resistor heat.',
    },
    realWorldApp: {
      zh: '氮化镓（GaN）百瓦快充头、电脑主板给 CPU 供电的 12V→1.2V VRM 降压相、电动车电机变频器，核心全都是高速 PWM 占空比控制。',
      en: 'GaN 100W fast chargers, PC motherboard 12V-to-1.2V CPU VRMs, and EV motor inverters all rely on high-frequency PWM duty control.',
    },
    incidentTitles: [
      { zh: '处理器睿频电压切换', en: 'CPU Boost Rail Switch' },
      { zh: '前端母线输入跌落', en: 'Input Bus Voltage Dip' },
    ],
    incidentVerb: {
      zh: '供电母线电压发生突变锁定，请立刻重新计算占空比 D 保住精准的直流输出轨！',
      en: 'Input supply rail dipped — recalculate PWM duty D immediately to hold the regulated DC rail!',
    },
    disturbanceKey: 'a',
    predictKeys: ['b', 'a', 'c'],
  },
  solar_mppt: {
    coreRule: {
      zh: '光伏面板输出功率 P = U·I 呈单峰山丘曲线：电压过低电流虽大但电压不够，电压过高电流骤降；必须锁死在最大功率点（MPPT）山顶！',
      en: 'Solar PV output P = U·I forms a single-peak curve: too low V wastes voltage, too high V collapses current — MPPT locks onto the exact peak!',
    },
    realWorldApp: {
      zh: '每块屋顶光伏逆变器与空间站太阳能帆板控制器里都有 MPPT 芯片，每秒几十次追踪云朵飘过和面板温度变化，多抢出 20%～30% 免费绿电。',
      en: 'Every rooftop solar inverter and space-station power bus runs an MPPT tracker continuously following clouds and temperature for 20–30% extra yield.',
    },
    incidentTitles: [
      { zh: '午后云层遮挡与升温', en: 'Cloud Shading & Panel Heat' },
      { zh: '强日照突发峰点漂移', en: 'Peak Irradiance Shift' },
    ],
    incidentVerb: {
      zh: '天气光照与面板温度突变，最大功率点已漂移，请重新追踪峰值电压保住发电功率！',
      en: 'Irradiance and panel temperature changed — re-track the shifted MPPT voltage to rescue solar wattage!',
    },
    disturbanceKey: 'a',
    predictKeys: ['a', 'b', 'c'],
  },
  rc_transient: {
    coreRule: {
      zh: 'RC 一阶暂态时间常数 τ = R·C：电容电压按指数曲线 V(t) = V₀(1 − e^(−t/τ)) 爬升，经过 1 个 τ 恰好充到 63.2%，5τ 基本充满。',
      en: 'RC time constant τ = R·C: capacitor voltage climbs exponentially as V₀(1 − e^(−t/τ)), reaching 63.2% at t = τ and ~99% at 5τ.',
    },
    realWorldApp: {
      zh: '机械键盘按键硬件消抖、音响高低音分频滤波、相机闪光灯回电计时、以及开关电源输出端抹平交流纹波，全是 τ = R·C 的经典杰作。',
      en: 'Keyboard switch debouncing, audio crossover filters, camera flash recharge timers, and PSU ripple smoothing all engineer with τ = R·C.',
    },
    incidentTitles: [
      { zh: '观测采样时刻变更', en: 'Sampling Window Changed' },
      { zh: '滤波电容容值受限', en: 'Capacitor Value Fixed' },
    ],
    incidentVerb: {
      zh: '系统采样时刻或元件规格发生变更，请调整 RC 常数让瞬态充电电压精准命中目标！',
      en: 'Timing window or capacitance shifted — retune RC so transient voltage hits the new target!',
    },
    disturbanceKey: 'c',
    predictKeys: ['c', 'a', 'b'],
  },
  opamp_gain: {
    coreRule: {
      zh: '同相运放增益 A_v = 1 + R_f / R_in：输出幅度由反馈电阻比值精准决定，但绝对不能超过电源轨极限（±12V），否则波形顶部会被“削平”失真！',
      en: 'Non-inverting op-amp gain A_v = 1 + R_f / R_in is set purely by resistor ratio — but pushing past supply rails clips and distorts the wave!',
    },
    realWorldApp: {
      zh: '麦克风前置放大、心电图/脑电图微弱生物电放大、音响功放与传感器信号调理，核心都在“精确倍增信号的同时绝不触发电源轨削波”。',
      en: 'Microphone preamps, ECG medical front-ends, hi-fi amplifiers, and sensor conditioners all amplify cleanly while avoiding supply-rail clipping.',
    },
    incidentTitles: [
      { zh: '输入信号幅度突增防削波', en: 'Input Surge — Prevent Clipping' },
      { zh: '切换高灵敏度麦克风源', en: 'High-Sensitivity Source Swap' },
    ],
    incidentVerb: {
      zh: '前端传感器输入电压突变锁定，请重新配置反馈电阻比值，在不削波前提下命中目标输出！',
      en: 'Input amplitude changed — rebalance feedback resistors to hit the target amplitude without clipping!',
    },
    disturbanceKey: 'a',
    predictKeys: ['b', 'c', 'a'],
  },
  nyquist_sample: {
    coreRule: {
      zh: '奈奎斯特采样定理 f_s ≥ 2·f_max：采样率必须至少是信号最高频率的 2 倍，否则高频波形会折叠伪装成虚假低频（混叠失真）；位深每加 1 bit，信噪比提升 6dB！',
      en: 'Nyquist theorem f_s ≥ 2·f_max: sample at least twice the highest signal frequency to avoid aliasing; each extra ADC bit adds ~6 dB of SNR!',
    },
    realWorldApp: {
      zh: '人耳听觉上限约 20kHz，所以 CD 音乐把采样率定在 44.1kHz（略高于 2×20kHz）且采用 16-bit 量化——这就是数字音频与蓝牙耳机清晰不失真的秘密！',
      en: 'Human hearing tops out at ~20 kHz, which is why CD audio uses 44.1 kHz (>2×20 kHz) and 16-bit depth — the foundation of digital music and DSP!',
    },
    incidentTitles: [
      { zh: '信号源频宽骤增防混叠', en: 'Signal Bandwidth Doubled' },
      { zh: '高保真通道降噪升级', en: 'Hi-Fi SNR Channel Upgrade' },
    ],
    incidentVerb: {
      zh: '待测信号频率已大幅提升锁定，请重新配置采样率与位深防止混叠并达成目标比率！',
      en: 'Input signal frequency jumped — adapt sampling rate and bit depth to stay alias-free at the new target!',
    },
    disturbanceKey: 'a',
    predictKeys: ['b', 'a', 'c'],
  },
  sensor_bridge: {
    coreRule: {
      zh: '分压传感桥 V_out = V_cc · R_s / (R_ref + R_s)：把光照、温度、压力等非电物理量先变成阻值 R_s 的变化，再通过参考电阻 R_ref 转化为芯片可读的电压信号。',
      en: 'Sensor divider V_out = V_cc · R_s / (R_ref + R_s) translates light, heat, or force into resistance R_s, then into clean voltage for an MCU.',
    },
    realWorldApp: {
      zh: '楼道自动光控夜灯、电子体温计（NTC 热敏电阻）、高精度电子秤（应变片电桥）与汽车胎压监测，全部通过这套分压电桥把物理世界送进芯片。',
      en: 'Auto night-lights (LDR), digital thermometers (NTC), kitchen scales (strain-gauge bridges), and automotive sensors all use this exact bridge.',
    },
    incidentTitles: [
      { zh: '环境光/温度骤变校准', en: 'Ambient Environment Shift' },
      { zh: '更换供电基准电压源', en: 'Reference Supply Swap' },
    ],
    incidentVerb: {
      zh: '外部环境导致传感器阻值突变锁定，请重新匹配参考电阻让输出电压命中新触发阈值！',
      en: 'Ambient shift changed sensor resistance — retune the reference arm to hit the target threshold voltage!',
    },
    disturbanceKey: 'c',
    predictKeys: ['c', 'b', 'a'],
  },
  cmos_power: {
    coreRule: {
      zh: 'CMOS 芯片动态功耗 P = C_L · V_dd² · f：功耗与时钟频率 f 线性相关，却与供电电压 V_dd 的平方成正比——降压 20% 就能狂省 36% 电量！',
      en: 'CMOS dynamic power P = C_L · V_dd² · f scales linearly with clock f, yet quadratically with voltage V_dd — a 20% voltage drop cuts power 36%!',
    },
    realWorldApp: {
      zh: '为什么手机芯片和显卡超频一点点电压就会发烫降频、而笔记本省电模式优先降压降频（DVFS）？答案就藏在 V_dd² 这项平方关系里！',
      en: 'This V_dd² law is why overclocking CPU voltage spikes heat instantly, and why phones & laptops use Dynamic Voltage & Frequency Scaling (DVFS)!',
    },
    incidentTitles: [
      { zh: 'AI 算力峰值降频控温', en: 'Thermal Throttling Power Cap' },
      { zh: '移动终端续航降压模式', en: 'Mobile Battery-Saver DVFS' },
    ],
    incidentVerb: {
      zh: '散热或算力时钟已锁定在新档位，请运用 V_dd² 功耗法则重新调校芯片工作点！',
      en: 'Clock frequency or capacitance shifted — apply the V_dd² power law to hit the new thermal budget!',
    },
    disturbanceKey: 'c',
    predictKeys: ['a', 'c', 'b'],
  },
  photon_quantum: {
    coreRule: {
      zh: '爱因斯坦光电效应 E_k = hν − W₀：只有单个光子的能量 hν 超过金属逸出功 W₀，才能瞬间打出光电子；光再强只要波长太长（频率太低）也一颗电子都打不出来！',
      en: 'Einstein’s Photoelectric Law E_k = hν − W₀: a photon ejects an electron only if its energy hν exceeds work function W₀ — wavelength beats brightness!',
    },
    realWorldApp: {
      zh: '太阳能光伏电池禁带选择、数码相机 CMOS 感光像素、夜视仪光电倍增管与激光通信探测器，全部基于光子能量与材料逸出功/禁带宽度匹配！',
      en: 'Solar cell bandgaps, camera CMOS pixels, night-vision photomultipliers, and fiber-optic receivers all match photon energy against material thresholds!',
    },
    incidentTitles: [
      { zh: '更换新型光电阴极材料', en: 'New Photocathode Material' },
      { zh: '切换窄带激光光源波长', en: 'Laser Wavelength Switch' },
    ],
    incidentVerb: {
      zh: '材料逸出功或光源能量发生切换，请依据量子光电方程重新校准光电子动能！',
      en: 'Work function or photon source changed — apply E_k = hν − W₀ to recalibrate photoelectron energy!',
    },
    disturbanceKey: 'b',
    predictKeys: ['a', 'b', 'c'],
  },
};

function snapToControl(
  ctrl: { min: number; max: number; step: number },
  raw: number
): number {
  const clamped = Math.max(ctrl.min, Math.min(ctrl.max, raw));
  const steps = Math.round((clamped - ctrl.min) / ctrl.step);
  return Number(
    Math.max(ctrl.min, Math.min(ctrl.max, ctrl.min + steps * ctrl.step)).toFixed(3)
  );
}

/* ===================== 3. PHYSICALLY VERIFIED STEP-1 POE PREDICTION BUILDER ===================== */

export function buildPredictionForStage(params: {
  spec: ParametricLabSpec;
  solutionState: ParametricLabState;
  conceptName: BiText;
  tier: AcademicTier;
  seedIdx: number;
}): MasteryPredictionSpec {
  const { spec, solutionState, conceptName, tier, seedIdx } = params;
  const meta = FORMULA_CURRICULUM[spec.formulaKind];
  const [cA, cB, cC] = spec.controls;
  const ctrlMap = { a: cA, b: cB, c: cC } as const;

  // Choose a control knob whose perturbation produces a clear, unmistakable physical change
  const candidateKeys = meta.predictKeys;
  let chosenKey: 'a' | 'b' | 'c' = candidateKeys[seedIdx % candidateKeys.length];
  let demoBefore: ParametricLabState = {
    a: solutionState.a,
    b: solutionState.b,
    c: solutionState.c,
    faultCleared: true,
  };
  let demoAfter: ParametricLabState = { ...demoBefore };
  let vBefore = 0;
  let vAfter = 0;
  let bestRelDelta = -1;

  for (let attempt = 0; attempt < candidateKeys.length; attempt++) {
    const key = candidateKeys[(seedIdx + attempt) % candidateKeys.length];
    const ctrl = ctrlMap[key];
    const span = ctrl.max - ctrl.min;

    // Start at lower-mid value and jump cleanly upward (always "raising X from V1 to V2")
    const valLow = snapToControl(ctrl, ctrl.min + span * 0.25);
    const valHigh = snapToControl(ctrl, ctrl.min + span * 0.8);
    if (Math.abs(valHigh - valLow) < ctrl.step) continue;

    const stBefore: ParametricLabState = {
      a: solutionState.a,
      b: solutionState.b,
      c: solutionState.c,
      faultCleared: true,
      [key]: valLow,
    };
    const stAfter: ParametricLabState = {
      ...stBefore,
      [key]: valHigh,
    };

    const eBefore = evaluateParametricPhysics(spec, stBefore);
    const eAfter = evaluateParametricPhysics(spec, stAfter);
    const denom = Math.max(0.05, Math.abs(eBefore.primaryValue));
    const rel = Math.abs(eAfter.primaryValue - eBefore.primaryValue) / denom;

    if (rel > bestRelDelta) {
      bestRelDelta = rel;
      chosenKey = key;
      demoBefore = stBefore;
      demoAfter = stAfter;
      vBefore = eBefore.primaryValue;
      vAfter = eAfter.primaryValue;
    }
    if (rel >= 0.12) break;
  }

  const ctrl = ctrlMap[chosenKey];
  const fromVal = demoBefore[chosenKey];
  const toVal = demoAfter[chosenKey];
  const denom = Math.max(1e-6, Math.abs(vBefore));
  const relSigned = (vAfter - vBefore) / denom;

  let correctIndex: 0 | 1 | 2;
  if (relSigned > 0.02) {
    correctIndex = 0; // Noticeably increases
  } else if (relSigned < -0.02) {
    correctIndex = 2; // Noticeably decreases
  } else {
    correctIndex = 1; // Nearly unchanged
  }

  const fmtNum = (n: number) =>
    Math.abs(n) >= 100 ? n.toFixed(0) : Math.abs(n) >= 10 ? n.toFixed(1) : n.toFixed(2);

  const verbZh =
    correctIndex === 0 ? '明显增大' : correctIndex === 2 ? '明显减小' : '几乎不变';
  const verbEn =
    correctIndex === 0
      ? 'increases noticeably'
      : correctIndex === 2
        ? 'decreases noticeably'
        : 'stays nearly unchanged';

  const promptZh =
    tier === 1
      ? `【先猜再做 · 直觉预测】在「${conceptName.zh}」装置中，如果保持其它条件不变，把「${ctrl.label.zh}」从 ${fromVal}${ctrl.unit} 调高到 ${toVal}${ctrl.unit}，猜一猜「${spec.primaryLabel.zh}」会怎么变？`
      : `【物理预测 · 拒绝盲调】依据原理 ${spec.formulaText}，若将「${ctrl.label.zh}」从 ${fromVal}${ctrl.unit} 提升至 ${toVal}${ctrl.unit}，「${spec.primaryLabel.zh}」将如何变化？`;

  const promptEn =
    tier === 1
      ? `[Predict First] In "${conceptName.en}", if we raise "${ctrl.label.en}" from ${fromVal}${ctrl.unit} to ${toVal}${ctrl.unit} while holding other settings fixed, what happens to "${spec.primaryLabel.en}"?`
      : `[Physics Prediction] By ${spec.formulaText}, raising "${ctrl.label.en}" from ${fromVal}${ctrl.unit} to ${toVal}${ctrl.unit} causes "${spec.primaryLabel.en}" to:`;

  return {
    prompt: { zh: promptZh, en: promptEn },
    options: [
      {
        zh: `明显增大（${spec.primaryLabel.zh} ↑）`,
        en: `Increase noticeably (${spec.primaryLabel.en} ↑)`,
      },
      {
        zh: `基本不变（${spec.primaryLabel.zh} ≈）`,
        en: `Stay nearly unchanged (${spec.primaryLabel.en} ≈)`,
      },
      {
        zh: `明显减小（${spec.primaryLabel.zh} ↓）`,
        en: `Decrease noticeably (${spec.primaryLabel.en} ↓)`,
      },
    ],
    correctIndex,
    demoBefore,
    demoAfter,
    explanation: {
      zh: `实测验证：「${ctrl.label.zh}」由 ${fromVal}${ctrl.unit} 增至 ${toVal}${ctrl.unit} 时，「${spec.primaryLabel.zh}」从 ${fmtNum(vBefore)} ${spec.primaryUnit} 变为 ${fmtNum(vAfter)} ${spec.primaryUnit}（${verbZh}）。${meta.coreRule.zh}`,
      en: `Live Physics Proof: Raising ${ctrl.label.en} from ${fromVal}${ctrl.unit} to ${toVal}${ctrl.unit} moves ${spec.primaryLabel.en} from ${fmtNum(vBefore)} ${spec.primaryUnit} to ${fmtNum(vAfter)} ${spec.primaryUnit} (${verbEn}). ${meta.coreRule.en}`,
    },
  };
}

/* ===================== 4. STEP-3 REAL-WORLD FIELD CHALLENGE BUILDER (T2–T4) ===================== */

const FIELD_TOLERANCE: Record<AcademicTier, number> = {
  1: 0.18,
  2: 0.12,
  3: 0.08,
  4: 0.05,
};

export function buildFieldChallengeForStage(params: {
  baseSpec: ParametricLabSpec;
  calibrateSolution: ParametricLabState;
  tier: AcademicTier;
  seedIdx: number;
}): FieldChallengeSpec | undefined {
  const { baseSpec, calibrateSolution, tier, seedIdx } = params;
  // T1 Elementary stays a crisp 2-step loop (Predict -> Direct Calibrate)
  if (tier === 1) return undefined;

  const meta = FORMULA_CURRICULUM[baseSpec.formulaKind];
  const [cA, cB, cC] = baseSpec.controls;
  const ctrlMap = { a: cA, b: cB, c: cC } as const;
  const lockedKey = meta.disturbanceKey;
  const lockedCtrl = ctrlMap[lockedKey];

  const makeFromFracs = (fa: number, fb: number, fc: number): ParametricLabState => {
    const raw: ParametricLabState = {
      a: snapToControl(cA, cA.min + (cA.max - cA.min) * fa),
      b: snapToControl(cB, cB.min + (cB.max - cB.min) * fb),
      c: snapToControl(cC, cC.min + (cC.max - cC.min) * fc),
      faultCleared: true,
    };
    // Keep opamp_gain cleanly below 12V clipping rail
    if (baseSpec.formulaKind === 'opamp_gain') {
      const probe = evaluateParametricPhysics(baseSpec, raw);
      if (probe.primaryValue > 9.6) {
        raw.a = snapToControl(cA, Math.min(raw.a, 0.8));
      }
    }
    return raw;
  };

  // Deterministic candidate operating points for the shifted real-world incident
  const candidateFracs: Array<[number, number, number]> = [
    [0.82, 0.34, 0.72],
    [0.28, 0.78, 0.36],
    [0.74, 0.76, 0.28],
    [0.32, 0.3, 0.82],
    [0.64, 0.24, 0.42],
    [0.88, 0.58, 0.48],
    [0.22, 0.62, 0.68],
    [0.52, 0.86, 0.24],
    [0.92, 0.14, 0.86],
    [0.14, 0.9, 0.18],
    [0.94, 0.84, 0.14],
    [0.12, 0.18, 0.9],
    [0.18, 0.5, 0.88],
    [0.86, 0.16, 0.16],
    [0.48, 0.92, 0.86],
    [0.9, 0.44, 0.12],
  ];

  const baseTol = FIELD_TOLERANCE[tier];
  const tolPasses = [baseTol, baseTol * 0.5, baseTol * 0.25];
  const altKey: 'a' | 'b' | 'c' = lockedKey === 'a' ? 'b' : 'a';

  for (const tol of tolPasses) {
    for (let i = 0; i < candidateFracs.length; i++) {
      const [fa, fb, fc] = candidateFracs[(seedIdx + i) % candidateFracs.length];
      const sol = makeFromFracs(fa, fb, fc);
      const probeEval = evaluateParametricPhysics(baseSpec, sol);
      if (probeEval.safetyTripped || !Number.isFinite(probeEval.primaryValue)) continue;

      const pVal = probeEval.primaryValue;
      const halfSpan = Math.max(0.05, Math.abs(pVal) * tol);
      const targetMin = Number(Math.max(0, pVal - halfSpan).toFixed(2));
      const targetMax = Number(
        (baseSpec.primaryUnit === '%'
          ? Math.min(100, pVal + halfSpan)
          : pVal + halfSpan
        ).toFixed(2)
      );

      let secondaryMin: number | undefined;
      let secondaryMax: number | undefined;
      if (tier === 4) {
        const sVal = probeEval.secondaryValue;
        const sSpan = Math.max(0.15, Math.abs(sVal) * 0.16);
        secondaryMin = Number(Math.max(0, sVal - sSpan).toFixed(2));
        secondaryMax = Number(
          (baseSpec.secondaryUnit === '%'
            ? Math.min(100, sVal + sSpan)
            : sVal + sSpan
          ).toFixed(2)
        );
      }

      const fieldEvalSpec: ParametricLabSpec = {
        ...baseSpec,
        playMode: tier === 4 ? 'dual_constraint' : 'direct_explore',
        targetMin,
        targetMax,
        secondaryMin,
        secondaryMax,
      };

      const calEval = evaluateParametricPhysics(fieldEvalSpec, {
        ...calibrateSolution,
        faultCleared: true,
      });
      const solEval = evaluateParametricPhysics(fieldEvalSpec, sol);
      if (calEval.passed || !solEval.passed) continue;

      // Start state inherits calibrateSolution EXCEPT the external disturbance knob is now locked to the new incident value!
      let startState: ParametricLabState = {
        a: calibrateSolution.a,
        b: calibrateSolution.b,
        c: calibrateSolution.c,
        faultCleared: true,
        [lockedKey]: sol[lockedKey],
      };

      let startEval = evaluateParametricPhysics(fieldEvalSpec, startState);
      if (startEval.passed) {
        // If locking the disturbance axis alone happened to land in the new band, offset one free control away from sol
        const altCtrl = ctrlMap[altKey];
        const farVal =
          Math.abs(sol[altKey] - altCtrl.min) > Math.abs(altCtrl.max - sol[altKey])
            ? altCtrl.min
            : altCtrl.max;
        startState = { ...startState, [altKey]: farVal };
        startEval = evaluateParametricPhysics(fieldEvalSpec, startState);
      }

      if (!startEval.passed) {
        const incTitle = meta.incidentTitles[seedIdx % meta.incidentTitles.length];
        const lockedVal = sol[lockedKey];

        const promptZh =
          tier === 4 &&
          secondaryMin !== undefined &&
          secondaryMax !== undefined &&
          baseSpec.secondaryLabel
            ? `【突发工况 · 极限抗压】「${incTitle.zh}」来袭！外部条件已将「${lockedCtrl.label.zh}」锁定为 ${lockedVal}${lockedCtrl.unit}。请迅速调节其余可控参数，令${baseSpec.primaryLabel.zh}稳定在 ${targetMin}～${targetMax} ${baseSpec.primaryUnit}，同时守住${baseSpec.secondaryLabel.zh} ∈ [${secondaryMin}, ${secondaryMax}] ${baseSpec.secondaryUnit ?? ''}！`
            : `【突发工况 · 实战迁移】「${incTitle.zh}」触发！现场条件将「${lockedCtrl.label.zh}」强制锁定为 ${lockedVal}${lockedCtrl.unit}。请运用刚掌握的规律调节其余参数，令${baseSpec.primaryLabel.zh}稳定在 ${targetMin}～${targetMax} ${baseSpec.primaryUnit}！`;

        const promptEn =
          tier === 4 &&
          secondaryMin !== undefined &&
          secondaryMax !== undefined &&
          baseSpec.secondaryLabel
            ? `[Field Incident · Stress Test] "${incTitle.en}"! External conditions locked ${lockedCtrl.label.en} at ${lockedVal}${lockedCtrl.unit}. Adapt the remaining knobs so ${baseSpec.primaryLabel.en} ∈ [${targetMin}, ${targetMax}] ${baseSpec.primaryUnit} and ${baseSpec.secondaryLabel.en} ∈ [${secondaryMin}, ${secondaryMax}] ${baseSpec.secondaryUnit ?? ''}!`
            : `[Field Incident · Apply Law] "${incTitle.en}"! Field conditions locked ${lockedCtrl.label.en} at ${lockedVal}${lockedCtrl.unit}. Apply the physical law to tune remaining controls into ${targetMin}–${targetMax} ${baseSpec.primaryUnit}!`;

        return {
          incidentTitle: incTitle,
          incidentPrompt: { zh: promptZh, en: promptEn },
          lockedKey,
          startState,
          solutionState: sol,
          targetMin,
          targetMax,
          secondaryMin,
          secondaryMax,
        };
      }
    }
  }

  // Fallback: pick guaranteed non-overlapping start state by shifting one unlocked knob away from sol
  const fallbackSol = makeFromFracs(0.75, 0.35, 0.65);
  const fbEval = evaluateParametricPhysics(baseSpec, fallbackSol);
  const pVal = fbEval.primaryValue;
  const halfSpan = Math.max(0.08, Math.abs(pVal) * baseTol);
  const targetMin = Number(Math.max(0, pVal - halfSpan).toFixed(2));
  const targetMax = Number(
    (baseSpec.primaryUnit === '%'
      ? Math.min(100, pVal + halfSpan)
      : pVal + halfSpan
    ).toFixed(2)
  );
  const altCtrl = ctrlMap[altKey];
  const farVal =
    Math.abs(fallbackSol[altKey] - altCtrl.min) > Math.abs(altCtrl.max - fallbackSol[altKey])
      ? altCtrl.min
      : altCtrl.max;
  const startState: ParametricLabState = {
    ...fallbackSol,
    [altKey]: farVal,
    faultCleared: true,
  };
  const incTitle = meta.incidentTitles[seedIdx % meta.incidentTitles.length];
  return {
    incidentTitle: incTitle,
    incidentPrompt: {
      zh: `【突发工况 · 实战迁移】「${incTitle.zh}」触发！${meta.incidentVerb.zh} 目标：${baseSpec.primaryLabel.zh} ∈ [${targetMin}, ${targetMax}] ${baseSpec.primaryUnit}。`,
      en: `[Field Incident] "${incTitle.en}"! ${meta.incidentVerb.en} Target: ${baseSpec.primaryLabel.en} ∈ [${targetMin}, ${targetMax}] ${baseSpec.primaryUnit}.`,
    },
    lockedKey,
    startState,
    solutionState: fallbackSol,
    targetMin,
    targetMax,
  };
}

/**
 * Helper to derive the effective ParametricLabSpec for the active step ('calibrate' vs 'field').
 */
export function getActiveParametricSpec(
  baseSpec: ParametricLabSpec,
  phase: 'predict' | 'calibrate' | 'field'
): ParametricLabSpec {
  if (phase !== 'field' || !baseSpec.fieldChallenge) {
    return baseSpec;
  }
  const fc = baseSpec.fieldChallenge;
  return {
    ...baseSpec,
    playMode:
      fc.secondaryMin !== undefined && fc.secondaryMax !== undefined
        ? 'dual_constraint'
        : 'direct_explore',
    faultLabel: fc.requiresFaultRepair ? fc.faultLabel : undefined,
    blindControlKey: undefined,
    targetMin: fc.targetMin,
    targetMax: fc.targetMax,
    secondaryMin: fc.secondaryMin,
    secondaryMax: fc.secondaryMax,
  };
}

/* ===================== 5. UNIVERSAL MASTERY TAKEAWAY CARD FOR ALL 1,000 LEVELS ===================== */

const CHAPTER_TAKEAWAYS: Record<number, MasteryTakeawaySpec> = {
  0: {
    coreRule: {
      zh: '一切电现象都起源于带负电的电子在原子能带与电磁场中的运动：电势差驱动漂移，电流激发磁场，变化磁场又生出电场。',
      en: 'All electricity originates from electrons moving across atomic bands and EM fields: voltage drives drift, current creates magnetism, and changing flux induces electric fields.',
    },
    realWorldApp: {
      zh: '从铜导线导电、硅芯片 PN 结二极管到 5G 天线电磁波发射，现代科技大厦全建立在微观电子与麦克斯韦方程组之上。',
      en: 'From copper wiring and silicon PN junctions to 5G antennas, all modern electronics stand on microscopic electrons and Maxwell’s equations.',
    },
  },
  1: {
    coreRule: {
      zh: '完整闭合回路才能形成电流；串联分压等流、并联分流独立，欧姆定律 I = U / R 决定每一条支路的安危。',
      en: 'Current flows only in a closed loop; series shares current while parallel branches stay independent, all governed by Ohm’s Law I = U / R.',
    },
    realWorldApp: {
      zh: '家里的卧室走廊双控灯（串联/双掷开关）、并联配电插座以及防止短路的空气开关，就是第一篇电路规律的日常化身。',
      en: 'Hallway two-way light switches, parallel wall outlets, and short-circuit breakers are direct everyday applications of these foundational circuits.',
    },
  },
  2: {
    coreRule: {
      zh: '基尔霍夫定律、RC 充放电与 MOSFET 电子开关把连续的模拟电压变成了可控的 0V/5V 离散逻辑，完成了从物理到数字的惊险一跃！',
      en: 'Kirchhoff’s laws, RC transients, and MOSFET switches turn continuous analog voltage into crisp 0V/5V logic — bridging physics into computing!',
    },
    realWorldApp: {
      zh: '你手机处理器里封装着超过 150 亿颗纳米级 CMOS 晶体管，每一颗都像你在 2-16 关搭的那样以近乎零静态功耗高速开关。',
      en: 'Your smartphone SoC packs 15+ billion nanoscale CMOS transistors switching cleanly at near-zero static power — identical in principle to your 2-16 CMOS NAND!',
    },
  },
  3: {
    coreRule: {
      zh: '与非门（NAND）具有逻辑完备性：仅靠 NAND 的组合就能构造 NOT、AND、OR、XOR 等全部布尔函数，这是数字芯片设计的基石。',
      en: 'NAND is functionally complete: combining NAND alone constructs NOT, AND, OR, XOR, and every possible Boolean function.',
    },
    realWorldApp: {
      zh: '固态硬盘里的 NAND Flash 闪存、芯片综合工具（EDA）底层的标准单元库，以及加密与校验常用的异或门（XOR），全源于布尔代数。',
      en: 'NAND Flash SSDs, ASIC standard-cell libraries, and cryptographic/parity XOR circuits all spring directly from Boolean gate synthesis.',
    },
  },
  4: {
    coreRule: {
      zh: '二进制用 0/1 电平表达任意数字：半加器与全加器靠 XOR 求本位、AND 求进位，级联起来就组成了计算机的算术逻辑单元（ALU）。',
      en: 'Binary encodes numbers in 0/1 bits: adders use XOR for sum and AND for carry, cascading into the CPU’s Arithmetic Logic Unit (ALU).',
    },
    realWorldApp: {
      zh: '你每次刷视频、玩 3D 游戏或运行 AI 大模型矩阵乘法，背后都是数百万个高速二进制加法器与多路选择器在纳秒内并行运算。',
      en: 'Every video frame, 3D shader, and AI matrix multiply executes across millions of cascaded binary adders and multiplexers in nanoseconds.',
    },
  },
  5: {
    coreRule: {
      zh: '组合逻辑没有记忆，但引入反馈与延迟（锁存器 / 触发器）后电路就拥有了“时间”与“状态”，让机器记住过去并按时钟节拍演化。',
      en: 'Adding feedback and clocked delay turns stateless logic into latches, flip-flops, and counters — giving circuits memory and a sense of time.',
    },
    realWorldApp: {
      zh: 'CPU 内部的 L1/L2 高速缓存（SRAM）、程序计数器（PC）以及交通信号灯有限状态机，全部由亿万个时钟同步触发器编织而成。',
      en: 'CPU L1/L2 SRAM caches, program counters, and real-time finite state machines are built from billions of synchronized flip-flops.',
    },
  },
  6: {
    coreRule: {
      zh: '将寄存器、ALU、程序计数器与控制译码器通过总线连成一体，硬件就能自动“取指 → 译码 → 执行”，诞生真正的通用计算机！',
      en: 'Connecting registers, ALU, program counter, and control decoder over a shared bus lets hardware autonomously Fetch → Decode → Execute!',
    },
    realWorldApp: {
      zh: '从嵌入式单片机（STM32 / ESP32）到桌面 x86 / ARM / RISC-V 处理器，底层依然延续着你亲手搭建的冯·诺依曼 / 哈佛数据通路。',
      en: 'From STM32 microcontrollers to ARM, RISC-V, and x86 processors, every CPU still runs the exact register-ALU-control datapath you assembled.',
    },
  },
  7: {
    coreRule: {
      zh: '汇编指令是机器码的人类可读映射：仅靠数据搬运（MOV）、算术逻辑（ALU）与条件跳转（JMP），就能写出任意图灵完备的程序！',
      en: 'Assembly maps directly to machine opcodes: just MOV, ALU ops, and conditional branches (JMP) unlock full Turing-complete computation!',
    },
    realWorldApp: {
      zh: '操作系统内核引导程序、航天器实时飞控固件与高性能 SIMD 算子底层，依然用汇编精准压榨每一个时钟周期。',
      en: 'OS bootloaders, aerospace real-time flight firmware, and hand-tuned SIMD kernels still rely on assembly for cycle-exact control.',
    },
  },
  8: {
    coreRule: {
      zh: '当硬件没有内置乘法或除法指令时，算法就是软件的魔法：移位加、辗转相除与位掩码让极简 CPU 也能求解复杂数学问题。',
      en: 'When hardware lacks complex ops, algorithms bridge the gap: shift-add, Euclidean GCD, and bitmasks solve rich math on minimalist silicon.',
    },
    realWorldApp: {
      zh: '现代通信协议里的位计数（Popcount）、流加密（XOR Cipher）与 RSA 密码学底层求最大公约数（GCD），都在日常每秒运行数十亿次。',
      en: 'Popcount in telemetry, XOR stream ciphers, and Euclidean GCD in RSA cryptography run billions of times every second across the internet.',
    },
  },
  9: {
    coreRule: {
      zh: '数据结构与状态机把零散字节组织成有序信息：压缩（RLE）、滤波（中值）与搜索算法赋予机器感知世界与自主决策的能力。',
      en: 'Data structures and state machines turn raw bytes into intelligence — powering compression (RLE), median filtering, and autonomous navigation.',
    },
    realWorldApp: {
      zh: '图片传真压缩算法、无人机传感器抗噪中值滤波、以及扫地机器人自主脱困导航，都是这些经典底层算法的直接落地。',
      en: 'Image compression, drone IMU median denoising, and autonomous robot navigation all deploy these classic low-level algorithms.',
    },
  },
  10: {
    coreRule: {
      zh: '《编码》核心洞见：莫尔斯电码、继电器开关与二进制本质上是同一件事——用最简单的通断信号，一层层抽象出整台计算机。',
      en: 'CODE insight: Morse code, telegraph relays, and binary logic are one unified idea — stacking simple ON/OFF signals into a complete computer.',
    },
    realWorldApp: {
      zh: '网络光纤脉冲、ASCII/Unicode 字符编码与电话交换网络，全都是用 0/1 编码承载人类语言与知识的活生生范例。',
      en: 'Fiber-optic pulses, ASCII/Unicode text encoding, and digital telecom networks all carry human knowledge via layered binary codes.',
    },
  },
  11: {
    coreRule: {
      zh: '《Nand2Tetris》核心洞见：每一层抽象只需关心“接口做什么”，就能从一颗 NAND 出发一路搭出 Hack ALU、RAM、PC 与完整计算机。',
      en: 'Nand2Tetris insight: Clean abstraction interfaces let you climb systematically from a single NAND gate up to a full Hack ALU, RAM, and CPU.',
    },
    realWorldApp: {
      zh: '现代芯片工程团队正是依靠模块化接口分工：有人设计门级单元，有人设计指令集，有人写编译器，最终拼出完整的电脑与手机。',
      en: 'Real semiconductor teams scale the exact same way — cleanly dividing cell libraries, ISA hardware, and compilers across abstraction boundaries.',
    },
  },
  12: {
    coreRule: {
      zh: '《But How Do It Know?》核心洞见：计算机没有任何“魔法”，只是由时钟节拍器驱动的存储单元、总线与译码开关按部就班地搬运比特。',
      en: 'Scott-CPU insight: There is zero magic inside a computer — only clocked memory cells, shared buses, and decoders methodically moving bits.',
    },
    realWorldApp: {
      zh: '理解了 1-Bit 锁存单元、三态总线与控制步进器，你就真正看穿了任何一台计算机主板的“黑盒”。',
      en: 'Once you master the 1-bit cell, shared bus, and stepper decoder, the motherboard inside every computer stops being a black box forever.',
    },
  },
  13: {
    coreRule: {
      zh: '《The Pattern on the Stone》核心洞见：只要物理载体能稳定表达 0/1 并组合出通用逻辑，石头（硅片）就能承载无穷无尽的算法与智能。',
      en: 'Hillis insight: Any physical medium supporting reliable 0/1 universal logic turns simple silicon patterns into boundless computation and AI.',
    },
    realWorldApp: {
      zh: '从硅基 GPU 训练人工智能大模型，到未来的光子计算与量子逻辑门，本质都是在新的物理载体上重演这套通用的信息规律。',
      en: 'From silicon GPUs training AI models to photonic and quantum gates, every computing frontier replays these universal laws of information.',
    },
  },
  14: {
    coreRule: {
      zh: '从强电电网（HVDC 输电、整流滤波、H 桥与三相电机）到弱电微控（光耦隔离、PWM 调速），能量与信息在电力电子技术中合二为一！',
      en: 'Power electronics unites heavy energy (HVDC, rectifiers, H-bridges, BLDC motors) with smart digital control (isolation, PWM, microgrids)!',
    },
    realWorldApp: {
      zh: '新能源汽车电驱系统、高铁牵引变流器、工业机器人与零碳光储微电网，正是强电与弱电跨界融合的巅峰工程应用。',
      en: 'EV drivetrains, high-speed rail inverters, industrial robots, and smart renewable microgrids are the pinnacle of power-plus-digital engineering.',
    },
  },
};

export function getFormulaTakeaway(
  formulaKind: ParametricFormulaKind,
  conceptName?: BiText
): MasteryTakeawaySpec {
  const base = FORMULA_CURRICULUM[formulaKind];
  if (!conceptName) {
    return { coreRule: base.coreRule, realWorldApp: base.realWorldApp };
  }
  return {
    coreRule: {
      zh: `【${conceptName.zh}】${base.coreRule.zh}`,
      en: `[${conceptName.en}] ${base.coreRule.en}`,
    },
    realWorldApp: base.realWorldApp,
  };
}

export function getLevelMasteryTakeaway(level: GameLevel): MasteryTakeawaySpec {
  if (level.objective.kind === 'analog_chesterton_fence') {
    return {
      coreRule: {
        zh: `【${level.title.zh}】动刀拆旧电路前先做极端工况验证：把纯粹浪费成本与功耗的“祖母小烤盘”彻底砍掉，但牢牢保住防浪涌、防反接等“切斯特顿安全护栏”！`,
        en: `[${level.title.en}] Verify worst-case stress before dismantling legacy circuits: slash pointless 'Grandma’s Roasting Pan' bloat while preserving life-saving 'Chesterton’s Fence' surge and reverse-polarity guards!`,
      },
      realWorldApp: {
        zh: '汽车电子 ECU 防反接二极管、航天板卡降本减重（Idiot Index 审计）与电网浪涌限流设计，每天都在做“砍冗余、留护栏”的第一性工程权衡。',
        en: 'Automotive ECU reverse-polarity guards, aerospace Idiot-Index weight reduction, and surge-limited industrial boards apply this exact cut-bloat-keep-guards discipline every day.',
      },
    };
  }
  if (level.objective.kind === 'digital_chesterton_fence') {
    return {
      coreRule: {
        zh: `【${level.title.zh}】先回到最底层的真值表事实，再用布尔代数（双重否定、德摩根定律）压榨到理论最少逻辑门——既彻底清零惯性税，又不破坏哪怕一行功能护栏！`,
        en: `[${level.title.en}] Return to raw truth-table ground truth and reduce with Boolean laws (double negation, De Morgan) to the theoretical minimum gate count—zero inertia tax, 100% functional integrity!`,
      },
      realWorldApp: {
        zh: '现代芯片综合工具（EDA Logic Synthesis）在流片前会把百万级冗余门电路压缩到最简，直接决定芯片面积成本、最高主频与每瓦算力。',
        en: 'Modern silicon EDA logic synthesis collapses millions of redundant gates down to minimal equivalents before tape-out—directly governing die cost, clock speed, and battery life.',
      },
    };
  }
  if (level.parametricSpec?.takeaway) {
    return level.parametricSpec.takeaway;
  }
  if (level.parametricSpec) {
    return getFormulaTakeaway(level.parametricSpec.formulaKind, level.conceptName);
  }
  const chTakeaway = CHAPTER_TAKEAWAYS[level.chapterId] ?? CHAPTER_TAKEAWAYS[1];
  return {
    coreRule: {
      zh: `【${level.title.zh} · ${level.conceptTag.zh}】${chTakeaway.coreRule.zh}`,
      en: `[${level.title.en} · ${level.conceptTag.en}] ${chTakeaway.coreRule.en}`,
    },
    realWorldApp: chTakeaway.realWorldApp,
  };
}
