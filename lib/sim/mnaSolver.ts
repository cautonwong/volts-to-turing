import {
  AnalogComponent,
  AnalogComponentResult,
  AnalogComponentType,
  AnalogSimResult,
  CircuitWire,
  PinDef,
} from './types';

/**
 * Pin definitions in local grid units relative to component center.
 */
export function getAnalogPins(type: AnalogComponentType): PinDef[] {
  switch (type) {
    case 'battery':
      return [
        { id: 0, label: '+', dx: -2, dy: 0 },
        { id: 1, label: '-', dx: 2, dy: 0 },
      ];
    case 'gnd':
      return [{ id: 0, label: 'GND', dx: 0, dy: -1 }];
    case 'resistor':
    case 'bulb':
    case 'switch':
    case 'ammeter':
    case 'voltmeter':
    case 'capacitor':
      return [
        { id: 0, label: 'A', dx: -2, dy: 0 },
        { id: 1, label: 'B', dx: 2, dy: 0 },
      ];
    case 'diode':
      return [
        { id: 0, label: 'A(+)', dx: -2, dy: 0 },
        { id: 1, label: 'K(-)', dx: 2, dy: 0 },
      ];
    case 'rheostat':
      return [
        { id: 0, label: 'A', dx: -2, dy: 0 },
        { id: 1, label: 'W', dx: 0, dy: -2 },
        { id: 2, label: 'B', dx: 2, dy: 0 },
      ];
    case 'spdt':
      return [
        { id: 0, label: 'COM', dx: -2, dy: 0 },
        { id: 1, label: 'T1', dx: 2, dy: -1 },
        { id: 2, label: 'T2', dx: 2, dy: 1 },
      ];
    case 'relay':
      return [
        { id: 0, label: 'C+', dx: -2, dy: 1 },
        { id: 1, label: 'C-', dx: 2, dy: 1 },
        { id: 2, label: 'S1', dx: -2, dy: -1 },
        { id: 3, label: 'S2', dx: 2, dy: -1 },
      ];
    case 'nmos':
      return [
        { id: 0, label: 'G', dx: -2, dy: 0 },
        { id: 1, label: 'D', dx: 1, dy: -2 },
        { id: 2, label: 'S', dx: 1, dy: 2 },
      ];
    case 'pmos':
      return [
        { id: 0, label: 'G', dx: -2, dy: 0 },
        { id: 1, label: 'S', dx: 1, dy: -2 },
        { id: 2, label: 'D', dx: 1, dy: 2 },
      ];
    case 'probe_in':
      return [{ id: 0, label: 'OUT', dx: 2, dy: 0 }];
    case 'probe_out':
      return [{ id: 0, label: 'IN', dx: -2, dy: 0 }];
  }
}

export function getRotatedPinOffset(
  pin: PinDef,
  rotation: 0 | 90 | 180 | 270 = 0
): { dx: number; dy: number } {
  switch (rotation) {
    case 90:
      return { dx: -pin.dy, dy: pin.dx };
    case 180:
      return { dx: -pin.dx, dy: -pin.dy };
    case 270:
      return { dx: pin.dy, dy: -pin.dx };
    default:
      return { dx: pin.dx, dy: pin.dy };
  }
}

/**
 * Partial-pivoting Gaussian elimination for dense MNA linear system A * x = z.
 */
function solveLinearSystem(A: number[][], z: number[]): number[] | null {
  const n = z.length;
  if (n === 0) return [];
  const M = A.map((row, i) => [...row, z[i]]);

  for (let col = 0; col < n; col++) {
    let pivotRow = col;
    let maxVal = Math.abs(M[col][col]);
    for (let r = col + 1; r < n; r++) {
      const val = Math.abs(M[r][col]);
      if (val > maxVal) {
        maxVal = val;
        pivotRow = r;
      }
    }
    if (maxVal < 1e-14) {
      return null;
    }
    if (pivotRow !== col) {
      const tmp = M[col];
      M[col] = M[pivotRow];
      M[pivotRow] = tmp;
    }
    const pivot = M[col][col];
    for (let r = col + 1; r < n; r++) {
      const factor = M[r][col] / pivot;
      if (factor === 0) continue;
      for (let c = col; c <= n; c++) {
        M[r][c] -= factor * M[col][c];
      }
    }
  }

  const x = new Array<number>(n).fill(0);
  for (let r = n - 1; r >= 0; r--) {
    let sum = M[r][n];
    for (let c = r + 1; c < n; c++) {
      sum -= M[r][c] * x[c];
    }
    x[r] = sum / M[r][r];
  }
  return x;
}

