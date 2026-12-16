import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createTransientState,
  solveAnalogCircuit,
  verifyAnalogTruthTable,
} from './mnaSolver';
import { evaluateDigitalCircuit } from './digitalSolver';
import { assembleArc8, runArc8IoTests, runArc8MazeTest } from './arc8Cpu';
import { LEVELS, MAZE_LEVEL_GRID } from '../data/levels';
import { verifyLevel } from './levelChecker';

test('MNA Engine A: Ohm’s Law exact current and power calculation', () => {
  const res = solveAnalogCircuit(
    [
      { id: 'bat', type: 'battery', x: 0, y: 0, voltage: 12, internalResistance: 0 },
      { id: 'r1', type: 'resistor', x: 4, y: 0, resistance: 10 },
      { id: 'bulb', type: 'bulb', x: 8, y: 0, resistance: 14, ratedCurrent: 0.5, maxCurrent: 0.9 },
    ],
    [
      { id: 'w1', fromComp: 'bat', fromPin: 0, toComp: 'r1', toPin: 0 },
      { id: 'w2', fromComp: 'r1', fromPin: 1, toComp: 'bulb', toPin: 0 },
      { id: 'w3', fromComp: 'bulb', fromPin: 1, toComp: 'bat', toPin: 1 },
    ]
  );

  assert.equal(res.converged, true);
  assert.equal(res.shortCircuit, false);
  // I = 12V / (10 + 14)Ω = 0.50A
  assert.ok(Math.abs(res.components.bulb.current - 0.5) < 1e-4);
  // P = 0.5^2 * 14 = 3.5W
  assert.ok(Math.abs(res.components.bulb.power - 3.5) < 1e-4);
  assert.equal(res.components.bulb.burnedOut, false);
});

test('MNA Engine A: Short circuit & bulb burnout detection', () => {
  const shortRes = solveAnalogCircuit(
    [{ id: 'bat', type: 'battery', x: 0, y: 0, voltage: 6, internalResistance: 0.2 }],
    [{ id: 'ws', fromComp: 'bat', fromPin: 0, toComp: 'bat', toPin: 1 }]
  );
  assert.equal(shortRes.shortCircuit, true);
  assert.equal(shortRes.components.bat.overloaded, true);

  const burnRes = solveAnalogCircuit(
    [
      { id: 'bat', type: 'battery', x: 0, y: 0, voltage: 12, internalResistance: 0 },
      { id: 'bulb', type: 'bulb', x: 4, y: 0, resistance: 10, ratedCurrent: 0.5, maxCurrent: 0.8 },
    ],
    [
      { id: 'w1', fromComp: 'bat', fromPin: 0, toComp: 'bulb', toPin: 0 },
      { id: 'w2', fromComp: 'bulb', fromPin: 1, toComp: 'bat', toPin: 1 },
    ]
  );
  // 12V / 10Ω = 1.2A > 0.8A
  assert.equal(burnRes.anyBurnedOut, true);
  assert.equal(burnRes.components.bulb.burnedOut, true);
});

test('MNA Engine A: RC Capacitor Backward Euler charging curve', () => {
  const lvl = LEVELS.find((l) => l.id === '2-07')!;
  const tState = createTransientState();
  const voltages: number[] = [];
  for (let i = 0; i < 20; i++) {
    const s = solveAnalogCircuit(
      lvl.solutionAnalog!.components,
      lvl.solutionAnalog!.wires,
      tState,
      0.05
    );
    voltages.push(s.components.out1.measuredValue ?? 0);
  }
  assert.ok(voltages[0] < 1.0, `Initial voltage should be low, got ${voltages[0]}`);
  assert.ok(voltages[19] > 4.0, `Charged voltage should exceed 4V, got ${voltages[19]}`);
  assert.ok(voltages[10] > voltages[2], 'Charging curve must monotonically rise');
});

test('MNA Engine A: 4-MOSFET CMOS NAND gate passes all 4 voltage states with near-zero static power', () => {
  const boss = LEVELS.find((l) => l.id === '2-16')!;
  const res = verifyAnalogTruthTable(
    boss.solutionAnalog!.components,
    boss.solutionAnalog!.wires,
    ['A', 'B'],
    (inp) => (inp.A === 1 && inp.B === 1 ? 0 : 1)
  );
  assert.equal(res.passed, true);
  assert.equal(res.rows.length, 4);
  for (const row of res.rows) {
    assert.equal(row.passed, true);
    assert.ok(row.staticPowerMw < 1, `Static power should be ~0mW, got ${row.staticPowerMw}`);
  }
});

test('Digital Engine B: Detects combinational zero-delay circular dependency', () => {
  const res = evaluateDigitalCircuit(
    [{ id: 'g1', type: 'not', x: 0, y: 0 }],
    [{ id: 'w1', fromComp: 'g1', fromPin: 1, toComp: 'g1', toPin: 0 }]
  );
  assert.equal(res.hasCycle, true);
});

test('ARC-8 CPU: Assembler & Maze Right-Hand Rule reaches exit autonomously', () => {
  const mazeLvl = LEVELS.find((l) => l.id === '7-06')!;
  const assembled = assembleArc8(mazeLvl.solutionAssembly!);
  assert.equal(assembled.errors.length, 0);
  const run = runArc8MazeTest(mazeLvl.solutionAssembly!, {
    grid: MAZE_LEVEL_GRID,
    startX: 1,
    startY: 1,
    startDir: 1,
  });
  assert.equal(run.passed, true);
  assert.equal(run.finalState.maze?.reachedExit, true);
});

test('ARC-8 CPU: Bitmasking I/O test stream', () => {
  const maskLvl = LEVELS.find((l) => l.id === '7-03')!;
  const res = runArc8IoTests(maskLvl.solutionAssembly!, maskLvl.objective.ioTests!);
  assert.equal(res.passed, true);
  assert.equal(res.errors.length, 0);
});

test('All Campaign Levels: Initial state fails (real puzzle) and Reference Solution passes', () => {
  const campaignLevels = LEVELS.filter((l) => l.objective.kind !== 'sandbox');
  assert.ok(campaignLevels.length >= 13, 'Should have at least 13 playable campaign levels');

  for (const lvl of campaignLevels) {
    const initialOutcome = verifyLevel({
      level: lvl,
      analogComponents: lvl.initialAnalog?.components,
      analogWires: lvl.initialAnalog?.wires,
      digitalComponents: lvl.initialDigital?.components,
      digitalWires: lvl.initialDigital?.wires,
      assemblyCode: lvl.starterAssembly,
    });
    assert.equal(
      initialOutcome.passed,
      false,
      `Level ${lvl.code} (${lvl.id}) should NOT pass on starter state`
    );

    const solutionOutcome = verifyLevel({
      level: lvl,
      analogComponents: lvl.solutionAnalog?.components,
      analogWires: lvl.solutionAnalog?.wires,
      digitalComponents: lvl.solutionDigital?.components,
      digitalWires: lvl.solutionDigital?.wires,
      assemblyCode: lvl.solutionAssembly,
    });
    assert.equal(
      solutionOutcome.passed,
      true,
      `Level ${lvl.code} (${lvl.id}) solution MUST pass! Got: ${solutionOutcome.summaryEn}`
    );
  }
});
