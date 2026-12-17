import {
  DistrictFirstPrinciplesDossier,
  DistrictId,
  FeynmanOption,
  FeynmanQuizSpec,
  GameLevel,
  InertiaTaxAudit,
  ParametricFormulaKind,
} from '../sim/types';

/* ============================================================================
 * FIRST PRINCIPLES THINKING ENGINE ("知其然，更知其所以然")
 * Grounded in the 4-layer First Principles framework:
 *   1. Break Invisible Copying (Facts vs Assumptions)
 *   2. Deconstruct to Actionable Root (5 Whys, Idiot Index, Chesterton's Fence)
 *   3. Rebuild from Verified Facts & Feynman Plain-Language Test
 *   4. Know Boundaries (Package verified modules vs. X-Ray back to physics)
 * ============================================================================ */

interface FeynmanTemplate {
  truth: { zh: string; en: string };
  jargon: { zh: string; en: string };
  myth: { zh: string; en: string };
  truthNote: { zh: string; en: string };
  jargonNote: { zh: string; en: string };
  mythNote: { zh: string; en: string };
}

const FORMULA_FEYNMAN: Record<ParametricFormulaKind, FeynmanTemplate> = {
  resistivity_wire: {
    truth: {
      zh: '导线就像电子的高速公路：路越长越挤、材质越粗糙阻力越大，把路拓宽（增大截面积）就能让电子顺畅通行、减少发热。',
      en: 'A wire is a highway for electrons: longer or rougher roads resist flow, while widening the lanes (cross-section) lowers resistance and heat.',
    },
    jargon: {
      zh: '由于金属晶格声子散射张量与费米面态密度各向异性耦合，导致宏观测得阻值呈现非线性偏移。',
      en: 'Anisotropic coupling between lattice phonon scattering tensors and Fermi surface density induces macroscopic impedance drift.',
    },
    myth: {
      zh: '电线里的电阻会把流过的电流吃掉一部分，所以越往导线后面电流越小。',
      en: 'Resistance eats up electrons along the wire, so current is always smaller at the far end of the wire.',
    },
    truthNote: {
      zh: '说人话抓住了本质！R = ρL/S 讲的就是电子通道的“粗糙度×长度÷宽度”。',
      en: 'Crystal-clear plain truth! R = ρL/S is literally roughness × length ÷ lane width.',
    },
    jargonNote: {
      zh: '警惕专业黑话！堆砌“声子散射张量”听着唬人，却没给外行讲清粗细长短如何改变电阻。',
      en: 'Watch out for jargon! Fancy words hide the simple geometry of length and thickness.',
    },
    mythNote: {
      zh: '经典误区！同一根串联导线里电流处处相等，电阻消耗的是电能（转化为热），不是“吃掉电流”。',
      en: 'Classic myth! Current is identical along a single wire; resistance converts electrical energy into heat, not disappearing charge.',
    },
  },
  coulomb_force: {
    truth: {
      zh: '两个电荷隔空互相推拉：带电量越大力越大，距离拉远到 2 倍，引力/斥力会骤降到原来的 1/4。',
      en: 'Charges push or pull across space: more charge boosts force, and doubling distance drops force to one quarter.',
    },
    jargon: {
      zh: '静电场源的规范势梯度在三维欧氏流形中遵循球对称通量守恒算符的逆平方衰减律。',
      en: 'The electrostatic gauge potential gradient follows a spherically symmetric flux-conservation inverse-square operator.',
    },
    myth: {
      zh: '距离拉远 2 倍，静电力也正好跟着减小一半，就像拉一根普通橡皮筋。',
      en: 'Doubling the distance simply cuts electrostatic force in half, like stretching a linear spring.',
    },
    truthNote: {
      zh: '一针见血！“距离翻倍、力剩四分之一”正是三维空间里平方反比律的核心直觉。',
      en: 'Spot on! Double the distance → 1/4 the force is the heart of the inverse-square law.',
    },
    jargonNote: {
      zh: '黑话陷阱！外行听完“规范势梯度”完全不知道距离变远到底会发生什么。',
      en: 'Jargon trap! Saying "gauge potential gradient" explains nothing about how distance weakens force.',
    },
    mythNote: {
      zh: '直觉偏差！库仑力是平方反比（1/r²），距离翻倍力变成 1/4 而不是 1/2。',
      en: 'Common misconception! Coulomb force obeys 1/r², so 2× distance means 1/4 force, not 1/2.',
    },
  },
  capacitor_geo: {
    truth: {
      zh: '电容就像存电荷的平板水库：极板面积越大、两板贴得越近、中间绝缘介质越好，能存住的电荷就越多。',
      en: 'A capacitor is a charge reservoir: wider plates, smaller gap, and better dielectric let it hold more charge at the same voltage.',
    },
    jargon: {
      zh: '极化束缚电荷在平行边界条件下通过电位移矢量的亥姆霍兹分解重塑了介电储能泛函。',
      en: 'Bound polarization charges reshape the dielectric energy functional via Helmholtz decomposition of the displacement field.',
    },
    myth: {
      zh: '两块金属板离得越远，中间空间越大，能塞进去的电就越多。',
      en: 'Pulling the metal plates farther apart creates more room between them, so capacitance increases.',
    },
    truthNote: {
      zh: '通透！正负电荷隔空互相吸引，靠得越近吸得越紧，所以间距 d 越小电容量 C 反而越大。',
      en: 'Exactly! Opposite charges attract harder when closer, so smaller gap d stores more charge.',
    },
    jargonNote: {
      zh: '这是典型的术语遮羞布！没讲清面积 A、间距 d 和介质 ε 到底怎么影响储电能力。',
      en: 'Classic jargon mask! It avoids explaining how area A, gap d, and dielectric ε actually work.',
    },
    mythNote: {
      zh: '反直觉误区！电容不是靠“空隙体积”装电，而是靠两极板近距离互相吸住电荷，拉远反而存不住。',
      en: 'Counter-intuitive trap! Capacitors store charge by mutual attraction across the gap—pulling plates apart weakens capacitance.',
    },
  },
  ohm_dc: {
    truth: {
      zh: '串联电路里电压像推力、电阻像通道阻力：流过串联元件的电流处处相等，谁的电阻大，谁分担到的电压就越多（I = V / R总）。',
      en: 'Voltage is the push and resistance is the squeeze: series parts share the exact same current, and larger resistance takes a larger share of voltage (I = V / Rtotal).',
    },
    jargon: {
      zh: '双端线性无源网络在基尔霍夫回路矩阵下的本征电压投影由阻性权重的归一化比值唯一确定。',
      en: 'The eigen-voltage projection of a passive two-port resistive network is uniquely determined by normalized impedance weights.',
    },
    myth: {
      zh: '只要在回路里串电阻，就能直接把流过电池的电流一半吃掉，所以电池后半段电流更小。',
      en: 'Adding a resistor consumes part of the current along the way, leaving less current returning to the battery.',
    },
    truthNote: {
      zh: '讲透了！欧姆定律 I = V/R总 与串联等流，是一切直流分析最硬核的第一性底座。',
      en: 'Nailed it! Ohm’s Law I = V/Rtotal and equal series current form the bedrock of all DC analysis.',
    },
    jargonNote: {
      zh: '黑话警告！把简单的推力与阻力包装成“本征电压投影”，反而掩盖了物理直觉。',
      en: 'Jargon alert! Wrapping simple push-vs-resistance in matrix buzzwords obscures real physics.',
    },
    mythNote: {
      zh: '经典误区！同一条串联回路里电流处处相等，电阻只是调小整圈的流速并按阻值比例分配电压。',
      en: 'Classic myth! Current is identical around a series loop; resistance throttles flow rate and splits voltage.',
    },
  },
  electrochem_cell: {
    truth: {
      zh: '真实电池内部藏着“看不见的内阻”：对外供电电流越大，电池自己内部白白烧掉的压降和热量（I·r内、I²r内）就越多，端电压就会往下掉！',
      en: 'Every real battery hides internal resistance: the harder you draw current, the more voltage and heat (I·r, I²r) gets wasted inside the battery itself!',
    },
    jargon: {
      zh: '电化学极化过电势在法拉第双电层界面引发非线性浓差阻抗耗散，导致开路电动势发生观测偏移。',
      en: 'Electrochemical polarization overpotential induces nonlinear concentration impedance across the Faradaic double layer.',
    },
    myth: {
      zh: '只要电池标着 12V，不管接多大功率负载，电池两端的实际电压永远纹丝不动保持 12.0V。',
      en: 'A battery labeled 12V will always hold an exact 12.0V at its terminals no matter how heavy the load.',
    },
    truthNote: {
      zh: '抓到要害了！这就是为什么冬天电动车一猛踩电门续航狂掉——低温让电池内阻飙升，压降和发热都在电芯内部被吃掉了！',
      en: 'Bullseye! That is why cold-weather EVs sag under heavy throttle—rising internal resistance eats voltage inside the cell!',
    },
    jargonNote: {
      zh: '黑话陷阱！“法拉第双电层浓差阻抗”远不如“电池自带隐形内阻，拉大电流自己先发热掉压”直白。',
      en: 'Jargon trap! Plain language ("hidden internal resistance burns voltage under heavy load") explains it far better.',
    },
    mythNote: {
      zh: '理想模型盲区！只有理想电源端电压恒定；真实电池都带内阻 r，端电压 V = E - I·r 会随电流增大而下坠。',
      en: 'Ideal-model blind spot! Real cells obey V = E - I·r, so terminal voltage drops whenever current rises.',
    },
  },
  rc_transient: {
    truth: {
      zh: '电阻越大、电容越大，给电容充放电就像用细吸管灌大水桶，电压爬升得越慢（时间常数 τ = R×C）。',
      en: 'Larger R and C act like filling a huge bucket through a thin straw—voltage rises more slowly (τ = R×C).',
    },
    jargon: {
      zh: '一阶线性时不变系统的指数响应由复频域左半平面单极点的倒数模态时间尺度支配。',
      en: 'The exponential trajectory of a first-order LTI network is governed by the inverse left-half-plane pole time scale.',
    },
    myth: {
      zh: '只要合上开关，电容两端电压就会瞬间从 0 跳到电源电压，和电阻大小无关。',
      en: 'Closing the switch instantly jumps capacitor voltage to supply voltage regardless of resistance.',
    },
    truthNote: {
      zh: '形象精准！τ = R×C 决定了芯片复位、按键消抖和延时电路的“快慢节奏”。',
      en: 'Crystal clear! τ = R×C sets the timing rhythm for resets, debounce, and analog filters.',
    },
    jargonNote: {
      zh: '黑话警报！用“复频域单极点”搪塞外行，说明还没用生活直觉真正吃透充放电。',
      en: 'Jargon alert! Dropping "left-half-plane pole" hides the simple straw-and-bucket charging picture.',
    },
    mythNote: {
      zh: '常见误区！电容电压不能突变，必须靠电流一点点把电荷搬进去，电阻限流越大充得越慢。',
      en: 'Common myth! Capacitor voltage cannot jump instantaneously; R limits how fast charge flows in.',
    },
  },
  rlc_resonance: {
    truth: {
      zh: '电感和电容就像推秋千：只有外加频率刚好撞上它俩的固有节奏（谐振频率），能量才来回接力、振幅冲到最高！',
      en: 'L and C act like pushing a playground swing: match the circuit’s natural frequency and energy bounces back and forth at peak response!',
    },
    jargon: {
      zh: '二阶无源网络的虚部电抗在拉普拉斯共轭极点处发生零相移奇异性抵消。',
      en: 'Imaginary reactance components undergo zero-phase singularity cancellation at conjugate Laplace poles.',
    },
    myth: {
      zh: '收音机调台是靠把天线拉长拉短直接切掉不需要的电波，跟电感电容频率无关。',
      en: 'Tuning a radio physically chops away unwanted waves with the antenna rather than using LC resonance.',
    },
    truthNote: {
      zh: '绝佳比喻！收音机选台、无线充电高效传能，靠的都是把频率对准 LC “推秋千”的谐振点。',
      en: 'Spot on! Radio tuning and wireless charging both work by matching the LC "swing" frequency.',
    },
    jargonNote: {
      zh: '专业黑话！“拉普拉斯共轭极点”让人云里雾里，远远不如“推秋千踩准节奏”直白深刻。',
      en: 'Jargon alert! Fancy Laplace phrasing obscures the intuitive swing-pushing energy exchange.',
    },
    mythNote: {
      zh: '误区纠正！空间里所有电台信号同时打在天线上，靠的正是调节 LC 谐振频率只把目标电台放大出来。',
      en: 'Myth busted! All stations hit the antenna simultaneously; LC resonance selectively amplifies only one.',
    },
  },
  faraday_emf: {
    truth: {
      zh: '不是有磁铁就能发电，必须是磁场“正在变化”（切割或增减）才会推动电子产生感应电压；匝数越多、变越快，电压越高。',
      en: 'A stationary magnet generates nothing—only a CHANGING magnetic field pushes electrons; more turns and faster change give higher voltage.',
    },
    jargon: {
      zh: '法拉第旋度算符表明非保守电场的环路积分与法向磁通密度的全时间偏导呈负比例映射。',
      en: 'The curl operator maps non-conservative electric circulation negatively to the total time derivative of normal flux density.',
    },
    myth: {
      zh: '只要把一块超强磁铁死死贴在铜线圈旁边不动，就能一直源源不断发出电来。',
      en: 'Parking a super-strong magnet motionless next to a copper coil produces endless continuous electricity.',
    },
    truthNote: {
      zh: '正中靶心！动起来、变起来才有电，这就是发电机必须不停旋转、变压器只能接交流电的根本原因。',
      en: 'Exact root cause! Change creates voltage—that is why generators must spin and transformers need AC.',
    },
    jargonNote: {
      zh: '黑话陷阱！“法拉第旋度算符”没点破最关键的事实：磁铁不动就没电！',
      en: 'Jargon trap! It buries the single most important fact: no change in magnetic flux = zero voltage.',
    },
    mythNote: {
      zh: '经典伪科学陷阱！静止磁场不做功、不发电，否则就成永动机了，必须有磁通变化 dΦ/dt。',
      en: 'Classic perpetual-motion myth! Static magnets do zero work; voltage requires changing flux dΦ/dt.',
    },
  },
  motor_drive: {
    truth: {
      zh: '通电导线放进磁场里就会被侧向推着走（F = BIL）：电流越大、磁场越强、导线越长，电机的推力和扭力就越大；而且转速越高反电动势越强！',
      en: 'A current-carrying wire inside a magnetic field feels a sideways push (F = BIL): more current or field yields more torque, while faster spin builds back-EMF!',
    },
    jargon: {
      zh: '带电粒子流在磁矢势叉积场中受正交洛伦兹动量通量驱动而产生宏观电磁转矩。',
      en: 'Charged streams experience orthogonal Lorentz momentum flux under magnetic cross-product fields to yield torque.',
    },
    myth: {
      zh: '电动机转动靠的是电流像水流一样直接把转子叶片吹动，不需要磁铁参与。',
      en: 'Electric motors spin because electricity blows directly against rotor blades like wind, without needing magnets.',
    },
    truthNote: {
      zh: '透彻！一切电风扇、高铁牵引电机、无人机马达，底层全都是 F = BIL 这股磁场推力。',
      en: 'Spot on! Every fan, EV traction motor, and drone propeller boils down to F = BIL.',
    },
    jargonNote: {
      zh: '黑话警告！丢一堆“磁矢势叉积场”，却不讲电流和磁场互相推着导线转的简单画面。',
      en: 'Jargon trap! Buzzwords hide the clean physical picture of current + magnetic field pushing a wire.',
    },
    mythNote: {
      zh: '常见误解！单靠电流推不动转子，必须有“电流 + 磁场”相互作用才能产生机械转矩。',
      en: 'Common myth! Current alone cannot spin a shaft; motor torque requires current interacting with a magnetic field.',
    },
  },
  transformer_ac: {
    truth: {
      zh: '变压器通过铁芯交变磁场“以匝数换电压”：副边线圈绕得比原边多，电压就升高，但总功率守恒，所以电流会按同比例变小。',
      en: 'A transformer trades turns for voltage via an alternating magnetic core: more secondary turns raise voltage while lowering current to conserve power.',
    },
    jargon: {
      zh: '互感耦合磁路在准静态磁阻平衡下实现原副边阻抗的平方匝比折射变换。',
      en: 'Mutually coupled reluctant flux paths perform quadratic turns-ratio impedance reflection under quasi-static balance.',
    },
    myth: {
      zh: '升压变压器能把电压变高好几倍，所以它顺便把电能总功率也凭空放大了好几倍。',
      en: 'A step-up transformer boosts voltage several times, creating extra free electrical power out of thin air.',
    },
    truthNote: {
      zh: '稳！能量守恒是死底线——升压必然降流，这正是特高压输电降低线损的秘密武器。',
      en: 'Rock solid! Energy conservation forces current down when voltage goes up—the secret behind HV grids.',
    },
    jargonNote: {
      zh: '黑话警告！讲“阻抗平方折射”却忘了交代能量守恒这个最底层的铁律。',
      en: 'Jargon trap! Mentioning impedance reflection without explaining power conservation misses the core law.',
    },
    mythNote: {
      zh: '违背能量守恒！变压器只改变电压和电流的配比，绝不会凭空多造出功率。',
      en: 'Violates conservation of energy! Transformers trade voltage for current without creating extra power.',
    },
  },
  hv_transmission: {
    truth: {
      zh: '输电线发热损耗按电流平方算（P损 = I²R）：把输电电压抬高 10 倍，输送同样功率的电流降到 1/10，线路浪费的热量直接狂降到 1/100！',
      en: 'Line heat loss scales with I²R: raising grid voltage 10× cuts current to 1/10 for the same power, slashing heat waste to 1/100!',
    },
    jargon: {
      zh: '长距输电通道的高压等级升级优化了视在功率潮流分布并抑制了线路欧姆耗散系数。',
      en: 'High-voltage tier escalation optimizes apparent power flow distribution and suppresses ohmic dissipation coefficients.',
    },
    myth: {
      zh: '电网用几十万伏特高压，是因为电线太长怕电压掉光，纯靠高电压“硬冲”过去。',
      en: 'Power lines use hundreds of kilovolts just to brute-force electricity farther, unrelated to current.',
    },
    truthNote: {
      zh: '一语道破！抬高电压的真正目的是“把电流压小”，从而把 I²R 发热损耗砍掉 99%。',
      en: 'Bullseye! High voltage exists to shrink current so I²R heat losses plummet by 99%.',
    },
    jargonNote: {
      zh: '黑话警报！说“优化潮流分布”绕开了核心因果：高电压 → 低电流 → I²R 剧降。',
      en: 'Jargon alert! It skips the causal chain: higher voltage → lower current → dramatically lower I²R waste.',
    },
    mythNote: {
      zh: '半懂误区！核心不是电压“硬冲”，而是同样功率 P = UI 下，U 越高 I 越小，导线发热损失按平方骤降。',
      en: 'Incomplete intuition! The magic is P = UI: higher V shrinks I, slashing I²R losses quadratically.',
    },
  },
  sensor_bridge: {
    truth: {
      zh: '传感器把温度、光线、压力先变成“电阻值的微小变化”，再跟参考电阻组成电桥/分压器，把看不见的物理变化翻译成芯片能读懂的电压信号！',
      en: 'Sensors turn temperature, light, or strain into tiny resistance changes, and a reference divider/bridge translates that change into a clean voltage the chip can read!',
    },
    jargon: {
      zh: '非平衡惠斯通电桥通过差分共模抑制矩阵对敏感元件的微扰电导梯度进行线性映射。',
      en: 'An unbalanced Wheatstone bridge linearly maps perturbed conductance gradients via a common-mode rejection matrix.',
    },
    myth: {
      zh: '电子体温计和手机亮度传感器能直接“看见”温度和光线，不需要靠电阻或电压转换。',
      en: 'Digital thermometers and light sensors directly read temperature or light without converting them into resistance or voltage.',
    },
    truthNote: {
      zh: '太精准了！现实世界的一切物理量（温湿度、压力、光强），都是靠这步“物理→电阻→电压”才进入数字世界的。',
      en: 'Spot on! Every real-world signal enters the digital world through this physics → resistance → voltage bridge.',
    },
    jargonNote: {
      zh: '黑话警告！“微扰电导梯度映射”把最精妙的“物理量翻译成电压”讲复杂了。',
      en: 'Jargon trap! Fancy phrasing hides the elegant trick of turning physical changes into readable voltage.',
    },
    mythNote: {
      zh: '常见误解！芯片只认识电压高低，一切传感器的核心使命都是把自然界的变化翻译成电信号。',
      en: 'Common myth! Chips only understand voltage—sensors exist solely to translate the physical world into volts.',
    },
  },
  buck_pwm: {
    truth: {
      zh: '开关电源不像电阻那样“把多余电压烧成热”，而是用极快开关切出占空比（比如开一半时间、关一半时间），再靠电感电容抹平，所以高效还不烫手！',
      en: 'A switching converter does not burn excess voltage as heat—it rapidly chops power on/off by duty cycle and smooths it with L and C for high efficiency!',
    },
    jargon: {
      zh: '脉宽调制斩波拓扑在连续导通模式下借助伏秒平衡方程实现直流母线降压变换。',
      en: 'PWM chopper topologies achieve DC bus buck conversion via continuous-conduction volt-second balance.',
    },
    myth: {
      zh: '手机快充头体积越小越省电，是因为里面装了个超大的降压电阻把 220V 直接消耗成了 5V。',
      en: 'Phone chargers stay cool by using a giant resistor to burn away 220V down to 5V.',
    },
    truthNote: {
      zh: '完全吃透！占空比 D 决定输出比例，开关管只处在“全通或全断”低损耗状态，效率轻松破 90%。',
      en: 'Mastered! Duty cycle D sets output voltage while the switch stays near-lossless, pushing efficiency past 90%.',
    },
    jargonNote: {
      zh: '黑话陷阱！“伏秒平衡方程”没解释清楚最关键的一点：为什么它比电阻分压省电那么多。',
      en: 'Jargon trap! It never explains WHY PWM stays cool compared to burning voltage in a resistor.',
    },
    mythNote: {
      zh: '烧机误区！用电阻把高压硬降成 5V 会把 95% 的电全变成废热，充电器一秒就化了。',
      en: 'Melting myth! Dropping voltage with a resistor wastes most energy as heat—switching PWM avoids that.',
    },
  },
  opamp_gain: {
    truth: {
      zh: '运放负反馈像一个极其听话的自动巡航：它会拼命调节输出，让两个输入端电压死死咬平，所以放大倍数只由外接两颗电阻的比值精准决定。',
      en: 'Op-amp negative feedback acts like cruise control: it drives its output to keep both inputs equal, so gain depends cleanly on the two external resistors.',
    },
    jargon: {
      zh: '高开环增益差分放大器在闭环深度负反馈下趋近于虚短虚断渐近传递函数。',
      en: 'High open-loop differential gain converges to an asymptotic virtual-short transfer function under deep feedback.',
    },
    myth: {
      zh: '放大器能把微弱信号放大 100 倍，意思是它能凭空把能量变多，不需要接电源供电。',
      en: 'An amplifier multiplies weak signals 100× out of nowhere without needing external power rails.',
    },
    truthNote: {
      zh: '抓到精髓！负反馈用“自动盯平”把狂野的开环放大驯服成精准、稳定的比例放大器。',
      en: 'Nailed it! Negative feedback tames huge raw gain into an exact, rock-steady resistor ratio.',
    },
    jargonNote: {
      zh: '黑话警告！一上来就背“虚短虚断渐近传递函数”，却没说明这是负反馈动态盯平的结果。',
      en: 'Jargon alert! Reciting "virtual short" without the cruise-control feedback mechanism is rote memorization.',
    },
    mythNote: {
      zh: '常见误区！放大器是拿外部电源的能量，照着微弱输入信号的形状“临摹放大”，绝不凭空造能。',
      en: 'Classic myth! Amplifiers sculpt energy drawn from their power supply into a larger copy of the input.',
    },
  },
  nyquist_sample: {
    truth: {
      zh: '给快速波动的信号拍照（采样），快门频率必须至少超过信号最高频率的 2 倍（奈奎斯特定理），否则拍太慢就会出现“车轮倒转”式的混叠失真！',
      en: 'Sampling a fast wave is like filming a spinning wheel: you must snap at least 2× faster than the highest frequency (Nyquist), or slow sampling creates fake "backward-spinning" aliasing!',
    },
    jargon: {
      zh: '离散狄拉克梳状冲激序列的傅里叶卷积若未满足带限频谱无交叠条件将诱发混叠伪影。',
      en: 'Fourier convolution with a discrete Dirac comb induces spectral overlap aliasing when bandlimit criteria fail.',
    },
    myth: {
      zh: '只要采样频率跟信号频率一样高（1 倍），甚至慢一点也能原封不动还原出完整波形。',
      en: 'Sampling at the exact same speed as the signal (1×) — or slightly slower — is plenty to reconstruct the wave.',
    },
    truthNote: {
      zh: '透彻！CD 音质用 44.1kHz 采样，正是因为人耳上限约 20kHz，必须大于 2 倍才能无混叠还原声音！',
      en: 'Crystal clear! Audio CDs sample at 44.1 kHz specifically because it exceeds 2× the 20 kHz human hearing limit!',
    },
    jargonNote: {
      zh: '黑话警报！丢出“狄拉克梳状冲激序列”让人懵圈，不如“拍高速车轮快门必须超过 2 倍速”一秒听懂。',
      en: 'Jargon alert! "Dirac comb convolution" hides the vivid spinning-wheel camera analogy.',
    },
    mythNote: {
      zh: '数字通信大坑！采样率 ≤ 2× 信号频率时，高频波会被错误认成不存在的低频假波（混叠失真），后期永远救不回来。',
      en: 'Classic DSP trap! Below 2× signal frequency, high frequencies fold into fake low-frequency ghosts permanently.',
    },
  },
  photon_quantum: {
    truth: {
      zh: '光是一颗颗能量包（光子），蓝紫光单颗能量高、红光能量低；能否打出电子取决于“单颗子弹够不够猛（频率）”，而不是光有多亮！',
      en: 'Light arrives in energy packets (photons): violet photons pack more punch than red; ejecting an electron depends on single-photon energy (frequency), not brightness!',
    },
    jargon: {
      zh: '量子化辐射场与金属束缚态电子发生离散能级跃迁吸收并满足功函数阈值判据。',
      en: 'Quantized radiation modes undergo discrete transition absorption against the metallic work-function threshold.',
    },
    myth: {
      zh: '只要把红光灯开得足够刺眼、功率够大，总能把金属里的光电子照出来。',
      en: 'Making a red beam bright enough will eventually knock electrons out of any metal surface.',
    },
    truthNote: {
      zh: '彻底懂了！这就是爱因斯坦拿诺奖的光电效应——单颗光子能量跨不过门槛，再亮也打不出电子。',
      en: 'True mastery! That is Einstein’s photoelectric insight: below threshold frequency, brightness alone ejects zero electrons.',
    },
    jargonNote: {
      zh: '黑话警告！没讲出“光是一颗颗能量包、拼单颗猛度不拼总数”的震撼真相。',
      en: 'Jargon trap! It misses the jaw-dropping packet-of-energy picture.',
    },
    mythNote: {
      zh: '经典物理旧假设！经典波动说以为“越亮越强”，但实验证明红光再亮也打不出高门槛金属的电子。',
      en: 'The exact classical assumption Einstein overturned! Brightness adds more weak photons, not stronger ones.',
    },
  },
  solar_mppt: {
    truth: {
      zh: '光伏板不是电压越高输出越大：空载电压最高但电流为 0，短路电流最大但电压为 0，必须把工作点卡在“电压×电流”乘积最大的弯折拐点上！',
      en: 'A solar panel’s peak power is neither at max voltage (zero current) nor max current (zero voltage)—MPPT locks onto the knee where V×I peaks!',
    },
    jargon: {
      zh: '光伏非线性伏安特性曲线的最大功率点由负载阻抗共轭匹配的一阶驻点条件确定。',
      en: 'The photovoltaic MPP is determined by the first-order stationary condition of nonlinear I-V impedance matching.',
    },
    myth: {
      zh: '把太阳能板直接短路，因为电流最大，所以发出来的总电功率也一定最大。',
      en: 'Shorting a solar panel maximizes current, so it must also produce maximum electrical power.',
    },
    truthNote: {
      zh: '精辟！功率是面积（电压×电流），两头都是 0，只有在中间拐点才能榨出每一缕阳光的最大电能。',
      en: 'Spot on! Power is V × I—zero at both extremes, peaking squarely at the knee.',
    },
    jargonNote: {
      zh: '黑话警报！说“一阶驻点条件”不如直接说清两头乘积都是 0、拐点最大。',
      en: 'Jargon alert! Saying "stationary condition" hides the simple rectangle area V×I picture.',
    },
    mythNote: {
      zh: '直觉陷阱！短路时电压为 0，所以 P = 0 × Imax = 0W，能量全浪费在板子内部发热了。',
      en: 'Intuition trap! At short-circuit V = 0, so output power V×I is literally 0W.',
    },
  },
  cmos_power: {
    truth: {
      zh: '芯片功耗跟工作电压的平方成正比（P = C·V²·f）：稍微降一点核心电压，发热量就会大幅暴跌，这就是手机降压超频和省电模式的底层秘密！',
      en: 'Chip power scales with V squared (P = C·V²·f): trimming core voltage slightly slashes heat dramatically—the secret behind mobile battery life!',
    },
    jargon: {
      zh: 'CMOS 数字逻辑阵列的动态开关耗散由等效负载电容充放电周期的二次压摆积分决定。',
      en: 'Dynamic switching dissipation in CMOS arrays is governed by quadratic voltage-swing integrals across capacitive nodes.',
    },
    myth: {
      zh: '把 CPU 电压从 1V 加到 2V，发热量只会变成原来的 2 倍，和提高一倍主频效果一样。',
      en: 'Doubling CPU voltage from 1V to 2V only doubles heat, just like doubling clock frequency.',
    },
    truthNote: {
      zh: '大师级洞察！频率是 1 次方、电压是 2 次方——电压翻倍功耗直接 ×4，所以芯片架构师拼命降压！',
      en: 'Master-level insight! Frequency is linear, voltage is squared (2× V = 4× heat)—that drives all modern chip design.',
    },
    jargonNote: {
      zh: '黑话陷阱！“二次压摆积分”绕晕了外行，核心其实就是“电压平方最烧电”。',
      en: 'Jargon trap! The core truth is simply: voltage squared dominates chip heat.',
    },
    mythNote: {
      zh: '芯片超频大坑！加压会按 V² 平方暴涨热量（2 倍电压 = 4 倍功耗），远远比单纯提频更容易烧毁芯片。',
      en: 'Overclocking trap! Raising voltage increases heat quadratically (2× V → 4× heat), much harsher than frequency.',
    },
  },
};

