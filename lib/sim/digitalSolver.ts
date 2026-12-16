import {
  CircuitWire,
  CustomIcDef,
  DigitalComponent,
  DigitalGateType,
  DigitalSimResult,
  PinDef,
  TruthTableRow,
} from './types';

export interface DigitalGateSpec {
  inputs: PinDef[];
  outputs: PinDef[];
  delay: number;
  cost: number;
}

export function getDigitalGateSpec(type: DigitalGateType): DigitalGateSpec {
  switch (type) {
    case 'in_bit':
      return {
        inputs: [],
        outputs: [{ id: 0, label: 'OUT', dx: 2, dy: 0 }],
        delay: 0,
        cost: 0,
      };
    case 'out_bit':
      return {
        inputs: [{ id: 0, label: 'IN', dx: -2, dy: 0 }],
        outputs: [],
        delay: 0,
        cost: 0,
      };
    case 'const_high':
    case 'const_low':
      return {
        inputs: [],
        outputs: [{ id: 0, label: 'OUT', dx: 2, dy: 0 }],
        delay: 0,
        cost: 1,
      };
    case 'not':
      return {
        inputs: [{ id: 0, label: 'A', dx: -2, dy: 0 }],
        outputs: [{ id: 1, label: 'Q', dx: 2, dy: 0 }],
        delay: 1,
        cost: 2,
      };
    case 'delay':
      return {
        inputs: [{ id: 0, label: 'D', dx: -2, dy: 0 }],
        outputs: [{ id: 1, label: 'Q', dx: 2, dy: 0 }],
        delay: 0,
        cost: 4,
      };
    case 'nand':
      return {
        inputs: [
          { id: 0, label: 'A', dx: -2, dy: -1 },
          { id: 1, label: 'B', dx: -2, dy: 1 },
        ],
        outputs: [{ id: 2, label: 'Q', dx: 2, dy: 0 }],
        delay: 2,
        cost: 2,
      };
    case 'and':
    case 'or':
    case 'nor':
      return {
        inputs: [
          { id: 0, label: 'A', dx: -2, dy: -1 },
          { id: 1, label: 'B', dx: -2, dy: 1 },
        ],
        outputs: [{ id: 2, label: 'Q', dx: 2, dy: 0 }],
        delay: 3,
        cost: 3,
      };
    case 'xor':
    case 'xnor':
      return {
        inputs: [
          { id: 0, label: 'A', dx: -2, dy: -1 },
          { id: 1, label: 'B', dx: -2, dy: 1 },
        ],
        outputs: [{ id: 2, label: 'Q', dx: 2, dy: 0 }],
        delay: 4,
        cost: 5,
      };
    case 'mux':
      return {
        inputs: [
          { id: 0, label: 'SEL', dx: 0, dy: -2 },
          { id: 1, label: 'D0', dx: -2, dy: -1 },
          { id: 2, label: 'D1', dx: -2, dy: 1 },
        ],
        outputs: [{ id: 3, label: 'Q', dx: 2, dy: 0 }],
        delay: 4,
        cost: 6,
      };
    case 'half_adder':
      return {
        inputs: [
          { id: 0, label: 'A', dx: -2, dy: -1 },
          { id: 1, label: 'B', dx: -2, dy: 1 },
        ],
        outputs: [
          { id: 2, label: 'SUM', dx: 2, dy: -1 },
          { id: 3, label: 'CARRY', dx: 2, dy: 1 },
        ],
        delay: 5,
        cost: 7,
      };
    case 'custom_ic':
      return {
        inputs: [
          { id: 0, label: 'I0', dx: -2, dy: -1 },
          { id: 1, label: 'I1', dx: -2, dy: 1 },
        ],
        outputs: [{ id: 2, label: 'O0', dx: 2, dy: 0 }],
        delay: 2,
        cost: 4,
      };
  }
}

export function getDigitalComponentSpec(
  comp: DigitalComponent,
  customIcMap?: Record<string, CustomIcDef>
): DigitalGateSpec {
  if (comp.type === 'custom_ic' && comp.customIcId && customIcMap?.[comp.customIcId]) {
    const ic = customIcMap[comp.customIcId];
    const inCount = Math.max(1, ic.inputLabels.length);
    const outCount = Math.max(1, ic.outputLabels.length);
    const getDyList = (n: number): number[] => {
      if (n === 1) return [0];
      if (n === 2) return [-1, 1];
      if (n === 3) return [-1, 0, 1];
      return [-2, -1, 1, 2];
    };
    const inDys = getDyList(inCount);
    const outDys = getDyList(outCount);
    const inputs: PinDef[] = ic.inputLabels.map((lbl, idx) => ({
      id: idx,
      label: lbl,
      dx: -2,
      dy: inDys[idx] ?? idx,
    }));
    const outputs: PinDef[] = ic.outputLabels.map((lbl, idx) => ({
      id: inCount + idx,
      label: lbl,
      dx: 2,
      dy: outDys[idx] ?? idx,
    }));
    return {
      inputs,
      outputs,
      delay: Math.max(1, ic.delay),
      cost: Math.max(1, ic.gateCost),
    };
  }
  return getDigitalGateSpec(comp.type);
}

export function getAllDigitalPins(type: DigitalGateType): Array<PinDef & { dir: 'in' | 'out' }> {
  const spec = getDigitalGateSpec(type);
  return [
    ...spec.inputs.map((p) => ({ ...p, dir: 'in' as const })),
    ...spec.outputs.map((p) => ({ ...p, dir: 'out' as const })),
  ];
}

export function getComponentDigitalPins(
  comp: DigitalComponent,
  customIcMap?: Record<string, CustomIcDef>
): Array<PinDef & { dir: 'in' | 'out' }> {
  const spec = getDigitalComponentSpec(comp, customIcMap);
  return [
    ...spec.inputs.map((p) => ({ ...p, dir: 'in' as const })),
    ...spec.outputs.map((p) => ({ ...p, dir: 'out' as const })),
  ];
}

/**
 * Engine B: Digital Logic Evaluator
 * Performs topological sort on combinational graph, detects zero-delay cycles,
 * calculates longest gate propagation delay & total gate cost, and computes next tick states
 * for sequential delay elements. Supports user-packaged Custom IC chips natively.
 */