export interface AnalogTransientState {
  capacitorVoltages: Record<string, number>;
}

export function createTransientState(): AnalogTransientState {
  return { capacitorVoltages: {} };
}

/**
 * Engine A: Modified Nodal Analysis (MNA) Analog Circuit Solver
 * Handles DC voltage sources, resistors, rheostats (2- or 3-terminal), bulbs with burnout,
 * SPST/SPDT switches, ammeters/voltmeters, capacitors (Backward Euler transient),
 * diodes, electromagnetic relays, and NMOS/PMOS transistors (CMOS logic).
 */
export function solveAnalogCircuit(
  components: AnalogComponent[],
  wires: CircuitWire[],
  transientState?: AnalogTransientState,
  dt = 0.05
): AnalogSimResult {
  const pinKeys: string[] = [];
  const compMap = new Map<string, AnalogComponent>();

  for (const c of components) {
    compMap.set(c.id, c);
    const pins = getAnalogPins(c.type);
    for (const p of pins) {
      pinKeys.push(`${c.id}:${p.id}`);
    }
  }

  // Union-Find for merging pins joined by wires
  const parent = new Map<string, string>();
  for (const k of pinKeys) parent.set(k, k);

  const find = (k: string): string => {
    let cur = k;
    while (parent.get(cur) !== cur) {
      const p = parent.get(cur)!;
      parent.set(cur, parent.get(p)!);
      cur = p;
    }
    return cur;
  };
  const union = (a: string, b: string) => {
    if (!parent.has(a) || !parent.has(b)) return;
    const ra = find(a);
    const rb = find(b);
    if (ra !== rb) parent.set(ra, rb);
  };

  for (const w of wires) {
    union(`${w.fromComp}:${w.fromPin}`, `${w.toComp}:${w.toPin}`);
  }

  // Determine ground root(s): all 'gnd' pins share node 0.
  // If no explicit GND exists, automatically ground the negative terminal of the first battery.
  const gndRoots = new Set<string>();
  for (const c of components) {
    if (c.type === 'gnd') {
      gndRoots.add(find(`${c.id}:0`));
    }
  }
  if (gndRoots.size === 0) {
    const firstBattery = components.find((c) => c.type === 'battery');
    if (firstBattery) {
      gndRoots.add(find(`${firstBattery.id}:1`));
    }
  }

  // Map each connected component root to an integer node ID (0 = GND, 1..N = unknown nodes)
  const rootToNode = new Map<string, number>();
  let nextNodeId = 1;
  for (const k of pinKeys) {
    const r = find(k);
    if (gndRoots.has(r)) {
      rootToNode.set(r, 0);
    } else if (!rootToNode.has(r)) {
      rootToNode.set(r, nextNodeId++);
    }
  }

  const getNode = (compId: string, pinId: number): number => {
    const key = `${compId}:${pinId}`;
    if (!parent.has(key)) return 0;
    return rootToNode.get(find(key)) ?? 0;
  };

  const numUnknownNodes = nextNodeId - 1;

  // Iterative state for nonlinear / switched components
  const diodeOn: Record<string, boolean> = {};
  const mosfetOn: Record<string, boolean> = {};
  const relayEnergized: Record<string, boolean> = {};

  for (const c of components) {
    if (c.type === 'diode') diodeOn[c.id] = false;
    if (c.type === 'nmos' || c.type === 'pmos') mosfetOn[c.id] = false;
    if (c.type === 'relay') relayEnergized[c.id] = false;
  }

  let nodeV = new Array<number>(numUnknownNodes + 1).fill(0);
  let converged = false;

  const MAX_ITER = 14;
  for (let iter = 0; iter < MAX_ITER; iter++) {
    // Identify ideal voltage sources (battery with r_int == 0, or probe_in)
    const idealSources: Array<{
      comp: AnalogComponent;
      posNode: number;
      negNode: number;
      voltage: number;
    }> = [];

    for (const c of components) {
      if (c.type === 'battery' && (c.internalResistance ?? 0.1) === 0) {
        idealSources.push({
          comp: c,
          posNode: getNode(c.id, 0),
          negNode: getNode(c.id, 1),
          voltage: c.voltage ?? 6,
        });
      } else if (c.type === 'probe_in') {
        idealSources.push({
          comp: c,
          posNode: getNode(c.id, 0),
          negNode: 0,
          voltage: c.voltage ?? 0,
        });
      }
    }

    const size = numUnknownNodes + idealSources.length;
    const A: number[][] = Array.from({ length: size }, () =>
      new Array<number>(size).fill(0)
    );
    const z = new Array<number>(size).fill(0);

    // Tiny GMIN conductance to ground for numerical stability on floating nodes
    for (let i = 0; i < numUnknownNodes; i++) {
      A[i][i] += 1e-10;
    }

    const stampResistor = (n1: number, n2: number, r: number) => {
      const g = 1 / Math.max(1e-6, r);
      if (n1 > 0) A[n1 - 1][n1 - 1] += g;
      if (n2 > 0) A[n2 - 1][n2 - 1] += g;
      if (n1 > 0 && n2 > 0) {
        A[n1 - 1][n2 - 1] -= g;
        A[n2 - 1][n1 - 1] -= g;
      }
    };

    const stampCurrentSource = (fromNode: number, toNode: number, current: number) => {
      // Positive current leaves fromNode and enters toNode
      if (fromNode > 0) z[fromNode - 1] -= current;
      if (toNode > 0) z[toNode - 1] += current;
    };

    for (const c of components) {
      switch (c.type) {
        case 'battery': {
          const rInt = c.internalResistance ?? 0.1;
          if (rInt > 0) {
            const nPos = getNode(c.id, 0);
            const nNeg = getNode(c.id, 1);
            const v = c.voltage ?? 6;
            // Norton equivalent: G = 1/rInt, I = V/rInt flowing from neg to pos
            stampResistor(nPos, nNeg, rInt);
            stampCurrentSource(nNeg, nPos, v / rInt);
          }
          break;
        }
        case 'resistor': {
          stampResistor(getNode(c.id, 0), getNode(c.id, 1), c.resistance ?? 10);
          break;
        }
        case 'bulb': {
          stampResistor(getNode(c.id, 0), getNode(c.id, 1), c.resistance ?? 10);
          break;
        }
        case 'rheostat': {
          const rMax = c.maxResistance ?? 20;
          const pos = Math.min(0.98, Math.max(0.02, c.slider ?? 0.5));
          const r1 = Math.max(0.1, pos * rMax);
          const r2 = Math.max(0.1, (1 - pos) * rMax);
          stampResistor(getNode(c.id, 0), getNode(c.id, 1), r1);
          stampResistor(getNode(c.id, 1), getNode(c.id, 2), r2);
          break;
        }
        case 'switch': {
          const r = c.closed ? 0.01 : 1e8;
          stampResistor(getNode(c.id, 0), getNode(c.id, 1), r);
          break;
        }
        case 'spdt': {
          const pos = c.position ?? 0;
          stampResistor(getNode(c.id, 0), getNode(c.id, 1), pos === 0 ? 0.01 : 1e8);
          stampResistor(getNode(c.id, 0), getNode(c.id, 2), pos === 1 ? 0.01 : 1e8);
          break;
        }
        case 'ammeter': {
          stampResistor(
            getNode(c.id, 0),
            getNode(c.id, 1),
            c.internalResistance ?? 0.005
          );
          break;
        }
        case 'voltmeter': {
          stampResistor(
            getNode(c.id, 0),
            getNode(c.id, 1),
            c.internalResistance ?? 1e7
          );
          break;
        }
        case 'capacitor': {
          const cap = c.capacitance ?? 0.002;
          const safeDt = Math.max(1e-4, dt);
          const rEq = safeDt / cap;
          const vPrev = transientState?.capacitorVoltages[c.id] ?? 0;
          const nPos = getNode(c.id, 0);
          const nNeg = getNode(c.id, 1);
          // Backward Euler companion: resistor rEq in parallel with current source vPrev / rEq from neg to pos
          stampResistor(nPos, nNeg, rEq);
          stampCurrentSource(nNeg, nPos, vPrev / rEq);
          break;
        }
        case 'diode': {
          const nA = getNode(c.id, 0);
          const nK = getNode(c.id, 1);
          if (diodeOn[c.id]) {
            // Forward drop Vf = 0.65V in series with Ron = 1Ω
            const rOn = 1.0;
            const vF = 0.65;
            stampResistor(nA, nK, rOn);
            // Current source opposing forward conduction (from nA to nK? No, V_A - V_K = Vf + I*Ron => I = (V_A-V_K)/Ron - Vf/Ron)
            stampCurrentSource(nK, nA, vF / rOn);
          } else {
            stampResistor(nA, nK, 1e7);
          }
          break;
        }
        case 'relay': {
          // Coil between pins 0 & 1
          stampResistor(getNode(c.id, 0), getNode(c.id, 1), 30);
          // Contact between pins 2 & 3
          const isClosed = c.normallyClosed
            ? !relayEnergized[c.id]
            : relayEnergized[c.id];
          stampResistor(getNode(c.id, 2), getNode(c.id, 3), isClosed ? 0.05 : 1e8);
          break;
        }
        case 'nmos': {
          // Gate isolation
          stampResistor(getNode(c.id, 0), getNode(c.id, 2), 1e8);
          // Drain-Source channel
          stampResistor(
            getNode(c.id, 1),
            getNode(c.id, 2),
            mosfetOn[c.id] ? 2.0 : 1e7
          );
          break;
        }
        case 'pmos': {
          stampResistor(getNode(c.id, 0), getNode(c.id, 1), 1e8);
          stampResistor(
            getNode(c.id, 1),
            getNode(c.id, 2),
            mosfetOn[c.id] ? 2.0 : 1e7
          );
          break;
        }
        case 'probe_out': {
          stampResistor(getNode(c.id, 0), 0, 1e7);
          break;
        }
        case 'gnd':
        case 'probe_in':
          break;
      }
    }

    // Stamp ideal voltage sources
    idealSources.forEach((src, idx) => {
      const row = numUnknownNodes + idx;
      if (src.posNode > 0) {
        A[src.posNode - 1][row] += 1;
        A[row][src.posNode - 1] += 1;
      }
      if (src.negNode > 0) {
        A[src.negNode - 1][row] -= 1;
        A[row][src.negNode - 1] -= 1;
      }
      z[row] = src.voltage;
    });

    const sol = solveLinearSystem(A, z);
    if (!sol) {
      converged = false;
      break;
    }

    const nextV = new Array<number>(numUnknownNodes + 1).fill(0);
    for (let i = 1; i <= numUnknownNodes; i++) {
      nextV[i] = Number.isFinite(sol[i - 1]) ? sol[i - 1] : 0;
    }
    nodeV = nextV;

    // Update nonlinear states & check convergence
    let stateChanged = false;
    for (const c of components) {
      if (c.type === 'diode') {
        const va = nodeV[getNode(c.id, 0)];
        const vk = nodeV[getNode(c.id, 1)];
        const nextOn = diodeOn[c.id] ? va - vk > 0.6 : va - vk >= 0.65;
        if (nextOn !== diodeOn[c.id]) {
          diodeOn[c.id] = nextOn;
          stateChanged = true;
        }
      } else if (c.type === 'relay') {
        const vc1 = nodeV[getNode(c.id, 0)];
        const vc2 = nodeV[getNode(c.id, 1)];
        const iCoil = Math.abs(vc1 - vc2) / 30;
        const thresh = c.thresholdCurrent ?? 0.05;
        const nextEn = iCoil >= thresh;
        if (nextEn !== relayEnergized[c.id]) {
          relayEnergized[c.id] = nextEn;
          stateChanged = true;
        }
      } else if (c.type === 'nmos') {
        const vg = nodeV[getNode(c.id, 0)];
        const vd = nodeV[getNode(c.id, 1)];
        const vs = nodeV[getNode(c.id, 2)];
        const vMin = Math.min(vd, vs);
        const nextOn = vg - vMin > 1.5;
        if (nextOn !== mosfetOn[c.id]) {
          mosfetOn[c.id] = nextOn;
          stateChanged = true;
        }
      } else if (c.type === 'pmos') {
        const vg = nodeV[getNode(c.id, 0)];
        const vs = nodeV[getNode(c.id, 1)];
        const vd = nodeV[getNode(c.id, 2)];
        const vMax = Math.max(vs, vd);
        const nextOn = vMax - vg > 1.5;
        if (nextOn !== mosfetOn[c.id]) {
          mosfetOn[c.id] = nextOn;
          stateChanged = true;
        }
      }
    }

    if (!stateChanged) {
      converged = true;
      break;
    }
  }

  // Persist updated capacitor voltages for next transient step
  if (transientState) {
    for (const c of components) {
      if (c.type === 'capacitor') {
        const vCap = nodeV[getNode(c.id, 0)] - nodeV[getNode(c.id, 1)];
        transientState.capacitorVoltages[c.id] = vCap;
      }
    }
  }

  // Build final component results
  const pinVoltagesMap: Record<string, number> = {};
  for (const k of pinKeys) {
    const [cid, pidStr] = k.split(':');
    pinVoltagesMap[k] = nodeV[getNode(cid, Number(pidStr))];
  }

  const compResults: Record<string, AnalogComponentResult> = {};
  let shortCircuit = false;
  let anyBurnedOut = false;
  let totalPower = 0;

  for (const c of components) {
    const pins = getAnalogPins(c.type);
    const pV = pins.map((p) => nodeV[getNode(c.id, p.id)]);
    const vDrop = pV.length >= 2 ? pV[0] - pV[1] : pV[0] ?? 0;

    let current = 0;
    let power = 0;
    let brightness: number | undefined;
    let burnedOut = false;
    let overloaded = false;
    let energized: boolean | undefined;
    let conducting: boolean | undefined;
    let measuredValue: number | undefined;

    switch (c.type) {
      case 'battery': {
        const rInt = c.internalResistance ?? 0.1;
        const emf = c.voltage ?? 6;
        if (rInt > 0) {
          // Outward current leaving positive terminal
          current = (emf - vDrop) / rInt;
        }
        power = Math.abs(emf * current);
        if (Math.abs(current) > 12) {
          overloaded = true;
          shortCircuit = true;
        }
        break;
      }
      case 'resistor': {
        const r = c.resistance ?? 10;
        current = vDrop / r;
        power = current * current * r;
        totalPower += power;
        break;
      }
      case 'rheostat': {
        const rMax = c.maxResistance ?? 20;
        const pos = Math.min(0.98, Math.max(0.02, c.slider ?? 0.5));
        const r1 = Math.max(0.1, pos * rMax);
        const r2 = Math.max(0.1, (1 - pos) * rMax);
        const i1 = (pV[0] - pV[1]) / r1;
        const i2 = (pV[1] - pV[2]) / r2;
        current = Math.abs(i1) >= Math.abs(i2) ? i1 : i2;
        power = i1 * i1 * r1 + i2 * i2 * r2;
        totalPower += power;
        measuredValue = pV[1];
        break;
      }
      case 'bulb': {
        const r = c.resistance ?? 10;
        const rated = c.ratedCurrent ?? 0.5;
        const maxC = c.maxCurrent ?? 0.85;
        current = vDrop / r;
        power = current * current * r;
        totalPower += power;
        const absI = Math.abs(current);
        burnedOut = absI > maxC;
        if (burnedOut) anyBurnedOut = true;
        brightness = burnedOut ? 0 : Math.min(1.25, absI / rated);
        break;
      }
      case 'switch': {
        const r = c.closed ? 0.01 : 1e8;
        current = vDrop / r;
        break;
      }
      case 'spdt': {
        const pos = c.position ?? 0;
        const targetPin = pos === 0 ? 1 : 2;
        current = (pV[0] - pV[targetPin]) / 0.01;
        break;
      }
      case 'ammeter': {
        const r = c.internalResistance ?? 0.005;
        current = vDrop / r;
        measuredValue = current;
        break;
      }
      case 'voltmeter': {
        current = vDrop / (c.internalResistance ?? 1e7);
        measuredValue = vDrop;
        break;
      }
      case 'capacitor': {
        const cap = c.capacitance ?? 0.002;
        const vPrev = transientState?.capacitorVoltages[c.id] ?? vDrop;
        current = (cap * (vDrop - vPrev)) / Math.max(1e-4, dt);
        measuredValue = vDrop;
        break;
      }
      case 'diode': {
        conducting = diodeOn[c.id];
        current = conducting ? Math.max(0, (vDrop - 0.65) / 1.0) : vDrop / 1e7;
        power = Math.abs(vDrop * current);
        totalPower += power;
        break;
      }
      case 'relay': {
        energized = relayEnergized[c.id];
        const iCoil = (pV[0] - pV[1]) / 30;
        const isClosed = c.normallyClosed ? !energized : energized;
        const iSwitch = (pV[2] - pV[3]) / (isClosed ? 0.05 : 1e8);
        current = Math.abs(iSwitch) > Math.abs(iCoil) ? iSwitch : iCoil;
        power = iCoil * iCoil * 30;
        totalPower += power;
        break;
      }
      case 'nmos':
      case 'pmos': {
        conducting = mosfetOn[c.id];
        energized = conducting;
        const rDs = conducting ? 2.0 : 1e7;
        current = (pV[1] - pV[2]) / rDs;
        power = current * current * rDs;
        totalPower += power;
        break;
      }
      case 'probe_in': {
        measuredValue = pV[0];
        break;
      }
      case 'probe_out': {
        measuredValue = pV[0];
        break;
      }
      case 'gnd':
        break;
    }

    compResults[c.id] = {
      id: c.id,
      pinVoltages: pV,
      voltageDrop: vDrop,
      current,
      power,
      brightness,
      burnedOut,
      overloaded,
      energized,
      conducting,
      measuredValue,
    };
  }

  // Estimate wire currents for animated electron flow visualization
  const wireCurrents: Record<string, number> = {};
  for (const w of wires) {
    const cFrom = compResults[w.fromComp];
    const cTo = compResults[w.toComp];
    // Use the smaller magnitude connected branch current so floating wires have 0 flow
    const iA = cFrom ? cFrom.current : 0;
    const iB = cTo ? cTo.current : 0;
    const mag = Math.min(Math.abs(iA), Math.abs(iB));
    const vA = pinVoltagesMap[`${w.fromComp}:${w.fromPin}`] ?? 0;
    const vB = pinVoltagesMap[`${w.toComp}:${w.toPin}`] ?? 0;
    // Direction sign: prefer component flow polarity
    const sign =
      Math.abs(vA - vB) > 1e-6
        ? Math.sign(vA - vB)
        : Math.abs(iA) >= Math.abs(iB)
          ? Math.sign(iA || 1)
          : Math.sign(iB || 1);
    wireCurrents[w.id] = mag > 1e-4 ? mag * (sign || 1) : 0;
  }

  return {
    nodeVoltages: pinVoltagesMap,
    components: compResults,
    wireCurrents,
    shortCircuit,
    anyBurnedOut,
    totalPower,
    converged,
  };
}