const CHAPTER_FEYNMAN: Record<number, FeynmanTemplate> = {
  0: {
    truth: {
      zh: '电不是神秘液体，而是原子外层可自由移动的电子在电势差推动下集体定向漂移——同时电场以接近光速传递“出发口令”。',
      en: 'Electricity is not a magic fluid—it is free outer-shell electrons drifting together under voltage while the electric field signals them near light speed.',
    },
    jargon: {
      zh: '宏观电传导源于自由费米气体在周期势场布洛赫能带中的准动量驰豫输运。',
      en: 'Macroscopic conduction arises from quasi-momentum relaxation transport of a free Fermi gas in Bloch bands.',
    },
    myth: {
      zh: '打开电灯开关瞬间亮起，是因为发电厂里的单个电子以光速直接飞进了家里的灯泡。',
      en: 'A lamp lights instantly because individual electrons sprint from the power plant into your bulb at light speed.',
    },
    truthNote: {
      zh: '直击微观本质！电子本身爬得像蜗牛，但整根电线排满电子，一端推一下、另一端几乎瞬间同时动。',
      en: 'Pure microscopic clarity! Individual electrons drift slowly, but the electric field push travels near light speed.',
    },
    jargonNote: {
      zh: '黑话陷阱！“布洛赫能带准动量驰豫”没讲出电子慢爬、电场快传的直观画面。',
      en: 'Jargon trap! Bloch band buzzwords hide the clean picture of slow drift vs. fast electric signal.',
    },
    mythNote: {
      zh: '最常见误解！单个电子漂移速度每秒不到一毫米，瞬间亮灯靠的是全线电子同时收到电场推力。',
      en: 'Super common myth! Electrons drift millimeters per second; the lamp lights instantly because all electrons in the wire move together.',
    },
  },
  1: {
    truth: {
      zh: '电路必须首尾连成闭合环路电荷才能循环流动；短路等于拆掉阻力让电流失控暴涨，所以必须用电阻限流和合理串并联保护用电器。',
      en: 'Charge needs a closed loop to circulate; a short removes resistance and sends current exploding, so resistors and proper wiring keep loads safe.',
    },
    jargon: {
      zh: '集总参数直流拓扑的节点电势解由基尔霍夫关联矩阵的非奇异线性映射所决定。',
      en: 'Lumped DC topology potentials are fixed by the nonsingular linear mapping of the Kirchhoff incidence matrix.',
    },
    myth: {
      zh: '只要把电池正极用一根线连到灯泡，电流流进去就能亮，不需要再连回电池负极。',
      en: 'Connecting only the battery (+) terminal to a bulb lets electricity flow in and light it up without a return wire.',
    },
    truthNote: {
      zh: '稳扎稳打！有去有回才是回路，控制好电阻就能把狂暴的电流驯服成安全的光和热。',
      en: 'Solid foundation! Closed return path + controlled resistance turns raw voltage into safe useful work.',
    },
    jargonNote: {
      zh: '黑话警告！拿“关联矩阵”讲最基础的闭合回路，等于没真讲透。',
      en: 'Jargon alert! Incidence matrices obscure the simple need for a complete closed loop.',
    },
    mythNote: {
      zh: '新手第一大误区！电荷必须从正极出发回到负极形成循环，单根线是死胡同，灯泡绝对不会亮。',
      en: 'Beginner trap #1! Without a return wire to (-), charge hits a dead end and zero current flows.',
    },
  },
  2: {
    truth: {
      zh: '二极管是单向止回阀，继电器和 MOSFET 是“小电控大电”的开关——一旦我们能用电去控制另一路电的通断，机器就有了“思考”的可能！',
      en: 'Diodes are one-way valves, while relays and MOSFETs let one electric signal switch another—once electricity controls electricity, machines can compute!',
    },
    jargon: {
      zh: '非线性有源器件通过 PN 结耗尽层势垒调制实现了四端网络的开关状态转移。',
      en: 'Nonlinear active devices achieve four-port state transitions via PN-junction depletion barrier modulation.',
    },
    myth: {
      zh: '电脑能算加减法，是因为硅片天生就会数数，和开关的通断没有关系。',
      en: 'Silicon chips inherently know how to count numbers, independent of simple on/off switches.',
    },
    truthNote: {
      zh: '跨时代飞跃！用电压去控制开关，正是从模拟电学跃迁到数字计算机最震撼的第一性桥梁。',
      en: 'Epoch-making insight! Electricity controlling electricity is the exact bridge from analog physics to computing.',
    },
    jargonNote: {
      zh: '黑话陷阱！没讲清楚“电控开关”为什么能让电路学会逻辑判断。',
      en: 'Jargon trap! It misses the magic of why voltage-controlled switches unlock logic.',
    },
    mythNote: {
      zh: '最大误解！硅片根本不懂数字，它只是把亿万个“电控水龙头开关”排成了精密的逻辑网络。',
      en: 'Biggest myth! Silicon does not know math—it is billions of simple electric switches arranged into logic.',
    },
  },
};

