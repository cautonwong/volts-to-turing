import type {
  AnalogComponent,
  AnalogSimResult,
  Arc8Instruction,
  BiText,
  DigitalSimResult,
} from './types';
import type {
  MegaProjectId,
  MegaTickSnapshot,
  MegaTrialSummary,
} from './megaProjects';

/* ============================================================================
 * LIVE PHYSICS FORMULA X-RAY & FAILURE AUTOPSY ENGINE ("真正地让玩家学到东西")
 * Pure deterministic explanations derived directly from real MNA SPICE,
 * Digital Logic Solver, and ARC-8 CPU execution telemetry.
 * ============================================================================ */

export interface MegaLiveXRayInsight {
  badge: BiText;
  formula: BiText;
  status: 'safe' | 'warn' | 'danger';
  explanation: BiText;
}

export interface MegaFailureAutopsy {
  waveIndex: 1 | 2 | 3 | 4;
  symptom: BiText;
  rootCause: BiText;
  firstPrinciplesFix: BiText;
}

/** Translate any ARC-8 assembly instruction into crisp plain Chinese & English */
export function explainArc8Instruction(inst?: Arc8Instruction | null): BiText {
  if (!inst) {
    return {
      zh: '等待执行第一条指令（PC=0）',
      en: 'Ready at PC=0 (waiting for first step)',
    };
  }
  const raw = inst.raw.trim();
  const upper = raw.toUpperCase();
  if (upper.startsWith('IMM ')) {
    const val = raw.slice(4).trim();
    return {
      zh: `IMM ${val}：把常数 ${val} 装入通用寄存器 R0`,
      en: `IMM ${val}: Load immediate constant ${val} into register R0`,
    };
  }
  if (upper === 'MOV IN, R1') {
    return {
      zh: 'MOV IN, R1：读取火星车前方激光雷达（0空/1墙/2信标）存入 R1',
      en: 'MOV IN, R1: Read front laser radar (0=Open/1=Wall/2=Exit) into R1',
    };
  }
  if (upper === 'MOV R0, OUT') {
    return {
      zh: 'MOV R0, OUT：把 R0 指令发给马达（0左转 / 1前进 / 2右转）',
      en: 'MOV R0, OUT: Send R0 command to wheel motors (0=Left / 1=Fwd / 2=Right)',
    };
  }
  if (upper.startsWith('MOV ')) {
    const rest = raw.slice(4).trim();
    return {
      zh: `MOV ${rest}：在寄存器/端口间高速搬运数据`,
      en: `MOV ${rest}: Copy 8-bit value between registers or I/O ports`,
    };
  }
  if (upper === 'SUB') {
    return {
      zh: 'SUB：ALU 算术减法 R3 = R1 - R2（若 R3=0 说明两者相等！）',
      en: 'SUB: ALU subtraction R3 = R1 - R2 (R3=0 proves equality!)',
    };
  }
  if (upper === 'ADD') {
    return {
      zh: 'ADD：ALU 算术加法 R3 = R1 + R2',
      en: 'ADD: ALU addition R3 = R1 + R2',
    };
  }
  if (upper.startsWith('JEQ ')) {
    const target = raw.slice(4).trim();
    return {
      zh: `JEQ ${target}：条件判断——若 R3 == 0 就跳转到 ${target}，否则顺序往下走`,
      en: `JEQ ${target}: Conditional branch—jump to ${target} if R3 == 0, else continue`,
    };
  }
  if (upper.startsWith('JMP ')) {
    const target = raw.slice(4).trim();
    return {
      zh: `JMP ${target}：无条件跳回 ${target}，形成持续感知-决策闭环`,
      en: `JMP ${target}: Unconditional jump to ${target}, closing the control loop`,
    };
  }
  return {
    zh: `执行指令 ${raw}（8位机器码 ${inst.opcode.toString(2).padStart(8, '0')}）`,
    en: `Execute ${raw} (8-bit opcode ${inst.opcode.toString(2).padStart(8, '0')})`,
  };
}

