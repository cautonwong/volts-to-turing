import {
  CircuitWire,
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
  }
}

export function getAllDigitalPins(type: DigitalGateType): Array<PinDef & { dir: 'in' | 'out' }> {
  const spec = getDigitalGateSpec(type);
  return [
    ...spec.inputs.map((p) => ({ ...p, dir: 'in' as const })),
    ...spec.outputs.map((p) => ({ ...p, dir: 'out' as const })),
  ];
}

/**
 * Engine B: Digital Logic Evaluator
 * Performs topological sort on combinational graph, detects zero-delay cycles,
 * calculates longest gate propagation delay & total gate cost, and computes next tick states
 * for sequential delay elements.
 */
export function evaluateDigitalCircuit(
  components: DigitalComponent[],
  wires: CircuitWire[],
  delayStates: Record<string, 0 | 1> = {}
): DigitalSimResult {
  const compMap = new Map<string, DigitalComponent>();
  let gateCost = 0;

  for (const c of components) {
    compMap.set(c.id, c);
    gateCost += getDigitalGateSpec(c.type).cost;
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
    return getDigitalGateSpec(comp.type).outputs.some((p) => p.id === pinId);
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
    const spec = getDigitalGateSpec(c.type);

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
 * Automated Truth Table Verifier for combinational digital levels.
 */
export function verifyDigitalTruthTable(
  components: DigitalComponent[],
  wires: CircuitWire[],
  truthTable: TruthTableRow[]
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

    const res = evaluateDigitalCircuit(cloned, wires);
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
