import { runArc8IoTests, runArc8MazeTest } from './arc8Cpu';
import { verifyDigitalLatch, verifyDigitalTruthTable } from './digitalSolver';
import {
  createTransientState,
  solveAnalogCircuit,
  verifyAnalogTruthTable,
} from './mnaSolver';
import {
  AnalogComponent,
  CircuitWire,
  DigitalComponent,
  GameLevel,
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
  analogComponents?: AnalogComponent[];
  analogWires?: CircuitWire[];
  analogTransientV?: Record<string, number>;
  digitalComponents?: DigitalComponent[];
  digitalWires?: CircuitWire[];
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

    const tt = obj.truthTable ?? [];
    const res = verifyDigitalTruthTable(comps, wires, tt);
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