export interface LiveXRayParams {
  projectId: MegaProjectId;
  snapshot: MegaTickSnapshot | null;
  analogComponents?: AnalogComponent[];
  analogSim?: AnalogSimResult | null;
  digitalSim?: DigitalSimResult | null;
  idleSensors?: { w: 0 | 1; e: 0 | 1; m: 0 | 1 };
  idleReactor?: { over: 0 | 1; ack: 0 | 1; alarm: boolean; safe: boolean; mem: 0 | 1 };
  idleDataGrid?: { a1: 0 | 1; a0: 0 | 1; b1: 0 | 1; b0: 0 | 1; s0: 0 | 1; s1: 0 | 1; trip: 0 | 1 };
  idleRover?: {
    waveIndex: 1 | 2 | 3 | 4;
    grid: number[][];
    x: number;
    y: number;
    dir: 0 | 1 | 2 | 3;
    regs: { R0: number; R1: number; R2: number; R3: number; R4: number; R5: number };
    pc: number;
    ticks: number;
  };
  cpuInstructions?: Arc8Instruction[];
}

export function computeMegaLiveXRay(params: LiveXRayParams): MegaLiveXRayInsight {
  const { projectId, snapshot } = params;

  if (projectId === 'mega-lighthouse') {
    const sim = snapshot?.analogSim ?? params.analogSim;
    const supplyV = snapshot?.supplyVoltage ?? 12;
    const mainI = Math.abs(sim?.components['lamp_main']?.current ?? 0);
    const auxI = Math.abs(sim?.components['lamp_aux']?.current ?? 0);
    const powerW = snapshot?.totalPowerW ?? sim?.totalPower ?? 0;
    const tempC = snapshot?.tempC ?? Math.round(24 + powerW * 1.45);
    const burned = Boolean(snapshot?.burnedOut || mainI > 1.45 || auxI > 1.45);
    const shortC = Boolean(snapshot?.shortCircuit || sim?.shortCircuit);
    const revBlocking = Boolean(snapshot?.diodeBlocking);

    if (shortC || burned) {
      return {
        badge: { zh: '实时物理透视 · 欧姆过载红线', en: 'LIVE MNA · OHM OVERLOAD' },
        formula: {
          zh: `V=${supplyV.toFixed(1)}V → 主灯 I=${mainI.toFixed(2)}A · 雾灯 I=${auxI.toFixed(2)}A (熔断红线 1.45A) · 功耗 ${powerW.toFixed(1)}W`,
          en: `V=${supplyV.toFixed(1)}V → Main I=${mainI.toFixed(2)}A · Aux I=${auxI.toFixed(2)}A (Max 1.45A) · ${powerW.toFixed(1)}W`,
        },
        status: 'danger',
        explanation: {
          zh: '根据欧姆定律 I = V / R总：干路缺少足够串联阻值时，高压浪涌会让电流瞬间冲破 1.45A 熔断线！',
          en: 'By Ohm’s Law I = V / R_total: without enough series resistance, high voltage drives current above the 1.45A burnout ceiling!',
        },
      };
    }
    if (revBlocking) {
      return {
        badge: { zh: '实时物理透视 · 单向止回护栏生效', en: 'LIVE MNA · DIODE BLOCKING' },
        formula: {
          zh: `反接 V=${supplyV.toFixed(1)}V → 二极管反偏截止 → 倒灌电流 I=0.00A · 温升 ${tempC}°C`,
          en: `Reverse V=${supplyV.toFixed(1)}V → Diode Reverse-Biased → I=0.00A · Temp ${tempC}°C`,
        },
        status: 'safe',
        explanation: {
          zh: 'PN 结单向导电性彻底截断了 -12V 反向电流，保护两盏导航灯零损伤！',
          en: 'The diode PN junction blocks -12V reverse flow completely, keeping both beacons safe!',
        },
      };
    }
    const tooHot = tempC >= 72 || powerW > 18;
    const tooDim = mainI < 0.25 || auxI < 0.25;
    return {
      badge: { zh: '实时物理透视 · 欧姆与焦耳定律', en: 'LIVE MNA · OHM & JOULE LAW' },
      formula: {
        zh: `V=${supplyV.toFixed(1)}V → 主灯 ${mainI.toFixed(2)}A · 雾灯 ${auxI.toFixed(2)}A (<1.45A) · P=${powerW.toFixed(1)}W · T≈${tempC}°C`,
        en: `V=${supplyV.toFixed(1)}V → Main ${mainI.toFixed(2)}A · Aux ${auxI.toFixed(2)}A (<1.45A) · P=${powerW.toFixed(1)}W · T≈${tempC}°C`,
      },
      status: tooDim || tooHot ? 'warn' : 'safe',
      explanation: tooDim
        ? {
            zh: '电流偏弱（<0.25A）：检查回路是否断开，或串联阻值是否过大把 9.5V 低压灯压灭。',
            en: 'Current is weak (<0.25A): check open wires or oversized series resistance dimming the lamps.',
          }
        : tooHot
          ? {
              zh: `焦耳发热 P = I²R 偏高（${powerW.toFixed(1)}W）：检查是否还留着白白发热的并联废电阻「祖母小烤盘」！`,
              en: `Joule heat P = I²R is high (${powerW.toFixed(1)}W): check if a dummy parallel load ("Grandma’s Pan") is still wasting power!`,
            }
          : {
              zh: '工作窗口健康：I = V / R总 落在发光下限与 1.45A 烧毁上限之间，功耗与温升平稳！',
              en: 'Healthy operating window: I = V / R_total sits safely between dim threshold and 1.45A burnout!',
            },
    };
  }

  if (projectId === 'mega-railway') {
    const w = snapshot?.westSensor ?? params.idleSensors?.w ?? 0;
    const e = snapshot?.eastSensor ?? params.idleSensors?.e ?? 0;
    const m = snapshot?.manualSensor ?? params.idleSensors?.m ?? 0;
    const expectedGate = w === 1 || e === 1 || m === 1 ? 1 : 0;
    const expectedGo = expectedGate === 1 ? 0 : 1;
    const actualGate =
      snapshot?.gateClosed !== undefined
        ? snapshot.gateClosed
          ? 1
          : 0
        : (params.digitalSim?.outputs['outGate'] ?? 0);
    const actualGo =
      snapshot?.carGreen !== undefined
        ? snapshot.carGreen
          ? 1
          : 0
        : (params.digitalSim?.outputs['outGo'] ?? 0);
    const match = actualGate === expectedGate && actualGo === expectedGo;

    return {
      badge: { zh: '实时布尔联锁透视 · 真值核对', en: 'LIVE BOOLEAN INTERLOCK' },
      formula: {
        zh: `输入 W=${w} E=${e} M=${m} → 期望 GATE=(W|E|M)=${expectedGate}, GO=!GATE=${expectedGo} | 实测 GATE=${actualGate}, GO=${actualGo}`,
        en: `IN W=${w} E=${e} M=${m} → Expect GATE=${expectedGate}, GO=${expectedGo} | Actual GATE=${actualGate}, GO=${actualGo}`,
      },
      status: match ? 'safe' : 'danger',
      explanation: match
        ? {
            zh: '当前组合完全符合硬件互斥铁律：任意来车或封锁即落杆禁行，全清零即抬杆放行！',
            en: 'Current sensor state obeys structural mutual exclusion: any alert drops gate & kills green!',
          }
        : {
            zh:
              actualGate === 1 && actualGo === 1
                ? '致命冲突！道闸落下时公路仍亮绿灯——把 GO 改接为 NOT(GATE) 即可物理锁死互斥！'
                : actualGate === 0 && expectedGate === 1
                  ? '漏检来车/封锁！请用两颗 OR 门把 W、E、M 全部并入 GATE！'
                  : '无车时绿灯未亮（或误落杆）！检查 GO = NOT(GATE) 连线！',
            en:
              actualGate === 1 && actualGo === 1
                ? 'Lethal conflict: gate closed while green is ON! Wire GO = NOT(GATE) to lock mutual exclusion!'
                : 'Output disagrees with truth table—check OR(W,E,M) → GATE and NOT(GATE) → GO!',
          },
    };
  }

  if (projectId === 'mega-hospital') {
    const sim = snapshot?.analogSim ?? params.analogSim;
    const gridV = snapshot?.gridVoltage ?? 12;
    const bakV = snapshot?.backupVoltage ?? 9;
    const gridI =
      snapshot?.gridCurrentA ?? Math.abs(sim?.components['bat_grid']?.current ?? 0);
    const bakI =
      snapshot?.backupCurrentA ?? Math.abs(sim?.components['bat_bak']?.current ?? 0);
    const ekgI = Math.abs(sim?.components['icu_ekg']?.current ?? 0);
    const lowerSourceBackfeed =
      (gridV > bakV && bakI > 0.12) || (bakV > gridV && gridI > 0.12);
    const shortC = Boolean(snapshot?.shortCircuit || sim?.shortCircuit);
    const burned = Boolean(snapshot?.burnedOut || ekgI > 1.25);
    const blackout = Boolean(snapshot?.failed && ekgI < 0.2);

    return {
      badge: { zh: '实时双源母线透视 · Diode-OR 电位裁决', en: 'LIVE DIODE-OR BUS TELEMETRY' },
      formula: {
        zh: `市电 ${gridV.toFixed(0)}V (${gridI.toFixed(2)}A) | 备电 ${bakV.toFixed(0)}V (${bakI.toFixed(2)}A) → 监护仪 ${ekgI.toFixed(2)}A (红线 1.25A)`,
        en: `Grid ${gridV.toFixed(0)}V (${gridI.toFixed(2)}A) | Backup ${bakV.toFixed(0)}V (${bakI.toFixed(2)}A) → ICU ${ekgI.toFixed(2)}A (Max 1.25A)`,
      },
      status:
        shortC || lowerSourceBackfeed || burned || blackout
          ? 'danger'
          : ekgI < 0.2
            ? 'warn'
            : 'safe',
      explanation: shortC || lowerSourceBackfeed
        ? {
            zh: '发生跨电源反向倒灌！高压源正在灌爆低压电池——必须给两路各串防倒灌二极管组成 Diode-OR！',
            en: 'Cross-battery reverse backfeed detected! Higher source is flooding lower rail—place a diode on each source (Diode-OR)!',
          }
        : burned
          ? {
              zh: '18V 浪涌冲破 1.25A 熔断线！请在两颗二极管汇流后的公共干路串联 4Ω 限流电阻！',
              en: '18V surge exceeded 1.25A! Add a 4Ω series surge resistor on the shared bus after the two diodes!',
            }
          : blackout
            ? {
                zh: 'ICU 监护仪断电变直线（0.00A）！市电 0V 停电时，必须通过 Diode-OR 双二极管把 9V 备电 0ms 接入母线！',
                en: 'ICU flatline blackout (0.00A)! Wire 9V backup through Diode-OR so it takes over in 0ms when grid hits 0V!',
              }
            : {
                zh: '两路二极管自动裁决：哪路电势更高就由哪路 0ms 供电，低压路反偏截止零倒灌！',
                en: 'Diode-OR auto-arbitration active: higher-voltage source supplies the bus in 0ms while lower source blocks reverse flow!',
              },
    };
  }

  if (projectId === 'mega-reactor') {
    const over = snapshot?.overheatSensor ?? params.idleReactor?.over ?? 0;
    const ack = snapshot?.ackButton ?? params.idleReactor?.ack ?? 0;
    const mem = snapshot?.latchedMemoryBit ?? params.idleReactor?.mem ?? 0;
    const alarm =
      snapshot?.alarmActive !== undefined
        ? snapshot.alarmActive
          ? 1
          : 0
        : params.idleReactor?.alarm
          ? 1
          : 0;
    const safe =
      snapshot?.safeActive !== undefined
        ? snapshot.safeActive
          ? 1
          : 0
        : params.idleReactor?.safe
          ? 1
          : 0;
    const expectedAlarm = over === 1 || (mem === 1 && ack === 0) ? 1 : 0;
    const expectedSafe = expectedAlarm === 1 ? 0 : 1;
    const match = alarm === expectedAlarm && safe === expectedSafe;

    return {
      badge: { zh: '实时时序锁存透视 · 置位优先方程', en: 'LIVE SEQUENTIAL LATCH EQUATION' },
      formula: {
        zh: `OVER=${over} ACK=${ack} MEM(t-1)=${mem} → ALARM = OVER | (MEM & !ACK) = ${expectedAlarm} | 实测 ALARM=${alarm}, SAFE=${safe}`,
        en: `OVER=${over} ACK=${ack} MEM=${mem} → ALARM = OVER | (MEM & !ACK) = ${expectedAlarm} | Actual ALARM=${alarm}, SAFE=${safe}`,
      },
      status: match ? 'safe' : 'danger',
      explanation: match
        ? {
            zh: '时序反馈正常：ALARM 通过 DELAY 记忆下一拍，只有安全（OVER=0）且按下 ACK=1 时才释放警报！',
            en: 'Sequential memory verified: DELAY holds ALARM across ticks and only clears when OVER=0 and ACK=1!',
          }
        : {
            zh:
              over === 1 && ack === 1 && alarm === 0
                ? '危险！复位压过了过热警报！必须把 OVER 放在最外层 OR 门（置位优先）！'
                : '输出与置位优先方程不符：点击 OVER=1 后按「单步时钟」检查 DELAY 反馈环是否把 1 记住了！',
            en:
              over === 1 && ack === 1 && alarm === 0
                ? 'Dangerous! ACK silenced a live overheat! Put OVER into the outermost OR gate (Set-Dominant)!'
                : 'Output disagrees with Set-Dominant equation—toggle OVER and press Step CLK to trace the DELAY loop!',
          },
    };
  }

  if (projectId === 'mega-datagrid') {
    const a =
      snapshot?.solarA ??
      (params.idleDataGrid ? params.idleDataGrid.a1 * 2 + params.idleDataGrid.a0 : 0);
    const b =
      snapshot?.windB ??
      (params.idleDataGrid ? params.idleDataGrid.b1 * 2 + params.idleDataGrid.b0 : 0);
    const expectedSum = a + b;
    const s0 = snapshot?.actualS0 ?? params.idleDataGrid?.s0 ?? 0;
    const s1 = snapshot?.actualS1 ?? params.idleDataGrid?.s1 ?? 0;
    const trip =
      snapshot?.tripActive !== undefined
        ? snapshot.tripActive
          ? 1
          : 0
        : (params.idleDataGrid?.trip ?? 0);
    const actualSum = trip * 4 + s1 * 2 + s0;
    const match = actualSum === expectedSum;

    return {
      badge: { zh: '实时二进制 ALU 透视 · 行波进位校验', en: 'LIVE 2-BIT ALU ARITHMETIC' },
      formula: {
        zh: `光伏 ${a}MW (${a.toString(2).padStart(2, '0')}₂) + 风电 ${b}MW (${b.toString(2).padStart(2, '0')}₂) = 应得 ${expectedSum}MW (${expectedSum.toString(2).padStart(3, '0')}₂) | 实测 ${actualSum}MW (${trip}${s1}${s0}₂)`,
        en: `Solar ${a}MW (${a.toString(2).padStart(2, '0')}₂) + Wind ${b}MW (${b.toString(2).padStart(2, '0')}₂) = ${expectedSum}MW | Actual ${actualSum}MW (${trip}${s1}${s0}₂)`,
      },
      status: match ? 'safe' : 'danger',
      explanation: match
        ? {
            zh:
              expectedSum >= 4
                ? '总负荷 ≥ 4MW，进位 C2=1 精准触发断路器 TRIP 保护城市主变电站！'
                : '二进制算术和与进位 100% 精准，≤ 3MW 平稳并网零误跳！',
            en:
              expectedSum >= 4
                ? 'Load ≥ 4MW: Carry C2=1 fired breaker TRIP accurately to protect the city transformer!'
                : 'Binary sum & carry 100% exact; ≤ 3MW stays online with zero false trips!',
          }
        : {
            zh: '算术输出偏差！低位 HA0 的进位 C0 必须传给高位第二颗半加器 HA2，再把 HA1 与 HA2 的进位用 OR 汇入 TRIP！',
            en: 'Binary mismatch! Carry C0 from HA0 must ripple into HA2, and OR(HA1.C, HA2.C) drives TRIP!',
          },
    };
  }

  // MEGA-06: Mars Rover ARC-8 CPU live instruction-level explanation
  const pc = snapshot?.roverPc ?? params.idleRover?.pc ?? 0;
  const ticks = snapshot?.roverTicks ?? params.idleRover?.ticks ?? 0;
  const regs = snapshot?.roverRegs ??
    params.idleRover?.regs ?? { R0: 0, R1: 0, R2: 0, R3: 0, R4: 0, R5: 0 };
  const grid = snapshot?.roverGrid ?? params.idleRover?.grid ?? [];
  const rx = snapshot?.roverX ?? params.idleRover?.x ?? 1;
  const ry = snapshot?.roverY ?? params.idleRover?.y ?? 2;
  const rdir = snapshot?.roverDir ?? params.idleRover?.dir ?? 1;
  const dx = [0, 1, 0, -1][rdir] ?? 0;
  const dy = [-1, 0, 1, 0][rdir] ?? 0;
  const frontCell = grid[ry + dy]?.[rx + dx] ?? 1;
  const radarLabelZh = frontCell === 2 ? '2(信标!)' : frontCell === 1 ? '1(岩壁)' : '0(通路)';
  const radarLabelEn = frontCell === 2 ? '2(Exit!)' : frontCell === 1 ? '1(Wall)' : '0(Open)';
  const nextInst = params.cpuInstructions?.[pc] ?? null;
  const instDesc = explainArc8Instruction(nextInst);

  return {
    badge: { zh: '实时图灵机指令透视 · PC 执行语义', en: 'LIVE ARC-8 CPU DECODER' },
    formula: {
      zh: `PC=${String(pc).padStart(2, '0')} · T=${ticks} · 前方雷达 IN=${radarLabelZh} · R0=${regs.R0} R1=${regs.R1} R2=${regs.R2} R3=${regs.R3}`,
      en: `PC=${String(pc).padStart(2, '0')} · T=${ticks} · Front IN=${radarLabelEn} · R0=${regs.R0} R1=${regs.R1} R2=${regs.R2} R3=${regs.R3}`,
    },
    status: snapshot?.failed ? 'danger' : 'safe',
    explanation: instDesc,
  };
}