/**
 * Helper to verify a CMOS gate circuit across all probe_in truth table combinations.
 */
export function verifyAnalogTruthTable(
  components: AnalogComponent[],
  wires: CircuitWire[],
  inputLabels: string[],
  expectedOutput: (inputs: Record<string, 0 | 1>) => 0 | 1
): {
  passed: boolean;
  rows: Array<{
    inputs: Record<string, 0 | 1>;
    outputVoltage: number;
    actualBit: 0 | 1 | null;
    expectedBit: 0 | 1;
    passed: boolean;
    staticPowerMw: number;
  }>;
} {
  const combos = 1 << inputLabels.length;
  const rows: Array<{
    inputs: Record<string, 0 | 1>;
    outputVoltage: number;
    actualBit: 0 | 1 | null;
    expectedBit: 0 | 1;
    passed: boolean;
    staticPowerMw: number;
  }> = [];

  let allPassed = true;
  for (let mask = 0; mask < combos; mask++) {
    const inputs: Record<string, 0 | 1> = {};
    inputLabels.forEach((lbl, idx) => {
      inputs[lbl] = ((mask >> (inputLabels.length - 1 - idx)) & 1) as 0 | 1;
    });

    const cloned = components.map((c) => {
      if (c.type === 'probe_in' && c.label && inputs[c.label] !== undefined) {
        return { ...c, voltage: inputs[c.label] === 1 ? 5 : 0 };
      }
      return c;
    });

    const sim = solveAnalogCircuit(cloned, wires);
    const outProbe = cloned.find((c) => c.type === 'probe_out');
    const outV = outProbe ? (sim.components[outProbe.id]?.measuredValue ?? 0) : 0;
    const actualBit: 0 | 1 | null = outV >= 3.5 ? 1 : outV <= 1.2 ? 0 : null;
    const expBit = expectedOutput(inputs);
    const rowPass = actualBit === expBit && !sim.shortCircuit;
    if (!rowPass) allPassed = false;

    rows.push({
      inputs,
      outputVoltage: outV,
      actualBit,
      expectedBit: expBit,
      passed: rowPass,
      staticPowerMw: sim.totalPower * 1000,
    });
  }

  return { passed: allPassed, rows };
}
