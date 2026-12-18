import type { BiText } from '../sim/types';
import type { MegaProjectId } from '../sim/megaProjects';

/* ============================================================================
 * FIRST PRINCIPLES 9-CARD VISUAL HANDBOOK & ONE-PAGE DECONSTRUCTOR ENGINE
 * Bridges the 8-Page First Principles Manual (4 Layers · 17 Rules · 5 Questions)
 * directly to playable Volts-to-Turing engineering simulations.
 * ============================================================================ */

export interface FirstPrinciplesCard {
  index: number; // 1..9
  code: string;
  layerTag: BiText;
  title: BiText;
  imagePath: string;
  coreTakeaway: BiText;
  engineeringLink: {
    megaId: MegaProjectId;
    label: BiText;
    whyItMatches: BiText;
  };
}

export const FP_HANDBOOK_CARDS: FirstPrinciplesCard[] = [
  {
    index: 1,
    code: '01 / 09',
    layerTag: { zh: '总纲 · 破抄作业', en: 'COVER · COPYING VS REASONING' },
    title: { zh: '第一性原理：别只背马斯克', en: 'First Principles: Beyond Soundbites' },
    imagePath: '/assets/aistudio/image_286635f5.png',
    coreTakeaway: {
      zh: '日常小事抄作业能省时间；遇到难题、新题或卡死的问题，照搬前人做法会把错误前提原封不动带进来。',
      en: 'Copying saves time on routine tasks—but on hard or stuck problems, analogy imports every hidden flaw of the old approach.',
    },
    engineeringLink: {
      megaId: 'mega-lighthouse',
      label: { zh: '实战对应 · MEGA-01 风暴灯塔', en: 'Play Lab · MEGA-01 Lighthouse' },
      whyItMatches: {
        zh: '旧灯塔电路照抄“直接并联+祖传废电阻”，一遇 20V 浪涌立刻烧毁；剥掉旧假设才能用 ¥35 跑通 4 波风暴！',
        en: 'The legacy lighthouse blindly copies an unguarded circuit that burns on 20V surge—strip assumptions to beat all 4 waves for ¥35!',
      },
    },
  },
  {
    index: 2,
    code: '02 / 09',
    layerTag: { zh: '全景 · 四层骨架', en: 'OVERVIEW · 4-LAYER FRAMEWORK' },
    title: { zh: '全手册四层骨架（17 节重组）', en: 'Four-Layer Architecture (17 Rules)' },
    imagePath: '/assets/aistudio/image_668add16.png',
    coreTakeaway: {
      zh: '① 破假定抓出隐形抄作业 → ② 找真底拆到能直接动手 → ③ 零重搭凭事实建新解并小步试错 → ④ 看边界知道何时别用与避坑。',
      en: '1. Break invisible copying → 2. Deconstruct to actionable root → 3. Rebuild from verified facts & test small → 4. Respect boundaries.',
    },
    engineeringLink: {
      megaId: 'mega-railway',
      label: { zh: '实战对应 · MEGA-02 铁路道口', en: 'Play Lab · MEGA-02 Railway Interlock' },
      whyItMatches: {
        zh: '从传感器真值事实出发，用 2 个 OR + 1 个 NOT 极简重搭安全联锁，彻底消除“落杆又亮绿灯”的致命冲突。',
        en: 'Rebuild railway safety from sensor truth tables with just 2 OR + 1 NOT gates, eliminating gate-vs-green collisions structurally.',
      },
    },
  },
  {
    index: 3,
    code: '03 / 09',
    layerTag: { zh: '第一层 · 破假定', en: 'ACT I · FACTS VS ASSUMPTIONS' },
    title: { zh: '假设和事实感觉一模一样', en: 'Assumptions Feel Identical to Facts' },
    imagePath: '/assets/aistudio/image_87b5afee.png',
    coreTakeaway: {
      zh: '只有亲自核查过的才算事实，其余信念一律先当待审假设；顶住社交尴尬问出“我们为什么一直这么做”，常发现满屋子没人答得上来。',
      en: 'Only what you personally verified counts as a fact; treat everything else as a pending assumption and dare to ask "Why do we do it this way?"',
    },
    engineeringLink: {
      megaId: 'mega-hospital',
      label: { zh: '实战对应 · MEGA-03 医院 ICU 双电源', en: 'Play Lab · MEGA-03 Hospital ICU' },
      whyItMatches: {
        zh: '“把两节电池正极直接并一起就能热备”是致命假定——实测 MNA 求解器立刻暴露 12V 反向灌爆 9V 电池的真相！',
        en: 'Assuming you can just tie 12V and 9V batteries directly fails instantly—real MNA physics exposes lethal cross-battery backfeed!',
      },
    },
  },
  {
    index: 4,
    code: '04 / 09',
    layerTag: { zh: '第二层上 · 找真底', en: 'ACT II-A · FIVE WHYS & PARTS' },
    title: { zh: '追问到能改，拆零件算账', en: 'Five Whys, Idiot Index & True Goal' },
    imagePath: '/assets/aistudio/image_3ef91aa0.png',
    coreTakeaway: {
      zh: '丰田五问停在可直接动手的根因；区分“墙上的孔（真目标）”与“钻头（手段）”；区分真实物理限制与“祖母的小烤盘”。',
      en: 'Stop Five Whys where you can act; separate the hole in the wall (True Goal) from the drill (means); separate real physics from Grandma’s pan.',
    },
    engineeringLink: {
      megaId: 'mega-lighthouse',
      label: { zh: '实战对应 · 拆零件算账与切斯特顿护栏', en: 'Play Lab · Cut Grandma’s Pan' },
      whyItMatches: {
        zh: '灯塔里 10Ω 空转假负载就是“祖母的小烤盘”（白烧热量），而串联防反接二极管是防 -12V 倒灌的真限制！',
        en: 'The lighthouse dummy resistor is Grandma’s Pan (pure waste heat), whereas the series diode is a real physical reverse-current guard!',
      },
    },
  },
  {
    index: 5,
    code: '05 / 09',
    layerTag: { zh: '第二层下 · 挤掉惯性税', en: 'ACT II-B · MINIMUM & FEYNMAN' },
    title: { zh: '比一比极简版，再用白话讲清', en: 'Compare to Minimum & Feynman Test' },
    imagePath: '/assets/aistudio/image_c870e612.png',
    coreTakeaway: {
      zh: '当前成本减去极简可用底线就是“惯性税”；大声用大白话讲给外行听，卡壳或掏出专业黑话的地方，就是理解断层。',
      en: 'Current cost minus the minimal working version is Inertia Tax; anywhere you reach for jargon instead of plain words is a gap in understanding.',
    },
    engineeringLink: {
      megaId: 'mega-datagrid',
      label: { zh: '实战对应 · MEGA-05 4 元件微电网 ALU', en: 'Play Lab · MEGA-05 4-Part ALU' },
      whyItMatches: {
        zh: '每通关一个工程战役都要通过「费曼验真」，戳穿唬人黑话、用 4 颗元件搭出最小可用 2 位行波加法器！',
        en: 'Every Mega-Project ends with a Feynman Plain-Language Debrief—spot jargon traps and build a minimal 4-part 2-bit ALU!',
      },
    },
  },
  {
    index: 6,
    code: '06 / 09',
    layerTag: { zh: '第三层 · 零重搭与试错', en: 'ACT III · REBUILD & SMALL TESTS' },
    title: { zh: '两个教学案例：怎么推倒重做', en: 'Rebuild From Facts & Small Tests' },
    imagePath: '/assets/aistudio/image_7e550ec8.png',
    coreTakeaway: {
      zh: '先只凭事实搭新方案，成品出来后再对照旧图纸；敲定前先用小成本试错（摆摊试卖/单步测试）验证最依赖的核心假设。',
      en: 'Design strictly from facts before peeking at legacy blueprints; validate your riskiest assumption with a cheap small test first.',
    },
    engineeringLink: {
      megaId: 'mega-reactor',
      label: { zh: '实战对应 · MEGA-04 核电单步自锁测试', en: 'Play Lab · MEGA-04 Step-CLK Test' },
      whyItMatches: {
        zh: '我们专门内置了「先跑试运行再解锁蓝图对照」反抄机制，还能用「单步时钟」低成本先测过热自锁与置位优先！',
        en: 'Our anti-copy lock encourages testing first before comparing blueprints, and Step CLK lets you test latch memory safely one tick at a time!',
      },
    },
  },
  {
    index: 7,
    code: '07 / 09',
    layerTag: { zh: '实操工具 · 建议收藏', en: 'TOOLKIT · ONE-PAGE METHOD' },
    title: { zh: '一页纸拆题法与破假设五问', en: 'One-Page Method & 5 Questions' },
    imagePath: '/assets/aistudio/image_97c553ec.png',
    coreTakeaway: {
      zh: '5 步一页纸拆任何难题（不带方案词写目标 → 列出信念 → 划掉未核查项 → 圈出事实 → 搭 3 种解法）+ 重大决策必问 Q1~Q5。',
      en: '5-step One-Page Method (goal without solutions → list beliefs → cross out unverified → circle facts → build 3 options) + Questions Q1–Q5.',
    },
    engineeringLink: {
      megaId: 'mega-rover',
      label: { zh: '实战对应 · MEGA-06 火星车自主导航', en: 'Play Lab · MEGA-06 Mars Rover CPU' },
      whyItMatches: {
        zh: '面对 4 座未知火星迷宫，划掉“背步骤硬编码”的假定，只用雷达事实 + 右手法则 16 条指令就能通杀一切迷宫！',
        en: 'Cross out "hardcode turns" for 4 unknown Martian craters—rebuild from radar facts alone into a 16-instruction Right-Hand Rule kernel!',
      },
    },
  },
  {
    index: 8,
    code: '08 / 09',
    layerTag: { zh: '第四层 · 清醒的刹车', en: 'ACT IV · KNOW WHEN TO COPY' },
    title: { zh: '什么时候千万别硬用第一性', en: 'When NOT to Use First Principles' },
    imagePath: '/assets/aistudio/image_b0cc4919.png',
    coreTakeaway: {
      zh: '高频低风险小事继续抄作业省电；只在「彻底卡死」「后果难逆转」「人人盲从却说不清理由」三类高赌注时刻动用第一性。',
      en: 'Keep copying for cheap reversible decisions; reserve First Principles for stuck problems, high-stakes choices, and blind consensus.',
    },
    engineeringLink: {
      megaId: 'mega-datagrid',
      label: { zh: '实战对应 · 封装复用 vs 拆解重构', en: 'Play Lab · Reuse Verified Modules' },
      whyItMatches: {
        zh: '就像数字工程里验证过的半加器（HALF）和自定义 IC 直接封装复用，不必每次造 CPU 都重新手搓几千颗晶体管！',
        en: 'Just like reusing verified Half Adders and Custom ICs once proven—no need to re-wire transistors for every gate once the physics is verified!',
      },
    },
  },
  {
    index: 9,
    code: '09 / 09',
    layerTag: { zh: '实战补丁 · 三大盲区', en: 'EXTENDED · 3 PRACTICAL BLIND SPOTS' },
    title: { zh: '真用起来前补上这三块拼图', en: '3 Blind Spots Before Real-World Use' },
    imagePath: '/assets/aistudio/image_af9da1f4.png',
    coreTakeaway: {
      zh: '① 别把“切斯特顿栅栏”误当祖母烤盘；② AI 是十倍速类比引擎，带着错假设问 AI 只会十倍速跑偏；③ 团队改流程靠小成本样板跑出结果，不靠会议室辩论。',
      en: '1. Don’t confuse Chesterton’s Fence with Grandma’s Pan; 2. AI amplifies bad assumptions 10×; 3. Change team workflows with working prototypes, not debates.',
    },
    engineeringLink: {
      megaId: 'mega-hospital',
      label: { zh: '实战对应 · 切斯特顿护栏实测', en: 'Play Lab · Chesterton’s Fence' },
      whyItMatches: {
        zh: '删掉防护二极管或限流电阻在平时风平浪静，一遇反接或雷击立刻爆机——拆前必查初衷，改完必跑 4 波实测样板！',
        en: 'Removing a diode or surge resistor looks fine on a calm day until reversal or lightning hits—verify intent first and prove changes with a live 4-wave trial!',
      },
    },
  },
];

