import { runArc8IoTests, runArc8MazeTest } from './arc8Cpu';
import {
  verifyDigitalAccum2Bit,
  verifyDigitalBldc3Phase,
  verifyDigitalBothEdges,
  verifyDigitalConsecOnes,
  verifyDigitalCounter2Bit,
  verifyDigitalDelay1Tick,
  verifyDigitalFallingEdge,
  verifyDigitalGatedOscillator,
  verifyDigitalHackPc,
  verifyDigitalLatch,
  verifyDigitalPcReset,
  verifyDigitalPulseStretch,
  verifyDigitalReg2Bit,
  verifyDigitalRisingEdge,
  verifyDigitalScottCell,
  verifyDigitalSeq101,
  verifyDigitalShift2Bit,
  verifyDigitalSrLatch,
  verifyDigitalStepper4Phase,
  verifyDigitalToggleCounter,
  verifyDigitalTruthTable,
} from './digitalSolver';
import {
  createTransientState,
  solveAnalogCircuit,
  verifyAnalogTruthTable,
} from './mnaSolver';
import { evaluateMicroLab } from './microPhysics';
import { evaluateParametricPhysics } from './parametricPhysics';
import { getActiveParametricSpec } from '../data/masteryCurriculum';
import {
  AnalogComponent,
  CircuitWire,
  CustomIcDef,
  DigitalComponent,
  GameLevel,
  MicroLabState,
  ParametricLabPhase,
  ParametricLabState,
  TruthTableRow,
} from './types';

export interface LevelVerificationOutcome {
  passed: boolean;
  summaryZh: string;
  summaryEn: string;
  cost: number;
  metric: number; // Digital delay, analog power*10, or assembly ticks
  truthRows?: TruthTableRow[];
  analogTruthRows?: Array<{
    inputs: Record<string, 0 | 1>;
    outputVoltage: number;
    actualBit: 0 | 1 | null;
    expectedBit: 0 | 1;
    passed: boolean;
    staticPowerMw: number;
  }>;
  hasCycle?: boolean;
  assemblyErrors?: Array<{ line: number; message: string }>;
}

/**
 * Deterministic verifier for every level across Analog MNA, Digital Logic, and ARC-8 Assembly.
 */
