import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createTransientState,
  solveAnalogCircuit,
  verifyAnalogTruthTable,
} from './mnaSolver';
import {
  compileCustomIc,
  evaluateDigitalCircuit,
  verifyDigitalTruthTable,
} from './digitalSolver';
import { assembleArc8, runArc8IoTests, runArc8MazeTest } from './arc8Cpu';
import {
  ALL_1000_CAMPAIGN_LEVELS,
  CHAPTERS,
  LEVELS,
  MAZE_LEVEL_GRID,
  getDistrictHandcraftedIds,
  getLevelById,
} from '../data/levels';
import {
  ELECTRIC_DISTRICTS,
  ELECTRIC_KINGDOM_CONCEPTS,
  ELECTRIC_KINGDOM_LEVELS,
} from '../data/electricKingdomCatalog';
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

test('ARC-8 CPU: Bitmasking, Software Multiply, and Fibonacci streams', () => {
  for (const id of ['7-02', '7-03', '7-04', '7-05']) {
    const lvl = LEVELS.find((l) => l.id === id)!;
    assert.ok(lvl, `Level ${id} must exist`);
    const res = runArc8IoTests(lvl.solutionAssembly!, lvl.objective.ioTests!);
    assert.equal(res.passed, true, `Level ${id} solution must pass I/O tests`);
    assert.equal(res.errors.length, 0);
  }
});

test('MNA Engine A: Diode reverse-polarity protection & Relay NC mechanical NOT gate', () => {
  const diodeLvl = LEVELS.find((l) => l.id === '2-10')!;
  const diodePass = verifyLevel({
    level: diodeLvl,
    analogComponents: diodeLvl.solutionAnalog!.components,
    analogWires: diodeLvl.solutionAnalog!.wires,
  });
  assert.equal(diodePass.passed, true);

  const relayNotLvl = LEVELS.find((l) => l.id === '2-14')!;
  const relayPass = verifyLevel({
    level: relayNotLvl,
    analogComponents: relayNotLvl.solutionAnalog!.components,
    analogWires: relayNotLvl.solutionAnalog!.wires,
  });
  assert.equal(relayPass.passed, true);
  assert.equal(relayPass.analogTruthRows?.length, 2);
});

test('Chapter Story Cutscenes: Every chapter storySceneId and grand_finale resolves cleanly', async () => {
  const { CHAPTERS } = await import('../data/levels');
  const { getStoryScene } = await import('../data/story');

  for (const ch of CHAPTERS) {
    assert.ok(ch.storySceneId, `Chapter ${ch.id} should have storySceneId`);
    const scene = getStoryScene(ch.storySceneId);
    assert.ok(scene && scene.lines.length >= 1, `Story ${ch.storySceneId} must have dialogue lines`);
  }
  const finale = getStoryScene('grand_finale');
  assert.ok(finale && finale.lines.length >= 2, 'Grand finale epilogue must exist');
});

test('Wave 2 Analog & Sequential Milestones: Wheatstone Bridge, Diode OR, Rising-Edge, 2-Bit Register', () => {
  const bridge = LEVELS.find((l) => l.id === '2-05')!;
  const bridgePass = verifyLevel({
    level: bridge,
    analogComponents: bridge.solutionAnalog!.components,
    analogWires: bridge.solutionAnalog!.wires,
  });
  assert.equal(bridgePass.passed, true, `2-05 Wheatstone Bridge should balance cleanly: ${bridgePass.summaryEn}`);

  const diodeOr = LEVELS.find((l) => l.id === '2-11')!;
  const diodeOrPass = verifyLevel({
    level: diodeOr,
    analogComponents: diodeOr.solutionAnalog!.components,
    analogWires: diodeOr.solutionAnalog!.wires,
  });
  assert.equal(diodeOrPass.passed, true, `2-11 Diode OR must pass 4 states: ${diodeOrPass.summaryEn}`);
  assert.equal(diodeOrPass.analogTruthRows?.length, 4);

  const edge = LEVELS.find((l) => l.id === '5-04')!;
  const edgePass = verifyLevel({
    level: edge,
    digitalComponents: edge.solutionDigital!.components,
    digitalWires: edge.solutionDigital!.wires,
  });
  assert.equal(edgePass.passed, true, `5-04 Rising Edge must pass: ${edgePass.summaryEn}`);

  const reg2 = LEVELS.find((l) => l.id === '6-03')!;
  const reg2Pass = verifyLevel({
    level: reg2,
    digitalComponents: reg2.solutionDigital!.components,
    digitalWires: reg2.solutionDigital!.wires,
  });
  assert.equal(reg2Pass.passed, true, `6-03 2-Bit Register must pass: ${reg2Pass.summaryEn}`);
});