export interface WorksheetBeliefItem {
  id: string;
  text: BiText;
  /** True if physically / empirically verified by the player, false if unverified assumption */
  isVerifiedFact: boolean;
  /** Whether player has crossed this item out as an unverified assumption */
  struckOut: boolean;
}

export interface WorksheetPreset {
  id: string;
  title: BiText;
  trueGoalPrompt: BiText;
  linkedMegaId: MegaProjectId;
  beliefs: WorksheetBeliefItem[];
  sampleSolutions: BiText[];
}

export const FP_FIVE_QUESTIONS: Array<{ id: string; code: string; text: BiText }> = [
  {
    id: 'q1',
    code: 'Q1',
    text: { zh: '我怎么知道这件事是真的？（是亲自测过，还是听别人说的？）', en: 'How do I know this is true? (Verified myself or inherited?)' },
  },
  {
    id: 'q2',
    code: 'Q2',
    text: { zh: '这个信念最初是从哪里来的？（当年的限制今天还成立吗？）', en: 'Where did this belief originate? (Does that constraint still hold?)' },
  },
  {
    id: 'q3',
    code: 'Q3',
    text: { zh: '如果我相信它，谁会从中得利？（惯性、懒省事还是旧利益？）', en: 'Who benefits if I keep believing it?' },
  },
  {
    id: 'q4',
    code: 'Q4',
    text: { zh: '什么具体证据或小实验能直接推翻它？', en: 'What concrete evidence or small test could disprove it?' },
  },
  {
    id: 'q5',
    code: 'Q5',
    text: { zh: '如果它不是真的，我今天就能动手的最小第一步是什么？', en: 'If it is false, what smallest concrete step can I take today?' },
  },
];