/** Generate a structured 3-step Toyota 5-Why root-cause autopsy whenever a trial fails */
export function buildMegaFailureAutopsy(
  projectId: MegaProjectId,
  summary: MegaTrialSummary | null
): MegaFailureAutopsy | null {
  if (!summary || summary.passed) return null;
  const wave = (summary.failedAtWave ?? 1) as 1 | 2 | 3 | 4;
  const lastSnap = summary.timeline[summary.timeline.length - 1];

  const symptom: BiText = {
    zh: summary.failReasonZh ?? `第 ${wave} 波压力测试未通过`,
    en: summary.failReasonEn ?? `Wave ${wave} live stress test failed`,
  };

  if (projectId === 'mega-lighthouse') {
    if (wave === 4) {
      return {
        waveIndex: wave,
        symptom,
        rootCause: {
          zh: '电阻是双向对称元件，-12V 反接时照样导通反向大电流直灌导航灯。',
          en: 'Resistors conduct symmetrically in both directions, letting -12V reverse current slam into the lamps.',
        },
        firstPrinciplesFix: {
          zh: '在电池正极出线处串联 1 颗「二极管」当单向止回阀（切斯特顿防反接护栏），只放行正向电流、彻底锁死负压倒灌！',
          en: 'Insert 1 series Diode right after the battery positive terminal as a one-way check valve to block -12V reversal completely!',
        },
      };
    }
    if (lastSnap?.burnedOut || lastSnap?.shortCircuit) {
      return {
        waveIndex: wave,
        symptom,
        rootCause: {
          zh: '根据欧姆定律 I = V / R总，20V 雷击浪涌下回路总阻抗过低，电流瞬间冲破灯泡 1.45A 物理熔断线！',
          en: 'By I = V / R_total, 20V lightning surge pushes current past the lamp’s 1.45A thermal fuse limit!',
        },
        firstPrinciplesFix: {
          zh: '先拆掉白白消耗电流的 8Ω 并联假负载（祖母小烤盘），再在公共干路串联 1 颗约 10Ω 的限流电阻，把 20V 峰值压到 1.45A 以下！',
          en: 'Remove the wasteful 8Ω parallel dummy load ("Grandma’s Pan"), then add a ~10Ω series resistor on the main trunk to cap 20V surge safely!',
        },
      };
    }
    return {
      waveIndex: wave,
      symptom,
      rootCause: {
        zh: '9.5V 风暴低压下，串联阻值过大或某盏灯支路断路，导致分配到灯泡的电流跌破点亮下限。',
        en: 'At 9.5V storm sag, excessive series resistance or an open wire drops lamp current below visibility threshold.',
      },
      firstPrinciplesFix: {
        zh: '点击干路电阻把阻值微调到 8~12Ω 黄金窗口（既不让 9.5V 熄灯，又不让 20V 烧灯），并确认主灯与雾灯并联接通。',
        en: 'Tune the series resistor into the 8–12Ω sweet spot (bright at 9.5V, safe at 20V) and ensure both lamps are wired in parallel.',
      },
    };
  }

  if (projectId === 'mega-railway') {
    if (lastSnap?.gridlockOccurred) {
      return {
        waveIndex: wave,
        symptom,
        rootCause: {
          zh: '无列车（W=0, E=0, M=0）时公路绿灯 GO 未亮起（或道闸死锁），违背了“让火车和汽车安全共享路口”的工程真目标。',
          en: 'With all sensors 0, highway green (GO) stayed 0 or gate stayed locked, violating the true goal of letting traffic flow safely.',
        },
        firstPrinciplesFix: {
          zh: '把 GATE 信号分线送入 1 颗 NOT 门再连向 GO（GO = NOT GATE）：无车落杆=0 时绿灯自动亮 1，来车落杆=1 时绿灯自动灭 0！',
          en: 'Tap GATE through 1 NOT gate into GO (GO = NOT GATE): clear tracks automatically turn green ON and alerts turn green OFF!',
        },
      };
    }
    return {
      waveIndex: wave,
      symptom,
      rootCause: {
        zh: '旧电路漏接了东向传感器 E 或人工封锁 M（或落杆时绿灯未灭），导致列车/封锁到来时道口仍放行汽车！',
        en: 'Missing East (E) or Manual (M) input—or failing to extinguish GO when GATE=1—allowed cars onto an active track!',
      },
      firstPrinciplesFix: {
        zh: '用两颗 OR 门级联汇总全部三个警报：GATE = (W OR E) OR M，再用 1 颗 NOT 门驱动 GO = NOT(GATE)！',
        en: 'Cascade two OR gates so GATE = (W OR E) OR M, then invert GATE with one NOT gate for GO!',
      },
    };
  }

  if (projectId === 'mega-hospital') {
    if (wave === 1) {
      return {
        waveIndex: wave,
        symptom,
        rootCause: {
          zh: '12V 市电与 9V 备电直接并联，电势差驱使大电流从 12V 反向灌进 9V 电池导致过流起火！',
          en: 'Wiring 12V directly to 9V forces destructive backfeed current from the higher source into the lower battery!',
        },
        firstPrinciplesFix: {
          zh: '给 12V 市电和 9V 备电的正极各自串联 1 颗正向二极管，再把两颗二极管的阴极汇成公共母线（Diode-OR）！',
          en: 'Put one forward diode on the 12V rail and one on the 9V rail, joining their cathodes into a shared Diode-OR bus!',
        },
      };
    }
    if (wave === 2) {
      return {
        waveIndex: wave,
        symptom,
        rootCause: {
          zh: '市电掉电到 0V 时，备用 9V 电池要么没接入母线，要么电流倒灌进了 0V 死电网导致 ICU 失电！',
          en: 'When grid fell to 0V, backup 9V was either disconnected or drained backward into the dead 0V grid!',
        },
        firstPrinciplesFix: {
          zh: '确认两路电源都经各自二极管汇入公共母线，这样 12V 归零瞬间 9V 立刻 0ms 无缝接管且不倒灌市电！',
          en: 'Route both sources through individual diodes onto the common bus so 9V takes over in 0ms without backfeeding 0V grid!',
        },
      };
    }
    return {
      waveIndex: wave,
      symptom,
      rootCause: {
        zh: '18V 电网浪涌冲过了监护仪 1.25A 限流红线（或缺少干路二极管挡住 -9V 电池反接）。',
        en: 'The 18V surge pushed ICU current past 1.25A (or missing diode allowed -9V reverse current).',
      },
      firstPrinciplesFix: {
        zh: '在两路二极管汇合后的公共干路上串联 1 颗 4Ω 限流电阻：常态与 9V 备电依然亮足，18V 浪涌也能稳稳锁在 1.25A 以内！',
        en: 'Place a 4Ω surge resistor on the shared trunk after the two diodes—safe at 18V surge yet bright on 9V backup!',
      },
    };
  }

  if (projectId === 'mega-reactor') {
    if (wave === 2) {
      return {
        waveIndex: wave,
        symptom,
        rootCause: {
          zh: '纯组合电路没有“记忆能力”：瞬态过热 OVER 从 1 落回 0 的瞬间，ALARM 跟着熄灭，隐藏故障直接酿成堆芯熔毁！',
          en: 'Pure combinational logic has zero memory: the instant OVER drops back to 0, ALARM clears prematurely!',
        },
        firstPrinciplesFix: {
          zh: '引入 1 颗 DELAY 延迟线把 ALARM 绕回输入构成自锁环：MEM = DELAY(ALARM)，让警报在过热消失后依然保持 1！',
          en: 'Add 1 DELAY gate feeding ALARM back to the input loop (MEM = DELAY(ALARM)) so the fault stays latched!',
        },
      };
    }
    if (wave === 4) {
      return {
        waveIndex: wave,
        symptom,
        rootCause: {
          zh: '逻辑优先级写反了（复位优先）：当真实过热 OVER=1 与误触 ACK=1 同时发生时，ACK 竟然把救命警报静音了！',
          en: 'Inverted safety priority (Reset-Dominant): pressing ACK=1 silenced a live OVER=1 overheat!',
        },
        firstPrinciplesFix: {
          zh: '改用置位优先拓扑：ALARM = OVER OR (MEM AND NOT(ACK)) —— 把 AND 放在里层、OVER 放在最外层 OR 门！',
          en: 'Wire Set-Dominant priority: ALARM = OVER OR (MEM AND NOT(ACK)) so live OVER always overrides ACK!',
        },
      };
    }
    return {
      waveIndex: wave,
      symptom,
      rootCause: {
        zh: 'SAFE 绿灯未与 ALARM 严格互斥，或 ACK 消音通路未接入记忆保持环。',
        en: 'SAFE indicator is not mutually exclusive with ALARM, or ACK does not clear the latched memory bit.',
      },
      firstPrinciplesFix: {
        zh: '用 NOT 门把 SAFE = NOT(ALARM) 锁死，并确保 MEM 经过 AND(MEM, NOT(ACK)) 再送回最外层 OR 门！',
        en: 'Lock SAFE = NOT(ALARM) with a NOT gate, and gate feedback through AND(MEM, NOT(ACK)) into the outer OR!',
      },
    };
  }

  if (projectId === 'mega-datagrid') {
    if (wave === 3 || wave === 4) {
      return {
        waveIndex: wave,
        symptom,
        rootCause: {
          zh: '只检测高位 AND(A1,B1) 漏掉了低位进位 C0 引发的“级联进位”（例如 3+1=4MW 时 A1=1,B1=0，进位是从低位一路推上来的）！',
          en: 'Checking only AND(A1,B1) misses ripple-carry overflows like 3+1=4MW where the overflow propagates up from bit 0!',
        },
        firstPrinciplesFix: {
          zh: '用 2 颗半加器搭高位全加器（HA1 算 A1+B1，HA2 算 HA1.S + C0），再用 1 颗 OR 门合并 HA1.C 与 HA2.C 驱动 TRIP！',
          en: 'Build Bit-1 as a Full Adder (HA1 for A1+B1, HA2 for HA1.S+C0) and OR(HA1.C, HA2.C) into TRIP!',
        },
      };
    }
    return {
      waveIndex: wave,
      symptom,
      rootCause: {
        zh: '低位半加器 HA0 的进位输出 C0 未传递到高位 S1，导致 1MW+1MW=2MW 算成 0MW！',
        en: 'Bit-0 carry C0 from HA0 is not feeding Bit-1 sum S1, causing 1+1=2MW to miscalculate!',
      },
      firstPrinciplesFix: {
        zh: '把 HA0 的进位引脚 C（下输出口）连入高位第二颗半加器 HA2，让低位满二进一准确推入高位！',
        en: 'Wire HA0’s Carry pin into HA2 so bit-0 overflows propagate cleanly into bit-1!',
      },
    };
  }

  // MEGA-06 Mars Rover
  return {
    waveIndex: wave,
    symptom,
    rootCause:
      wave === 2
        ? {
            zh: '固件没有读取前方激光雷达（MOV IN, R1）并根据 IN==1 做条件跳转（JEQ），只会死板直行撞墙！',
            en: 'Firmware never reads front radar (MOV IN, R1) or branches on wall detection (JEQ), so it crashes straight into the cliff!',
          }
        : {
            zh: '单方向转弯无法兼顾左右连续弯道与死胡同 U 型掉头——缺少通用贴墙探索循环。',
            en: 'One-way turning fails on mixed left/right bends and dead-end pockets—it needs a general wall-following rule.',
          },
    firstPrinciplesFix: {
      zh: '用右手法则闭环：每走 1 步先右转（OUT=2）探路 → 读雷达 MOV IN, R1 → 减 1 判墙（SUB + JEQ blocked）→ 遇墙左转（OUT=0）重扫，通路直行（OUT=1）！可先用下方「单步 CPU」在陨坑 2~4 逐条调试！',
      en: 'Use the Right-Hand Rule: turn right (OUT=2) → read radar MOV IN, R1 → SUB 1 & JEQ blocked → turn left (OUT=0) while blocked, else move forward (OUT=1)! Try Step CPU below on Craters 2–4!',
    },
  };
}