test('Chapter 8 Advanced ARC-8 Algorithms: Popcount, Division, Euclidean GCD, XOR Cipher', () => {
  for (const id of ['8-01', '8-02', '8-03', '8-04']) {
    const lvl = LEVELS.find((l) => l.id === id)!;
    assert.ok(lvl, `Level ${id} must exist`);
    const res = runArc8IoTests(lvl.solutionAssembly!, lvl.objective.ioTests!);
    assert.equal(res.passed, true, `Level ${id} solution must pass I/O tests`);
    assert.equal(res.errors.length, 0);
  }
});

test('Wave 3 Milestones: KCL, Max Power, Diode AND, 2-Bit Counter, 4-to-1 MUX & Chapter 9 Algorithms', () => {
  for (const id of ['2-04', '2-06', '2-08', '2-12']) {
    const lvl = LEVELS.find((l) => l.id === id)!;
    assert.ok(lvl, `Analog level ${id} must exist`);
    const res = verifyLevel({
      level: lvl,
      analogComponents: lvl.solutionAnalog!.components,
      analogWires: lvl.solutionAnalog!.wires,
    });
    assert.equal(res.passed, true, `Level ${id} solution must pass: ${res.summaryEn}`);
    if (id === '2-12') {
      assert.equal(res.analogTruthRows?.length, 4, '2-12 Diode AND should expose 4 truth rows');
    }
  }

  for (const id of ['5-05', '5-06', '5-11', '6-05', '6-06']) {
    const lvl = LEVELS.find((l) => l.id === id)!;
    assert.ok(lvl, `Digital level ${id} must exist`);
    const res = verifyLevel({
      level: lvl,
      digitalComponents: lvl.solutionDigital!.components,
      digitalWires: lvl.solutionDigital!.wires,
    });
    assert.equal(res.passed, true, `Level ${id} solution must pass: ${res.summaryEn}`);
  }

  for (const id of ['9-01', '9-02', '9-03', '9-04', '9-05']) {
    const lvl = LEVELS.find((l) => l.id === id)!;
    assert.ok(lvl, `Chapter 9 level ${id} must exist`);
    const res = runArc8IoTests(lvl.solutionAssembly!, lvl.objective.ioTests!);
    assert.equal(res.passed, true, `Level ${id} solution must pass I/O tests`);
    assert.equal(res.errors.length, 0);
  }
});

test('Wave 4 Milestones: KVL, RC Discharge, 2-Bit Subtractor, SR Latch, Resettable PC, 2-Bit Accumulator, Log2 & Sqrt', () => {
  for (const id of ['2-03', '2-09']) {
    const lvl = LEVELS.find((l) => l.id === id)!;
    assert.ok(lvl, `Analog level ${id} must exist`);
    const res = verifyLevel({
      level: lvl,
      analogComponents: lvl.solutionAnalog!.components,
      analogWires: lvl.solutionAnalog!.wires,
    });
    assert.equal(res.passed, true, `Level ${id} solution must pass: ${res.summaryEn}`);
  }

  for (const id of ['4-14', '4-15', '5-01', '5-02', '5-03', '5-07', '6-09', '6-10']) {
    const lvl = LEVELS.find((l) => l.id === id)!;
    assert.ok(lvl, `Digital level ${id} must exist`);
    const res = verifyLevel({
      level: lvl,
      digitalComponents: lvl.solutionDigital!.components,
      digitalWires: lvl.solutionDigital!.wires,
    });
    assert.equal(res.passed, true, `Level ${id} solution must pass: ${res.summaryEn}`);
  }

  for (const id of ['7-07', '7-08', '7-09', '7-10', '8-06', '8-07', '8-08', '9-07', '9-08']) {
    const lvl = LEVELS.find((l) => l.id === id)!;
    assert.ok(lvl, `Assembly level ${id} must exist`);
    const res = runArc8IoTests(lvl.solutionAssembly!, lvl.objective.ioTests!);
    assert.equal(res.passed, true, `Level ${id} solution must pass I/O tests`);
    assert.equal(res.errors.length, 0);
  }
});