export const FP_WORKSHEET_PRESETS: WorksheetPreset[] = [
  {
    id: 'preset-lighthouse',
    title: { zh: '工程案例 · 为什么风暴灯塔总在雷暴夜烧毁？', en: 'Engineering · Why does the Storm Lighthouse burn out?' },
    trueGoalPrompt: {
      zh: '让主灯与雾灯在 9.5V~20V 及 -12V 反接下持续可靠引航，且温升 < 72°C（不夹带具体零件词）',
      en: 'Keep both beacons reliably lit across 9.5V–20V & -12V reversal with temp < 72°C (no solution words)',
    },
    linkedMegaId: 'mega-lighthouse',
    beliefs: [
      {
        id: 'b1',
        text: { zh: '旧板子那颗 10Ω 并联电阻是前辈留的，绝对不能拆', en: 'The legacy 10Ω parallel dummy resistor must never be removed' },
        isVerifiedFact: false,
        struckOut: false,
      },
      {
        id: 'b2',
        text: { zh: '实测数据：主灯/雾灯电流超过 1.45A 就会当场熔断烧毁', en: 'Measured fact: lamps burn out whenever current exceeds 1.45A' },
        isVerifiedFact: true,
        struckOut: false,
      },
      {
        id: 'b3',
        text: { zh: '电阻越大越安全，干脆串一颗 100Ω 电阻一劳永逸', en: 'Bigger resistance is always safer—just put 100Ω in series' },
        isVerifiedFact: false,
        struckOut: false,
      },
      {
        id: 'b4',
        text: { zh: '实测数据：第 4 波电瓶会反接 -12V，普通电阻挡不住反向电流', en: 'Measured fact: Wave 4 reverses polarity to -12V; resistors cannot block reverse flow' },
        isVerifiedFact: true,
        struckOut: false,
      },
      {
        id: 'b5',
        text: { zh: '物理定律：串联恰当限流电阻可锁死 20V 峰值电流，同时保住 9.5V 最低亮度', en: 'Physics fact: a tuned series resistor caps 20V surge current while keeping 9.5V bright' },
        isVerifiedFact: true,
        struckOut: false,
      },
    ],
    sampleSolutions: [
      { zh: '解法 A（极简金星 ¥35）：拆掉假负载，干路串 1 颗防反接二极管 + 1 颗 10Ω 限流电阻', en: 'Option A (Gold ¥35): Cut dummy load; wire 1 Diode + 1 10Ω resistor in series' },
      { zh: '解法 B（分路调光）：干路二极管防反接，主灯/雾灯各串独立电阻按额定电流精调', en: 'Option B: Shared diode guard + independent branch resistors tuned per lamp' },
      { zh: '解法 C（小步试错）：先在工作台用滑变测出 9.5V 熄灭下限与 20V 烧灯上限的精确阻值窗', en: 'Option C: Sweep a rheostat first to map the exact safe resistance window' },
    ],
  },
  {
    id: 'preset-icu',
    title: { zh: '工程案例 · 医院 ICU 双电源为什么不能直接并联？', en: 'Engineering · Why can’t ICU dual batteries wire directly?' },
    trueGoalPrompt: {
      zh: '市电停电时 0ms 无缝切到备用电，且两路电源绝不互相倒灌烧毁，扛住 18V 浪涌与 -9V 反接',
      en: 'Fail over to backup in 0ms on grid blackout with zero cross-backfeed, surviving 18V surge & -9V reversal',
    },
    linkedMegaId: 'mega-hospital',
    beliefs: [
      {
        id: 'i1',
        text: { zh: '把 12V 市电和 9V 电池正极直接连在一起，哪个有电就用哪个', en: 'Just wire 12V grid and 9V backup positives together directly' },
        isVerifiedFact: false,
        struckOut: false,
      },
      {
        id: 'i2',
        text: { zh: '物理事实：电势差驱使电流从高电压（12V）疯狂倒灌进低电压（9V）电池', en: 'Physics fact: voltage difference forces heavy backfeed current from 12V into 9V' },
        isVerifiedFact: true,
        struckOut: false,
      },
      {
        id: 'i3',
        text: { zh: '必须安排护士盯着指示灯，停电后手动拨动机械开关切换', en: 'A nurse must watch the panel and manually flip a switch on blackout' },
        isVerifiedFact: false,
        struckOut: false,
      },
      {
        id: 'i4',
        text: { zh: '物理事实：两颗二极管阴极汇流（Diode-OR）天然只让高压路导通、低压路自动反偏截止', en: 'Physics fact: two diodes joining at cathodes (Diode-OR) auto-select the higher source in 0ms' },
        isVerifiedFact: true,
        struckOut: false,
      },
    ],
    sampleSolutions: [
      { zh: '解法 A（极简金星 ¥55）：D1 + D2 组成 Diode-OR 双路防倒灌母线 + 公共干路 4Ω 限流电阻', en: 'Option A (Gold ¥55): D1 + D2 Diode-OR bus + shared 4Ω surge resistor' },
      { zh: '解法 B（继电器切换）：用线圈监测市电控制双掷继电器（但存在毫秒级机械切换断电风险）', en: 'Option B: Relay auto-transfer switch (introduces millisecond mechanical dropout)' },
      { zh: '解法 C（小步验证）：先只接两路二极管测 12V/0V/9V 自动接管，再加 4Ω 电阻扛住 18V 浪涌', en: 'Option C: Verify 0ms Diode-OR failover first, then add 4Ω surge protection' },
    ],
  },
  {
    id: 'preset-report',
    title: { zh: '职场案例 · 每周五花 3 小时 20 分钟写 10 页周报？', en: 'Workplace · Spending 3h 20m every Friday on a 10-page report?' },
    trueGoalPrompt: {
      zh: '让决策者在每周五迅速掌握项目真实进度与卡点，做出下周资源判断（不提“10页PPT/周报”）',
      en: 'Help the decision-maker see true weekly status & blockers in minutes (no mention of "10-page doc")',
    },
    linkedMegaId: 'mega-datagrid',
    beliefs: [
      {
        id: 'r1',
        text: { zh: '前任留下的 10 页模板大家一直都填满，不写满显得没干活', en: 'Everyone fills all 10 pages of the legacy template so we look busy' },
        isVerifiedFact: false,
        struckOut: false,
      },
      {
        id: 'r2',
        text: { zh: '亲自核实：直接问过老板后确认，她每周真正在意的只有 3 个核心指标和 1 个卡点', en: 'Verified fact: asking the manager directly confirmed she only checks 3 numbers + 1 blocker' },
        isVerifiedFact: true,
        struckOut: false,
      },
      {
        id: 'r3',
        text: { zh: '用 AI 帮我把 10 页周报润色得更华丽，就能解决周报耗时的难题', en: 'Using AI to polish the 10-page report faster solves the real problem' },
        isVerifiedFact: false,
        struckOut: false,
      },
      {
        id: 'r4',
        text: { zh: '实测底线：只整理那 3 个核实过的数字与卡点，从零开始只需 20 分钟就能交差', en: 'Verified minimum: assembling just those 3 numbers + blocker takes 20 minutes from scratch' },
        isVerifiedFact: true,
        struckOut: false,
      },
    ],
    sampleSolutions: [
      { zh: '解法 A（极简 20 分钟样板）：先发一版“3 数字 + 1 卡点”极简版试水两周，看反馈再定', en: 'Option A (20-min Prototype): Pilot a 3-number + 1-blocker brief for 2 weeks' },
      { zh: '解法 B（实时看板）：把 3 个核心指标做成自动更新仪表盘，彻底省去手工搬运', en: 'Option B (Live Dashboard): Automate the 3 core numbers so zero manual writing is needed' },
      { zh: '解法 C（先查切斯特顿栅栏）：确认 10 页里有没有某 1 页是财务/法务合规留档必需，留真护栏、砍假忙碌', en: 'Option C (Check Fence): Keep any legally required audit page, cut all performative filler' },
    ],
  },
];