const DIGITAL_DEFAULT_FEYNMAN: FeynmanTemplate = {
  truth: {
    zh: '任何复杂的逻辑判断和算术运算，拆到最底层都能用最简单的“与非门（开关组合）”一层层搭出来；验证过就封成黑盒芯片复用，绝不重复造轮子。',
    en: 'Every complex logic rule or arithmetic unit decomposes down to simple NAND switches; once verified, package it as a chip and reuse it cleanly.',
  },
  jargon: {
    zh: '完备布尔代数的规范析取范式可在有限格结构上实现任意组合映射的同态闭包。',
    en: 'Canonical disjunctive forms of a complete Boolean algebra form homomorphic closures over finite lattices.',
  },
  myth: {
    zh: '电脑里的加法器、判断器必须用完全不同的神秘材料分别制造，彼此底层结构毫无关系。',
    en: 'Adders and decision units require completely different exotic materials with unrelated underlying circuits.',
  },
  truthNote: {
    zh: '这就是图灵完备的灵魂！用同一种简单开关，靠层次抽象就能搭出整个数字世界。',
    en: 'The soul of Turing completeness! One simple switch + clean abstraction builds the entire digital world.',
  },
  jargonNote: {
    zh: '黑话警报！丢出“有限格同态闭包”听着高深，其实就是在逃避用大白话解释开关组合。',
    en: 'Jargon alert! "Finite lattice homomorphic closure" hides the simple truth of stacking verified switches.',
  },
  mythNote: {
    zh: '常见误区！不管是加法器、内存还是 CPU 控制器，底层全是同一批逻辑开关组合出来的。',
    en: 'Common myth! Adders, memory, and CPU controllers are all built from the exact same fundamental gates.',
  },
};