export function verifyLevel(params: {
  level: GameLevel;
  microState?: MicroLabState;
  parametricState?: ParametricLabState;
  parametricPhase?: ParametricLabPhase;
  analogComponents?: AnalogComponent[];
  analogWires?: CircuitWire[];
  analogTransientV?: Record<string, number>;
  digitalComponents?: DigitalComponent[];
  digitalWires?: CircuitWire[];
  customIcs?: Record<string, CustomIcDef>;
  assemblyCode?: string;
}): LevelVerificationOutcome {
  const { level } = params;
  const obj = level.objective;

  if (obj.kind === 'sandbox') {
    return {
      passed: false,
      summaryZh: '自由实验模式无通关限制，尽情探索电路奥秘！',
      summaryEn: 'Sandbox mode — experiment freely with no fixed objective.',
      cost: 0,
      metric: 0,
    };
  }

  /* ---------- MICRO-PHYSICS (ENGINE Q) VERIFICATIONS ---------- */
  if (level.engine === 'micro' && level.microLabType) {
    const res = evaluateMicroLab(
      level.microLabType,
      params.microState ?? level.initialMicro ?? {}
    );
    return {
      passed: res.passed,
      summaryZh: res.messageZh,
      summaryEn: res.messageEn,
      cost: level.benchmarkCost,
      metric: res.metricValue,
    };
  }

  /* ---------- PARAMETRIC ELECTRICAL PHYSICS (ENGINE P · 840 STAGES) ---------- */
  if (level.engine === 'parametric' && level.parametricSpec) {
    const pState = params.parametricState ??
      level.initialParametric ?? { a: 0, b: 0, c: 0 };
    const activeSpec = getActiveParametricSpec(
      level.parametricSpec,
      params.parametricPhase ?? 'calibrate'
    );
    const res = evaluateParametricPhysics(activeSpec, pState);
    return {
      passed: res.passed,
      summaryZh: res.summaryZh,
      summaryEn: res.summaryEn,
      cost: level.benchmarkCost,
      metric: Math.max(1, Math.round(Math.abs(res.primaryValue) * 10)),
    };
  }

  /* ---------- ANALOG VERIFICATIONS ---------- */
  if (level.engine === 'analog') {
    const comps = params.analogComponents ?? [];
    const wires = params.analogWires ?? [];
    const tState = createTransientState();
    if (params.analogTransientV) {
      tState.capacitorVoltages = { ...params.analogTransientV };
    }
    const sim = solveAnalogCircuit(comps, wires, tState, 0.05);
    const cost = comps.length;
    const powerMetric = Math.round(sim.totalPower * 10);

    switch (obj.kind) {
      case 'analog_bulb_lit': {
        const bulbs = comps.filter((c) => c.type === 'bulb');
        const litCount = bulbs.filter((b) => {
          const r = sim.components[b.id];
          return r && !r.burnedOut && (r.brightness ?? 0) >= 0.45;
        }).length;
        const ok = !sim.shortCircuit && !sim.anyBurnedOut && litCount >= (obj.targetCount ?? 1);
        return {
          passed: ok,
          summaryZh: ok
            ? '闭合回路建立成功！钨丝灯泡稳定点亮。'
            : sim.shortCircuit
              ? '检测到电源短路！请检查导线是否直接跨接正负极。'
              : '灯泡尚未点亮：请确认已连接完整闭合回路并合上开关。',
          summaryEn: ok
            ? 'Closed loop established! The tungsten lamp is glowing.'
            : sim.shortCircuit
              ? 'Short circuit detected! Check battery terminal wiring.'
              : 'Lamp is still off: complete the closed loop and close the switch.',
          cost,
          metric: powerMetric,
        };
      }

      case 'analog_no_short_lit': {
        const bulbs = comps.filter((c) => c.type === 'bulb');
        const litCount = bulbs.filter((b) => {
          const r = sim.components[b.id];
          return r && !r.burnedOut && (r.brightness ?? 0) >= 0.4;
        }).length;
        const ok = !sim.shortCircuit && !sim.anyBurnedOut && litCount >= (obj.targetCount ?? 1);
        return {
          passed: ok,
          summaryZh: ok
            ? '短路故障已清除！电池恢复正常供电，灯泡安全点亮。'
            : sim.shortCircuit
              ? '依然存在电源短路！请右键剪断直接连接电池 (+) 和 (-) 的导线。'
              : '短路已移除，但灯泡未形成完整回路。',
          summaryEn: ok
            ? 'Short circuit cleared! Lamp is safely illuminated.'
            : sim.shortCircuit
              ? 'Short circuit still active! Right-click the wire bridging (+) and (-).'
              : 'Short removed, but the lamp loop is open.',
          cost,
          metric: powerMetric,
        };
      }

      case 'analog_series_bulbs': {
        const bulbs = comps.filter((c) => c.type === 'bulb');
        const sw = comps.find((c) => c.type === 'switch');
        const target = obj.targetCount ?? 3;
        if (bulbs.length < target || !sw) {
          return {
            passed: false,
            summaryZh: `需要 ${target} 盏串联灯泡和 1 把总开关。`,
            summaryEn: `Requires ${target} bulbs in series and 1 switch.`,
            cost,
            metric: powerMetric,
          };
        }
        const simClosed = solveAnalogCircuit(
          comps.map((c) => (c.id === sw.id ? { ...c, closed: true } : c)),
          wires
        );
        const simOpen = solveAnalogCircuit(
          comps.map((c) => (c.id === sw.id ? { ...c, closed: false } : c)),
          wires
        );
        const currents = bulbs.map((b) => Math.abs(simClosed.components[b.id]?.current ?? 0));
        const allLit = bulbs.every((b) => {
          const r = simClosed.components[b.id];
          return r && !r.burnedOut && (r.brightness ?? 0) >= 0.35;
        });
        const sameCurrent =
          currents.length >= target &&
          currents.every((cur) => Math.abs(cur - currents[0]) < 0.025 && cur > 0.1);
        const allOffWhenOpen = bulbs.every(
          (b) => (simOpen.components[b.id]?.brightness ?? 0) < 0.05
        );
        const ok =
          !simClosed.shortCircuit &&
          !simClosed.anyBurnedOut &&
          allLit &&
          sameCurrent &&
          allOffWhenOpen;
        return {
          passed: ok,
          summaryZh: ok
            ? `串联灯串验证通过！3 盏灯电流处处相等（${currents[0]?.toFixed(2) ?? '0.00'}A），开关断开即全部熄灭。`
            : !sameCurrent
              ? '请确保 3 盏灯泡首尾相接构成单一串联回路（电流处处相等）。'
              : '请闭合总开关并确保 3 盏灯泡全部点亮且无短路。',
          summaryEn: ok
            ? `Series string verified! All 3 bulbs share ${currents[0]?.toFixed(2) ?? '0.00'}A and switch off together.`
            : !sameCurrent
              ? 'Wire all 3 bulbs end-to-end in a single series loop so they share identical current.'
              : 'Ensure all 3 bulbs light cleanly when the master switch closes.',
          cost,
          metric: powerMetric,
        };
      }

      case 'analog_parallel_independent': {
        const switches = comps.filter((c) => c.type === 'switch');
        const bulbs = comps.filter((c) => c.type === 'bulb');
        if (switches.length < 2 || bulbs.length < 2) {
          return {
            passed: false,
            summaryZh: '需要 2 把独立开关和 2 盏并联照明灯。',
            summaryEn: 'Requires 2 independent switches and 2 parallel bulbs.',
            cost,
            metric: powerMetric,
          };
        }
        const runPair = (c0: boolean, c1: boolean) => {
          const s = solveAnalogCircuit(
            comps.map((c) => {
              if (c.id === switches[0].id) return { ...c, closed: c0 };
              if (c.id === switches[1].id) return { ...c, closed: c1 };
              return c;
            }),
            wires
          );
          const litIds = bulbs
            .filter((b) => {
              const r = s.components[b.id];
              return r && !r.burnedOut && (r.brightness ?? 0) >= 0.45;
            })
            .map((b) => b.id);
          return { s, litIds };
        };
        const r00 = runPair(false, false);
        const r10 = runPair(true, false);
        const r01 = runPair(false, true);
        const r11 = runPair(true, true);
        const ok =
          !r11.s.shortCircuit &&
          !r11.s.anyBurnedOut &&
          r00.litIds.length === 0 &&
          r10.litIds.length === 1 &&
          r01.litIds.length === 1 &&
          r10.litIds[0] !== r01.litIds[0] &&
          r11.litIds.length === 2;
        return {
          passed: ok,
          summaryZh: ok
            ? '并联照明网全态验证通过！两盏灯各自独立受控，互不干扰。'
            : '并联独立控制未通过：请确保每盏灯与各自开关串联成一条支路，再将两条支路并联到电源两端。',
          summaryEn: ok
            ? 'Parallel lighting grid verified! Both branches switch independently without interference.'
            : 'Wire each bulb in series with its own switch, then connect both branches in parallel across the battery.',
          cost,
          metric: powerMetric,
        };
      }

      case 'analog_equiv_resistance': {
        const amm = comps.find((c) => c.type === 'ammeter');
        const resistors = comps.filter((c) => c.type === 'resistor');
        const allTenOhm =
          resistors.length >= 2 &&
          resistors.every((r) => Math.abs((r.resistance ?? 10) - 10) < 0.5);
        const curr = amm ? Math.abs(sim.components[amm.id]?.measuredValue ?? 0) : 0;
        const ok =
          !sim.shortCircuit &&
          !sim.anyBurnedOut &&
          allTenOhm &&
          curr >= (obj.targetMin ?? 0.94) &&
          curr <= (obj.targetMax ?? 1.06);
        return {
          passed: ok,
          summaryZh: ok
            ? `等效电阻拼接成功！实测总电流 ${curr.toFixed(2)}A（等效阻值 R ≈ 15Ω）。`
            : !allTenOhm
              ? '本关规定只能使用标准 10Ω 电阻进行串并联组合（请勿修改单颗阻值）。'
              : `当前电流表读数 ${curr.toFixed(2)}A，目标 ${obj.targetMin}A ～ ${obj.targetMax}A（提示：10Ω 串联一对并联 10Ω = 15Ω）。`,
          summaryEn: ok
            ? `Equivalent resistance verified! Total current is ${curr.toFixed(2)}A (R_eq ≈ 15Ω).`
            : !allTenOhm
              ? 'Use standard 10Ω resistors only (do not edit individual resistor values).'
              : `Ammeter reads ${curr.toFixed(2)}A; target is ${obj.targetMin}A–${obj.targetMax}A (hint: 10Ω + (10Ω || 10Ω) = 15Ω).`,
          cost,
          metric: Math.round(curr * 100),
        };
      }

      case 'analog_spdt_xor': {
        const spdts = comps.filter((c) => c.type === 'spdt');
        const bulb = comps.find((c) => c.type === 'bulb');
        if (spdts.length < 2 || !bulb) {
          return {
            passed: false,
            summaryZh: '需要两把 SPDT 开关与一盏灯泡。',
            summaryEn: 'Requires two SPDT switches and a lamp.',
            cost,
            metric: powerMetric,
          };
        }
        // Test all 4 switch state combinations (0,0), (0,1), (1,0), (1,1)
        const states: boolean[] = [];
        for (const p0 of [0, 1] as const) {
          for (const p1 of [0, 1] as const) {
            const testComps = comps.map((c) => {
              if (c.id === spdts[0].id) return { ...c, position: p0 };
              if (c.id === spdts[1].id) return { ...c, position: p1 };
              return c;
            });
            const s = solveAnalogCircuit(testComps, wires);
            const r = s.components[bulb.id];
            states.push(Boolean(r && !r.burnedOut && !s.shortCircuit && (r.brightness ?? 0) >= 0.45));
          }
        }
        // Valid two-way control: either (ON, OFF, OFF, ON) or (OFF, ON, ON, OFF)
        const xnorValid = states[0] && !states[1] && !states[2] && states[3];
        const xorValid = !states[0] && states[1] && states[2] && !states[3];
        const ok = xnorValid || xorValid;
        return {
          passed: ok,
          summaryZh: ok
            ? '双控逻辑验证全绿！四组开关状态完美满足独立翻转（XOR/XNOR 机制）。'
            : '双控尚未生效：请用两条旅行线把 SW-A 与 SW-B 的上下触点分别相连。',
          summaryEn: ok
            ? 'All 4 SPDT switch states verified! Flipping either switch toggles the lamp.'
            : 'Two-way control incomplete: connect both throw pins of SW-A to SW-B.',
          cost,
          metric: powerMetric,
        };
      }

      case 'analog_ohm_safe': {
        const bulb = comps.find((c) => c.type === 'bulb');
        const r = bulb ? sim.components[bulb.id] : undefined;
        const curr = r ? Math.abs(r.current) : 0;
        const ok =
          !sim.shortCircuit &&
          !sim.anyBurnedOut &&
          curr >= (obj.targetMin ?? 0.4) &&
          curr <= (obj.targetMax ?? 0.7);
        return {
          passed: ok,
          summaryZh: ok
            ? `欧姆定律实战通关！流过灯泡电流为 ${curr.toFixed(2)}A，安全发光。`
            : sim.anyBurnedOut
              ? `电流 ${curr.toFixed(2)}A 超过 0.80A 烧毁灯泡！请增大串联电阻。`
              : `当前电流 ${curr.toFixed(2)}A，目标区间 ${obj.targetMin}A ～ ${obj.targetMax}A。`,
          summaryEn: ok
            ? `Ohm’s Law mastered! Current stabilized at ${curr.toFixed(2)}A.`
            : sim.anyBurnedOut
              ? `Bulb burned out at ${curr.toFixed(2)}A (>0.80A)! Increase series resistance.`
              : `Current is ${curr.toFixed(2)}A; target range is ${obj.targetMin}A–${obj.targetMax}A.`,
          cost,
          metric: Math.round(curr * 100),
        };
      }

      case 'analog_rheostat_target': {
        const bulb = comps.find((c) => c.type === 'bulb');
        const r = bulb ? sim.components[bulb.id] : undefined;
        const pwr = r ? r.power : 0;
        const ok =
          !sim.shortCircuit &&
          !sim.anyBurnedOut &&
          pwr >= (obj.targetMin ?? 1.8) &&
          pwr <= (obj.targetMax ?? 2.8);
        return {
          passed: ok,
          summaryZh: ok
            ? `调光精准达标！当前灯泡电功率 ${pwr.toFixed(2)}W。`
            : `当前灯泡功率 ${pwr.toFixed(2)}W，请使用“一上一下”接法并调节滑片至 ${obj.targetMin}W ～ ${obj.targetMax}W。`,
          summaryEn: ok
            ? `Dimmer calibrated! Lamp power is ${pwr.toFixed(2)}W.`
            : `Lamp power is ${pwr.toFixed(2)}W; target is ${obj.targetMin}W–${obj.targetMax}W.`,
          cost,
          metric: Math.round(pwr * 10),
        };
      }

      case 'analog_relay_control': {
        const sw = comps.find((c) => c.type === 'switch');
        const bulb = comps.find((c) => c.type === 'bulb');
        const rel = comps.find((c) => c.type === 'relay');
        if (!sw || !bulb || !rel) {
          return {
            passed: false,
            summaryZh: '缺少继电器、控制开关或高压灯泡。',
            summaryEn: 'Missing relay, control switch, or lamp.',
            cost,
            metric: powerMetric,
          };
        }
        // Test switch closed -> relay energized & bulb lit; switch open -> relay off & bulb off
        const simClosed = solveAnalogCircuit(
          comps.map((c) => (c.id === sw.id ? { ...c, closed: true } : c)),
          wires
        );
        const simOpen = solveAnalogCircuit(
          comps.map((c) => (c.id === sw.id ? { ...c, closed: false } : c)),
          wires
        );
        const onOk =
          !simClosed.shortCircuit &&
          !simClosed.anyBurnedOut &&
          Boolean(simClosed.components[rel.id]?.energized) &&
          (simClosed.components[bulb.id]?.brightness ?? 0) >= 0.45;
        const offOk =
          !simOpen.shortCircuit &&
          !simOpen.components[rel.id]?.energized &&
          (simOpen.components[bulb.id]?.brightness ?? 0) < 0.05;
        const ok = onOk && offOk;
        return {
          passed: ok,
          summaryZh: ok
            ? '弱电控强电验证通过！3V 控制回路成功隔空吸合 18V 主回路。'
            : '尚未通过双态验证：请确保 3V+开关驱动线圈(C+/C-)，18V+灯泡串联触点(S1/S2)。',
          summaryEn: ok
            ? 'Relay isolation verified! 3V control loop cleanly switches the 18V load.'
            : 'Check both loops: 3V switch must drive coil (C+/C-), and 18V lamp must pass through contacts (S1/S2).',
          cost,
          metric: powerMetric,
        };
      }

      case 'analog_voltage_divider': {
        const outP = comps.find((c) => c.type === 'probe_out');
        const vOut = outP ? (sim.components[outP.id]?.measuredValue ?? 0) : 0;
        // Also verify slider can reach near 0V when moved to 0.98 (proving it's a real 3-terminal divider!)
        const rh = comps.find((c) => c.type === 'rheostat');
        let dividerVerified = false;
        if (rh && outP) {
          const simLow = solveAnalogCircuit(
            comps.map((c) => (c.id === rh.id ? { ...c, slider: 0.98 } : c)),
            wires
          );
          const vLow = simLow.components[outP.id]?.measuredValue ?? 12;
          dividerVerified = vLow < 0.6;
        }
        const ok =
          !sim.shortCircuit &&
          dividerVerified &&
          vOut >= (obj.targetMin ?? 2.7) &&
          vOut <= (obj.targetMax ?? 3.3);
        return {
          passed: ok,
          summaryZh: ok
            ? `精准分压器验证通过！OUT = ${vOut.toFixed(2)}V（支持 0V～12V 连续扫描）。`
            : !dividerVerified
              ? '检测到未构成三端分压器！请确保滑变 B 端已接地（GND）。'
              : `当前 OUT = ${vOut.toFixed(2)}V，请将滑片调节至 ${obj.targetMin}V ～ ${obj.targetMax}V。`,
          summaryEn: ok
            ? `Precision divider verified! OUT = ${vOut.toFixed(2)}V (full 0–12V sweep).`
            : !dividerVerified
              ? 'Potentiometer B terminal must connect to GND for true voltage division.'
              : `OUT is ${vOut.toFixed(2)}V; tune slider to ${obj.targetMin}V–${obj.targetMax}V.`,
          cost,
          metric: Math.round(vOut * 10),
        };
      }

      case 'analog_rc_delay': {
        const outP = comps.find((c) => c.type === 'probe_out');
        const sw = comps.find((c) => c.type === 'switch');
        // Simulate 25 steps (1.25s) from 0V with switch closed to verify real RC charging curve
        const testTransient = createTransientState();
        const closedComps = comps.map((c) =>
          sw && c.id === sw.id ? { ...c, closed: true } : c
        );
        let vEarly = 0;
        let vLate = 0;
        let hasShort = false;
        for (let i = 0; i < 28; i++) {
          const stepSim = solveAnalogCircuit(closedComps, wires, testTransient, 0.05);
          if (stepSim.shortCircuit) hasShort = true;
          const v = outP ? (stepSim.components[outP.id]?.measuredValue ?? 0) : 0;
          if (i === 1) vEarly = v;
          if (i === 27) vLate = v;
        }
        const isExponential = vLate >= (obj.targetMin ?? 3.5) && vEarly < vLate - 0.8;
        const ok = !hasShort && isExponential;
        return {
          passed: ok,
          summaryZh: ok
            ? `RC 暂态曲线验证成功！电压从 ${vEarly.toFixed(2)}V 平滑指数充至 ${vLate.toFixed(2)}V。`
            : 'RC 充电曲线未达标：请确保 5V → 开关 → 电阻 → 电容 → GND 串联，且 OUT 接在电阻与电容之间。',
          summaryEn: ok
            ? `RC charging curve verified! Voltage rose smoothly from ${vEarly.toFixed(2)}V to ${vLate.toFixed(2)}V.`
            : 'Check RC wiring: 5V → Switch → Resistor → Capacitor → GND, with OUT tapped between R and C.',
          cost,
          metric: Math.round(vLate * 10),
        };
      }

      case 'analog_diode_valve': {
        const bat = comps.find((c) => c.type === 'battery');
        const diode = comps.find((c) => c.type === 'diode');
        const bulb = comps.find((c) => c.type === 'bulb');
        if (!bat || !diode || !bulb) {
          return {
            passed: false,
            summaryZh: '回路中需要电池、二极管与灯泡。',
            summaryEn: 'Circuit requires a battery, a diode, and a bulb.',
            cost,
            metric: powerMetric,
          };
        }
        const fwd = solveAnalogCircuit(comps, wires);
        const rev = solveAnalogCircuit(
          comps.map((c) =>
            c.id === bat.id ? { ...c, voltage: -(c.voltage ?? 6) } : c
          ),
          wires
        );
        const fwdOk =
          !fwd.shortCircuit &&
          !fwd.anyBurnedOut &&
          Boolean(fwd.components[diode.id]?.conducting) &&
          (fwd.components[bulb.id]?.brightness ?? 0) >= 0.45;
        const revOk =
          !rev.shortCircuit &&
          !rev.components[diode.id]?.conducting &&
          (rev.components[bulb.id]?.brightness ?? 0) < 0.05 &&
          Math.abs(rev.components[bulb.id]?.current ?? 0) < 0.01;
        const ok = fwdOk && revOk;
        return {
          passed: ok,
          summaryZh: ok
            ? '单向导通与防反接保护测试全通过！正向顺利点亮，反接电池时电流被完全截断。'
            : !fwdOk
              ? '正向导通未通过：请将二极管正极 A(+) 朝向电池正极、负极 K(-) 朝向灯泡串联接入。'
              : '防反接保护未生效：请确认电流必须经过二极管才能流过灯泡（未被导线旁路）。',
          summaryEn: ok
            ? 'Unidirectional diode valve verified! Lights normally forward-biased and blocks reverse polarity completely.'
            : !fwdOk
              ? 'Forward bias failed: wire Diode Anode A(+) toward battery (+) and Cathode K(-) toward the lamp.'
              : 'Reverse protection failed: ensure the diode is strictly in series with the lamp.',
          cost,
          metric: powerMetric,
        };
      }

      case 'analog_relay_not': {
        const hasRelay = comps.some((c) => c.type === 'relay');
        const res = verifyAnalogTruthTable(comps, wires, ['A'], (inp) =>
          inp.A === 1 ? 0 : 1
        );
        const ok = hasRelay && res.passed;
        return {
          passed: ok,
          summaryZh: ok
            ? '电磁机械非门验证通过！0V 时常闭触点接通输出 5V，5V 时线圈吸合断开触点输出 0V！'
            : '机械非门未通过：请用输入 A 驱动常闭继电器线圈（C+接A，C-接GND），触点（S1/S2）串接在 +5V 与 OUT 之间，并用下拉电阻将 OUT 接地。',
          summaryEn: ok
            ? 'Electromagnetic NOT gate verified! 0V keeps NC contacts closed (5V out); 5V energizes coil to open contacts (0V out).'
            : 'Relay NOT failed: drive NC relay coil with A & GND, place contacts S1/S2 between +5V and OUT, and tie OUT to GND via pull-down resistor.',
          cost,
          metric: Math.round(Math.max(...res.rows.map((r) => r.staticPowerMw))),
          analogTruthRows: res.rows,
        };
      }

      case 'analog_cmos_not': {
        const res = verifyAnalogTruthTable(comps, wires, ['A'], (inp) =>
          inp.A === 1 ? 0 : 1
        );
        const maxStatic = Math.max(...res.rows.map((r) => r.staticPowerMw));
        return {
          passed: res.passed,
          summaryZh: res.passed
            ? `CMOS 非门全项通过！0V→5.0V，5V→0.0V，静态功耗仅 ${maxStatic.toFixed(2)}mW！`
            : 'CMOS 反相器真值测试未通过：请检查 PMOS 接 +5V、NMOS 接 GND、栅极共接 A、中间节点接 OUT。',
          summaryEn: res.passed
            ? `CMOS Inverter passed! 0V→5.0V, 5V→0.0V with ${maxStatic.toFixed(2)}mW static power!`
            : 'CMOS NOT verification failed: verify PMOS to +5V, NMOS to GND, both Gates to A, and drains to OUT.',
          cost: comps.filter((c) => c.type === 'pmos' || c.type === 'nmos').length,
          metric: Math.round(maxStatic),
          analogTruthRows: res.rows,
        };
      }

      case 'analog_cmos_nand': {
        const res = verifyAnalogTruthTable(comps, wires, ['A', 'B'], (inp) =>
          inp.A === 1 && inp.B === 1 ? 0 : 1
        );
        const maxStatic = Math.max(...res.rows.map((r) => r.staticPowerMw));
        return {
          passed: res.passed,
          summaryZh: res.passed
            ? `创世之门 CMOS NAND 验证全绿！静态功耗 ${maxStatic.toFixed(2)}mW —— 即将完成【数字抽象跃迁】！`
            : 'CMOS NAND 四组电平测试未全部通过：请检查上方 2 个 PMOS 并联上拉、下方 2 个 NMOS 串联下拉。',
          summaryEn: res.passed
            ? `Genesis CMOS NAND passed all 4 states (${maxStatic.toFixed(2)}mW static power) — Digital Abstraction Leap ready!`
            : 'CMOS NAND failed one or more states: ensure 2 parallel PMOS pull-ups and 2 series NMOS pull-downs.',
          cost: comps.filter((c) => c.type === 'pmos' || c.type === 'nmos').length,
          metric: Math.round(maxStatic),
          analogTruthRows: res.rows,
        };
      }

      case 'analog_hvdc_efficiency': {
        const resistors = comps.filter((c) => c.type === 'resistor');
        const rLine =
          resistors.find((r) => r.id === 'r_line') ??
          [...resistors].sort((a, b) => (a.resistance ?? 10) - (b.resistance ?? 10))[0];
        const rLoad =
          resistors.find((r) => r.id === 'r_load') ??
          [...resistors].sort((a, b) => (b.resistance ?? 10) - (a.resistance ?? 10))[0];
        if (!rLine || !rLoad || rLine.id === rLoad.id) {
          return {
            passed: false,
            summaryZh: '请保留输电线内阻（R_line）与城市负荷电阻（R_load）。',
            summaryEn: 'Requires both transmission line resistor (R_line) and city load resistor (R_load).',
            cost,
            metric: powerMetric,
          };
        }
        const pLine = sim.components[rLine.id]?.power ?? 0;
        const pLoad = sim.components[rLoad.id]?.power ?? 0;
        const iLine = Math.abs(sim.components[rLine.id]?.current ?? 0);
        const iLoad = Math.abs(sim.components[rLoad.id]?.current ?? 0);
        const eff = pLoad + pLine > 0.01 ? pLoad / (pLoad + pLine) : 0;
        const inSeries = iLine > 0.5 && Math.abs(iLine - iLoad) < 0.05;
        const targetLoadW = obj.targetMin ?? 19.5;
        const ok =
          !sim.shortCircuit &&
          !sim.anyBurnedOut &&
          inSeries &&
          pLoad >= targetLoadW &&
          eff >= 0.88;
        return {
          passed: ok,
          summaryZh: ok
            ? `高压直流输电验证通过！串接升压后城市受电 ${pLoad.toFixed(1)}W，线损仅 ${pLine.toFixed(2)}W，输电效率 ${(eff * 100).toFixed(1)}%！`
            : !inSeries
              ? '请将两节 12V 直流电源串联升压至 24V，再经输电线阻 R_line 向负荷 R_load 供电。'
              : `当前负荷受电 ${pLoad.toFixed(1)}W（目标 ≥ ${targetLoadW.toFixed(1)}W），效率 ${(eff * 100).toFixed(1)}%。请串联两节电池升压！`,
          summaryEn: ok
            ? `HVDC transmission verified! Load receives ${pLoad.toFixed(1)}W with only ${pLine.toFixed(2)}W line loss (${(eff * 100).toFixed(1)}% efficiency)!`
            : !inSeries
              ? 'Wire both 12V sources in series for 24V HVDC bus feeding R_line and R_load in series.'
              : `Load power is ${pLoad.toFixed(1)}W (target ≥ ${targetLoadW.toFixed(1)}W). Series-stack both batteries to step up bus voltage!`,
          cost,
          metric: Math.round(eff * 1000),
        };
      }

      case 'analog_rectifier_filter': {
        const bat = comps.find((c) => c.type === 'battery');
        const diode = comps.find((c) => c.type === 'diode');
        const cap = comps.find((c) => c.type === 'capacitor');
        const outP = comps.find((c) => c.type === 'probe_out');
        if (!bat || !diode || !cap || !outP) {
          return {
            passed: false,
            summaryZh: '整流滤波电路需要电源、二极管、滤波电容与输出探针 OUT。',
            summaryEn: 'Rectifier filter requires source, diode, smoothing capacitor, and OUT probe.',
            cost,
            metric: powerMetric,
          };
        }
        // Phase 1: Forward half-cycle charging (+9V)
        const fwdState = createTransientState();
        let vEarly = 0;
        let vLate = 0;
        let fwdShort = false;
        let diodeFwd = false;
        for (let i = 0; i < 28; i++) {
          const s = solveAnalogCircuit(comps, wires, fwdState, 0.05);
          if (s.shortCircuit) fwdShort = true;
          if (s.components[diode.id]?.conducting) diodeFwd = true;
          const v = s.components[outP.id]?.measuredValue ?? 0;
          if (i === 1) vEarly = v;
          if (i === 27) vLate = v;
        }
        // Phase 2: Negative half-cycle (-9V) with charged capacitor -> diode must block back-feed!
        const revComps = comps.map((c) =>
          c.id === bat.id ? { ...c, voltage: -(c.voltage ?? 9) } : c
        );
        const revState = createTransientState();
        revState.capacitorVoltages[cap.id] = vLate;
        let revShort = false;
        let revDiodeBlocked = true;
        let vRevAfter = 0;
        for (let i = 0; i < 6; i++) {
          const s = solveAnalogCircuit(revComps, wires, revState, 0.05);
          if (s.shortCircuit) revShort = true;
          if (s.components[diode.id]?.conducting) revDiodeBlocked = false;
          vRevAfter = s.components[outP.id]?.measuredValue ?? 0;
        }
        const ok =
          !fwdShort &&
          !revShort &&
          diodeFwd &&
          revDiodeBlocked &&
          vLate >= (obj.targetMin ?? 6.5) &&
          vEarly < vLate - 0.5 &&
          vRevAfter >= (obj.targetMin ?? 6.5) - 0.8;
        return {
          passed: ok,
          summaryZh: ok
            ? `半波整流与电容滤波验证全通过！正半周充至 ${vLate.toFixed(2)}V，负半周二极管反偏截断并由电容稳住 ${vRevAfter.toFixed(2)}V 直流母线！`
            : !diodeFwd || vLate < (obj.targetMin ?? 6.5)
              ? `正半周直流母线仅 ${vLate.toFixed(2)}V：请按 电源(+) → 二极管(A→K) → 限流电阻 → 电容(+) → GND 串联，OUT 接电容正端。`
              : '负半周未能锁住母线电压：请检查二极管是否正向串接在电源与滤波电容之间以阻断反灌。',
          summaryEn: ok
            ? `Rectifier & capacitor filter verified! Charged to ${vLate.toFixed(2)}V and held ${vRevAfter.toFixed(2)}V during negative half-cycle!`
            : !diodeFwd || vLate < (obj.targetMin ?? 6.5)
              ? `Forward bus reached only ${vLate.toFixed(2)}V: wire Source(+) → Diode(A→K) → R → Cap(+) → GND with OUT on Cap(+).`
              : 'Reverse half-cycle drained the bus: ensure the diode blocks reverse flow from the capacitor.',
          cost,
          metric: Math.round(vLate * 10),
        };
      }

      case 'analog_power_compare': {
        const bulbs = comps.filter((c) => c.type === 'bulb');
        if (bulbs.length < 2) {
          return {
            passed: false,
            summaryZh: '需要两盏不同阻值的灯泡进行串联功率对比。',
            summaryEn: 'Requires two bulbs of different resistance in series.',
            cost,
            metric: powerMetric,
          };
        }
        const sorted = [...bulbs].sort((a, b) => (a.resistance ?? 10) - (b.resistance ?? 10));
        const lowBulb = sorted[0];
        const highBulb = sorted[sorted.length - 1];
        const pLow = sim.components[lowBulb.id]?.power ?? 0;
        const pHigh = sim.components[highBulb.id]?.power ?? 0;
        const iLow = Math.abs(sim.components[lowBulb.id]?.current ?? 0);
        const iHigh = Math.abs(sim.components[highBulb.id]?.current ?? 0);
        const sameSeriesCurrent = Math.abs(iLow - iHigh) < 0.03 && iLow > 0.15;
        const ok =
          !sim.shortCircuit &&
          !sim.anyBurnedOut &&
          sameSeriesCurrent &&
          pLow > 0.3 &&
          pHigh > pLow * 2.5;
        return {
          passed: ok,
          summaryZh: ok
            ? `串联功率对比验证通过！高阻灯泡功率 ${pHigh.toFixed(2)}W 远高于低阻灯泡 ${pLow.toFixed(2)}W（P = I²R）。`
            : !sameSeriesCurrent
              ? '请将两盏灯泡串联在同一回路中（串联电流相等时，阻值越大的灯泡越亮）。'
              : `当前功率：L1=${pLow.toFixed(2)}W，L2=${pHigh.toFixed(2)}W；请检查回路连接与电源极性。`,
          summaryEn: ok
            ? `Series power verified! High-R lamp (${pHigh.toFixed(2)}W) outshines Low-R lamp (${pLow.toFixed(2)}W) via P = I²R.`
            : !sameSeriesCurrent
              ? 'Wire both lamps strictly in series so identical current flows through both.'
              : `Power L1=${pLow.toFixed(2)}W, L2=${pHigh.toFixed(2)}W; verify loop wiring.`,
          cost,
          metric: Math.round(pHigh * 10),
        };
      }

      case 'analog_meter_measure': {
        const amm = comps.find((c) => c.type === 'ammeter');
        const vm = comps.find((c) => c.type === 'voltmeter');
        const curr = amm ? Math.abs(sim.components[amm.id]?.measuredValue ?? 0) : 0;
        const volt = vm ? Math.abs(sim.components[vm.id]?.measuredValue ?? 0) : 0;
        const ok =
          !sim.shortCircuit &&
          !sim.anyBurnedOut &&
          curr >= 0.45 &&
          curr <= 0.55 &&
          volt >= 9.0 &&
          volt <= 10.5;
        return {
          passed: ok,
          summaryZh: ok
            ? `伏安法测电阻通关！电流表 ${curr.toFixed(2)}A、电压表 ${volt.toFixed(2)}V，算得 Rx = U/I ≈ ${(volt / Math.max(curr, 0.01)).toFixed(1)}Ω。`
            : `当前读数：A=${curr.toFixed(2)}A（目标 0.50A），V=${volt.toFixed(2)}V（目标 10.0V）。提示：电流表串联进主路，电压表并联在 Rx 两端！`,
          summaryEn: ok
            ? `Volt-Ammeter measurement passed! I=${curr.toFixed(2)}A, V=${volt.toFixed(2)}V → Rx ≈ ${(volt / Math.max(curr, 0.01)).toFixed(1)}Ω.`
            : `Current reading: A=${curr.toFixed(2)}A (target 0.50A), V=${volt.toFixed(2)}V (target 10.0V). Wire ammeter in series and voltmeter across Rx!`,
          cost,
          metric: Math.round(curr * 100),
        };
      }

      case 'analog_coil_energized': {
        const rel = comps.find((c) => c.type === 'relay');
        const energized = Boolean(rel && sim.components[rel.id]?.energized);
        const coilI = rel ? Math.abs(sim.components[rel.id]?.current ?? 0) : 0;
        const ok = !sim.shortCircuit && !sim.anyBurnedOut && energized;
        return {
          passed: ok,
          summaryZh: ok
            ? `电磁铁强力吸合！两节电池串联升压后线圈电流达 ${coilI.toFixed(2)}A，成功吊起重物！`
            : `当前线圈电流仅 ${coilI.toFixed(2)}A（需要 ≥ 0.30A 才能吸合）。请将两节 6V 电池首尾串联叠加为 12V 驱动线圈！`,
          summaryEn: ok
            ? `Electromagnet energized! Series cells boosted coil current to ${coilI.toFixed(2)}A!`
            : `Coil current is ${coilI.toFixed(2)}A (needs ≥ 0.30A). Wire both 6V batteries in series to supply 12V!`,
          cost,
          metric: Math.round(coilI * 100),
        };
      }

      case 'analog_voltmeter_target': {
        const vm = comps.find((c) => c.type === 'voltmeter');
        const volt = vm ? Math.abs(sim.components[vm.id]?.measuredValue ?? 0) : 0;
        const minV = obj.targetMin ?? 7.6;
        const maxV = obj.targetMax ?? 8.4;
        const ok = !sim.shortCircuit && !sim.anyBurnedOut && volt >= minV && volt <= maxV;
        return {
          passed: ok,
          summaryZh: ok
            ? `路端电压校准成功！实测 U_端 = ${volt.toFixed(2)}V（满足 U = E - Ir）。`
            : `当前路端电压 ${volt.toFixed(2)}V，目标 ${minV.toFixed(1)}V ～ ${maxV.toFixed(1)}V（点击外电阻可调节阻值 R）。`,
          summaryEn: ok
            ? `Terminal voltage calibrated! U = ${volt.toFixed(2)}V (satisfying U = E - Ir).`
            : `Terminal voltage is ${volt.toFixed(2)}V; target is ${minV.toFixed(1)}V–${maxV.toFixed(1)}V (click the external resistor to tune R).`,
          cost,
          metric: Math.round(volt * 10),
        };
      }

      case 'analog_bridge_balance': {
        const vm = comps.find((c) => c.type === 'voltmeter');
        const resistors = comps.filter((c) => c.type === 'resistor');
        const poweredArms = resistors.filter(
          (r) => Math.abs(sim.components[r.id]?.current ?? 0) > 0.1
        ).length;
        const deltaV = vm ? Math.abs(sim.components[vm.id]?.measuredValue ?? 99) : 99;
        const ok =
          !sim.shortCircuit &&
          !sim.anyBurnedOut &&
          poweredArms >= 4 &&
          deltaV < 0.25;
        return {
          passed: ok,
          summaryZh: ok
            ? `惠斯通电桥精准平衡！桥臂对角压差 ΔV = ${deltaV.toFixed(2)}V（满足 R1/R2 = R3/Rx）。`
            : poweredArms < 4
              ? '电桥四条桥臂尚未全部通电，请检查电源与电阻连接。'
              : `当前电桥压差 ΔV = ${deltaV.toFixed(2)}V（目标 < 0.25V）。由 R1/R2 = R3/Rx 计算并调节右下角可调电阻 Rx！`,
          summaryEn: ok
            ? `Wheatstone bridge balanced! Diagonal ΔV = ${deltaV.toFixed(2)}V (R1/R2 = R3/Rx).`
            : poweredArms < 4
              ? 'All 4 bridge resistor arms must be powered.'
              : `Bridge imbalance ΔV = ${deltaV.toFixed(2)}V (target < 0.25V). Tune bottom-right Rx using R1/R2 = R3/Rx!`,
          cost,
          metric: Math.round(deltaV * 100),
        };
      }

      case 'analog_diode_or': {
        const diodeCount = comps.filter((c) => c.type === 'diode').length;
        const res = verifyAnalogTruthTable(comps, wires, ['A', 'B'], (inp) =>
          inp.A === 1 || inp.B === 1 ? 1 : 0
        );
        const ok = diodeCount >= 2 && res.passed;
        return {
          passed: ok,
          summaryZh: ok
            ? '二极管逻辑或门（DL-OR）四态验证全绿！任意一路输入 5V 即可经二极管导通拉高 OUT。'
            : '二极管或门未通过：请将 A、B 分别经两颗二极管正向（A→K）汇合到 OUT，再经下拉电阻接地。',
          summaryEn: ok
            ? 'Diode Logic OR gate passed all 4 states! Either 5V input forward-biases its diode to pull OUT high.'
            : 'Diode OR failed: connect A and B through forward diodes to OUT, with a pull-down resistor from OUT to GND.',
          cost,
          metric: Math.round(Math.max(...res.rows.map((r) => r.staticPowerMw))),
          analogTruthRows: res.rows,
        };
      }

      case 'analog_kcl_branch': {
        const ammeters = comps.filter((c) => c.type === 'ammeter');
        const readings = ammeters
          .map((a) => Math.abs(sim.components[a.id]?.measuredValue ?? 0))
          .sort((a, b) => b - a);
        const iTotal = readings[0] ?? 0;
        const i1 = readings[1] ?? 0;
        const i2 = readings[2] ?? 0;
        const ok =
          !sim.shortCircuit &&
          !sim.anyBurnedOut &&
          readings.length >= 3 &&
          iTotal >= 1.38 &&
          iTotal <= 1.62 &&
          i1 >= 0.88 &&
          i1 <= 1.12 &&
          i2 >= 0.42 &&
          i2 <= 0.58 &&
          Math.abs(iTotal - (i1 + i2)) < 0.06;
        return {
          passed: ok,
          summaryZh: ok
            ? `基尔霍夫电流定律（KCL）实证通过！I总(${iTotal.toFixed(2)}A) = I₁(${i1.toFixed(2)}A) + I₂(${i2.toFixed(2)}A)。`
            : `当前三表读数：${readings.map((v) => v.toFixed(2) + 'A').join(' / ')}。请补全并联双支路，使 I总 ≈ 1.50A = 1.00A + 0.50A！`,
          summaryEn: ok
            ? `Kirchhoff’s Current Law verified! I_total (${iTotal.toFixed(2)}A) = I₁ (${i1.toFixed(2)}A) + I₂ (${i2.toFixed(2)}A).`
            : `Readings: ${readings.map((v) => v.toFixed(2) + 'A').join(' / ')}. Complete both parallel branches so I_total ≈ 1.50A = 1.00A + 0.50A!`,
          cost,
          metric: Math.round(iTotal * 100),
        };
      }

      case 'analog_max_power': {
        const loadR = comps.find((c) => c.type === 'resistor' && !c.locked);
        const pLoad = loadR ? (sim.components[loadR.id]?.power ?? 0) : 0;
        const targetMin = obj.targetMin ?? 5.85;
        const ok = !sim.shortCircuit && !sim.anyBurnedOut && pLoad >= targetMin;
        return {
          passed: ok,
          summaryZh: ok
            ? `最大输出功率定理验证成功！当外阻 R = 内阻 r = 6Ω 时，负载功率达到峰值 ${pLoad.toFixed(2)}W！`
            : `当前负载功率仅 ${pLoad.toFixed(2)}W（目标 ≥ ${targetMin.toFixed(2)}W）。根据最大功率传输定理，请调节外电阻 R 使 R = r！`,
          summaryEn: ok
            ? `Maximum Power Transfer verified! Load power peaks at ${pLoad.toFixed(2)}W when R_load = r_internal (6Ω)!`
            : `Load power is ${pLoad.toFixed(2)}W (target ≥ ${targetMin.toFixed(2)}W). Tune R_load to match internal resistance r!`,
          cost,
          metric: Math.round(pLoad * 10),
        };
      }

      case 'analog_diode_and': {
        const diodeCount = comps.filter((c) => c.type === 'diode').length;
        const res = verifyAnalogTruthTable(comps, wires, ['A', 'B'], (inp) =>
          inp.A === 1 && inp.B === 1 ? 1 : 0
        );
        const ok = diodeCount >= 2 && res.passed;
        return {
          passed: ok,
          summaryZh: ok
            ? '二极管逻辑与门（DL-AND）四态验证全绿！只有 A 和 B 同时为 5V 时上拉电阻才能将 OUT 拉高。'
            : '二极管与门未通过：请将 +5V 经上拉电阻接 OUT，再让 OUT 经两颗反向二极管（A→K 朝向输入 A、B）连到 A 与 B。',
          summaryEn: ok
            ? 'Diode Logic AND gate passed all 4 states! OUT stays high only when both A and B are 5V.'
            : 'Diode AND failed: tie +5V through pull-up resistor to OUT, then wire diodes from OUT (Anode) toward A and B (Cathodes).',
          cost,
          metric: Math.round(Math.max(...res.rows.map((r) => r.staticPowerMw))),
          analogTruthRows: res.rows,
        };
      }

      case 'analog_kvl_loop': {
        const vm = comps.find((c) => c.type === 'voltmeter');
        const resistors = comps.filter((c) => c.type === 'resistor');
        const currents = resistors.map((r) => Math.abs(sim.components[r.id]?.current ?? 0));
        const allSeries =
          currents.length >= 3 &&
          currents.every((cur) => cur > 0.05 && Math.abs(cur - currents[0]) < 0.02);
        const volt = vm ? Math.abs(sim.components[vm.id]?.measuredValue ?? 0) : 0;
        const minV = obj.targetMin ?? 3.8;
        const maxV = obj.targetMax ?? 4.2;
        const ok = !sim.shortCircuit && !sim.anyBurnedOut && allSeries && volt >= minV && volt <= maxV;
        return {
          passed: ok,
          summaryZh: ok
            ? `基尔霍夫电压定律（KVL）实证通过！三电阻串联分压总和等于电源电压，R2 两端分压 ${volt.toFixed(2)}V。`
            : !allSeries
              ? '请确保 3 颗电阻串联在同一闭合回路中（串联电流处处相等）。'
              : `当前电压表读数 ${volt.toFixed(2)}V（目标 ${minV.toFixed(1)}V ～ ${maxV.toFixed(1)}V）。请将电压表并联在中间电阻 R2 两端！`,
          summaryEn: ok
            ? `Kirchhoff’s Voltage Law verified! Series drops sum to E, with V(R2) = ${volt.toFixed(2)}V.`
            : !allSeries
              ? 'Ensure all 3 resistors are wired in a single closed series loop.'
              : `Voltmeter reads ${volt.toFixed(2)}V (target ${minV.toFixed(1)}V–${maxV.toFixed(1)}V). Connect voltmeter across middle resistor R2!`,
          cost,
          metric: Math.round(volt * 10),
        };
      }

      case 'analog_rc_discharge': {
        const outP = comps.find((c) => c.type === 'probe_out');
        const sw = comps.find((c) => c.type === 'switch');
        const caps = comps.filter((c) => c.type === 'capacitor');
        const testTransient = createTransientState();
        for (const c of caps) {
          testTransient.capacitorVoltages[c.id] = 5.0;
        }
        const closedComps = comps.map((c) =>
          sw && c.id === sw.id ? { ...c, closed: true } : c
        );
        let vEarly = 0;
        let vLate = 5;
        let hasShort = false;
        for (let i = 0; i < 28; i++) {
          const stepSim = solveAnalogCircuit(closedComps, wires, testTransient, 0.05);
          if (stepSim.shortCircuit) hasShort = true;
          const v = outP ? (stepSim.components[outP.id]?.measuredValue ?? 0) : 0;
          if (i === 0) vEarly = v;
          if (i === 27) vLate = v;
        }
        const isDecay = vEarly >= 3.5 && vLate <= (obj.targetMax ?? 1.5) && vEarly > vLate + 2.0;
        const ok = !hasShort && caps.length >= 1 && isDecay;
        return {
          passed: ok,
          summaryZh: ok
            ? `RC 指数放电曲线验证成功！电容电压从 ${vEarly.toFixed(2)}V 平滑衰减至 ${vLate.toFixed(2)}V。`
            : 'RC 放电回路未达标：请将电容上端经开关与泄放电阻 R 接至 GND，并把 OUT 探针接在电容上端。',
          summaryEn: ok
            ? `RC exponential discharge verified! Voltage decayed smoothly from ${vEarly.toFixed(2)}V to ${vLate.toFixed(2)}V.`
            : 'Check RC discharge loop: wire capacitor top → switch → bleed resistor → GND, with OUT at capacitor top.',
          cost,
          metric: Math.round((vEarly - vLate) * 10),
        };
      }

      case 'analog_chesterton_fence': {
        const bat = comps.find((c) => c.type === 'battery');
        const bulbs = comps.filter((c) => c.type === 'bulb');
        const targetBulbs = obj.targetCount ?? 1;
        const litCount = bulbs.filter((b) => {
          const r = sim.components[b.id];
          return r && !r.burnedOut && (r.brightness ?? 0) >= 0.35;
        }).length;

        if (!bat || sim.shortCircuit || sim.anyBurnedOut || litCount < targetBulbs) {
          return {
            passed: false,
            summaryZh: sim.anyBurnedOut
              ? '【误拆切斯特顿栅栏！】删掉限流保护后，常态电压下灯泡电流超标当场烧毁！拆旧电路前务必先核实保护元件的初衷！'
              : sim.shortCircuit
                ? '检测到电源短路！请检查导线连接。'
                : '常态供电未通过：请确保电源与照明灯泡形成完整工作回路并安全点亮。',
            summaryEn: sim.anyBurnedOut
              ? '[Chesterton’s Fence Broken!] Removing the limiter burned out the lamp even at nominal voltage!'
              : sim.shortCircuit
                ? 'Short circuit detected! Check wiring.'
                : 'Nominal test failed: ensure the lamp lights cleanly.',
            cost,
            metric: powerMetric,
          };
        }

        // Stress Test A: High-Voltage Surge (verifies current-limiting Chesterton's Fence!)
        if (obj.surgeVoltage !== undefined) {
          const surgeSim = solveAnalogCircuit(
            comps.map((c) =>
              c.id === bat.id ? { ...c, voltage: obj.surgeVoltage } : c
            ),
            wires
          );
          if (surgeSim.shortCircuit || surgeSim.anyBurnedOut) {
            return {
              passed: false,
              summaryZh: `【误拆切斯特顿栅栏！】常态 12V 看似能亮，但触发「${obj.surgeVoltage}V 电网浪涌冲击」瞬间烧毁灯泡！切勿乱删限流保护电阻！`,
              summaryEn: `[Chesterton’s Fence Broken!] Lit at 12V, but burned out instantly under the ${obj.surgeVoltage}V surge stress test! Keep the limiting guard!`,
              cost,
              metric: powerMetric,
            };
          }
        }

        // Stress Test B: Reverse Polarity (verifies diode Chesterton's Fence!)
        if (obj.requireReverseSafe) {
          const revSim = solveAnalogCircuit(
            comps.map((c) =>
              c.id === bat.id ? { ...c, voltage: -(c.voltage ?? 12) } : c
            ),
            wires
          );
          const revLeaked = bulbs.some(
            (b) => Math.abs(revSim.components[b.id]?.current ?? 0) > 0.015
          );
          if (revSim.shortCircuit || revLeaked) {
            return {
              passed: false,
              summaryZh:
                '【误拆切斯特顿栅栏！】正向 12V 能亮，但一遇「电瓶意外反接 -12V」反向电流立刻直灌负载！你误删或旁路了防反接二极管护栏！',
              summaryEn:
                '[Chesterton’s Fence Broken!] Forward 12V works, but -12V reverse polarity leaked current straight through the load! Keep the reverse-guard diode in series!',
              cost,
              metric: powerMetric,
            };
          }
        }

        // Inertia Tax Audit: Must cut Grandma's Roasting Pan (component bloat & dummy heat!)
        if (obj.maxComponents !== undefined && comps.length > obj.maxComponents) {
          return {
            passed: false,
            summaryZh: `【还留着祖母的小烤盘！】常态与极端冲击测试全部稳住，但板上还有多余历史冗余元件（当前 ${comps.length} 个，第一性极简底线 ≤ ${obj.maxComponents} 个）！请继续瘦身挤掉惯性税！`,
            summaryEn: `[Grandma’s Roasting Pan Still Attached!] Normal & stress tests passed, but ${comps.length} parts remain (First Principles max ≤ ${obj.maxComponents}). Cut the bloat!`,
            cost,
            metric: powerMetric,
          };
        }
        if (obj.maxPowerW !== undefined && sim.totalPower > obj.maxPowerW) {
          return {
            passed: false,
            summaryZh: `【热损耗惯性税超标！】当前总功耗 ${sim.totalPower.toFixed(1)}W（目标 ≤ ${obj.maxPowerW}W），请删除白白发热的冗余支路！`,
            summaryEn: `[Thermal Inertia Tax Too High!] Total power is ${sim.totalPower.toFixed(1)}W (max ≤ ${obj.maxPowerW}W). Remove dummy heater branches!`,
            cost,
            metric: powerMetric,
          };
        }

        return {
          passed: true,
          summaryZh: `第一性拆解全通！已彻底砍掉“祖母小烤盘”（仅 ${comps.length} 元件，总功耗 ${sim.totalPower.toFixed(1)}W），同时完好保住“切斯特顿护栏”扛住全部极端冲击！`,
          summaryEn: `First Principles deconstruction passed! Cut Grandma’s Roasting Pan (${comps.length} parts, ${sim.totalPower.toFixed(1)}W) while keeping every safety fence intact under stress!`,
          cost,
          metric: powerMetric,
        };
      }

      default:
        return {
          passed: false,
          summaryZh: '未知模拟关卡目标。',
          summaryEn: 'Unknown analog objective.',
          cost,
          metric: powerMetric,
        };
    }
  }

  /* ---------- DIGITAL VERIFICATIONS ---------- */
  if (level.engine === 'digital') {
    const comps = params.digitalComponents ?? [];
    const wires = params.digitalWires ?? [];

    if (obj.kind === 'digital_chesterton_fence') {
      const table = obj.truthTable ?? [];
      const res = verifyDigitalTruthTable(comps, wires, table, params.customIcs);
      if (res.hasCycle) {
        return {
          passed: false,
          summaryZh: '检测到零延迟组合逻辑环路！请检查导线连接。',
          summaryEn: 'Zero-delay combinational cycle detected! Check wiring.',
          cost: res.gateCost,
          metric: res.maxDelay,
          truthRows: res.rows,
          hasCycle: true,
        };
      }
      if (!res.passed) {
        return {
          passed: false,
          summaryZh:
            '【误拆核心逻辑护栏！】瘦身过度导致真值表功能被破坏！请核对每一行真值事实，保住不可化简的核心逻辑门。',
          summaryEn:
            '[Core Logic Fence Broken!] Over-trimming broke the required truth table! Keep the essential irreducible logic.',
          cost: res.gateCost,
          metric: res.maxDelay,
          truthRows: res.rows,
        };
      }
      const gateCount = comps.filter(
        (c) => c.type !== 'in_bit' && c.type !== 'out_bit'
      ).length;
      const maxGates = obj.maxComponents ?? level.benchmarkCost;
      if (gateCount > maxGates) {
        return {
          passed: false,
          summaryZh: `【还留着祖母的小烤盘！】真值表已全对，但电路里仍藏着冗余逻辑门（当前 ${gateCount} 门，第一性极简底线 ≤ ${maxGates} 门），请继续化简挤掉惯性税！`,
          summaryEn: `[Grandma’s Roasting Pan Remains!] Truth table passes, but ${gateCount} gates remain (First Principles minimum ≤ ${maxGates}). Simplify further!`,
          cost: gateCount,
          metric: res.maxDelay,
          truthRows: res.rows,
        };
      }
      return {
        passed: true,
        summaryZh: `第一性逻辑瘦身完美通关！真值表全绿，且逻辑门已压至理论极简底线（仅 ${gateCount} 门 · 延迟 ${res.maxDelay}ns）！`,
        summaryEn: `First Principles reduction passed! Truth table 100% green at theoretical minimum (${gateCount} gate · ${res.maxDelay}ns delay)!`,
        cost: gateCount,
        metric: res.maxDelay,
        truthRows: res.rows,
      };
    }

    if (obj.kind === 'digital_latch') {
      const res = verifyDigitalLatch(comps, wires);
      return {
        passed: res.passed,
        summaryZh: res.hasCycle
          ? '检测到零延迟组合逻辑环路！请务必在反馈路径中串联 DELAY 延迟线。'
          : res.passed
            ? `1 位存储单元时序验证通过！写入与保持全部准确（成本 ${res.gateCost} · 延迟 ${res.maxDelay}）。`
            : '时序测试未通过：SAVE=1 应写入新值 VAL，SAVE=0 应通过延迟线反馈保持旧值。',
        summaryEn: res.hasCycle
          ? 'Zero-delay combinational cycle detected! Break feedback with a DELAY line.'
          : res.passed
            ? `1-Bit Memory Latch verified! (Cost ${res.gateCost} · Delay ${res.maxDelay})`
            : 'Sequential test failed: SAVE=1 must latch VAL, and SAVE=0 must hold previous Q.',
        cost: res.gateCost,
        metric: res.maxDelay,
        hasCycle: res.hasCycle,
      };
    }

    if (obj.kind === 'digital_toggle_counter') {
      const res = verifyDigitalToggleCounter(comps, wires);
      return {
        passed: res.passed,
        summaryZh: res.hasCycle
          ? '报错：检测到零延迟组合环路！必须在 NOT 与反馈回路之间串联 DELAY 延迟线。'
          : res.passed
            ? `翻转分频器验证通过！输出节拍序列 [${res.outputs.join('→')}] 完美交替翻转！`
            : `输出序列 [${res.outputs.join('→')}] 未交替翻转：请将 DELAY 输出接至 NOT 门再反馈回 DELAY 输入。`,
        summaryEn: res.hasCycle
          ? 'Error: Zero-delay cycle detected! Insert a DELAY line in the feedback loop.'
          : res.passed
            ? `Toggle counter verified! Output alternates cleanly [${res.outputs.join('→')}].`
            : `Output [${res.outputs.join('→')}] did not alternate: wire DELAY.Q → NOT → DELAY.D and tap OUT.`,
        cost: res.gateCost,
        metric: res.maxDelay,
        hasCycle: res.hasCycle,
      };
    }

    if (obj.kind === 'digital_rising_edge') {
      const res = verifyDigitalRisingEdge(comps, wires);
      return {
        passed: res.passed,
        summaryZh: res.hasCycle
          ? '报错：检测到零延迟组合环路！请检查 DELAY 连接。'
          : res.passed
            ? `上升沿脉冲检测器验证通过！仅在 0→1 跳变瞬间输出单拍脉冲 [${res.outputs.join(',')}]。`
            : `脉冲序列不匹配 [${res.outputs.join(',')}]：需要 OUT = IN AND NOT(DELAY(IN))。`,
        summaryEn: res.hasCycle
          ? 'Error: Zero-delay combinational cycle detected!'
          : res.passed
            ? `Rising-Edge Detector verified! Single-tick pulses [${res.outputs.join(',')}].`
            : `Pulse sequence [${res.outputs.join(',')}] mismatch: build OUT = IN AND NOT(DELAY(IN)).`,
        cost: res.gateCost,
        metric: res.maxDelay,
        hasCycle: res.hasCycle,
      };
    }

    if (obj.kind === 'digital_shift_2bit') {
      const res = verifyDigitalShift2Bit(comps, wires);
      return {
        passed: res.passed,
        summaryZh: res.hasCycle
          ? '报错：检测到零延迟组合环路！'
          : res.passed
            ? `2 位串行移位寄存器验证通过！数据随节拍精准流经 Q1 → Q2（成本 ${res.gateCost}）。`
            : '移位时序未通过：请将 IN → DELAY1(→Q1) → DELAY2(→Q2) 级联。',
        summaryEn: res.hasCycle
          ? 'Error: Zero-delay cycle detected!'
          : res.passed
            ? `2-Bit Shift Register verified! Bits shift cleanly from Q1 → Q2 (Cost ${res.gateCost}).`
            : 'Shift sequence failed: cascade IN → DELAY1(→Q1) → DELAY2(→Q2).',
        cost: res.gateCost,
        metric: res.maxDelay,
        hasCycle: res.hasCycle,
      };
    }

    if (obj.kind === 'digital_reg_2bit') {
      const res = verifyDigitalReg2Bit(comps, wires);
      return {
        passed: res.passed,
        summaryZh: res.hasCycle
          ? '报错：检测到零延迟组合环路！反馈必须经过 DELAY。'
          : res.passed
            ? `ARC-8 2 位寄存器写使能单元验证通过！LOAD=1 并行锁存 (D1,D0)，LOAD=0 稳定保持（成本 ${res.gateCost}）。`
            : '2 位寄存器测试未通过：请用 2 组 (MUX + DELAY) 共用 LOAD 控制线，分别锁存 D1→Q1 与 D0→Q0。',
        summaryEn: res.hasCycle
          ? 'Error: Zero-delay cycle detected! Feedback must pass through DELAY.'
          : res.passed
            ? `ARC-8 2-Bit Loadable Register verified! (Cost ${res.gateCost}).`
            : '2-Bit Register failed: wire two parallel (MUX + DELAY) latches sharing LOAD for D1→Q1 and D0→Q0.',
        cost: res.gateCost,
        metric: res.maxDelay,
        hasCycle: res.hasCycle,
      };
    }

    if (obj.kind === 'digital_falling_edge') {
      const res = verifyDigitalFallingEdge(comps, wires);
      return {
        passed: res.passed,
        summaryZh: res.hasCycle
          ? '报错：检测到零延迟组合环路！'
          : res.passed
            ? `下降沿脉冲检测器验证通过！仅在 1→0 下降瞬间触发单拍脉冲 [${res.outputs.join(',')}]。`
            : `脉冲序列不匹配 [${res.outputs.join(',')}]：需要 OUT = NOT(IN) AND DELAY(IN)。`,
        summaryEn: res.hasCycle
          ? 'Error: Zero-delay combinational cycle detected!'
          : res.passed
            ? `Falling-Edge Detector verified! Single-tick pulses [${res.outputs.join(',')}].`
            : `Pulse sequence [${res.outputs.join(',')}] mismatch: build OUT = NOT(IN) AND DELAY(IN).`,
        cost: res.gateCost,
        metric: res.maxDelay,
        hasCycle: res.hasCycle,
      };
    }

    if (obj.kind === 'digital_both_edges') {
      const res = verifyDigitalBothEdges(comps, wires);
      return {
        passed: res.passed,
        summaryZh: res.hasCycle
          ? '报错：检测到零延迟组合环路！'
          : res.passed
            ? `双边沿变化检测器验证通过！无论是 0→1 还是 1→0 跳变都能瞬间捕获 [${res.outputs.join(',')}]。`
            : `脉冲序列不匹配 [${res.outputs.join(',')}]：提示 OUT = IN XOR DELAY(IN)！`,
        summaryEn: res.hasCycle
          ? 'Error: Zero-delay combinational cycle detected!'
          : res.passed
            ? `Dual-Edge Detector verified! Captures both 0→1 and 1→0 transitions [${res.outputs.join(',')}].`
            : `Pulse sequence [${res.outputs.join(',')}] mismatch: build OUT = IN XOR DELAY(IN)!`,
        cost: res.gateCost,
        metric: res.maxDelay,
        hasCycle: res.hasCycle,
      };
    }

    if (obj.kind === 'digital_counter_2bit') {
      const res = verifyDigitalCounter2Bit(comps, wires);
      return {
        passed: res.passed,
        summaryZh: res.hasCycle
          ? '报错：检测到零延迟组合环路！请确保每条反馈通路都经过 DELAY。'
          : res.passed
            ? `2 位二进制递增计数器验证通过！计数序列 [${res.sequence.join('→')}] 精准循环！`
            : `当前计数序列 [${res.sequence.join('→')}]，目标为 [0→1→2→3→0]。提示：C0 每拍翻转，C1 仅在 C0=1 时翻转（C1_next = C1 XOR C0）！`,
        summaryEn: res.hasCycle
          ? 'Error: Zero-delay cycle detected! Break feedback loops with DELAY.'
          : res.passed
            ? `2-Bit Binary Counter verified! Cycles cleanly [${res.sequence.join('→')}]!`
            : `Got sequence [${res.sequence.join('→')}], expected [0→1→2→3→0]. Hint: C0_next = NOT(C0), C1_next = C1 XOR C0.`,
        cost: res.gateCost,
        metric: res.maxDelay,
        hasCycle: res.hasCycle,
      };
    }

    if (obj.kind === 'digital_delay_1tick') {
      const res = verifyDigitalDelay1Tick(comps, wires);
      return {
        passed: res.passed,
        summaryZh: res.hasCycle
          ? '报错：检测到零延迟组合环路！'
          : res.passed
            ? `1-Tick 信号流水线验证通过！输出精准延迟 1 拍 [${res.outputs.join(',')}]。`
            : `输出序列 [${res.outputs.join(',')}] 未延迟 1 拍：请将 IN 经过 DELAY 元件连到 OUT。`,
        summaryEn: res.hasCycle
          ? 'Error: Zero-delay cycle detected!'
          : res.passed
            ? `1-Tick Signal Pipeline verified! Output delayed cleanly [${res.outputs.join(',')}].`
            : `Output [${res.outputs.join(',')}] mismatch: wire IN through a DELAY component to OUT.`,
        cost: res.gateCost,
        metric: res.maxDelay,
        hasCycle: res.hasCycle,
      };
    }

    if (obj.kind === 'digital_pulse_stretch') {
      const res = verifyDigitalPulseStretch(comps, wires);
      return {
        passed: res.passed,
        summaryZh: res.hasCycle
          ? '报错：检测到零延迟组合环路！'
          : res.passed
            ? `脉冲展宽器验证通过！单拍尖峰被稳定展宽为 2 拍高电平 [${res.outputs.join(',')}]。`
            : `输出序列 [${res.outputs.join(',')}] 不匹配：请搭建 OUT = IN OR DELAY(IN)。`,
        summaryEn: res.hasCycle
          ? 'Error: Zero-delay cycle detected!'
          : res.passed
            ? `2-Tick Pulse Stretcher verified! Spikes cleanly extended [${res.outputs.join(',')}].`
            : `Output [${res.outputs.join(',')}] mismatch: build OUT = IN OR DELAY(IN).`,
        cost: res.gateCost,
        metric: res.maxDelay,
        hasCycle: res.hasCycle,
      };
    }

    if (obj.kind === 'digital_consec_ones') {
      const res = verifyDigitalConsecOnes(comps, wires);
      return {
        passed: res.passed,
        summaryZh: res.hasCycle
          ? '报错：检测到零延迟组合环路！'
          : res.passed
            ? `毛刺滤波器验证通过！仅当连续两拍均为 1 时才输出 1 [${res.outputs.join(',')}]。`
            : `输出序列 [${res.outputs.join(',')}] 不匹配：请搭建 OUT = IN AND DELAY(IN)。`,
        summaryEn: res.hasCycle
          ? 'Error: Zero-delay cycle detected!'
          : res.passed
            ? `Glitch filter verified! Fires only on consecutive 1s [${res.outputs.join(',')}].`
            : `Output [${res.outputs.join(',')}] mismatch: build OUT = IN AND DELAY(IN).`,
        cost: res.gateCost,
        metric: res.maxDelay,
        hasCycle: res.hasCycle,
      };
    }

    if (obj.kind === 'digital_sr_latch') {
      const res = verifyDigitalSrLatch(comps, wires);
      return {
        passed: res.passed,
        summaryZh: res.hasCycle
          ? '报错：检测到零延迟组合环路！反馈必须经过 DELAY。'
          : res.passed
            ? `置位/复位 SR 锁存器验证通过！SET 置 1、无信号保持、RST 优先清零 [${res.outputs.join(',')}]。`
            : `状态序列 [${res.outputs.join(',')}] 不匹配：请实现 Q_next = NOT(RST) AND (SET OR Q)。`,
        summaryEn: res.hasCycle
          ? 'Error: Zero-delay cycle detected! Feedback must pass through DELAY.'
          : res.passed
            ? `SR Latch verified! SET latches 1, idle holds, RST resets [${res.outputs.join(',')}].`
            : `Sequence [${res.outputs.join(',')}] mismatch: wire Q_next = NOT(RST) AND (SET OR Q).`,
        cost: res.gateCost,
        metric: res.maxDelay,
        hasCycle: res.hasCycle,
      };
    }

    if (obj.kind === 'digital_pc_reset') {
      const res = verifyDigitalPcReset(comps, wires);
      return {
        passed: res.passed,
        summaryZh: res.hasCycle
          ? '报错：检测到零延迟组合环路！'
          : res.passed
            ? `可复位 2 位程序计数器（PC）验证通过！计数与同步复位序列 [${res.sequence.join('→')}] 完美达标！`
            : `PC 序列 [${res.sequence.join('→')}] 不匹配（目标 [1→2→3→0→1→2]）：请用 NOT(RST) 门控两位计数器的下一拍输入。`,
        summaryEn: res.hasCycle
          ? 'Error: Zero-delay cycle detected!'
          : res.passed
            ? `Resettable 2-Bit Program Counter verified! Sequence [${res.sequence.join('→')}]!`
            : `Got [${res.sequence.join('→')}], expected [1→2→3→0→1→2]. Gate next-state bits with NOT(RST).`,
        cost: res.gateCost,
        metric: res.maxDelay,
        hasCycle: res.hasCycle,
      };
    }

    if (obj.kind === 'digital_accum_2bit') {
      const res = verifyDigitalAccum2Bit(comps, wires);
      return {
        passed: res.passed,
        summaryZh: res.hasCycle
          ? '报错：检测到零延迟组合环路！'
          : res.passed
            ? `2 位可控累加器验证通过！累加与保持序列 [${res.sequence.join('→')}] 完美运转（成本 ${res.gateCost}）！`
            : `累加器输出 [${res.sequence.join('→')}] 不匹配（目标 [1→1→3→0→2→2]）：将 Q + A（模 4）经 EN 控制的 MUX 写回 2 位 DELAY！`,
        summaryEn: res.hasCycle
          ? 'Error: Zero-delay cycle detected!'
          : res.passed
            ? `2-Bit Controlled Accumulator verified! Sequence [${res.sequence.join('→')}] (Cost ${res.gateCost})!`
            : `Got [${res.sequence.join('→')}], expected [1→1→3→0→2→2]. Feed (Q+A) mod 4 through EN-gated MUXes into DELAYs.`,
        cost: res.gateCost,
        metric: res.maxDelay,
        hasCycle: res.hasCycle,
      };
    }

    if (obj.kind === 'digital_gated_oscillator') {
      const res = verifyDigitalGatedOscillator(comps, wires);
      return {
        passed: res.passed,
        summaryZh: res.hasCycle
          ? '报错：检测到零延迟组合环路！反馈必须经过 DELAY。'
          : res.passed
            ? `可控反馈振荡器验证通过！EN=1 稳定振荡、EN=0 立即归零 [${res.outputs.join(',')}]。`
            : `输出序列 [${res.outputs.join(',')}] 不匹配（目标 [1,0,1,0,0,0,1]）：请实现 Q_next = EN AND NOT(Q)。`,
        summaryEn: res.hasCycle
          ? 'Error: Zero-delay cycle detected! Feedback must pass through DELAY.'
          : res.passed
            ? `Gated Oscillator verified! Oscillates when EN=1, halts at 0 when EN=0 [${res.outputs.join(',')}].`
            : `Got [${res.outputs.join(',')}], expected [1,0,1,0,0,0,1]. Wire Q_next = EN AND NOT(Q).`,
        cost: res.gateCost,
        metric: res.maxDelay,
        hasCycle: res.hasCycle,
      };
    }

    if (obj.kind === 'digital_hack_pc') {
      const res = verifyDigitalHackPc(comps, wires);
      return {
        passed: res.passed,
        summaryZh: res.hasCycle
          ? '报错：检测到零延迟组合环路！'
          : res.passed
            ? `Nand2Tetris Hack PC 验证通过！严格遵循 reset > load > inc 优先级 [${res.sequence.join('→')}]！`
            : `PC 序列 [${res.sequence.join('→')}] 不匹配（目标 [1→1→3→0→2→0→1]）：请依次级联 INC/LOAD 选择器并用 NOT(RST) 清零。`,
        summaryEn: res.hasCycle
          ? 'Error: Zero-delay cycle detected!'
          : res.passed
            ? `Nand2Tetris Hack PC verified! Priority reset > load > inc [${res.sequence.join('→')}]!`
            : `Got [${res.sequence.join('→')}], expected [1→1→3→0→2→0→1]. Cascade INC → LOAD MUXes and gate with NOT(RST).`,
        cost: res.gateCost,
        metric: res.maxDelay,
        hasCycle: res.hasCycle,
      };
    }

    if (obj.kind === 'digital_scott_cell') {
      const res = verifyDigitalScottCell(comps, wires);
      return {
        passed: res.passed,
        summaryZh: res.hasCycle
          ? '报错：检测到零延迟组合环路！'
          : res.passed
            ? `Scott R 存储单元验证通过！Set 锁存写入、Enable 门控上总线 [${res.outputs.join(',')}]！`
            : `总线输出 [${res.outputs.join(',')}] 不匹配（目标 [0,1,0,1,0,0]）：先用 MUX+DELAY 搭出 SET 锁存器，再将 Q 与 EN 相与输出到 BUS。`,
        summaryEn: res.hasCycle
          ? 'Error: Zero-delay cycle detected!'
          : res.passed
            ? `Scott R Memory Bit verified! Set latches and Enable gates onto BUS [${res.outputs.join(',')}].`
            : `Got [${res.outputs.join(',')}], expected [0,1,0,1,0,0]. Latch with SET via MUX+DELAY, then AND Q with EN to BUS.`,
        cost: res.gateCost,
        metric: res.maxDelay,
        hasCycle: res.hasCycle,
      };
    }

    if (obj.kind === 'digital_stepper_4phase') {
      const res = verifyDigitalStepper4Phase(comps, wires);
      return {
        passed: res.passed,
        summaryZh: res.hasCycle
          ? '报错：检测到零延迟组合环路！'
          : res.passed
            ? `Scott 四拍步进器（Stepper）验证通过！节拍严格轮转 [${res.phases.join(' → ')}]！`
            : `步进序列 [${res.phases.join(' → ')}] 不匹配（目标 1000→0100→0010→0001→1000）：用 2 位递增计数器驱动 2-4 译码器！`,
        summaryEn: res.hasCycle
          ? 'Error: Zero-delay cycle detected!'
          : res.passed
            ? `Scott 4-Phase Stepper verified! Cycle [${res.phases.join(' → ')}]!`
            : `Got [${res.phases.join(' → ')}], expected 1000→0100→0010→0001→1000. Drive a 2-to-4 decoder from a 2-bit counter.`,
        cost: res.gateCost,
        metric: res.maxDelay,
        hasCycle: res.hasCycle,
      };
    }

    if (obj.kind === 'digital_seq_101') {
      const res = verifyDigitalSeq101(comps, wires);
      return {
        passed: res.passed,
        summaryZh: res.hasCycle
          ? '报错：检测到零延迟组合环路！'
          : res.passed
            ? `有限状态机（1-0-1 序列识别器）验证通过！精准捕获每次 1→0→1 图案 [${res.outputs.join(',')}]！`
            : `输出序列 [${res.outputs.join(',')}] 不匹配（目标 [0,0,1,0,1,0,0,1]）：用两级 DELAY 取出 D1、D2，计算 IN AND NOT(D1) AND D2。`,
        summaryEn: res.hasCycle
          ? 'Error: Zero-delay cycle detected!'
          : res.passed
            ? `1-0-1 Sequence FSM verified! Every pattern captured [${res.outputs.join(',')}].`
            : `Got [${res.outputs.join(',')}], expected [0,0,1,0,1,0,0,1]. Chain 2 DELAYs and compute IN AND NOT(D1) AND D2.`,
        cost: res.gateCost,
        metric: res.maxDelay,
        hasCycle: res.hasCycle,
      };
    }

    if (obj.kind === 'digital_bldc_3phase') {
      const res = verifyDigitalBldc3Phase(comps, wires);
      return {
        passed: res.passed,
        summaryZh: res.hasCycle
          ? '报错：检测到零延迟组合环路！'
          : res.passed
            ? `三相无刷电机电子换向器验证通过！定子 U→V→W 旋转磁场严格按 [${res.phases.join(' → ')}] 轮转！`
            : `换向序列 [${res.phases.join(' → ')}] 不匹配（目标 100→010→001→100→010→001）：用 1 个 NOR + 2 级 DELAY 构建自启动三相环形分配器！`,
        summaryEn: res.hasCycle
          ? 'Error: Zero-delay cycle detected!'
          : res.passed
            ? `3-Phase BLDC Commutator verified! Rotating stator phases [${res.phases.join(' → ')}]!`
            : `Got [${res.phases.join(' → ')}], expected 100→010→001→100→010→001. Build a self-starting ring with 1 NOR + 2 DELAYs!`,
        cost: res.gateCost,
        metric: res.maxDelay,
        hasCycle: res.hasCycle,
      };
    }

    const tt = obj.truthTable ?? [];
    const res = verifyDigitalTruthTable(comps, wires, tt, params.customIcs);
    return {
      passed: res.passed,
      summaryZh: res.hasCycle
        ? '报错：检测到组合逻辑循环依赖（Circular Dependency）！'
        : res.passed
          ? `真值表 ${res.rows.length}/${res.rows.length} 全部通过！（门成本 ${res.gateCost} · 传播延迟 ${res.maxDelay}）`
          : `真值表通过 ${res.rows.filter((r) => r.passed).length}/${res.rows.length} 项，请查看右侧真值表排查差异。`,
      summaryEn: res.hasCycle
        ? 'Error: Combinational Circular Dependency detected!'
        : res.passed
          ? `Truth table ${res.rows.length}/${res.rows.length} passed! (Cost ${res.gateCost} · Delay ${res.maxDelay})`
          : `${res.rows.filter((r) => r.passed).length}/${res.rows.length} truth table rows passed.`,
      cost: res.gateCost,
      metric: res.maxDelay,
      truthRows: res.rows,
      hasCycle: res.hasCycle,
    };
  }

  /* ---------- ASSEMBLY VERIFICATIONS ---------- */
  const code = params.assemblyCode ?? '';
  if (obj.kind === 'assembly_io') {
    const res = runArc8IoTests(code, obj.ioTests ?? []);
    return {
      passed: res.passed,
      summaryZh:
        res.errors.length > 0
          ? `汇编语法错误（第 ${res.errors[0].line} 行）：${res.errors[0].message}`
          : res.passed
            ? `ARC-8 程序验收通过！指令数 ${res.instructionCount} · 总耗时 ${res.totalTicks} 拍。`
            : `测试流输出不匹配（通过 ${res.results.filter((r) => r.passed).length}/${res.results.length} 组）。`,
      summaryEn:
        res.errors.length > 0
          ? `Assembly error (line ${res.errors[0].line}): ${res.errors[0].message}`
          : res.passed
            ? `ARC-8 program verified! ${res.instructionCount} instructions · ${res.totalTicks} ticks.`
            : `${res.results.filter((r) => r.passed).length}/${res.results.length} I/O test vectors passed.`,
      cost: res.instructionCount,
      metric: res.totalTicks,
      assemblyErrors: res.errors,
    };
  }

  if (obj.kind === 'assembly_maze' && level.mazePreset) {
    const res = runArc8MazeTest(code, level.mazePreset);
    return {
      passed: res.passed,
      summaryZh:
        res.errors.length > 0
          ? `汇编语法错误（第 ${res.errors[0].line} 行）：${res.errors[0].message}`
          : res.passed
            ? `迷宫突围成功！机器人用 ${res.finalState.ticks} 拍自主抵达绿色出口！`
            : `机器人行进 ${res.finalState.ticks} 拍后停留在 (${res.finalState.maze?.x}, ${res.finalState.maze?.y})，尚未抵达出口。`,
      summaryEn:
        res.errors.length > 0
          ? `Assembly error (line ${res.errors[0].line}): ${res.errors[0].message}`
          : res.passed
            ? `Maze escaped! Rover reached the green exit autonomously in ${res.finalState.ticks} ticks!`
            : `Rover halted at (${res.finalState.maze?.x}, ${res.finalState.maze?.y}) without reaching the exit.`,
      cost: res.instructionCount,
      metric: res.finalState.ticks,
      assemblyErrors: res.errors,
    };
  }

  return {
    passed: false,
    summaryZh: '验证未完成。',
    summaryEn: 'Verification incomplete.',
    cost: 0,
    metric: 0,
  };
}