export interface OnePageWorksheetAudit {
  totalBeliefs: number;
  verifiedFactCount: number;
  unverifiedTotal: number;
  struckUnverifiedCount: number;
  mistakenlyStruckFacts: number;
  answeredQuestions: number;
  totalQuestions: number;
  readinessScore: number; // 0..100
  isCleanFoundation: boolean;
  verdictZh: string;
  verdictEn: string;
}

export function evaluateOnePageWorksheet(
  beliefs: WorksheetBeliefItem[],
  checkedQuestionIds: Record<string, boolean>
): OnePageWorksheetAudit {
  const totalBeliefs = beliefs.length;
  const verifiedFacts = beliefs.filter((b) => b.isVerifiedFact);
  const unverifiedAssumptions = beliefs.filter((b) => !b.isVerifiedFact);

  const struckUnverifiedCount = unverifiedAssumptions.filter((b) => b.struckOut).length;
  const mistakenlyStruckFacts = verifiedFacts.filter((b) => b.struckOut).length;
  const verifiedFactCount = verifiedFacts.length - mistakenlyStruckFacts;

  const totalQuestions = FP_FIVE_QUESTIONS.length;
  const answeredQuestions = FP_FIVE_QUESTIONS.filter((q) =>
    Boolean(checkedQuestionIds[q.id])
  ).length;

  const assumptionRatio =
    unverifiedAssumptions.length > 0
      ? struckUnverifiedCount / unverifiedAssumptions.length
      : 1;
  const factPreservationRatio =
    verifiedFacts.length > 0 ? verifiedFactCount / verifiedFacts.length : 1;
  const questionRatio = totalQuestions > 0 ? answeredQuestions / totalQuestions : 1;

  const rawScore = Math.round(
    assumptionRatio * 50 + factPreservationRatio * 20 + questionRatio * 30
  );
  const readinessScore = Math.max(0, Math.min(100, rawScore));

  const isCleanFoundation =
    struckUnverifiedCount === unverifiedAssumptions.length &&
    mistakenlyStruckFacts === 0;

  let verdictZh: string;
  let verdictEn: string;

  if (mistakenlyStruckFacts > 0) {
    verdictZh = `警惕误删切斯特顿护栏！你划掉了 ${mistakenlyStruckFacts} 条已核实的物理/实测事实，请恢复事实底座再重搭方案。`;
    verdictEn = `Chesterton’s Fence alert! You struck out ${mistakenlyStruckFacts} verified fact(s)—restore them to keep a solid foundation.`;
  } else if (!isCleanFoundation) {
    const remaining = unverifiedAssumptions.length - struckUnverifiedCount;
    verdictZh = `底座里还混着 ${remaining} 条没自查的“隐形抄作业假设”！请点击把未核实的假设逐条划掉。`;
    verdictEn = `${remaining} unverified assumption(s) still remain! Click to cross out every unverified assumption.`;
  } else if (answeredQuestions < totalQuestions) {
    verdictZh = `事实底座已提纯（保留 ${verifiedFactCount} 条真事实，砍掉全部假定）！再过一遍剩余 ${totalQuestions - answeredQuestions} 个破假设五问即可满分解题。`;
    verdictEn = `Clean fact foundation (${verifiedFactCount} verified facts, all assumptions removed)! Complete the remaining ${totalQuestions - answeredQuestions} questions to reach 100%.`;
  } else {
    verdictZh = `满分第一性拆题！你已彻底剥离隐形抄作业假定、保住真实物理底座并过完破假设五问，立刻进入下方 3 种极简方案或去仿真实验台实战验收！`;
    verdictEn = `100% First-Principles Clarity! Assumptions stripped, facts preserved, and all 5 questions verified—pick a minimal rebuild or jump into the live lab!`;
  }

  return {
    totalBeliefs,
    verifiedFactCount,
    unverifiedTotal: unverifiedAssumptions.length,
    struckUnverifiedCount,
    mistakenlyStruckFacts,
    answeredQuestions,
    totalQuestions,
    readinessScore,
    isCleanFoundation,
    verdictZh,
    verdictEn,
  };
}