const ASSEMBLY_DEFAULT_FEYNMAN: FeynmanTemplate = {
  truth: {
    zh: '所谓“程序和算法”，拆到底不过是 CPU 按时钟一拍一拍地从内存读指令、搬数据进寄存器算一笔、再决定下一拍跳去哪一条——硬件和软件在这里彻底合体！',
    en: 'Software is simply the CPU ticking step-by-step: fetch an instruction, crunch numbers in registers, and decide which address to jump to next!',
  },
  jargon: {
    zh: '冯·诺依曼图灵等价指令集架构通过微码状态机实现了符号语义向机器码的完备映射。',
    en: 'Von Neumann Turing-equivalent ISA micro-FSMs realize complete symbolic-to-opcode semantic projection.',
  },
  myth: {
    zh: '代码写好后电脑是“一眼看懂整篇文章的意思”，和底层的电平、寄存器、时钟节拍无关。',
    en: 'Computers read source code holistically like humans do, completely separate from clocks and voltage levels.',
  },
  truthNote: {
    zh: '彻底打通任督二脉！从一颗电子到一段能走迷宫的汇编，中间没有任何黑魔法。',
    en: 'Full-stack illumination! From a single electron to an autonomous maze solver—zero black magic anywhere.',
  },
  jargonNote: {
    zh: '黑话陷阱！把简单的“取指→运算→跳转”节奏藏在一堆学术名词后面。',
    en: 'Jargon trap! Hiding the crisp fetch-execute-jump heartbeat behind academic buzzwords.',
  },
  mythNote: {
    zh: '常见误解！计算机压根不“理解文章”，它只是在时钟滴答声中忠实执行每条二进制指令。',
    en: 'Common myth! CPUs never read holistically; they mechanically step through binary instructions on each clock tick.',
  },
};

const CHESTERTON_FEYNMAN: FeynmanTemplate = {
  truth: {
    zh: '拆旧系统前必须先核实每个元件存在的真实理由：删掉“祖母小烤盘”（过时冗余）能砍掉惯性税，但盲删“切斯特顿栅栏”（防反接/限流/核心逻辑）一遇突发冲击立刻炸机！',
    en: 'Verify why each part exists before cutting: deleting Grandma’s Roasting Pan slashes waste, but blindly removing Chesterton’s Fence breaks everything under real-world stress!',
  },
  jargon: {
    zh: '系统重构需在拓扑冗余度最小化约束下保持鲁棒边界条件的李雅普诺夫稳定性。',
    en: 'System refactoring minimizes topological redundancy subject to Lyapunov boundary robustness.',
  },
  myth: {
    zh: '只要常态测试下删掉一个零件系统还能照常运转，就证明那个零件一定是多余的、可以放心删。',
    en: 'If the circuit still runs normally after removing a part, that part was definitely useless and safe to delete.',
  },
  truthNote: {
    zh: '满分第一性原理思维！既不盲从旧规矩，也不在没查清初衷前瞎拆保命护栏。',
    en: 'Peak First Principles thinking! Never copy bloat blindly, and never delete a safety fence until you know what storm it blocks.',
  },
  jargonNote: {
    zh: '黑话警报！讲“李雅普诺夫稳定性”不如直接说清“烤盘能砍、保命护栏不能瞎拆”。',
    en: 'Jargon alert! Plain language ("cut bloat, keep the safety fence") beats empty buzzwords every time.',
  },
  mythNote: {
    zh: '最致命的职场/工程盲区！很多保护元件常态下看似“没干活”，可一旦电源反接或浪涌来袭，它就是唯一救命的护栏！',
    en: 'Fatal engineering trap! Safety parts look "idle" during calm weather—until a surge or reverse polarity hits!',
  },
};

function hashSeed(id: string): number {
  let h = 0;
  for (let i = 0; i < id.length; i++) {
    h = (h * 31 + id.charCodeAt(i)) >>> 0;
  }
  return h;
}

/**
 * Generates the interactive 10-second Feynman Plain-Language Verification quiz for ANY of the 1,000+ stages.
 * Players must spot the genuine plain-language root truth among a Jargon Trap and a Classic Myth!
 */
export function getFeynmanQuizForLevel(level: GameLevel): FeynmanQuizSpec {
  let tpl: FeynmanTemplate;
  if (
    level.objective.kind === 'analog_chesterton_fence' ||
    level.objective.kind === 'digital_chesterton_fence'
  ) {
    tpl = CHESTERTON_FEYNMAN;
  } else if (level.engine === 'parametric' && level.parametricSpec) {
    tpl = FORMULA_FEYNMAN[level.parametricSpec.formulaKind];
  } else if (level.engine === 'assembly') {
    tpl = ASSEMBLY_DEFAULT_FEYNMAN;
  } else if (level.engine === 'digital') {
    tpl = DIGITAL_DEFAULT_FEYNMAN;
  } else {
    tpl = CHAPTER_FEYNMAN[level.chapterId] ?? CHAPTER_FEYNMAN[1];
  }

  const base: [FeynmanOption, FeynmanOption, FeynmanOption] = [
    { kind: 'truth', text: tpl.truth, feedback: tpl.truthNote },
    { kind: 'jargon', text: tpl.jargon, feedback: tpl.jargonNote },
    { kind: 'myth', text: tpl.myth, feedback: tpl.mythNote },
  ];

  // Deterministic rotation per level so the correct plain-language truth is balanced across slots 0/1/2
  const shift = hashSeed(level.id) % 3;
  const rotated: [FeynmanOption, FeynmanOption, FeynmanOption] = [
    base[(0 + shift) % 3],
    base[(1 + shift) % 3],
    base[(2 + shift) % 3],
  ];
  const correctIndex = rotated.findIndex((o) => o.kind === 'truth') as 0 | 1 | 2;

  return {
    prompt: {
      zh: '【10 秒费曼白话验真】如果把本关原理讲给完全不懂电的外行听，哪一句才是真正说透本质的人话？（警惕堆砌黑话与常见误区！）',
      en: '[10s Feynman Plain-Language Test] Explaining this stage to a beginner, which sentence states the true root physics? (Watch out for empty jargon & myths!)',
    },
    options: rotated,
    correctIndex,
  };
}

/**
 * Computes the First Principles "Inertia Tax / Idiot Index" audit comparing user build vs theoretical minimum.
 */
export function computeInertiaTaxAudit(
  level: GameLevel,
  userCost: number
): InertiaTaxAudit {
  const minCost = Math.max(1, level.benchmarkCost || 1);
  const effectiveUser = Math.max(1, userCost || minCost);
  const extraCost = Math.max(0, effectiveUser - minCost);
  const idiotIndex = Number((effectiveUser / minCost).toFixed(2));

  if (extraCost === 0) {
    return {
      userCost: effectiveUser,
      minCost,
      extraCost: 0,
      idiotIndex,
      verdict: 'minimal',
      summaryZh: `零惯性税！你的方案已逼近本关第一性极简底线（成本比 ${idiotIndex}×），没有多余的“祖母小烤盘”！`,
      summaryEn: `Zero Inertia Tax! Your solution hits the First Principles minimum (${idiotIndex}× Idiot Index) with zero bloat!`,
    };
  }
  if (idiotIndex <= 1.35) {
    return {
      userCost: effectiveUser,
      minCost,
      extraCost,
      idiotIndex,
      verdict: 'lean',
      summaryZh: `轻微惯性税（+${extraCost}，系数 ${idiotIndex}×）：整体非常精干，点击「继续优化」可尝试挤掉最后一点冗余。`,
      summaryEn: `Lean build (+${extraCost} over minimum, ${idiotIndex}× Idiot Index): nearly minimal — try trimming the last bit of redundancy!`,
    };
  }
  return {
    userCost: effectiveUser,
    minCost,
    extraCost,
    idiotIndex,
    verdict: 'bloated',
    summaryZh: `发现惯性税（+${extraCost}，系数 ${idiotIndex}×）：方案跑通了，但比极简底线多花了 ${extraCost} 份成本——像“写 10 页周报”，建议复盘砍掉冗余！`,
    summaryEn: `Inertia Tax detected (+${extraCost}, ${idiotIndex}× Idiot Index): works, but carries extra overhead beyond the First Principles minimum!`,
  };
}

/* ============================================================================
 * ONE-PAGE FIRST PRINCIPLES DOSSIER PER ELECTRIC CITY DISTRICT (14 DISTRICTS)
 * Mirrors Card 07: True Goal ("Hole in the wall", no solution words) + Verified Facts + Myths + Chesterton's Fence
 * ============================================================================ */