export function evaluateDigitalCircuit(
  components: DigitalComponent[],
  wires: CircuitWire[],
  delayStates: Record<string, 0 | 1> = {},
  customIcMap?: Record<string, CustomIcDef>
): DigitalSimResult {
  const compMap = new Map<string, DigitalComponent>();
  let gateCost = 0;

  for (const c of components) {
    compMap.set(c.id, c);
    gateCost += getDigitalComponentSpec(c, customIcMap).cost;
  }

  // Normalize directed connections: output pin -> input pin
  const inputDriver = new Map<string, { compId: string; pinId: number }[]>();
  const adj = new Map<string, Set<string>>();
  const inDegree = new Map<string, number>();

  for (const c of components) {
    adj.set(c.id, new Set());
    inDegree.set(c.id, 0);
  }

  const isOutputPin = (compId: string, pinId: number): boolean => {
    const comp = compMap.get(compId);
    if (!comp) return false;
    return getDigitalComponentSpec(comp, customIcMap).outputs.some((p) => p.id === pinId);
  };

  for (const w of wires) {
    let srcComp = w.fromComp;
    let srcPin = w.fromPin;
    let dstComp = w.toComp;
    let dstPin = w.toPin;

    if (!isOutputPin(srcComp, srcPin) && isOutputPin(dstComp, dstPin)) {
      srcComp = w.toComp;
      srcPin = w.toPin;
      dstComp = w.fromComp;
      dstPin = w.fromPin;
    }

    if (!isOutputPin(srcComp, srcPin) || isOutputPin(dstComp, dstPin)) {
      continue;
    }

    const dstKey = `${dstComp}:${dstPin}`;
    if (!inputDriver.has(dstKey)) inputDriver.set(dstKey, []);
    inputDriver.get(dstKey)!.push({ compId: srcComp, pinId: srcPin });

    // Sequential 'delay' breaks combinational dependency edges into its D input
    const dstCompObj = compMap.get(dstComp);
    if (dstCompObj && dstCompObj.type !== 'delay') {
      if (!adj.get(srcComp)!.has(dstComp)) {
        adj.get(srcComp)!.add(dstComp);
        inDegree.set(dstComp, (inDegree.get(dstComp) ?? 0) + 1);
      }
    }
  }

  // Kahn's topological sort for combinational graph
  const queue: string[] = [];
  for (const [cid, deg] of inDegree.entries()) {
    if (deg === 0) queue.push(cid);
  }

  const order: string[] = [];
  while (queue.length > 0) {
    const cur = queue.shift()!;
    order.push(cur);
    for (const nxt of adj.get(cur) ?? []) {
      const nd = (inDegree.get(nxt) ?? 1) - 1;
      inDegree.set(nxt, nd);
      if (nd === 0) queue.push(nxt);
    }
  }

  const hasCycle = order.length < components.length;
  const pinValues: Record<string, 0 | 1> = {};
  const pinDelays: Record<string, number> = {};

  const readInput = (compId: string, pinId: number): { val: 0 | 1; delay: number } => {
    const drivers = inputDriver.get(`${compId}:${pinId}`);
    if (!drivers || drivers.length === 0) {
      pinValues[`${compId}:${pinId}`] = 0;
      pinDelays[`${compId}:${pinId}`] = 0;
      return { val: 0, delay: 0 };
    }
    let val: 0 | 1 = 0;
    let maxD = 0;
    for (const d of drivers) {
      const dv = pinValues[`${d.compId}:${d.pinId}`] ?? 0;
      const dd = pinDelays[`${d.compId}:${d.pinId}`] ?? 0;
      if (dv === 1) val = 1;
      if (dd > maxD) maxD = dd;
    }
    pinValues[`${compId}:${pinId}`] = val;
    pinDelays[`${compId}:${pinId}`] = maxD;
    return { val, delay: maxD };
  };

  for (const cid of order) {
    const c = compMap.get(cid)!;
    const spec = getDigitalComponentSpec(c, customIcMap);

    switch (c.type) {
      case 'in_bit': {
        pinValues[`${c.id}:0`] = c.value ?? 0;
        pinDelays[`${c.id}:0`] = 0;
        break;
      }
      case 'const_high': {
        pinValues[`${c.id}:0`] = 1;
        pinDelays[`${c.id}:0`] = 0;
        break;
      }
      case 'const_low': {
        pinValues[`${c.id}:0`] = 0;
        pinDelays[`${c.id}:0`] = 0;
        break;
      }
      case 'delay': {
        // Output current stored state (0 delay on clock edge)
        const stored = delayStates[c.id] ?? c.value ?? 0;
        pinValues[`${c.id}:1`] = stored;
        pinDelays[`${c.id}:1`] = 0;
        break;
      }
      case 'out_bit': {
        readInput(c.id, 0);
        break;
      }
      case 'not': {
        const a = readInput(c.id, 0);
        pinValues[`${c.id}:1`] = a.val === 1 ? 0 : 1;
        pinDelays[`${c.id}:1`] = a.delay + spec.delay;
        break;
      }
      case 'nand': {
        const a = readInput(c.id, 0);
        const b = readInput(c.id, 1);
        pinValues[`${c.id}:2`] = a.val === 1 && b.val === 1 ? 0 : 1;
        pinDelays[`${c.id}:2`] = Math.max(a.delay, b.delay) + spec.delay;
        break;
      }
      case 'and': {
        const a = readInput(c.id, 0);
        const b = readInput(c.id, 1);
        pinValues[`${c.id}:2`] = a.val === 1 && b.val === 1 ? 1 : 0;
        pinDelays[`${c.id}:2`] = Math.max(a.delay, b.delay) + spec.delay;
        break;
      }
      case 'or': {
        const a = readInput(c.id, 0);
        const b = readInput(c.id, 1);
        pinValues[`${c.id}:2`] = a.val === 1 || b.val === 1 ? 1 : 0;
        pinDelays[`${c.id}:2`] = Math.max(a.delay, b.delay) + spec.delay;
        break;
      }
      case 'nor': {
        const a = readInput(c.id, 0);
        const b = readInput(c.id, 1);
        pinValues[`${c.id}:2`] = a.val === 1 || b.val === 1 ? 0 : 1;
        pinDelays[`${c.id}:2`] = Math.max(a.delay, b.delay) + spec.delay;
        break;
      }
      case 'xor': {
        const a = readInput(c.id, 0);
        const b = readInput(c.id, 1);
        pinValues[`${c.id}:2`] = a.val !== b.val ? 1 : 0;
        pinDelays[`${c.id}:2`] = Math.max(a.delay, b.delay) + spec.delay;
        break;
      }
      case 'xnor': {
        const a = readInput(c.id, 0);
        const b = readInput(c.id, 1);
        pinValues[`${c.id}:2`] = a.val === b.val ? 1 : 0;
        pinDelays[`${c.id}:2`] = Math.max(a.delay, b.delay) + spec.delay;
        break;
      }
      case 'mux': {
        const sel = readInput(c.id, 0);
        const d0 = readInput(c.id, 1);
        const d1 = readInput(c.id, 2);
        pinValues[`${c.id}:3`] = sel.val === 1 ? d1.val : d0.val;
        pinDelays[`${c.id}:3`] = Math.max(sel.delay, d0.delay, d1.delay) + spec.delay;
        break;
      }
      case 'half_adder': {
        const a = readInput(c.id, 0);
        const b = readInput(c.id, 1);
        const baseD = Math.max(a.delay, b.delay) + spec.delay;
        pinValues[`${c.id}:2`] = a.val !== b.val ? 1 : 0; // SUM
        pinValues[`${c.id}:3`] = a.val === 1 && b.val === 1 ? 1 : 0; // CARRY
        pinDelays[`${c.id}:2`] = baseD;
        pinDelays[`${c.id}:3`] = baseD;
        break;
      }
      case 'custom_ic': {
        const ic = c.customIcId ? customIcMap?.[c.customIcId] : undefined;
        let maxInDelay = 0;
        let keyBits = '';
        for (const p of spec.inputs) {
          const r = readInput(c.id, p.id);
          keyBits += String(r.val);
          if (r.delay > maxInDelay) maxInDelay = r.delay;
        }
        const outRow = ic?.truthTable[keyBits] ?? [];
        const baseD = maxInDelay + spec.delay;
        spec.outputs.forEach((p, idx) => {
          pinValues[`${c.id}:${p.id}`] = (outRow[idx] ?? 0) as 0 | 1;
          pinDelays[`${c.id}:${p.id}`] = baseD;
        });
        break;
      }
    }
  }

  // Capture next tick values for all delay elements
  const nextDelayStates: Record<string, 0 | 1> = {};
  for (const c of components) {
    if (c.type === 'delay') {
      const dIn = readInput(c.id, 0);
      nextDelayStates[c.id] = dIn.val;
    }
  }

  const outputs: Record<string, 0 | 1> = {};
  let maxDelay = 0;
  for (const c of components) {
    if (c.type === 'out_bit') {
      outputs[c.id] = pinValues[`${c.id}:0`] ?? 0;
      const d = pinDelays[`${c.id}:0`] ?? 0;
      if (d > maxDelay) maxDelay = d;
    }
  }

  return {
    pinValues,
    pinDelays,
    outputs,
    hasCycle,
    maxDelay,
    gateCost,
    nextDelayStates,
  };
}