test('Wave 5 Final Milestones: Overflow, Barrel SHL, Priority IRQ, Master CU, Power-of-Two, Square, RLE & Median-3', () => {
  const wave5Ids = [
    '6-11',
    '6-12',
    '6-13',
    '6-14',
    '7-11',
    '7-12',
    '7-13',
    '7-14',
    '8-09',
    '8-10',
    '9-09',
    '9-10',
    '9-11',
    '9-12',
  ];
  for (const id of wave5Ids) {
    const lvl = getLevelById(id);
    assert.equal(lvl.id, id, `Expected Wave 5 level ${id} to exist`);
    const sol = verifyLevel({
      level: lvl,
      digitalComponents: lvl.solutionDigital?.components,
      digitalWires: lvl.solutionDigital?.wires,
      assemblyCode: lvl.solutionAssembly,
    });
    assert.equal(sol.passed, true, `Wave 5 level ${id} solution should pass: ${sol.summaryEn}`);
  }
});

test('4 Classic CS Masterbooks (Ch. 10–13): CODE, Nand2Tetris, But How Do It Know? & The Pattern on the Stone', () => {
  const bookIds = [
    // Ch. 10: CODE (Charles Petzold)
    '10-01', '10-02', '10-03', '10-04', '10-05', '10-06', '10-07', '10-08',
    // Ch. 11: Nand2Tetris (Elements of Computing Systems)
    '11-01', '11-02', '11-03', '11-04', '11-05', '11-06', '11-07', '11-08',
    // Ch. 12: But How Do It Know? (J. Clark Scott)
    '12-01', '12-02', '12-03', '12-04', '12-05', '12-06', '12-07',
    // Ch. 13: The Pattern on the Stone (W. Daniel Hillis)
    '13-01', '13-02', '13-03', '13-04', '13-05', '13-06', '13-07',
  ];
  assert.equal(bookIds.length, 30, '4 Classic CS Books should contribute 30 playable levels');

  for (const id of bookIds) {
    const lvl = getLevelById(id);
    assert.equal(lvl.id, id, `Book level ${id} must exist`);
    const sol = verifyLevel({
      level: lvl,
      analogComponents: lvl.solutionAnalog?.components,
      analogWires: lvl.solutionAnalog?.wires,
      digitalComponents: lvl.solutionDigital?.components,
      digitalWires: lvl.solutionDigital?.wires,
      assemblyCode: lvl.solutionAssembly,
    });
    assert.equal(sol.passed, true, `Book level ${id} solution MUST pass: ${sol.summaryEn}`);
  }
});

test('Chapter 0 Micro-Physics Origin: All 8 labs from Atoms & Electrons to Maxwell Waves', () => {
  const ch0Ids = ['0-01', '0-02', '0-03', '0-04', '0-05', '0-06', '0-07', '0-08'];
  assert.equal(LEVELS[0].id, '0-01', 'Campaign must begin at 0-01 Atoms & Charge Origin');
  for (const id of ch0Ids) {
    const lvl = getLevelById(id);
    assert.equal(lvl.id, id, `Ch.0 level ${id} must exist`);
    assert.equal(lvl.engine, 'micro', `Ch.0 level ${id} must run on micro engine`);
    const starter = verifyLevel({
      level: lvl,
      microState: lvl.initialMicro,
    });
    assert.equal(starter.passed, false, `Ch.0 level ${id} starter must not pass`);
    const sol = verifyLevel({
      level: lvl,
      microState: lvl.solutionMicro,
    });
    assert.equal(sol.passed, true, `Ch.0 level ${id} solution MUST pass: ${sol.summaryEn}`);
  }
});

test('Chapter 14 Everything About Electricity: All 8 cross-domain labs (EM, HVDC, Rectifier, Isolation, H-Bridge, BLDC, PWM, Microgrid)', () => {
  const ch14Ids = ['14-01', '14-02', '14-03', '14-04', '14-05', '14-06', '14-07', '14-08'];
  for (const id of ch14Ids) {
    const lvl = getLevelById(id);
    assert.equal(lvl.id, id, `Ch.14 level ${id} must exist`);
    const sol = verifyLevel({
      level: lvl,
      analogComponents: lvl.solutionAnalog?.components,
      analogWires: lvl.solutionAnalog?.wires,
      digitalComponents: lvl.solutionDigital?.components,
      digitalWires: lvl.solutionDigital?.wires,
      assemblyCode: lvl.solutionAssembly,
    });
    assert.equal(sol.passed, true, `Ch.14 level ${id} solution MUST pass: ${sol.summaryEn}`);
  }
});