export const DISTRICT_FP_DOSSIERS: Record<DistrictId, DistrictFirstPrinciplesDossier> = {
  p00_what_is_electricity: {
    districtId: 'p00_what_is_electricity',
    trueGoal: {
      zh: '让能量沿着可控路径安全送达目标负载，且不烧毁通道。',
      en: 'Deliver energy safely along a controlled path to a load without overheating the channel.',
    },
    verifiedFacts: [
      { zh: '电荷在完整闭合环路中守恒循环，不会被“用掉”。', en: 'Charge circulates conservatively in a closed loop and is never consumed.' },
      { zh: '导线电阻只由材质、长度与粗细决定（R = ρL/S）。', en: 'Wire resistance depends strictly on material, length, and cross-section (R = ρL/S).' },
      { zh: '电场信号接近光速，单个电子漂移很慢。', en: 'The electric field propagates near light speed while individual electrons drift slowly.' },
    ],
    commonMyths: [
      { zh: '误把“电流”当成会被灯泡吃掉的燃料。', en: 'Assuming current gets eaten up after passing through a lamp.' },
      { zh: '以为只接电源正极就能点亮用电器。', en: 'Assuming a single wire from (+) can light a load without a return path.' },
    ],
    chestertonFence: {
      zh: '绝缘外皮与接地保护线：常态下看似多余，一旦漏电就是唯一救命护栏！',
      en: 'Insulation & safety ground: invisible in normal operation, life-saving the instant a fault occurs!',
    },
  },
  p01_static_charge: {
    districtId: 'p01_static_charge',
    trueGoal: {
      zh: '利用电荷隔空相互作用精准控制吸附、排斥或局部电荷储存。',
      en: 'Harness action-at-a-distance electric forces to attract, repel, or store charge reliably.',
    },
    verifiedFacts: [
      { zh: '同性相斥、异性相吸，力随距离平方急剧衰减（1/r²）。', en: 'Like charges repel, opposites attract, dropping rapidly as 1/r².' },
      { zh: '两极板靠得越近、面积越大，相互吸住电荷的容量就越高。', en: 'Closer, wider plates bind more charge at the same voltage.' },
    ],
    commonMyths: [
      { zh: '以为拉大电容极板距离能腾出更多空间装更多电。', en: 'Thinking wider plate spacing creates more room for extra charge.' },
    ],
    chestertonFence: {
      zh: '防静电泄放电阻与避雷针接地通道：防止高压静电瞬间击穿脆弱芯片。',
      en: 'ESD bleed resistors & lightning grounds: silently bleed kilovolt spikes before they blow chips.',
    },
  },
  p02_dc_circuits: {
    districtId: 'p02_dc_circuits',
    trueGoal: {
      zh: '给多个不同需求的工作部件分配精准且互不干扰的电压与电流。',
      en: 'Supply exact, non-interfering voltages and currents to multiple loads safely.',
    },
    verifiedFacts: [
      { zh: '串联等流分压，并联等压分流。', en: 'Series shares current and splits voltage; parallel shares voltage and splits current.' },
      { zh: '任何节点流入电流之和必等于流出电流之和（KCL）。', en: 'Total current entering any node always equals current leaving it (KCL).' },
    ],
    commonMyths: [
      { zh: '以为并联支路越多，总电阻越大。', en: 'Thinking adding more parallel branches increases total resistance.' },
    ],
    chestertonFence: {
      zh: '串联限流电阻与总路保险丝：常态下消耗少量功率，浪涌或短路时保住整机不烧！',
      en: 'Series current-limiters & fuses: cost a tiny bit of power in calm operation, save the board in a surge!',
    },
  },
  p03_electrochem_power: {
    districtId: 'p03_electrochem_power',
    trueGoal: {
      zh: '安全储存高密度电能，并在大功率放电时把电池内耗和温升压到红线以下。',
      en: 'Store dense electrical energy safely while keeping internal battery loss and heat below safe limits.',
    },
    verifiedFacts: [
      { zh: '真实电池自带内阻 r，端电压 V = E - I·r，电流越大内耗 I²r 按平方暴涨。', en: 'Real batteries have internal resistance r (V = E - I·r); internal heat I²r rises quadratically with current.' },
      { zh: '时间常数 τ = R×C 决定了储能平滑缓冲的充放电节奏。', en: 'Time constant τ = R×C sets how smoothly energy buffers charge and discharge.' },
    ],
    commonMyths: [
      { zh: '以为电池只要标称 12V，不管接多大负载端电压都纹丝不动。', en: 'Assuming a 12V battery holds exactly 12.0V regardless of heavy current draw.' },
    ],
    chestertonFence: {
      zh: '电池管理系统 BMS 过流/过充保护与温控断路器：跳过它硬充硬放，锂电池分分钟热失控！',
      en: 'BMS overcurrent & thermal cutoffs: bypassing them turns high-energy cells into thermal-runaway hazards!',
    },
  },
  p04_magnetism: {
    districtId: 'p04_magnetism',
    trueGoal: {
      zh: '利用电与磁的双向耦合，隔空传递能量、感应电压或建立可控磁路。',
      en: 'Couple electricity and magnetism across air gaps to induce voltage, store field energy, or isolate circuits.',
    },
    verifiedFacts: [
      { zh: '只有“变化的磁场”才能产生感应电压（ε = -N·dΦ/dt），静止磁铁不发电。', en: 'Only a CHANGING magnetic flux induces voltage (ε = -N·dΦ/dt); static magnets generate nothing.' },
      { zh: '电流周围必然伴随磁场，缠成线圈配铁芯可把磁场集中成百上千倍。', en: 'Every current creates a magnetic field; coils with iron cores concentrate flux dramatically.' },
    ],
    commonMyths: [
      { zh: '以为把超强磁铁静止贴在线圈上就能一直源源不断发电。', en: 'Thinking a stationary strong magnet near a coil generates continuous electricity.' },
    ],
    chestertonFence: {
      zh: '电感续流二极管：线圈突然断电时释放反向高压脉冲，保护开关管不被击穿！',
      en: 'Flyback diodes across coils: safely circulate inductive kickback spikes when power shuts off!',
    },
  },
  p05_motors: {
    districtId: 'p05_motors',
    trueGoal: {
      zh: '把电能高效、安静、精准调速地转化为旋转或直线机械动力。',
      en: 'Convert electrical energy into smooth, high-efficiency, precisely controlled mechanical torque and speed.',
    },
    verifiedFacts: [
      { zh: '通电导线在磁场中受侧推力 F = BIL，是全部电动机的动力本源。', en: 'A current-carrying wire in a magnetic field feels F = BIL — the root of every electric motor.' },
      { zh: '电机转起来会产生反电动势，所以空载电流小、堵转瞬间电流最大最易烧线圈！', en: 'Spinning motors generate back-EMF, so stalled rotors draw huge destructive current!' },
    ],
    commonMyths: [
      { zh: '以为电机转速越快，流过线圈的电流反而越大。', en: 'Assuming faster motor spin draws higher armature current than a stalled rotor.' },
    ],
    chestertonFence: {
      zh: 'H 桥死区互锁与堵转过流保护：防上下管直通炸机和电机卡死烧毁绕组！',
      en: 'H-bridge dead-time interlock & stall protection: prevent instant shoot-through shorts and burned windings!',
    },
  },
  p06_ac_grid: {
    districtId: 'p06_ac_grid',
    trueGoal: {
      zh: '把远方电厂发出的海量电能跨越上千公里低损耗送进千家万户，并按频率精准分流。',
      en: 'Move massive power over thousands of kilometers with minimal line heat while managing AC frequency cleanly.',
    },
    verifiedFacts: [
      { zh: '同功率下电压升 10 倍，电流降为 1/10，线路 I²R 损耗骤降为 1/100。', en: '10× voltage cuts current 10× and slashes I²R line losses by 100×.' },
      { zh: '变压器严格遵守能量守恒，只换电压电流比例不造新能量；LC 谐振 f₀ = 1/(2π√LC) 决定交流选频。', en: 'Transformers strictly conserve power; LC resonance f₀ = 1/(2π√LC) governs frequency selectivity.' },
    ],
    commonMyths: [
      { zh: '以为升压变压器能凭空放大总电功率。', en: 'Assuming step-up transformers create extra free power.' },
    ],
    chestertonFence: {
      zh: '继电保护与漏电断路器：毫秒级切断故障支路，避免局部短路拖垮整座城市电网。',
      en: 'Protective relays & breakers: isolate local faults in milliseconds before the whole grid collapses.',
    },
  },
  p07_power_electronics: {
    districtId: 'p07_power_electronics',
    trueGoal: {
      zh: '在不同电压等级和交直流形态之间高效切换电能，既小巧又不发烫，同时保护设备免遭反接。',
      en: 'Convert voltage levels and AC/DC forms at 90%+ efficiency in a compact, cool, reverse-safe package.',
    },
    verifiedFacts: [
      { zh: 'PWM 开关管只处在全通或全断状态，靠占空比切能量而非靠电阻硬烧发热。', en: 'PWM switches stay fully on or fully off, regulating via duty cycle instead of burning heat.' },
      { zh: '二极管单向导通、反向截断，是天然的防反接与整流止回阀。', en: 'Diodes conduct one way and block reverse current—natural valves and rectifiers.' },
    ],
    commonMyths: [
      { zh: '以为快充降压是靠串联大电阻把多余电压吃掉。', en: 'Thinking phone chargers drop 220V to 5V using a giant series resistor.' },
    ],
    chestertonFence: {
      zh: '防反接二极管与输出缓冲电感电容：阻止电源装反烧板并把高频脉冲抹成平稳直流。',
      en: 'Reverse-polarity diodes & LC smoothing filters: stop reverse-battery damage and smooth chopped pulses.',
    },
  },
  p08_analog_electronics: {
    districtId: 'p08_analog_electronics',
    trueGoal: {
      zh: '把极其微弱的连续电信号无失真、按精确比例放大与滤波到可供处理的幅度。',
      en: 'Amplify and filter faint continuous signals cleanly and predictably without distortion or drift.',
    },
    verifiedFacts: [
      { zh: '负反馈让运放自动盯平两输入端，放大倍数由外接电阻比值精准锁定。', en: 'Negative feedback locks amplifier gain precisely to external resistor ratios.' },
      { zh: '放大器不凭空造能，输出能量来自外部直流电源轨。', en: 'Amplifiers draw all output energy from their power rails, never from nothing.' },
    ],
    commonMyths: [
      { zh: '以为放大倍数调得越高越好，忽略了电源轨削波饱和失真。', en: 'Pushing gain infinitely high while ignoring supply-rail clipping.' },
    ],
    chestertonFence: {
      zh: '负反馈回路与电源去耦电容：去掉负反馈，温和的放大器瞬间失控饱和撞轨！',
      en: 'Feedback loop & decoupling caps: remove feedback and a precision amp slams straight into saturation!',
    },
  },
  p09_signals_comms: {
    districtId: 'p09_signals_comms',
    trueGoal: {
      zh: '摆脱铜线束缚，把声音、图像与数据不失真、低误码地编码传输并还原。',
      en: 'Sample, modulate, and transmit voice and data cleanly across channels without aliasing or noise loss.',
    },
    verifiedFacts: [
      { zh: '采样频率必须严格大于信号最高频率的 2 倍（奈奎斯特定理），否则混叠失真无法挽回。', en: 'Sample rate must exceed 2× max signal frequency (Nyquist) to avoid permanent aliasing.' },
      { zh: '电磁波在真空中全以光速 c = λ·f 传播，频率越高波长越短、带宽越大。', en: 'EM waves travel at c = λ·f; higher frequency shortens wavelength and increases bandwidth.' },
    ],
    commonMyths: [
      { zh: '以为 5G 电磁波飞得比 4G 快，或采样率和信号同频就足够还原。', en: 'Thinking 5G flies faster than 4G, or 1× sampling suffices to reconstruct a wave.' },
    ],
    chestertonFence: {
      zh: '抗混叠低通滤波器与 50Ω 阻抗匹配：撤掉它们，高速信号立刻自激反射和混叠失真。',
      en: 'Anti-aliasing filters & 50Ω termination: remove them and signals drown in reflections and ghosts.',
    },
  },
  p10_sensors_actuators: {
    districtId: 'p10_sensors_actuators',
    trueGoal: {
      zh: '把自然界的温度、光线、压力等物理变化精准翻译成芯片能读懂的电压信号并驱动执行器。',
      en: 'Translate real-world temperature, light, and force cleanly into readable voltages and precise actuation.',
    },
    verifiedFacts: [
      { zh: '绝大多数传感器靠“物理量→电阻/电容微变→电桥/分压→电压”完成翻译。', en: 'Most sensors bridge physics → resistance/capacitance shift → divider/bridge → clean voltage.' },
      { zh: '惠斯通电桥能抵消电源波动，把极其微弱的阻值变化精准提炼出来。', en: 'Wheatstone bridges reject supply drift to extract tiny resistance shifts cleanly.' },
    ],
    commonMyths: [
      { zh: '以为芯片天生能“直接看见”温度和压力，不需要传感电路转换和校准。', en: 'Thinking microcontrollers directly sense temperature without voltage conversion or calibration.' },
    ],
    chestertonFence: {
      zh: '参考分压电阻与输入限流钳位：防止传感器开路悬空飘移或过压击穿 ADC 引脚。',
      en: 'Reference divider resistors & input clamps: prevent floating inputs and overvoltage ADC damage.',
    },
  },
  p11_digital_computers: {
    districtId: 'p11_digital_computers',
    trueGoal: {
      zh: '把连续多变的电压离散成抗干扰的 0 与 1，靠层次抽象搭出能执行任意算法的通用计算机。',
      en: 'Digitize noisy voltages into rock-solid 0s and 1s, then layer clean abstractions up to a universal CPU.',
    },
    verifiedFacts: [
      { zh: '与非门（NAND）具备功能完备性，可组合出所有逻辑门、加法器与内存。', en: 'NAND is functionally complete — every gate, ALU, and register can be built from it.' },
      { zh: '一旦亲手验证过底层模块，立刻封装成芯片复用（合法抄自己核实过的作业）。', en: 'Once verified from physics up, package it as a reusable IC chip to focus energy on higher layers.' },
    ],
    commonMyths: [
      { zh: '以为软件代码神奇地脱离硬件开关独立存在。', en: 'Thinking software somehow runs apart from underlying voltage switches and clocks.' },
    ],
    chestertonFence: {
      zh: '时钟同步节拍与组合防环路：删掉时钟同步触发器，异步信号竞争瞬间让状态机错乱！',
      en: 'Clocked flip-flops & cycle prevention: without synchronous timing, race conditions corrupt every state!',
    },
  },
  p12_microelectronics: {
    districtId: 'p12_microelectronics',
    trueGoal: {
      zh: '在指甲盖大的硅片上塞进百亿晶体管高速运算，同时把动态功耗和漏电发热锁死在可控区间。',
      en: 'Pack billions of fast transistors onto silicon while keeping dynamic switching heat and leakage strictly under control.',
    },
    verifiedFacts: [
      { zh: 'CMOS 动态功耗按 V² 平方增长（P = C·V²·f），降压是芯片最强的省电杠杆。', en: 'CMOS dynamic power scales as V² (P = C·V²·f) — lowering core voltage is the strongest power lever.' },
      { zh: '光伏 MPPT 必须锁在 V×I 最大的拐点，短路或空载功率均为 0。', en: 'Solar MPPT locks onto the V×I knee; both short-circuit and open-circuit deliver 0W.' },
    ],
    commonMyths: [
      { zh: '以为 CPU 电压翻倍发热量只翻倍，或太阳能板短路发电最大。', en: 'Thinking 2× CPU voltage only doubles heat, or short-circuiting a solar panel maximizes power.' },
    ],
    chestertonFence: {
      zh: 'CMOS 互补上下拉成对结构与片上去耦电容：缺了互补关断，芯片静态漏电一秒烧穿硅片！',
      en: 'Complementary CMOS pairs & on-die decoupling: without complementary cutoff, static current melts silicon!',
    },
  },
  p13_frontiers: {
    districtId: 'p13_frontiers',
    trueGoal: {
      zh: '在原子与光子尺度上驾驭量子规律，突破经典电学在发光、传感与零阻输运上的极限。',
      en: 'Harness quantum laws at atomic and photonic scales to break past classical lighting, sensing, and zero-loss limits.',
    },
    verifiedFacts: [
      { zh: '光是一颗颗光子（E = h·f），单颗能量跨过功函数门槛才能打出电子。', en: 'Light arrives as discrete photons (E = h·f); single-photon energy must exceed the work function.' },
      { zh: '半导体带隙决定了 LED 发光颜色和光电转换的量子效率上限。', en: 'Semiconductor bandgap fixes LED wavelength and quantum conversion limits.' },
    ],
    commonMyths: [
      { zh: '以为把低频红光照得足够亮就能打出高门槛金属里的光电子。', en: 'Thinking a super-bright red beam can eject electrons below threshold frequency.' },
    ],
    chestertonFence: {
      zh: '量子器件低温隔离与超导失超保护：失去保护一旦失超，巨额储能瞬间气化线圈！',
      en: 'Cryogenic isolation & quench protection: without quench guards, superconducting energy vaporizes the coil!',
    },
  },
};