/**
 * Compile any combinational digital circuit (1–4 IN pins, 1–2 OUT pins, cycle-free)
 * into a reusable Custom IC Chip with an exhaustive truth table, gate cost, and propagation delay.
 */
export function compileCustomIc(params: {
  name: string;
  color: string;
  components: DigitalComponent[];
  wires: CircuitWire[];
  customIcMap?: Record<string, CustomIcDef>;
}):
  | { ok: true; ic: CustomIcDef }
  | { ok: false; errorZh: string; errorEn: string } {
  const cleanName = params.name.trim().toUpperCase().slice(0, 12);
  if (!cleanName) {
    return {
      ok: false,
      errorZh: '请先输入芯片名称（1~12个字符，如 MY_XOR）。',
      errorEn: 'Please enter a chip name (1–12 chars, e.g. MY_XOR).',
    };
  }
  const hasDelay = params.components.some((c) => c.type === 'delay');
  if (hasDelay) {
    return {
      ok: false,
      errorZh: '自定义封装目前支持纯组合逻辑芯片（画布中不可包含 DELAY 时序元件）。',
      errorEn: 'Custom IC packaging currently supports combinational circuits (remove DELAY elements).',
    };
  }
  const inputs = params.components
    .filter((c) => c.type === 'in_bit')
    .sort((a, b) => a.y - b.y || a.x - b.x);
  const outputs = params.components
    .filter((c) => c.type === 'out_bit')
    .sort((a, b) => a.y - b.y || a.x - b.x);

  if (inputs.length < 1 || inputs.length > 4) {
    return {
      ok: false,
      errorZh: `封装芯片需要 1～4 个输入引脚（当前 ${inputs.length} 个）。`,
      errorEn: `Custom IC requires 1–4 IN pins (currently ${inputs.length}).`,
    };
  }
  if (outputs.length < 1 || outputs.length > 2) {
    return {
      ok: false,
      errorZh: `封装芯片需要 1～2 个输出引脚（当前 ${outputs.length} 个）。`,
      errorEn: `Custom IC requires 1–2 OUT pins (currently ${outputs.length}).`,
    };
  }

  const inputLabels = inputs.map((c, i) => (c.label?.trim() || `I${i}`).slice(0, 5));
  const outputLabels = outputs.map((c, i) => (c.label?.trim() || `Q${i}`).slice(0, 5));

  const truthTable: Record<string, Array<0 | 1>> = {};
  const totalCombos = 1 << inputs.length;
  let maxDelay = 1;
  let gateCost = 1;

  for (let mask = 0; mask < totalCombos; mask++) {
    const bits: Array<0 | 1> = [];
    for (let b = 0; b < inputs.length; b++) {
      bits.push(((mask >> (inputs.length - 1 - b)) & 1) as 0 | 1);
    }
    const key = bits.join('');
    const cloned = params.components.map((c) => {
      const inIdx = inputs.findIndex((inp) => inp.id === c.id);
      if (inIdx !== -1) {
        return { ...c, value: bits[inIdx] };
      }
      return c;
    });

    const sim = evaluateDigitalCircuit(cloned, params.wires, {}, params.customIcMap);
    if (sim.hasCycle) {
      return {
        ok: false,
        errorZh: '检测到组合逻辑循环依赖，无法封装为稳定芯片！',
        errorEn: 'Combinational cycle detected — cannot package unstable circuit!',
      };
    }
    gateCost = Math.max(1, sim.gateCost);
    if (sim.maxDelay > maxDelay) maxDelay = sim.maxDelay;
    truthTable[key] = outputs.map((out) => sim.outputs[out.id] ?? 0);
  }

  return {
    ok: true,
    ic: {
      id: `ic_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      name: cleanName,
      color: params.color || '#38bdf8',
      inputLabels,
      outputLabels,
      truthTable,
      gateCost,
      delay: maxDelay,
      createdAt: Date.now(),
    },
  };
}

/**
 * Automated Truth Table Verifier for combinational digital levels.
 */
export function verifyDigitalTruthTable(
  components: DigitalComponent[],
  wires: CircuitWire[],
  truthTable: TruthTableRow[],
  customIcMap?: Record<string, CustomIcDef>
): {
  passed: boolean;
  hasCycle: boolean;
  rows: TruthTableRow[];
  gateCost: number;
  maxDelay: number;
} {
  let allPassed = true;
  let hasCycle = false;
  let gateCost = 0;
  let maxDelay = 0;

  const evaluatedRows: TruthTableRow[] = truthTable.map((row) => {
    const cloned = components.map((c) => {
      if (c.type === 'in_bit' && c.label && row.inputs[c.label] !== undefined) {
        return { ...c, value: row.inputs[c.label] };
      }
      return c;
    });

    const res = evaluateDigitalCircuit(cloned, wires, {}, customIcMap);
    if (res.hasCycle) hasCycle = true;
    gateCost = res.gateCost;
    if (res.maxDelay > maxDelay) maxDelay = res.maxDelay;

    const actual: Record<string, 0 | 1> = {};
    for (const c of cloned) {
      if (c.type === 'out_bit' && c.label) {
        actual[c.label] = res.outputs[c.id] ?? 0;
      }
    }

    const rowPass =
      !res.hasCycle &&
      Object.entries(row.expected).every(([k, v]) => actual[k] === v);
    if (!rowPass) allPassed = false;

    return {
      ...row,
      actual,
      passed: rowPass,
    };
  });

  return {
    passed: allPassed && !hasCycle,
    hasCycle,
    rows: evaluatedRows,
    gateCost,
    maxDelay,
  };
}

/**
 * Sequential 1-Bit Memory Latch verifier (Level 5-08):
 * Tests write=1 data=1 -> hold write=0 data=0 (must stay 1!) -> write=1 data=0 -> hold write=0 data=1 (must stay 0!)
 */
export function verifyDigitalLatch(
  components: DigitalComponent[],
  wires: CircuitWire[]
): {
  passed: boolean;
  hasCycle: boolean;
  steps: Array<{
    tick: number;
    save: 0 | 1;
    val: 0 | 1;
    expected: 0 | 1;
    actual: 0 | 1;
    passed: boolean;
  }>;
  gateCost: number;
  maxDelay: number;
} {
  const sequence: Array<{ save: 0 | 1; val: 0 | 1; expectedAfterTick: 0 | 1 }> = [
    { save: 1, val: 1, expectedAfterTick: 1 },
    { save: 0, val: 0, expectedAfterTick: 1 }, // Must hold 1!
    { save: 0, val: 0, expectedAfterTick: 1 }, // Still 1!
    { save: 1, val: 0, expectedAfterTick: 0 }, // Overwrite 0
    { save: 0, val: 1, expectedAfterTick: 0 }, // Must hold 0!
    { save: 1, val: 1, expectedAfterTick: 1 }, // Write 1 again
  ];

  let delayStates: Record<string, 0 | 1> = {};
  let allPassed = true;
  let hasCycle = false;
  let gateCost = 0;
  let maxDelay = 0;

  const steps = sequence.map((step, idx) => {
    const cloned = components.map((c) => {
      if (c.type === 'in_bit' && c.label === 'SAVE') return { ...c, value: step.save };
      if (c.type === 'in_bit' && c.label === 'VAL') return { ...c, value: step.val };
      return c;
    });

    // Tick clock: evaluate combinational -> latch into delay -> re-evaluate output
    const pre = evaluateDigitalCircuit(cloned, wires, delayStates);
    if (pre.hasCycle) hasCycle = true;
    gateCost = pre.gateCost;
    maxDelay = Math.max(maxDelay, pre.maxDelay);

    delayStates = pre.nextDelayStates;
    const post = evaluateDigitalCircuit(cloned, wires, delayStates);

    const outComp = cloned.find((c) => c.type === 'out_bit');
    const actual: 0 | 1 = outComp ? (post.outputs[outComp.id] ?? 0) : 0;
    const ok = !hasCycle && actual === step.expectedAfterTick;
    if (!ok) allPassed = false;

    return {
      tick: idx + 1,
      save: step.save,
      val: step.val,
      expected: step.expectedAfterTick,
      actual,
      passed: ok,
    };
  });

  return { passed: allPassed && !hasCycle, hasCycle, steps, gateCost, maxDelay };
}

/**
 * Sequential Toggle Counter / Frequency Divider verifier (Level 5-10):
 * Steps 5 clock ticks and verifies OUT alternates every tick (0 -> 1 -> 0 -> 1 -> 0)
 * without any zero-delay combinational cycle.
 */
export function verifyDigitalToggleCounter(
  components: DigitalComponent[],
  wires: CircuitWire[]
): {
  passed: boolean;
  hasCycle: boolean;
  outputs: Array<0 | 1>;
  gateCost: number;
  maxDelay: number;
} {
  let delayStates: Record<string, 0 | 1> = {};
  let hasCycle = false;
  let gateCost = 0;
  let maxDelay = 0;
  const outputs: Array<0 | 1> = [];

  const outComp = components.find((c) => c.type === 'out_bit');
  for (let tick = 0; tick < 5; tick++) {
    const res = evaluateDigitalCircuit(components, wires, delayStates);
    if (res.hasCycle) hasCycle = true;
    gateCost = res.gateCost;
    maxDelay = Math.max(maxDelay, res.maxDelay);
    outputs.push(outComp ? (res.outputs[outComp.id] ?? 0) : 0);
    delayStates = res.nextDelayStates;
  }

  let alternating = outputs.length === 5;
  for (let i = 1; i < outputs.length; i++) {
    if (outputs[i] === outputs[i - 1]) {
      alternating = false;
      break;
    }
  }

  return {
    passed: alternating && !hasCycle,
    hasCycle,
    outputs,
    gateCost,
    maxDelay,
  };
}

/**
 * Rising-Edge Detector verifier (Level 5-04):
 * Fires OUT=1 ONLY on ticks where IN transitions from 0 to 1.
 */
export function verifyDigitalRisingEdge(
  components: DigitalComponent[],
  wires: CircuitWire[]
): {
  passed: boolean;
  hasCycle: boolean;
  outputs: Array<0 | 1>;
  gateCost: number;
  maxDelay: number;
} {
  const inputs: Array<0 | 1> = [0, 0, 1, 1, 1, 0, 1];
  const expected: Array<0 | 1> = [0, 0, 1, 0, 0, 0, 1];
  let delayStates: Record<string, 0 | 1> = {};
  let hasCycle = false;
  let gateCost = 0;
  let maxDelay = 0;
  const outputs: Array<0 | 1> = [];

  for (let i = 0; i < inputs.length; i++) {
    const cloned = components.map((c) =>
      c.type === 'in_bit' && c.label === 'IN' ? { ...c, value: inputs[i] } : c
    );
    const res = evaluateDigitalCircuit(cloned, wires, delayStates);
    if (res.hasCycle) hasCycle = true;
    gateCost = res.gateCost;
    maxDelay = Math.max(maxDelay, res.maxDelay);
    const outComp = cloned.find((c) => c.type === 'out_bit');
    outputs.push(outComp ? (res.outputs[outComp.id] ?? 0) : 0);
    delayStates = res.nextDelayStates;
  }

  const passed =
    !hasCycle && outputs.every((v, idx) => v === expected[idx]);
  return { passed, hasCycle, outputs, gateCost, maxDelay };
}

/**
 * 2-Bit Serial Shift Register verifier (Level 5-09):
 * Q1 = IN(t-1), Q2 = IN(t-2).
 */
export function verifyDigitalShift2Bit(
  components: DigitalComponent[],
  wires: CircuitWire[]
): {
  passed: boolean;
  hasCycle: boolean;
  gateCost: number;
  maxDelay: number;
} {
  const seq: Array<{ inp: 0 | 1; expQ1: 0 | 1; expQ2: 0 | 1 }> = [
    { inp: 1, expQ1: 1, expQ2: 0 },
    { inp: 0, expQ1: 0, expQ2: 1 },
    { inp: 1, expQ1: 1, expQ2: 0 },
    { inp: 1, expQ1: 1, expQ2: 1 },
    { inp: 0, expQ1: 0, expQ2: 1 },
  ];
  let delayStates: Record<string, 0 | 1> = {};
  let hasCycle = false;
  let gateCost = 0;
  let maxDelay = 0;
  let allOk = true;

  for (const step of seq) {
    const cloned = components.map((c) =>
      c.type === 'in_bit' && c.label === 'IN' ? { ...c, value: step.inp } : c
    );
    const pre = evaluateDigitalCircuit(cloned, wires, delayStates);
    if (pre.hasCycle) hasCycle = true;
    gateCost = pre.gateCost;
    maxDelay = Math.max(maxDelay, pre.maxDelay);
    delayStates = pre.nextDelayStates;
    const post = evaluateDigitalCircuit(cloned, wires, delayStates);
    const q1Comp = cloned.find((c) => c.type === 'out_bit' && c.label === 'Q1');
    const q2Comp = cloned.find((c) => c.type === 'out_bit' && c.label === 'Q2');
    const q1 = q1Comp ? (post.outputs[q1Comp.id] ?? 0) : 0;
    const q2 = q2Comp ? (post.outputs[q2Comp.id] ?? 0) : 0;
    if (q1 !== step.expQ1 || q2 !== step.expQ2) allOk = false;
  }

  return { passed: allOk && !hasCycle, hasCycle, gateCost, maxDelay };
}

/**
 * 2-Bit Loadable Register Cell verifier (Level 6-03):
 * When LOAD=1, latches (D1, D0) into (Q1, Q0); when LOAD=0, holds previous value.
 */
export function verifyDigitalReg2Bit(
  components: DigitalComponent[],
  wires: CircuitWire[]
): {
  passed: boolean;
  hasCycle: boolean;
  gateCost: number;
  maxDelay: number;
} {
  const seq: Array<{
    load: 0 | 1;
    d1: 0 | 1;
    d0: 0 | 1;
    expQ1: 0 | 1;
    expQ0: 0 | 1;
  }> = [
    { load: 1, d1: 1, d0: 0, expQ1: 1, expQ0: 0 },
    { load: 0, d1: 0, d0: 1, expQ1: 1, expQ0: 0 }, // hold 10
    { load: 1, d1: 0, d0: 1, expQ1: 0, expQ0: 1 }, // write 01
    { load: 0, d1: 1, d0: 1, expQ1: 0, expQ0: 1 }, // hold 01
    { load: 1, d1: 1, d0: 1, expQ1: 1, expQ0: 1 }, // write 11
  ];
  let delayStates: Record<string, 0 | 1> = {};
  let hasCycle = false;
  let gateCost = 0;
  let maxDelay = 0;
  let allOk = true;

  for (const step of seq) {
    const cloned = components.map((c) => {
      if (c.type === 'in_bit' && c.label === 'LOAD') return { ...c, value: step.load };
      if (c.type === 'in_bit' && c.label === 'D1') return { ...c, value: step.d1 };
      if (c.type === 'in_bit' && c.label === 'D0') return { ...c, value: step.d0 };
      return c;
    });
    const pre = evaluateDigitalCircuit(cloned, wires, delayStates);
    if (pre.hasCycle) hasCycle = true;
    gateCost = pre.gateCost;
    maxDelay = Math.max(maxDelay, pre.maxDelay);
    delayStates = pre.nextDelayStates;
    const post = evaluateDigitalCircuit(cloned, wires, delayStates);
    const q1Comp = cloned.find((c) => c.type === 'out_bit' && c.label === 'Q1');
    const q0Comp = cloned.find((c) => c.type === 'out_bit' && c.label === 'Q0');
    const q1 = q1Comp ? (post.outputs[q1Comp.id] ?? 0) : 0;
    const q0 = q0Comp ? (post.outputs[q0Comp.id] ?? 0) : 0;
    if (q1 !== step.expQ1 || q0 !== step.expQ0) allOk = false;
  }

  return { passed: allOk && !hasCycle, hasCycle, gateCost, maxDelay };
}

/**
 * Falling-Edge Detector verifier (Level 5-05):
 * Fires OUT=1 ONLY on ticks where IN transitions from 1 to 0.
 */
export function verifyDigitalFallingEdge(
  components: DigitalComponent[],
  wires: CircuitWire[]
): {
  passed: boolean;
  hasCycle: boolean;
  outputs: Array<0 | 1>;
  gateCost: number;
  maxDelay: number;
} {
  const inputs: Array<0 | 1> = [0, 1, 1, 0, 0, 1, 0];
  const expected: Array<0 | 1> = [0, 0, 0, 1, 0, 0, 1];
  let delayStates: Record<string, 0 | 1> = {};
  let hasCycle = false;
  let gateCost = 0;
  let maxDelay = 0;
  const outputs: Array<0 | 1> = [];

  for (let i = 0; i < inputs.length; i++) {
    const cloned = components.map((c) =>
      c.type === 'in_bit' && c.label === 'IN' ? { ...c, value: inputs[i] } : c
    );
    const res = evaluateDigitalCircuit(cloned, wires, delayStates);
    if (res.hasCycle) hasCycle = true;
    gateCost = res.gateCost;
    maxDelay = Math.max(maxDelay, res.maxDelay);
    const outComp = cloned.find((c) => c.type === 'out_bit');
    outputs.push(outComp ? (res.outputs[outComp.id] ?? 0) : 0);
    delayStates = res.nextDelayStates;
  }

  const passed = !hasCycle && outputs.every((v, idx) => v === expected[idx]);
  return { passed, hasCycle, outputs, gateCost, maxDelay };
}

/**
 * Dual-Edge Change Detector verifier (Level 5-06):
 * Fires OUT=1 whenever IN differs from its previous tick (0->1 or 1->0).
 */
export function verifyDigitalBothEdges(
  components: DigitalComponent[],
  wires: CircuitWire[]
): {
  passed: boolean;
  hasCycle: boolean;
  outputs: Array<0 | 1>;
  gateCost: number;
  maxDelay: number;
} {
  const inputs: Array<0 | 1> = [0, 1, 1, 0, 0, 1, 0];
  const expected: Array<0 | 1> = [0, 1, 0, 1, 0, 1, 1];
  let delayStates: Record<string, 0 | 1> = {};
  let hasCycle = false;
  let gateCost = 0;
  let maxDelay = 0;
  const outputs: Array<0 | 1> = [];

  for (let i = 0; i < inputs.length; i++) {
    const cloned = components.map((c) =>
      c.type === 'in_bit' && c.label === 'IN' ? { ...c, value: inputs[i] } : c
    );
    const res = evaluateDigitalCircuit(cloned, wires, delayStates);
    if (res.hasCycle) hasCycle = true;
    gateCost = res.gateCost;
    maxDelay = Math.max(maxDelay, res.maxDelay);
    const outComp = cloned.find((c) => c.type === 'out_bit');
    outputs.push(outComp ? (res.outputs[outComp.id] ?? 0) : 0);
    delayStates = res.nextDelayStates;
  }

  const passed = !hasCycle && outputs.every((v, idx) => v === expected[idx]);
  return { passed, hasCycle, outputs, gateCost, maxDelay };
}

/**
 * 2-Bit Binary Up-Counter verifier (Level 5-11):
 * Verifies [C1, C0] cycles 00 -> 01 -> 10 -> 11 -> 00 across 5 clock ticks.
 */
export function verifyDigitalCounter2Bit(
  components: DigitalComponent[],
  wires: CircuitWire[]
): {
  passed: boolean;
  hasCycle: boolean;
  sequence: number[];
  gateCost: number;
  maxDelay: number;
} {
  const expected = [0, 1, 2, 3, 0];
  let delayStates: Record<string, 0 | 1> = {};
  let hasCycle = false;
  let gateCost = 0;
  let maxDelay = 0;
  const sequence: number[] = [];

  const c1Comp = components.find((c) => c.type === 'out_bit' && c.label === 'C1');
  const c0Comp = components.find((c) => c.type === 'out_bit' && c.label === 'C0');

  for (let tick = 0; tick < 5; tick++) {
    const res = evaluateDigitalCircuit(components, wires, delayStates);
    if (res.hasCycle) hasCycle = true;
    gateCost = res.gateCost;
    maxDelay = Math.max(maxDelay, res.maxDelay);
    const c1 = c1Comp ? (res.outputs[c1Comp.id] ?? 0) : 0;
    const c0 = c0Comp ? (res.outputs[c0Comp.id] ?? 0) : 0;
    sequence.push(c1 * 2 + c0);
    delayStates = res.nextDelayStates;
  }

  const passed =
    !hasCycle && sequence.every((val, idx) => val === expected[idx]);
  return { passed, hasCycle, sequence, gateCost, maxDelay };
}

/**
 * 1-Tick Signal Pipeline verifier (Level 5-01):
 * Verifies OUT(t) = IN(t-1).
 */
export function verifyDigitalDelay1Tick(
  components: DigitalComponent[],
  wires: CircuitWire[]
): {
  passed: boolean;
  hasCycle: boolean;
  outputs: Array<0 | 1>;
  gateCost: number;
  maxDelay: number;
} {
  const inputs: Array<0 | 1> = [0, 1, 0, 1, 1, 0];
  const expected: Array<0 | 1> = [0, 0, 1, 0, 1, 1];
  let delayStates: Record<string, 0 | 1> = {};
  let hasCycle = false;
  let gateCost = 0;
  let maxDelay = 0;
  const outputs: Array<0 | 1> = [];

  for (let i = 0; i < inputs.length; i++) {
    const cloned = components.map((c) =>
      c.type === 'in_bit' && c.label === 'IN' ? { ...c, value: inputs[i] } : c
    );
    const res = evaluateDigitalCircuit(cloned, wires, delayStates);
    if (res.hasCycle) hasCycle = true;
    gateCost = res.gateCost;
    maxDelay = Math.max(maxDelay, res.maxDelay);
    const outComp = cloned.find((c) => c.type === 'out_bit');
    outputs.push(outComp ? (res.outputs[outComp.id] ?? 0) : 0);
    delayStates = res.nextDelayStates;
  }

  const passed = !hasCycle && outputs.every((v, idx) => v === expected[idx]);
  return { passed, hasCycle, outputs, gateCost, maxDelay };
}

/**
 * 2-Tick Pulse Stretcher verifier (Level 5-02):
 * Verifies OUT(t) = IN(t) OR IN(t-1).
 */
export function verifyDigitalPulseStretch(
  components: DigitalComponent[],
  wires: CircuitWire[]
): {
  passed: boolean;
  hasCycle: boolean;
  outputs: Array<0 | 1>;
  gateCost: number;
  maxDelay: number;
} {
  const inputs: Array<0 | 1> = [0, 1, 0, 0, 1, 0, 0];
  const expected: Array<0 | 1> = [0, 1, 1, 0, 1, 1, 0];
  let delayStates: Record<string, 0 | 1> = {};
  let hasCycle = false;
  let gateCost = 0;
  let maxDelay = 0;
  const outputs: Array<0 | 1> = [];

  for (let i = 0; i < inputs.length; i++) {
    const cloned = components.map((c) =>
      c.type === 'in_bit' && c.label === 'IN' ? { ...c, value: inputs[i] } : c
    );
    const res = evaluateDigitalCircuit(cloned, wires, delayStates);
    if (res.hasCycle) hasCycle = true;
    gateCost = res.gateCost;
    maxDelay = Math.max(maxDelay, res.maxDelay);
    const outComp = cloned.find((c) => c.type === 'out_bit');
    outputs.push(outComp ? (res.outputs[outComp.id] ?? 0) : 0);
    delayStates = res.nextDelayStates;
  }

  const passed = !hasCycle && outputs.every((v, idx) => v === expected[idx]);
  return { passed, hasCycle, outputs, gateCost, maxDelay };
}

/**
 * Consecutive-1 Glitch Filter verifier (Level 5-03):
 * Verifies OUT(t) = IN(t) AND IN(t-1).
 */
export function verifyDigitalConsecOnes(
  components: DigitalComponent[],
  wires: CircuitWire[]
): {
  passed: boolean;
  hasCycle: boolean;
  outputs: Array<0 | 1>;
  gateCost: number;
  maxDelay: number;
} {
  const inputs: Array<0 | 1> = [0, 1, 0, 1, 1, 1, 0];
  const expected: Array<0 | 1> = [0, 0, 0, 0, 1, 1, 0];
  let delayStates: Record<string, 0 | 1> = {};
  let hasCycle = false;
  let gateCost = 0;
  let maxDelay = 0;
  const outputs: Array<0 | 1> = [];

  for (let i = 0; i < inputs.length; i++) {
    const cloned = components.map((c) =>
      c.type === 'in_bit' && c.label === 'IN' ? { ...c, value: inputs[i] } : c
    );
    const res = evaluateDigitalCircuit(cloned, wires, delayStates);
    if (res.hasCycle) hasCycle = true;
    gateCost = res.gateCost;
    maxDelay = Math.max(maxDelay, res.maxDelay);
    const outComp = cloned.find((c) => c.type === 'out_bit');
    outputs.push(outComp ? (res.outputs[outComp.id] ?? 0) : 0);
    delayStates = res.nextDelayStates;
  }

  const passed = !hasCycle && outputs.every((v, idx) => v === expected[idx]);
  return { passed, hasCycle, outputs, gateCost, maxDelay };
}

/**
 * Reset-Dominant SR Latch verifier (Level 5-07):
 * Q(t+1) = NOT(RST) AND (SET OR Q(t)).
 */
export function verifyDigitalSrLatch(
  components: DigitalComponent[],
  wires: CircuitWire[]
): {
  passed: boolean;
  hasCycle: boolean;
  outputs: Array<0 | 1>;
  gateCost: number;
  maxDelay: number;
} {
  const seq: Array<{ set: 0 | 1; rst: 0 | 1; exp: 0 | 1 }> = [
    { set: 0, rst: 0, exp: 0 },
    { set: 1, rst: 0, exp: 1 },
    { set: 0, rst: 0, exp: 1 },
    { set: 0, rst: 0, exp: 1 },
    { set: 0, rst: 1, exp: 0 },
    { set: 0, rst: 0, exp: 0 },
    { set: 1, rst: 1, exp: 0 }, // Reset priority
  ];
  let delayStates: Record<string, 0 | 1> = {};
  let hasCycle = false;
  let gateCost = 0;
  let maxDelay = 0;
  let allOk = true;
  const outputs: Array<0 | 1> = [];

  for (const step of seq) {
    const cloned = components.map((c) => {
      if (c.type === 'in_bit' && c.label === 'SET') return { ...c, value: step.set };
      if (c.type === 'in_bit' && c.label === 'RST') return { ...c, value: step.rst };
      return c;
    });
    const pre = evaluateDigitalCircuit(cloned, wires, delayStates);
    if (pre.hasCycle) hasCycle = true;
    gateCost = pre.gateCost;
    maxDelay = Math.max(maxDelay, pre.maxDelay);
    delayStates = pre.nextDelayStates;
    const post = evaluateDigitalCircuit(cloned, wires, delayStates);
    const outComp = cloned.find((c) => c.type === 'out_bit');
    const q: 0 | 1 = outComp ? (post.outputs[outComp.id] ?? 0) : 0;
    outputs.push(q);
    if (q !== step.exp) allOk = false;
  }

  return { passed: allOk && !hasCycle, hasCycle, outputs, gateCost, maxDelay };
}

/**
 * Resettable 2-Bit Program Counter verifier (Level 6-09):
 * Increments [P1, P0] each tick when RST=0, synchronously resets to 00 when RST=1.
 */
export function verifyDigitalPcReset(
  components: DigitalComponent[],
  wires: CircuitWire[]
): {
  passed: boolean;
  hasCycle: boolean;
  sequence: number[];
  gateCost: number;
  maxDelay: number;
} {
  const seq: Array<{ rst: 0 | 1; exp: number }> = [
    { rst: 0, exp: 1 },
    { rst: 0, exp: 2 },
    { rst: 0, exp: 3 },
    { rst: 1, exp: 0 },
    { rst: 0, exp: 1 },
    { rst: 0, exp: 2 },
  ];
  let delayStates: Record<string, 0 | 1> = {};
  let hasCycle = false;
  let gateCost = 0;
  let maxDelay = 0;
  let allOk = true;
  const sequence: number[] = [];

  for (const step of seq) {
    const cloned = components.map((c) =>
      c.type === 'in_bit' && c.label === 'RST' ? { ...c, value: step.rst } : c
    );
    const pre = evaluateDigitalCircuit(cloned, wires, delayStates);
    if (pre.hasCycle) hasCycle = true;
    gateCost = pre.gateCost;
    maxDelay = Math.max(maxDelay, pre.maxDelay);
    delayStates = pre.nextDelayStates;
    const post = evaluateDigitalCircuit(cloned, wires, delayStates);
    const p1Comp = cloned.find((c) => c.type === 'out_bit' && c.label === 'P1');
    const p0Comp = cloned.find((c) => c.type === 'out_bit' && c.label === 'P0');
    const val =
      (p1Comp ? (post.outputs[p1Comp.id] ?? 0) : 0) * 2 +
      (p0Comp ? (post.outputs[p0Comp.id] ?? 0) : 0);
    sequence.push(val);
    if (val !== step.exp) allOk = false;
  }

  return { passed: allOk && !hasCycle, hasCycle, sequence, gateCost, maxDelay };
}

/**
 * 2-Bit Controlled Accumulator verifier (Level 6-10):
 * When EN=1: Q_next = (Q + A) mod 4; when EN=0: holds Q.
 */
export function verifyDigitalAccum2Bit(
  components: DigitalComponent[],
  wires: CircuitWire[]
): {
  passed: boolean;
  hasCycle: boolean;
  sequence: number[];
  gateCost: number;
  maxDelay: number;
} {
  const seq: Array<{ en: 0 | 1; a1: 0 | 1; a0: 0 | 1; exp: number }> = [
    { en: 1, a1: 0, a0: 1, exp: 1 }, // 0 + 1 = 1
    { en: 0, a1: 1, a0: 1, exp: 1 }, // hold 1
    { en: 1, a1: 1, a0: 0, exp: 3 }, // 1 + 2 = 3
    { en: 1, a1: 0, a0: 1, exp: 0 }, // (3 + 1) mod 4 = 0
    { en: 1, a1: 1, a0: 0, exp: 2 }, // 0 + 2 = 2
    { en: 0, a1: 0, a0: 1, exp: 2 }, // hold 2
  ];
  let delayStates: Record<string, 0 | 1> = {};
  let hasCycle = false;
  let gateCost = 0;
  let maxDelay = 0;
  let allOk = true;
  const sequence: number[] = [];

  for (const step of seq) {
    const cloned = components.map((c) => {
      if (c.type === 'in_bit' && c.label === 'EN') return { ...c, value: step.en };
      if (c.type === 'in_bit' && c.label === 'A1') return { ...c, value: step.a1 };
      if (c.type === 'in_bit' && c.label === 'A0') return { ...c, value: step.a0 };
      return c;
    });
    const pre = evaluateDigitalCircuit(cloned, wires, delayStates);
    if (pre.hasCycle) hasCycle = true;
    gateCost = pre.gateCost;
    maxDelay = Math.max(maxDelay, pre.maxDelay);
    delayStates = pre.nextDelayStates;
    const post = evaluateDigitalCircuit(cloned, wires, delayStates);
    const q1Comp = cloned.find((c) => c.type === 'out_bit' && c.label === 'Q1');
    const q0Comp = cloned.find((c) => c.type === 'out_bit' && c.label === 'Q0');
    const val =
      (q1Comp ? (post.outputs[q1Comp.id] ?? 0) : 0) * 2 +
      (q0Comp ? (post.outputs[q0Comp.id] ?? 0) : 0);
    sequence.push(val);
    if (val !== step.exp) allOk = false;
  }

  return { passed: allOk && !hasCycle, hasCycle, sequence, gateCost, maxDelay };
}

/**
 * Gated Clock Oscillator verifier (CODE Ch. 14 — Level 10-03):
 * When EN=1, Q toggles 1 -> 0 -> 1 -> 0; when EN=0, Q resets to 0 and stays 0.
 */
export function verifyDigitalGatedOscillator(
  components: DigitalComponent[],
  wires: CircuitWire[]
): {
  passed: boolean;
  hasCycle: boolean;
  outputs: Array<0 | 1>;
  gateCost: number;
  maxDelay: number;
} {
  const seq: Array<{ en: 0 | 1; exp: 0 | 1 }> = [
    { en: 1, exp: 1 },
    { en: 1, exp: 0 },
    { en: 1, exp: 1 },
    { en: 1, exp: 0 },
    { en: 0, exp: 0 },
    { en: 0, exp: 0 },
    { en: 1, exp: 1 },
  ];
  let delayStates: Record<string, 0 | 1> = {};
  let hasCycle = false;
  let gateCost = 0;
  let maxDelay = 0;
  let allOk = true;
  const outputs: Array<0 | 1> = [];

  for (const step of seq) {
    const cloned = components.map((c) =>
      c.type === 'in_bit' && c.label === 'EN' ? { ...c, value: step.en } : c
    );
    const pre = evaluateDigitalCircuit(cloned, wires, delayStates);
    if (pre.hasCycle) hasCycle = true;
    gateCost = pre.gateCost;
    maxDelay = Math.max(maxDelay, pre.maxDelay);
    delayStates = pre.nextDelayStates;
    const post = evaluateDigitalCircuit(cloned, wires, delayStates);
    const outComp = cloned.find((c) => c.type === 'out_bit');
    const val: 0 | 1 = outComp ? (post.outputs[outComp.id] ?? 0) : 0;
    outputs.push(val);
    if (val !== step.exp) allOk = false;
  }

  return { passed: allOk && !hasCycle, hasCycle, outputs, gateCost, maxDelay };
}

/**
 * Nand2Tetris Hack 2-Bit Program Counter verifier (Level 11-05):
 * Priority: if RST=1 -> 0; else if LOAD=1 -> [D1,D0]; else if INC=1 -> (Q+1) mod 4; else hold Q.
 */
export function verifyDigitalHackPc(
  components: DigitalComponent[],
  wires: CircuitWire[]
): {
  passed: boolean;
  hasCycle: boolean;
  sequence: number[];
  gateCost: number;
  maxDelay: number;
} {
  const seq: Array<{ rst: 0 | 1; load: 0 | 1; inc: 0 | 1; d1: 0 | 1; d0: 0 | 1; exp: number }> = [
    { rst: 0, load: 0, inc: 1, d1: 1, d0: 1, exp: 1 }, // 0 -> 1 (inc)
    { rst: 0, load: 0, inc: 0, d1: 1, d0: 0, exp: 1 }, // hold 1
    { rst: 0, load: 1, inc: 1, d1: 1, d0: 1, exp: 3 }, // load overrides inc -> 3
    { rst: 0, load: 0, inc: 1, d1: 0, d0: 0, exp: 0 }, // 3 + 1 mod 4 -> 0
    { rst: 0, load: 1, inc: 0, d1: 1, d0: 0, exp: 2 }, // load 2
    { rst: 1, load: 1, inc: 1, d1: 1, d0: 1, exp: 0 }, // reset overrides load & inc -> 0
    { rst: 0, load: 0, inc: 1, d1: 0, d0: 0, exp: 1 }, // 0 -> 1
  ];
  let delayStates: Record<string, 0 | 1> = {};
  let hasCycle = false;
  let gateCost = 0;
  let maxDelay = 0;
  let allOk = true;
  const sequence: number[] = [];

  for (const step of seq) {
    const cloned = components.map((c) => {
      if (c.type === 'in_bit' && c.label === 'RST') return { ...c, value: step.rst };
      if (c.type === 'in_bit' && c.label === 'LOAD') return { ...c, value: step.load };
      if (c.type === 'in_bit' && c.label === 'INC') return { ...c, value: step.inc };
      if (c.type === 'in_bit' && c.label === 'D1') return { ...c, value: step.d1 };
      if (c.type === 'in_bit' && c.label === 'D0') return { ...c, value: step.d0 };
      return c;
    });
    const pre = evaluateDigitalCircuit(cloned, wires, delayStates);
    if (pre.hasCycle) hasCycle = true;
    gateCost = pre.gateCost;
    maxDelay = Math.max(maxDelay, pre.maxDelay);
    delayStates = pre.nextDelayStates;
    const post = evaluateDigitalCircuit(cloned, wires, delayStates);
    const q1 = cloned.find((c) => c.type === 'out_bit' && c.label === 'Q1');
    const q0 = cloned.find((c) => c.type === 'out_bit' && c.label === 'Q0');
    const val = (q1 ? (post.outputs[q1.id] ?? 0) : 0) * 2 + (q0 ? (post.outputs[q0.id] ?? 0) : 0);
    sequence.push(val);
    if (val !== step.exp) allOk = false;
  }

  return { passed: allOk && !hasCycle, hasCycle, sequence, gateCost, maxDelay };
}

/**
 * Scott-CPU R Memory Bit with Set & Enable (But How Do It Know? — Level 12-01):
 * SET=1 stores D; SET=0 holds Q; BUS = EN AND Q.
 */
export function verifyDigitalScottCell(
  components: DigitalComponent[],
  wires: CircuitWire[]
): {
  passed: boolean;
  hasCycle: boolean;
  outputs: Array<0 | 1>;
  gateCost: number;
  maxDelay: number;
} {
  const seq: Array<{ d: 0 | 1; set: 0 | 1; en: 0 | 1; expBus: 0 | 1 }> = [
    { d: 1, set: 1, en: 0, expBus: 0 }, // Store 1, bus disabled -> 0
    { d: 0, set: 0, en: 1, expBus: 1 }, // Hold 1, bus enabled -> 1
    { d: 0, set: 0, en: 0, expBus: 0 }, // Still holds 1, bus disabled -> 0
    { d: 0, set: 0, en: 1, expBus: 1 }, // Re-enable bus -> still 1!
    { d: 0, set: 1, en: 1, expBus: 0 }, // Overwrite 0, bus enabled -> 0
    { d: 1, set: 0, en: 1, expBus: 0 }, // Hold 0 even when D=1 -> 0
  ];
  let delayStates: Record<string, 0 | 1> = {};
  let hasCycle = false;
  let gateCost = 0;
  let maxDelay = 0;
  let allOk = true;
  const outputs: Array<0 | 1> = [];

  for (const step of seq) {
    const cloned = components.map((c) => {
      if (c.type === 'in_bit' && c.label === 'D') return { ...c, value: step.d };
      if (c.type === 'in_bit' && c.label === 'SET') return { ...c, value: step.set };
      if (c.type === 'in_bit' && c.label === 'EN') return { ...c, value: step.en };
      return c;
    });
    const pre = evaluateDigitalCircuit(cloned, wires, delayStates);
    if (pre.hasCycle) hasCycle = true;
    gateCost = pre.gateCost;
    maxDelay = Math.max(maxDelay, pre.maxDelay);
    delayStates = pre.nextDelayStates;
    const post = evaluateDigitalCircuit(cloned, wires, delayStates);
    const busComp = cloned.find((c) => c.type === 'out_bit' && c.label === 'BUS') ?? cloned.find((c) => c.type === 'out_bit');
    const val: 0 | 1 = busComp ? (post.outputs[busComp.id] ?? 0) : 0;
    outputs.push(val);
    if (val !== step.expBus) allOk = false;
  }

  return { passed: allOk && !hasCycle, hasCycle, outputs, gateCost, maxDelay };
}

/**
 * Scott-CPU 4-Phase Instruction Stepper verifier (But How Do It Know? — Level 12-05):
 * Outputs one-hot S1, S2, S3, S4 cycling 1000 -> 0100 -> 0010 -> 0001 -> 1000 across 5 clock ticks.
 */
export function verifyDigitalStepper4Phase(
  components: DigitalComponent[],
  wires: CircuitWire[]
): {
  passed: boolean;
  hasCycle: boolean;
  phases: string[];
  gateCost: number;
  maxDelay: number;
} {
  const expected = ['1000', '0100', '0010', '0001', '1000'];
  let delayStates: Record<string, 0 | 1> = {};
  let hasCycle = false;
  let gateCost = 0;
  let maxDelay = 0;
  const phases: string[] = [];

  for (let tick = 0; tick < 5; tick++) {
    const res = evaluateDigitalCircuit(components, wires, delayStates);
    if (res.hasCycle) hasCycle = true;
    gateCost = res.gateCost;
    maxDelay = Math.max(maxDelay, res.maxDelay);
    const getBit = (lbl: string): 0 | 1 => {
      const c = components.find((x) => x.type === 'out_bit' && x.label === lbl);
      return c ? (res.outputs[c.id] ?? 0) : 0;
    };
    phases.push(`${getBit('S1')}${getBit('S2')}${getBit('S3')}${getBit('S4')}`);
    delayStates = res.nextDelayStates;
  }

  const passed = !hasCycle && phases.every((p, idx) => p === expected[idx]);
  return { passed, hasCycle, phases, gateCost, maxDelay };
}

/**
 * Pattern on the Stone Finite State Machine verifier (Level 13-03):
 * Outputs MATCH=1 on ticks where the 3-bit history [IN(t-2), IN(t-1), IN(t)] equals [1, 0, 1].
 */
export function verifyDigitalSeq101(
  components: DigitalComponent[],
  wires: CircuitWire[]
): {
  passed: boolean;
  hasCycle: boolean;
  outputs: Array<0 | 1>;
  gateCost: number;
  maxDelay: number;
} {
  const inputs: Array<0 | 1> = [1, 0, 1, 0, 1, 1, 0, 1];
  const expected: Array<0 | 1> = [0, 0, 1, 0, 1, 0, 0, 1];
  let delayStates: Record<string, 0 | 1> = {};
  let hasCycle = false;
  let gateCost = 0;
  let maxDelay = 0;
  const outputs: Array<0 | 1> = [];

  for (let i = 0; i < inputs.length; i++) {
    const cloned = components.map((c) =>
      c.type === 'in_bit' && c.label === 'IN' ? { ...c, value: inputs[i] } : c
    );
    const res = evaluateDigitalCircuit(cloned, wires, delayStates);
    if (res.hasCycle) hasCycle = true;
    gateCost = res.gateCost;
    maxDelay = Math.max(maxDelay, res.maxDelay);
    const outComp = cloned.find((c) => c.type === 'out_bit');
    outputs.push(outComp ? (res.outputs[outComp.id] ?? 0) : 0);
    delayStates = res.nextDelayStates;
  }

  const passed = !hasCycle && outputs.every((v, idx) => v === expected[idx]);
  return { passed, hasCycle, outputs, gateCost, maxDelay };
}

/**
 * 3-Phase BLDC Electronic Commutator verifier (Chapter 14 — Level 14-06):
 * Verifies one-hot 3-phase stator energization U, V, W rotating 100 -> 010 -> 001 -> 100 -> 010 -> 001.
 */
export function verifyDigitalBldc3Phase(
  components: DigitalComponent[],
  wires: CircuitWire[]
): {
  passed: boolean;
  hasCycle: boolean;
  phases: string[];
  gateCost: number;
  maxDelay: number;
} {
  const expected = ['100', '010', '001', '100', '010', '001'];
  let delayStates: Record<string, 0 | 1> = {};
  let hasCycle = false;
  let gateCost = 0;
  let maxDelay = 0;
  const phases: string[] = [];

  for (let tick = 0; tick < 6; tick++) {
    const res = evaluateDigitalCircuit(components, wires, delayStates);
    if (res.hasCycle) hasCycle = true;
    gateCost = res.gateCost;
    maxDelay = Math.max(maxDelay, res.maxDelay);
    const getBit = (lbl: string): 0 | 1 => {
      const c = components.find((x) => x.type === 'out_bit' && x.label === lbl);
      return c ? (res.outputs[c.id] ?? 0) : 0;
    };
    phases.push(`${getBit('U')}${getBit('V')}${getBit('W')}`);
    delayStates = res.nextDelayStates;
  }

  const passed = !hasCycle && phases.every((p, idx) => p === expected[idx]);
  return { passed, hasCycle, phases, gateCost, maxDelay };
}