test('All 160 Campaign Levels (Ch. 0–14): Every chapter complete, starter fails, reference solution passes', () => {
  const campaignLevels = LEVELS.filter((l) => l.objective.kind !== 'sandbox');
  assert.equal(campaignLevels.length, 160, 'Should have 160 playable campaign levels across 15 chapters (Ch. 0-14)');

  // Verify every single chapter 0–14 is 100% complete with unique IDs
  const seenIds = new Set<string>();
  for (const l of campaignLevels) {
    assert.equal(seenIds.has(l.id), false, `Duplicate level id: ${l.id}`);
    seenIds.add(l.id);
  }
  for (const ch of CHAPTERS) {
    const chCount = campaignLevels.filter((l) => l.chapterId === ch.id).length;
    assert.equal(chCount, ch.totalGddLevels, `Ch ${ch.id} = ${chCount}/${ch.totalGddLevels}`);
  }

  for (const lvl of campaignLevels) {
    const initialOutcome = verifyLevel({
      level: lvl,
      microState: lvl.initialMicro,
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
      microState: lvl.solutionMicro,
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

test('Electric City 1,000-Stage Matrix: 14 Districts × 15 Concepts × 4 Tiers = 840 parametric + 160 handcrafted = 1,000 stages', () => {
  assert.equal(ELECTRIC_DISTRICTS.length, 14, 'Must have 14 Electric City districts (p00..p13)');
  assert.equal(ELECTRIC_KINGDOM_CONCEPTS.length, 210, 'Must have 14 × 15 = 210 unique electrical concepts');
  assert.equal(ELECTRIC_KINGDOM_LEVELS.length, 840, 'Must have 210 × 4 = 840 parametric stages');
  assert.equal(ALL_1000_CAMPAIGN_LEVELS.length, 1000, 'Total campaign count must equal exactly 1,000 stages');

  // Verify all 1,000 stage IDs are globally unique and O(1) retrievable
  const seen = new Set<string>();
  for (const lvl of ALL_1000_CAMPAIGN_LEVELS) {
    assert.equal(seen.has(lvl.id), false, `Duplicate campaign ID: ${lvl.id}`);
    seen.add(lvl.id);
    assert.equal(getLevelById(lvl.id).id, lvl.id, `getLevelById(${lvl.id}) must resolve`);
  }

  // Verify every handcrafted stage is mapped into exactly one district (sum = 160)
  const districtHandcrafted = ELECTRIC_DISTRICTS.flatMap((d) =>
    getDistrictHandcraftedIds(d.id)
  );
  assert.equal(
    districtHandcrafted.length,
    160,
    'All 160 handcrafted stages must be represented across the 14 districts'
  );

  // Exhaustively verify EVERY SINGLE ONE of the 840 parametric physics stages
  for (const lvl of ELECTRIC_KINGDOM_LEVELS) {
    assert.ok(lvl.parametricSpec, `${lvl.id} missing parametricSpec`);
    assert.ok(lvl.initialParametric, `${lvl.id} missing initialParametric`);
    assert.ok(lvl.solutionParametric, `${lvl.id} missing solutionParametric`);

    const initOut = verifyLevel({
      level: lvl,
      parametricState: lvl.initialParametric,
    });
    assert.equal(
      initOut.passed,
      false,
      `Parametric stage ${lvl.id} (${lvl.title.en}) must NOT pass on initial state! Got: ${initOut.summaryEn}`
    );

    const solOut = verifyLevel({
      level: lvl,
      parametricState: lvl.solutionParametric,
    });
    assert.equal(
      solOut.passed,
      true,
      `Parametric stage ${lvl.id} (${lvl.title.en}) solution MUST pass! Got: ${solOut.summaryEn}`
    );
  }
});

test('Custom IC Compiler & Evaluator: Package XOR circuit into a single Custom DIP Chip and verify reuse', () => {
  const xorLvl = getLevelById('3-09');
  assert.ok(xorLvl.solutionDigital, '3-09 XOR must have solutionDigital');

  const compiled = compileCustomIc({
    name: 'MY_XOR',
    color: '#38bdf8',
    components: xorLvl.solutionDigital.components,
    wires: xorLvl.solutionDigital.wires,
  });
  assert.equal(compiled.ok, true, 'XOR circuit must compile cleanly into a Custom IC');
  if (!compiled.ok) return;

  assert.equal(compiled.ic.name, 'MY_XOR');
  assert.deepEqual(compiled.ic.inputLabels, ['A', 'B']);
  assert.deepEqual(compiled.ic.outputLabels, ['OUT']);
  assert.deepEqual(compiled.ic.truthTable['00'], [0]);
  assert.deepEqual(compiled.ic.truthTable['01'], [1]);
  assert.deepEqual(compiled.ic.truthTable['10'], [1]);
  assert.deepEqual(compiled.ic.truthTable['11'], [0]);
  assert.ok(compiled.ic.gateCost >= 3, 'Gate cost should reflect underlying logic gates');

  // Now instantiate the packaged Custom IC as a single chip inside a brand-new circuit
  const customIcMap = { [compiled.ic.id]: compiled.ic };
  const reusedCheck = verifyDigitalTruthTable(
    [
      { id: 'inA', type: 'in_bit', x: 2, y: 4, label: 'A', value: 0 },
      { id: 'inB', type: 'in_bit', x: 2, y: 8, label: 'B', value: 0 },
      { id: 'chip1', type: 'custom_ic', customIcId: compiled.ic.id, x: 8, y: 6, label: 'MY_XOR' },
      { id: 'outY', type: 'out_bit', x: 14, y: 6, label: 'Y' },
    ],
    [
      { id: 'w1', fromComp: 'inA', fromPin: 0, toComp: 'chip1', toPin: 0 },
      { id: 'w2', fromComp: 'inB', fromPin: 0, toComp: 'chip1', toPin: 1 },
      { id: 'w3', fromComp: 'chip1', fromPin: 2, toComp: 'outY', toPin: 0 },
    ],
    [
      { inputs: { A: 0, B: 0 }, expected: { Y: 0 } },
      { inputs: { A: 0, B: 1 }, expected: { Y: 1 } },
      { inputs: { A: 1, B: 0 }, expected: { Y: 1 } },
      { inputs: { A: 1, B: 1 }, expected: { Y: 0 } },
    ],
    customIcMap
  );
  assert.equal(reusedCheck.passed, true, 'Reused Custom IC chip must pass 4/4 XOR truth table');
  assert.equal(reusedCheck.rows.length, 4);
});

test('Electric City 4-Mode Differentiation: Direct Explore, Fault Diagnosis, Blind Probe & Dual Constraint', () => {
  const modeCounts: Record<string, number> = {
    direct_explore: 0,
    fault_diagnosis: 0,
    blind_probe: 0,
    dual_constraint: 0,
  };
  for (const lvl of ELECTRIC_KINGDOM_LEVELS) {
    const mode = lvl.parametricSpec?.playMode;
    assert.ok(mode && mode in modeCounts, `${lvl.id} must have a valid playMode`);
    modeCounts[mode]++;
  }
  assert.ok(modeCounts.direct_explore >= 200, `Expected >=200 direct_explore, got ${modeCounts.direct_explore}`);
  assert.ok(modeCounts.fault_diagnosis >= 150, `Expected >=150 fault_diagnosis, got ${modeCounts.fault_diagnosis}`);
  assert.ok(modeCounts.blind_probe >= 100, `Expected >=100 blind_probe, got ${modeCounts.blind_probe}`);
  assert.ok(modeCounts.dual_constraint >= 200, `Expected >=200 dual_constraint, got ${modeCounts.dual_constraint}`);

  // Pick a fault_diagnosis stage and confirm exact solution parameters STILL FAIL until faultCleared is true
  const faultLvl = ELECTRIC_KINGDOM_LEVELS.find(
    (l) => l.parametricSpec?.playMode === 'fault_diagnosis'
  )!;
  assert.ok(faultLvl, 'Must find a fault_diagnosis stage');
  assert.equal(faultLvl.initialParametric?.faultCleared, false);
  assert.equal(faultLvl.solutionParametric?.faultCleared, true);

  const blockedByFault = verifyLevel({
    level: faultLvl,
    parametricState: { ...faultLvl.solutionParametric!, faultCleared: false },
  });
  assert.equal(
    blockedByFault.passed,
    false,
    'Fault Diagnosis stage MUST remain blocked even with exact parameters until hardware fault is repaired'
  );

  const repairedPass = verifyLevel({
    level: faultLvl,
    parametricState: { ...faultLvl.solutionParametric!, faultCleared: true },
  });
  assert.equal(repairedPass.passed, true, 'Fault Diagnosis stage MUST pass once fault is cleared');

  // Verify every blind_probe stage specifies a blindControlKey
  const blindStages = ELECTRIC_KINGDOM_LEVELS.filter(
    (l) => l.parametricSpec?.playMode === 'blind_probe'
  );
  for (const b of blindStages) {
    assert.ok(
      b.parametricSpec?.blindControlKey === 'a' ||
        b.parametricSpec?.blindControlKey === 'b' ||
        b.parametricSpec?.blindControlKey === 'c',
      `${b.id} blind_probe stage must define blindControlKey`
    );
  }
});