export function getDistrictFirstPrinciplesDossier(
  districtId: DistrictId
): DistrictFirstPrinciplesDossier {
  return (
    DISTRICT_FP_DOSSIERS[districtId] ??
    DISTRICT_FP_DOSSIERS.p00_what_is_electricity
  );
}

/* ============================================================================
 * 6 HANDCRAFTED "CHESTERTON'S FENCE vs. GRANDMA'S ROASTING PAN" SPECIAL LABS
 * Real MNA SPICE + Digital Logic Deconstruction Challenges!
 * Players inherit a bloated legacy circuit board, must delete Grandma's Roasting Pan
 * (useless inertia bloat) WITHOUT deleting Chesterton's Fence (life-saving protection)!
 * ============================================================================ */

export const CHESTERTON_FENCE_LEVELS: GameLevel[] = [
  {
    id: 'fp-01',
    code: 'FP-01',
    chapterId: 1,
    districtId: 'p02_dc_circuits',
    era: 'workbench',
    engine: 'analog',
    title: {
      zh: '切斯特顿栅栏 ①：限流护栏 vs 祖传废电阻',
      en: 'Chesterton’s Fence 1: Limiting Guard vs. Legacy Bloat',
    },
    subtitle: {
      zh: '删掉祖母的小烤盘，但千万别拆保命护栏！',
      en: 'Cut Grandma’s Roasting Pan — Keep the Safety Fence!',
    },
    conceptTag: {
      zh: '第一性拆解 · 切斯特顿栅栏',
      en: 'First Principles · Chesterton’s Fence',
    },
    storyBrief: {
      zh: '一块祖传 12V 工业照明板塞了 5 个零件，发热严重。老工程师说“当年就这么画的，一个都不能动”——请用第一性原理逐一核实每个零件到底在防什么！',
      en: 'A legacy 12V lamp board packs 5 parts and runs hot. Old-timers swear "never touch it" — test each part from First Principles!',
    },
    taskPrompt: {
      zh: '【真目标（不含方案词）】让照明灯在 12V 正常发亮，且能扛住 18V 电网浪涌不烧毁，同时把整板元件精简到 ≤ 3 个（彻底挤掉无用耗电的惯性税）！',
      en: '[True Goal] Keep the lamp lit at 12V AND surviving an 18V grid surge, while trimming total board parts down to ≤ 3!',
    },
    allowedAnalog: ['resistor', 'bulb'],
    initialAnalog: {
      components: [
        { id: 'bat', type: 'battery', x: 3, y: 5, voltage: 12, locked: true, label: '12V' },
        { id: 'r_fence', type: 'resistor', x: 9, y: 3, resistance: 14, label: '14Ω 护栏?' },
        { id: 'bulb1', type: 'bulb', x: 15, y: 5, resistance: 10, ratedCurrent: 0.5, maxCurrent: 0.85, locked: true, label: 'LAMP' },
        { id: 'r_pan1', type: 'resistor', x: 8, y: 8, resistance: 20, label: '20Ω 祖传A' },
        { id: 'r_pan2', type: 'resistor', x: 13, y: 8, resistance: 20, label: '20Ω 祖传B' },
      ],
      wires: [
        { id: 'w1', fromComp: 'bat', fromPin: 0, toComp: 'r_fence', toPin: 0 },
        { id: 'w2', fromComp: 'r_fence', fromPin: 1, toComp: 'bulb1', toPin: 0 },
        { id: 'w3', fromComp: 'bulb1', fromPin: 1, toComp: 'bat', toPin: 1 },
        // Bloated parallel dummy heater branch (Grandma's Roasting Pan!)
        { id: 'w4', fromComp: 'bat', fromPin: 0, toComp: 'r_pan1', toPin: 0 },
        { id: 'w5', fromComp: 'r_pan1', fromPin: 1, toComp: 'r_pan2', toPin: 0 },
        { id: 'w6', fromComp: 'r_pan2', fromPin: 1, toComp: 'bat', toPin: 1 },
      ],
    },
    solutionAnalog: {
      components: [
        { id: 'bat', type: 'battery', x: 3, y: 5, voltage: 12, locked: true, label: '12V' },
        { id: 'r_fence', type: 'resistor', x: 9, y: 3, resistance: 14, label: '14Ω 护栏?' },
        { id: 'bulb1', type: 'bulb', x: 15, y: 5, resistance: 10, ratedCurrent: 0.5, maxCurrent: 0.85, locked: true, label: 'LAMP' },
      ],
      wires: [
        { id: 'w1', fromComp: 'bat', fromPin: 0, toComp: 'r_fence', toPin: 0 },
        { id: 'w2', fromComp: 'r_fence', fromPin: 1, toComp: 'bulb1', toPin: 0 },
        { id: 'w3', fromComp: 'bulb1', fromPin: 1, toComp: 'bat', toPin: 1 },
      ],
    },
    objective: {
      kind: 'analog_chesterton_fence',
      targetCount: 1,
      maxComponents: 3,
      surgeVoltage: 18,
    },
    hints: [
      {
        title: { zh: 'L1 · 拆前先查初衷', en: 'L1 · Inspect Before Cutting' },
        body: {
          zh: '看看下方两个串联在电源两端的 20Ω 电阻：它们和灯泡根本不在同一条路径上，除了白白把电变成废热还有任何作用吗？',
          en: 'Look at the bottom two 20Ω resistors wired directly across the battery — do they help the bulb at all, or just waste heat?',
        },
      },
      {
        title: { zh: 'L2 · 认清切斯特顿栅栏', en: 'L2 · Spot Chesterton’s Fence' },
        body: {
          zh: '上方与灯泡串联的 14Ω 电阻就是保命护栏！一旦拆掉它，12V 时电流直冲 1.2A（18V 浪涌更达 1.8A），远超灯泡 0.85A 烧毁红线！',
          en: 'The top 14Ω series resistor IS Chesterton’s Fence! Deleting it sends 1.2A–1.8A through the 0.85A-max lamp and burns it out!',
        },
      },
      {
        title: { zh: 'L3 · 第一性极简方案', en: 'L3 · Minimal Architecture' },
        body: {
          zh: '选中并删除下方两颗冗余电阻（祖传 A/B），仅保留 12V 电池 + 14Ω 限流护栏 + 灯泡（共 3 元件），点击验证即可双工况全通！',
          en: 'Delete both bottom dummy resistors, keeping only Battery + 14Ω resistor + Lamp (3 components total).',
        },
      },
    ],
    benchmarkCost: 3,
    benchmarkMetric: 60,
  },
  {
    id: 'fp-02',
    code: 'FP-02',
    chapterId: 2,
    districtId: 'p07_power_electronics',
    era: 'breadboard',
    engine: 'analog',
    title: {
      zh: '切斯特顿栅栏 ②：防反接止回阀 vs 冗余假负载',
      en: 'Chesterton’s Fence 2: Reverse Guard vs. Dummy Load',
    },
    subtitle: {
      zh: '常态看不出作用，电瓶一装反立刻见分晓！',
      en: 'Looks idle in calm weather — saves you when polarity flips!',
    },
    conceptTag: {
      zh: '第一性拆解 · 防反接护栏',
      en: 'First Principles · Polarity Fence',
    },
    storyBrief: {
      zh: '车载应急灯板上有 6 个元件。实习生说：“那个二极管既不发光又吃掉 0.7V，删掉灯还更亮呢！”——别听他瞎说，亲自查清谁是真护栏、谁是真累赘！',
      en: 'An intern claims "that diode steals 0.7V — delete it and the lamp gets brighter!" Check what happens when someone clips the battery backwards!',
    },
    taskPrompt: {
      zh: '【真目标（不含方案词）】让车灯正向 12V 正常点亮，且在电瓶意外反接（-12V）时彻底截断反向电流，同时把板载元件砍到 ≤ 4 个！',
      en: '[True Goal] Light the lamp at +12V AND block all current if the battery is wired backwards (-12V), using ≤ 4 total components!',
    },
    allowedAnalog: ['diode', 'resistor', 'bulb'],
    initialAnalog: {
      components: [
        { id: 'bat', type: 'battery', x: 3, y: 5, voltage: 12, locked: true, label: '12V' },
        { id: 'd_fence', type: 'diode', x: 8, y: 3, label: 'D1 止回?' },
        { id: 'r_lim', type: 'resistor', x: 13, y: 3, resistance: 12, label: '12Ω' },
        { id: 'bulb1', type: 'bulb', x: 17, y: 5, resistance: 10, ratedCurrent: 0.5, maxCurrent: 0.9, locked: true, label: 'LAMP' },
        { id: 'r_pan1', type: 'resistor', x: 8, y: 8, resistance: 15, label: '15Ω 旧烤盘1' },
        { id: 'r_pan2', type: 'resistor', x: 13, y: 8, resistance: 15, label: '15Ω 旧烤盘2' },
      ],
      wires: [
        { id: 'w1', fromComp: 'bat', fromPin: 0, toComp: 'd_fence', toPin: 0 },
        { id: 'w2', fromComp: 'd_fence', fromPin: 1, toComp: 'r_lim', toPin: 0 },
        { id: 'w3', fromComp: 'r_lim', fromPin: 1, toComp: 'bulb1', toPin: 0 },
        { id: 'w4', fromComp: 'bulb1', fromPin: 1, toComp: 'bat', toPin: 1 },
        // Redundant dummy branch
        { id: 'w5', fromComp: 'bat', fromPin: 0, toComp: 'r_pan1', toPin: 0 },
        { id: 'w6', fromComp: 'r_pan1', fromPin: 1, toComp: 'r_pan2', toPin: 0 },
        { id: 'w7', fromComp: 'r_pan2', fromPin: 1, toComp: 'bat', toPin: 1 },
      ],
    },
    solutionAnalog: {
      components: [
        { id: 'bat', type: 'battery', x: 3, y: 5, voltage: 12, locked: true, label: '12V' },
        { id: 'd_fence', type: 'diode', x: 8, y: 3, label: 'D1 止回?' },
        { id: 'r_lim', type: 'resistor', x: 13, y: 3, resistance: 12, label: '12Ω' },
        { id: 'bulb1', type: 'bulb', x: 17, y: 5, resistance: 10, ratedCurrent: 0.5, maxCurrent: 0.9, locked: true, label: 'LAMP' },
      ],
      wires: [
        { id: 'w1', fromComp: 'bat', fromPin: 0, toComp: 'd_fence', toPin: 0 },
        { id: 'w2', fromComp: 'd_fence', fromPin: 1, toComp: 'r_lim', toPin: 0 },
        { id: 'w3', fromComp: 'r_lim', fromPin: 1, toComp: 'bulb1', toPin: 0 },
        { id: 'w4', fromComp: 'bulb1', fromPin: 1, toComp: 'bat', toPin: 1 },
      ],
    },
    objective: {
      kind: 'analog_chesterton_fence',
      targetCount: 1,
      maxComponents: 4,
      requireReverseSafe: true,
    },
    hints: [
      {
        title: { zh: 'L1 · 为什么不能删二极管？', en: 'L1 · Why Keep the Diode?' },
        body: {
          zh: '二极管是典型的切斯特顿栅栏：正向看似多降了 0.7V，但验证器会自动测试“电瓶反接 -12V”，没有它反向电流立刻直灌负载！',
          en: 'The diode is Chesterton’s Fence: it looks idle forward, but blocks reverse current completely when -12V hits!',
        },
      },
      {
        title: { zh: 'L2 · 找出真正的祖母小烤盘', en: 'L2 · Spot Grandma’s Pan' },
        body: {
          zh: '底部两颗并联跨接在电源上的 15Ω 电阻纯属历史遗留热负担，删掉它们立刻把元件数降到 4 个！',
          en: 'The two 15Ω bottom resistors across the battery only waste heat—deleting them brings parts down to 4!',
        },
      },
      {
        title: { zh: 'L3 · 第一性极简方案', en: 'L3 · Minimal Architecture' },
        body: {
          zh: '删除下方 2 颗旧烤盘电阻，保留「12V → 二极管 D1 → 12Ω 电阻 → 灯泡 → 电池负极」4 元件黄金主路。',
          en: 'Delete the 2 bottom dummy resistors, keeping the 4-part chain: Battery → Diode → 12Ω → Lamp.',
        },
      },
    ],
    benchmarkCost: 4,
    benchmarkMetric: 58,
  },
  {
    id: 'fp-03',
    code: 'FP-03',
    chapterId: 2,
    districtId: 'p03_electrochem_power',
    era: 'breadboard',
    engine: 'analog',
    title: {
      zh: '切斯特顿栅栏 ③：双险合一 · 20V 浪涌与反接双杀',
      en: 'Chesterton’s Fence 3: Surge + Reverse Double Stress',
    },
    subtitle: {
      zh: '砍掉无用发热点，同时扛住高压浪涌与极性反接！',
      en: 'Eliminate thermal bloat while surviving both 20V surge & reverse polarity!',
    },
    conceptTag: {
      zh: '第一性拆解 · 双重极端抗压',
      en: 'First Principles · Dual Stress Fence',
    },
    storyBrief: {
      zh: '这台矿用头灯供电板耗电惊人（总功耗超 15W），因为前人乱加了 3 个泄放电阻。拆掉真正的浪费，同时守住“20V 浪涌不烧 + 反接零电流”两条生死红线！',
      en: 'A mining headlamp board wastes over 15W due to 3 legacy bleed resistors. Slash waste while surviving BOTH 20V surge AND reverse battery!',
    },
    taskPrompt: {
      zh: '【真目标（不含方案词）】让主灯 12V 稳定工作、扛住 20V 冲击不烧、反接 -12V 零电流，且整板 ≤ 4 个元件、静态总功耗 ≤ 7W！',
      en: '[True Goal] Lit at 12V, survives 20V surge, blocks -12V reverse, with ≤ 4 components and ≤ 7W total power!',
    },
    allowedAnalog: ['diode', 'resistor', 'bulb'],
    initialAnalog: {
      components: [
        { id: 'bat', type: 'battery', x: 3, y: 5, voltage: 12, locked: true, label: '12V' },
        { id: 'd_fence', type: 'diode', x: 8, y: 3, label: 'D1 防反接' },
        { id: 'r_fence', type: 'resistor', x: 13, y: 3, resistance: 16, label: '16Ω 抗浪涌' },
        { id: 'bulb1', type: 'bulb', x: 18, y: 5, resistance: 10, ratedCurrent: 0.45, maxCurrent: 0.8, locked: true, label: 'HEADLAMP' },
        { id: 'r_pan1', type: 'resistor', x: 8, y: 8, resistance: 12, label: '12Ω 废热1' },
        { id: 'r_pan2', type: 'resistor', x: 13, y: 8, resistance: 12, label: '12Ω 废热2' },
      ],
      wires: [
        { id: 'w1', fromComp: 'bat', fromPin: 0, toComp: 'd_fence', toPin: 0 },
        { id: 'w2', fromComp: 'd_fence', fromPin: 1, toComp: 'r_fence', toPin: 0 },
        { id: 'w3', fromComp: 'r_fence', fromPin: 1, toComp: 'bulb1', toPin: 0 },
        { id: 'w4', fromComp: 'bulb1', fromPin: 1, toComp: 'bat', toPin: 1 },
        { id: 'w5', fromComp: 'bat', fromPin: 0, toComp: 'r_pan1', toPin: 0 },
        { id: 'w6', fromComp: 'r_pan1', fromPin: 1, toComp: 'bat', toPin: 1 },
        { id: 'w7', fromComp: 'bat', fromPin: 0, toComp: 'r_pan2', toPin: 0 },
        { id: 'w8', fromComp: 'r_pan2', fromPin: 1, toComp: 'bat', toPin: 1 },
      ],
    },
    solutionAnalog: {
      components: [
        { id: 'bat', type: 'battery', x: 3, y: 5, voltage: 12, locked: true, label: '12V' },
        { id: 'd_fence', type: 'diode', x: 8, y: 3, label: 'D1 防反接' },
        { id: 'r_fence', type: 'resistor', x: 13, y: 3, resistance: 16, label: '16Ω 抗浪涌' },
        { id: 'bulb1', type: 'bulb', x: 18, y: 5, resistance: 10, ratedCurrent: 0.45, maxCurrent: 0.8, locked: true, label: 'HEADLAMP' },
      ],
      wires: [
        { id: 'w1', fromComp: 'bat', fromPin: 0, toComp: 'd_fence', toPin: 0 },
        { id: 'w2', fromComp: 'd_fence', fromPin: 1, toComp: 'r_fence', toPin: 0 },
        { id: 'w3', fromComp: 'r_fence', fromPin: 1, toComp: 'bulb1', toPin: 0 },
        { id: 'w4', fromComp: 'bulb1', fromPin: 1, toComp: 'bat', toPin: 1 },
      ],
    },
    objective: {
      kind: 'analog_chesterton_fence',
      targetCount: 1,
      maxComponents: 4,
      surgeVoltage: 20,
      requireReverseSafe: true,
      maxPowerW: 7,
    },
    hints: [
      {
        title: { zh: 'L1 · 算一算功耗去哪了', en: 'L1 · Audit Where the Watts Go' },
        body: {
          zh: '两颗 12Ω 电阻直接跨在 12V 上，每颗白白烧掉 P = 12²/12 = 12W！这正是典型的惯性税。',
          en: 'Each 12Ω dummy resistor across 12V burns 12W of pure waste heat — huge Inertia Tax!',
        },
      },
      {
        title: { zh: 'L2 · 两大护栏缺一不可', en: 'L2 · Both Fences Matter' },
        body: {
          zh: '二极管防反接，16Ω 限流电阻把 20V 浪涌电流压在 ~0.74A（< 0.8A 烧毁红线），两者都是切斯特顿栅栏！',
          en: 'The diode blocks -12V while the 16Ω resistor caps 20V surge at ~0.74A (< 0.8A burnout)!',
        },
      },
      {
        title: { zh: 'L3 · 第一性极简方案', en: 'L3 · Minimal Architecture' },
        body: {
          zh: '删掉下方两颗 12Ω 废热电阻，整板功耗立刻从 29W 暴跌至 ~5.2W，同时轻松扛住 20V 浪涌与反接！',
          en: 'Delete both bottom 12Ω resistors to slash total power from 29W down to ~5.2W!',
        },
      },
    ],
    benchmarkCost: 4,
    benchmarkMetric: 52,
  },
  {
    id: 'fp-04',
    code: 'FP-04',
    chapterId: 1,
    districtId: 'p00_what_is_electricity',
    era: 'workbench',
    engine: 'analog',
    title: {
      zh: '切斯特顿栅栏 ④：合并串联烤盘 · 把 4 颗碎电阻合一',
      en: 'Chesterton’s Fence 4: Merge Bloated Series Resistors',
    },
    subtitle: {
      zh: '用 1 颗精准电阻替代 3 颗历史拼凑的串联碎片！',
      en: 'Replace 3 cobbled legacy resistors with 1 clean First-Principles limiter!',
    },
    conceptTag: {
      zh: '第一性拆解 · 拆零件算账',
      en: 'First Principles · Idiot Index',
    },
    storyBrief: {
      zh: '历任工程师每次电压略高就往电路里多串一颗 5Ω 电阻，结果桌上串了 3 颗零碎电阻！按第一性原理“拆零件算账”，1 颗调好阻值的电阻就能做到一模一样的限流保护！',
      en: 'Three generations of engineers kept splicing extra 5Ω resistors in series. Apply First Principles: one properly tuned resistor replaces all three!',
    },
    taskPrompt: {
      zh: '【真目标（不含方案词）】让灯泡在 12V 稳定发亮并扛住 19V 浪涌不烧毁，同时把整板元件精简到 ≤ 3 个（电池 + 1 颗精准护栏电阻 + 灯泡）！',
      en: '[True Goal] Keep the lamp lit at 12V AND surviving a 19V surge, using ≤ 3 total components!',
    },
    allowedAnalog: ['resistor', 'bulb'],
    initialAnalog: {
      components: [
        { id: 'bat', type: 'battery', x: 3, y: 5, voltage: 12, locked: true, label: '12V' },
        { id: 'r1', type: 'resistor', x: 7, y: 3, resistance: 5, label: '5Ω 补丁1' },
        { id: 'r2', type: 'resistor', x: 11, y: 3, resistance: 5, label: '5Ω 补丁2' },
        { id: 'r3', type: 'resistor', x: 15, y: 3, resistance: 5, label: '5Ω 补丁3' },
        { id: 'bulb1', type: 'bulb', x: 18, y: 6, resistance: 10, ratedCurrent: 0.48, maxCurrent: 0.8, locked: true, label: 'LAMP' },
      ],
      wires: [
        { id: 'w1', fromComp: 'bat', fromPin: 0, toComp: 'r1', toPin: 0 },
        { id: 'w2', fromComp: 'r1', fromPin: 1, toComp: 'r2', toPin: 0 },
        { id: 'w3', fromComp: 'r2', fromPin: 1, toComp: 'r3', toPin: 0 },
        { id: 'w4', fromComp: 'r3', fromPin: 1, toComp: 'bulb1', toPin: 0 },
        { id: 'w5', fromComp: 'bulb1', fromPin: 1, toComp: 'bat', toPin: 1 },
      ],
    },
    solutionAnalog: {
      components: [
        { id: 'bat', type: 'battery', x: 3, y: 5, voltage: 12, locked: true, label: '12V' },
        { id: 'r1', type: 'resistor', x: 10, y: 3, resistance: 15, label: '15Ω' },
        { id: 'bulb1', type: 'bulb', x: 18, y: 6, resistance: 10, ratedCurrent: 0.48, maxCurrent: 0.8, locked: true, label: 'LAMP' },
      ],
      wires: [
        { id: 'w1', fromComp: 'bat', fromPin: 0, toComp: 'r1', toPin: 0 },
        { id: 'w2', fromComp: 'r1', fromPin: 1, toComp: 'bulb1', toPin: 0 },
        { id: 'w3', fromComp: 'bulb1', fromPin: 1, toComp: 'bat', toPin: 1 },
      ],
    },
    objective: {
      kind: 'analog_chesterton_fence',
      targetCount: 1,
      maxComponents: 3,
      surgeVoltage: 19,
    },
    hints: [
      {
        title: { zh: 'L1 · 串联等效阻值', en: 'L1 · Series Equivalence' },
        body: {
          zh: '三颗 5Ω 串联的总阻值是 5 + 5 + 5 = 15Ω。用 1 颗 15Ω 电阻替代它们，电学效果完全等价！',
          en: 'Three 5Ω resistors in series equal a single 15Ω resistor — identical physics, 1/3 the parts!',
        },
      },
      {
        title: { zh: 'L2 · 选中电阻调阻值', en: 'L2 · Tune the Resistor' },
        body: {
          zh: '删掉补丁 2 和补丁 3，点击剩下的电阻在右侧面板把阻值拉到 15Ω，再连回灯泡即可！',
          en: 'Delete Patch 2 & Patch 3, select the remaining resistor to set it to 15Ω, and reconnect to the bulb!',
        },
      },
      {
        title: { zh: 'L3 · 第一性极简方案', en: 'L3 · Minimal Architecture' },
        body: {
          zh: '12V 电池 → 单颗 15Ω 限流电阻 → 10Ω 灯泡 → 电池负极：12V 下 0.48A 满亮，19V 浪涌仅 0.76A 安全过关！',
          en: '12V → single 15Ω resistor → 10Ω lamp: 0.48A nominal, 0.76A under 19V surge (< 0.8A limit)!',
        },
      },
    ],
    benchmarkCost: 3,
    benchmarkMetric: 58,
  },
  {
    id: 'fp-05',
    code: 'FP-05',
    chapterId: 3,
    districtId: 'p11_digital_computers',
    era: 'pcb',
    engine: 'digital',
    title: {
      zh: '切斯特顿栅栏 ⑤：砍掉“双重否定烤盘” · 信号反相瘦身',
      en: 'Chesterton’s Fence 5: Cut Double-Negation Bloat',
    },
    subtitle: {
      zh: '3 级串联非门里，哪两级纯属“负负得正”的惯性税？',
      en: 'In a 3-NOT chain, which two gates are pure double-negation bloat?',
    },
    conceptTag: {
      zh: '第一性拆解 · 逻辑化简',
      en: 'First Principles · Logic Reduction',
    },
    storyBrief: {
      zh: '一块老主板为了把信号 A 取反输出，竟然串了 3 个 NOT 门！前人解释说“改版两次都加了个反相，不敢删”。请动手挤掉冗余门，同时保住核心反相护栏！',
      en: 'A legacy PCB chains THREE NOT gates just to invert A ("we added two inversions across revisions and never dared remove them"). Cut the bloat!',
    },
    taskPrompt: {
      zh: '【真目标（不含方案词）】让输出 Y 始终等于输入 A 的相反状态（0→1，1→0），且逻辑门总数压缩到极简底线 ≤ 1 个！',
      en: '[True Goal] Output Y must always invert input A (0→1, 1→0) using at most 1 logic gate!',
    },
    allowedDigital: ['not', 'nand'],
    initialDigital: {
      components: [
        { id: 'inA', type: 'in_bit', x: 3, y: 6, value: 0, locked: true, label: 'A' },
        { id: 'n1', type: 'not', x: 7, y: 6, label: 'NOT1' },
        { id: 'n2', type: 'not', x: 11, y: 6, label: '烤盘A' },
        { id: 'n3', type: 'not', x: 15, y: 6, label: '烤盘B' },
        { id: 'outY', type: 'out_bit', x: 19, y: 6, locked: true, label: 'Y' },
      ],
      wires: [
        { id: 'w1', fromComp: 'inA', fromPin: 0, toComp: 'n1', toPin: 0 },
        { id: 'w2', fromComp: 'n1', fromPin: 1, toComp: 'n2', toPin: 0 },
        { id: 'w3', fromComp: 'n2', fromPin: 1, toComp: 'n3', toPin: 0 },
        { id: 'w4', fromComp: 'n3', fromPin: 1, toComp: 'outY', toPin: 0 },
      ],
    },
    solutionDigital: {
      components: [
        { id: 'inA', type: 'in_bit', x: 3, y: 6, value: 0, locked: true, label: 'A' },
        { id: 'n1', type: 'not', x: 10, y: 6, label: 'NOT1' },
        { id: 'outY', type: 'out_bit', x: 19, y: 6, locked: true, label: 'Y' },
      ],
      wires: [
        { id: 'w1', fromComp: 'inA', fromPin: 0, toComp: 'n1', toPin: 0 },
        { id: 'w2', fromComp: 'n1', fromPin: 1, toComp: 'outY', toPin: 0 },
      ],
    },
    objective: {
      kind: 'digital_chesterton_fence',
      maxComponents: 1,
      truthTable: [
        { inputs: { A: 0 }, expected: { Y: 1 } },
        { inputs: { A: 1 }, expected: { Y: 0 } },
      ],
    },
    hints: [
      {
        title: { zh: 'L1 · 双重否定等于白忙活', en: 'L1 · Double Negation Cancels Out' },
        body: {
          zh: 'NOT(NOT(X)) 永远等于 X！串 3 个非门和串 1 个非门真值表一模一样，但白白多了 2 倍延迟和功耗！',
          en: 'NOT(NOT(X)) === X! Three NOT gates have the exact same truth table as 1 NOT gate, with 3× delay!',
        },
      },
      {
        title: { zh: 'L2 · 别删光所有非门', en: 'L2 · Keep the Core Inverter' },
        body: {
          zh: '如果手抖把 3 个非门全删了直接连 A→Y，反相功能护栏就毁了！留 1 个 NOT 门直连 A 和 Y。',
          en: 'Deleting all 3 breaks the inversion fence — keep exactly 1 NOT gate between A and Y.',
        },
      },
      {
        title: { zh: 'L3 · 第一性极简方案', en: 'L3 · Minimal Architecture' },
        body: {
          zh: '删掉 烤盘A 与 烤盘B，把 NOT1 的输出直接连到 Y 即可零惯性税通关！',
          en: 'Delete the two extra NOT gates and wire NOT1 directly to Y!',
        },
      },
    ],
    benchmarkCost: 1,
    benchmarkMetric: 1,
  },
  {
    id: 'fp-06',
    code: 'FP-06',
    chapterId: 3,
    districtId: 'p11_digital_computers',
    era: 'pcb',
    engine: 'digital',
    title: {
      zh: '切斯特顿栅栏 ⑥：德摩根大瘦身 · 4 门变 1 门',
      en: 'Chesterton’s Fence 6: De Morgan 4-to-1 Reduction',
    },
    subtitle: {
      zh: '把祖传 4 门安全联锁板直接压成 1 颗与非门！',
      en: 'Collapse a bloated 4-gate safety interlock down to 1 NAND gate!',
    },
    conceptTag: {
      zh: '第一性拆解 · 德摩根极简底线',
      en: 'First Principles · De Morgan Minimum',
    },
    storyBrief: {
      zh: '一台机器人的防夹手联锁板用了 2 个 NOT + 1 个 OR + 1 个多余缓存，一共 4 个门！按第一性原理核对它的 4 行真值表：只有在 A=1 且 B=1 时才输出 0——等等，这不就是 1 颗 NAND 门吗？！',
      en: 'A robot safety board uses 2 NOTs + 1 OR + extra gates (4 gates!). Check its truth table from scratch: Y=0 ONLY when A=1 & B=1 — that is literally ONE NAND gate!',
    },
    taskPrompt: {
      zh: '【真目标（不含方案词）】实现安全联锁：仅当双按钮 A、B 同时为 1 时输出 0，其余任意情况输出 1；且整板逻辑门压缩到极简底线 ≤ 1 个！',
      en: '[True Goal] Output 0 ONLY when both A=1 and B=1 (otherwise 1), using at most 1 logic gate!',
    },
    allowedDigital: ['nand', 'not', 'and', 'or'],
    initialDigital: {
      components: [
        { id: 'inA', type: 'in_bit', x: 3, y: 4, value: 0, locked: true, label: 'A' },
        { id: 'inB', type: 'in_bit', x: 3, y: 8, value: 0, locked: true, label: 'B' },
        { id: 'na', type: 'not', x: 8, y: 4, label: 'NOT A' },
        { id: 'nb', type: 'not', x: 8, y: 8, label: 'NOT B' },
        { id: 'or1', type: 'or', x: 13, y: 6, label: 'OR' },
        { id: 'outY', type: 'out_bit', x: 19, y: 6, locked: true, label: 'Y' },
      ],
      wires: [
        { id: 'w1', fromComp: 'inA', fromPin: 0, toComp: 'na', toPin: 0 },
        { id: 'w2', fromComp: 'inB', fromPin: 0, toComp: 'nb', toPin: 0 },
        { id: 'w3', fromComp: 'na', fromPin: 1, toComp: 'or1', toPin: 0 },
        { id: 'w4', fromComp: 'nb', fromPin: 1, toComp: 'or1', toPin: 1 },
        { id: 'w5', fromComp: 'or1', fromPin: 2, toComp: 'outY', toPin: 0 },
      ],
    },
    solutionDigital: {
      components: [
        { id: 'inA', type: 'in_bit', x: 3, y: 4, value: 0, locked: true, label: 'A' },
        { id: 'inB', type: 'in_bit', x: 3, y: 8, value: 0, locked: true, label: 'B' },
        { id: 'g1', type: 'nand', x: 11, y: 6, label: 'NAND' },
        { id: 'outY', type: 'out_bit', x: 19, y: 6, locked: true, label: 'Y' },
      ],
      wires: [
        { id: 'w1', fromComp: 'inA', fromPin: 0, toComp: 'g1', toPin: 0 },
        { id: 'w2', fromComp: 'inB', fromPin: 0, toComp: 'g1', toPin: 1 },
        { id: 'w3', fromComp: 'g1', fromPin: 2, toComp: 'outY', toPin: 0 },
      ],
    },
    objective: {
      kind: 'digital_chesterton_fence',
      maxComponents: 1,
      truthTable: [
        { inputs: { A: 0, B: 0 }, expected: { Y: 1 } },
        { inputs: { A: 0, B: 1 }, expected: { Y: 1 } },
        { inputs: { A: 1, B: 0 }, expected: { Y: 1 } },
        { inputs: { A: 1, B: 1 }, expected: { Y: 0 } },
      ],
    },
    hints: [
      {
        title: { zh: 'L1 · 德摩根定律现形', en: 'L1 · De Morgan’s Law' },
        body: {
          zh: '(!A) OR (!B) 在布尔代数上完全等价于 !(A AND B)，也就是 1 颗与非门（NAND）！',
          en: '(!A) OR (!B) is logically identical to !(A AND B) — a single NAND gate!',
        },
      },
      {
        title: { zh: 'L2 · 推倒重搭', en: 'L2 · Rebuild from Scratch' },
        body: {
          zh: '删掉原来的 NOT A、NOT B、OR 三个门，从下方元件托盘放 1 颗 NAND 门直连 A、B 与 Y。',
          en: 'Delete NOT A, NOT B, and OR, then place 1 NAND gate wiring A & B directly to Y.',
        },
      },
      {
        title: { zh: 'L3 · 第一性极简方案', en: 'L3 · Minimal Architecture' },
        body: {
          zh: '单颗 NAND 门把 3 门 2 级延迟压到 1 门 1 级延迟，惯性税直接清零！',
          en: 'One NAND gate cuts 3 gates & 2 ticks down to 1 gate & 1 tick — zero Inertia Tax!',
        },
      },
    ],
    benchmarkCost: 1,
    benchmarkMetric: 1,
  },
];
