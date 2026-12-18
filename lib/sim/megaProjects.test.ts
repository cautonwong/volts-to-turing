import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeMegaBuildCost,
  computeMegaCampaignMastery,
  DATAGRID_SCENARIO_TICKS,
  getMegaProjectById,
  MEGA_CAMPAIGN_ORDER,
  MEGA_PROJECTS,
  RAILWAY_SCENARIO_TICKS,
  REACTOR_SCENARIO_TICKS,
  ROVER_CRATER_WAVES,
  ROVER_GOLD_CODE,
  runDataGridMegaTrial,
  runHospitalMegaTrial,
  runLighthouseMegaTrial,
  runMegaProjectTrial,
  runRailwayMegaTrial,
  runReactorMegaTrial,
  runRoverMegaTrial,
} from './megaProjects';
import { assembleArc8, createArc8State, stepArc8 } from './arc8Cpu';
import {
  FP_FIVE_QUESTIONS,
  FP_HANDBOOK_CARDS,
  FP_WORKSHEET_PRESETS,
  evaluateOnePageWorksheet,
} from '../data/firstPrinciplesHandbook';
import {
  buildMegaFailureAutopsy,
  computeMegaLiveXRay,
  explainArc8Instruction,
} from './megaExplain';
import type { AnalogComponent, CircuitWire, DigitalComponent } from './types';

test('Lighthouse starter board passes Wave 1-2 but fails Wave 3 lightning surge burnout', () => {
  const proj = getMegaProjectById('mega-lighthouse');
  assert.ok(proj.initialAnalog, 'Lighthouse starter circuit must exist');

  const res = runLighthouseMegaTrial(
    proj.initialAnalog.components,
    proj.initialAnalog.wires
  );

  assert.equal(res.passed, false);
  assert.equal(res.stars, 0);
  assert.equal(res.failedAtWave, 3);
  assert.equal(res.waveOutcomes[0].status, 'passed');
  assert.equal(res.waveOutcomes[1].status, 'passed');
  assert.equal(res.waveOutcomes[2].status, 'failed');
  assert.ok(
    res.timeline.some((snap) => snap.burnedOut === true),
    'Starter board must trigger burnout telemetry under 20V surge'
  );
});

test('Lighthouse Gold reference solution passes all 4 waves (16 ticks) with 3 stars and ¥35 cost', () => {
  const proj = getMegaProjectById('mega-lighthouse');
  assert.ok(proj.solutionAnalog, 'Lighthouse solution must exist');

  const cost = computeMegaBuildCost(proj, proj.solutionAnalog.components, []);
  assert.equal(cost, 35);

  const res = runLighthouseMegaTrial(
    proj.solutionAnalog.components,
    proj.solutionAnalog.wires
  );

  assert.equal(res.passed, true);
  assert.equal(res.stars, 3);
  assert.equal(res.buildCost, 35);
  assert.equal(res.timeline.length, 16);
  assert.ok(res.peakTempC < 72, `Expected peakTempC < 72, got ${res.peakTempC}`);
  assert.ok(
    res.waveOutcomes.every((w) => w.status === 'passed'),
    'All 4 storm waves must pass'
  );
  // Wave 4 reverse polarity must have diodeBlocking active
  const wave4Ticks = res.timeline.filter((s) => s.waveIndex === 4);
  assert.equal(wave4Ticks.length, 4);
  assert.ok(wave4Ticks.every((s) => s.diodeBlocking === true));
});

test('Lighthouse without reverse-polarity diode fails Wave 4 (-12V fault)', () => {
  const proj = getMegaProjectById('mega-lighthouse');
  assert.ok(proj.solutionAnalog);

  // Remove diode d_guard and wire bat directly to r_bus
  const comps: AnalogComponent[] = proj.solutionAnalog.components
    .filter((c) => c.id !== 'd_guard')
    .map((c) => ({ ...c }));
  const wires: CircuitWire[] = proj.solutionAnalog.wires
    .filter((w) => w.fromComp !== 'd_guard' && w.toComp !== 'd_guard')
    .map((w) => ({ ...w }));
  wires.push({ id: 'w_direct', fromComp: 'bat', fromPin: 0, toComp: 'r_bus', toPin: 0 });

  const res = runLighthouseMegaTrial(comps, wires);
  assert.equal(res.passed, false);
  assert.equal(res.failedAtWave, 4);
  assert.equal(res.waveOutcomes[0].status, 'passed');
  assert.equal(res.waveOutcomes[1].status, 'passed');
  assert.equal(res.waveOutcomes[2].status, 'passed');
  assert.equal(res.waveOutcomes[3].status, 'failed');
});

test('Lighthouse with oversized 100Ω resistor fails Wave 1/2 blackout (cannot dim out beacons)', () => {
  const proj = getMegaProjectById('mega-lighthouse');
  assert.ok(proj.solutionAnalog);

  const comps: AnalogComponent[] = proj.solutionAnalog.components.map((c) =>
    c.id === 'r_bus' ? { ...c, resistance: 100 } : { ...c }
  );
  const res = runLighthouseMegaTrial(comps, proj.solutionAnalog.wires);
  assert.equal(res.passed, false);
  assert.ok(
    res.failedAtWave === 1 || res.failedAtWave === 2,
    `Expected blackout fail in Wave 1 or 2, got ${res.failedAtWave}`
  );
});

test('Lighthouse keeping heavy dummy heat load disqualifies Gold star (budget/power/temp penalty)', () => {
  const proj = getMegaProjectById('mega-lighthouse');
  assert.ok(proj.solutionAnalog);

  // Add two extra 5Ω dummy resistors across the battery after diode (+¥30 -> ¥65, extra heat & power)
  const comps: AnalogComponent[] = [
    ...proj.solutionAnalog.components.map((c) => ({ ...c })),
    { id: 'r_extra1', type: 'resistor', x: 10, y: 10, resistance: 5, label: 'Dummy1' },
    { id: 'r_extra2', type: 'resistor', x: 13, y: 10, resistance: 5, label: 'Dummy2' },
  ];
  const wires: CircuitWire[] = [
    ...proj.solutionAnalog.wires.map((w) => ({ ...w })),
    { id: 'we1', fromComp: 'd_guard', fromPin: 1, toComp: 'r_extra1', toPin: 0 },
    { id: 'we2', fromComp: 'r_extra1', fromPin: 1, toComp: 'bat', toPin: 1 },
    { id: 'we3', fromComp: 'd_guard', fromPin: 1, toComp: 'r_extra2', toPin: 0 },
    { id: 'we4', fromComp: 'r_extra2', fromPin: 1, toComp: 'bat', toPin: 1 },
  ];

  const res = runLighthouseMegaTrial(comps, wires);
  assert.ok(
    !res.passed || res.stars < 3,
    'Bloated hot dummy circuit must either fail thermal runaway or lose Gold star'
  );
});

test('Railway scenario covers all 8 (W, E, M) truth-table combinations across 16 live ticks', () => {
  assert.equal(RAILWAY_SCENARIO_TICKS.length, 16);
  const seen = new Set(
    RAILWAY_SCENARIO_TICKS.map((t) => `${t.west}${t.east}${t.manual}`)
  );
  assert.equal(seen.size, 8, 'All 8 binary combinations of (W, E, M) must be tested');
});

test('Railway starter board fails Wave 1 with highway gridlock (GO unwired)', () => {
  const proj = getMegaProjectById('mega-railway');
  assert.ok(proj.initialDigital);

  const res = runRailwayMegaTrial(
    proj.initialDigital.components,
    proj.initialDigital.wires
  );

  assert.equal(res.passed, false);
  assert.equal(res.stars, 0);
  assert.equal(res.failedAtWave, 1);
  assert.ok(res.timeline.some((s) => s.gridlockOccurred === true));
});

test('Railway ignoring Manual Override M passes Waves 1-3 and fails Wave 4 safety check', () => {
  const comps: DigitalComponent[] = [
    { id: 'inW', type: 'in_bit', x: 3, y: 3, value: 0, locked: true, label: 'W' },
    { id: 'inE', type: 'in_bit', x: 3, y: 6, value: 0, locked: true, label: 'E' },
    { id: 'inM', type: 'in_bit', x: 3, y: 9, value: 0, locked: true, label: 'M' },
    { id: 'or1', type: 'or', x: 9, y: 4, label: 'OR1' },
    { id: 'inv1', type: 'not', x: 14, y: 8, label: 'NOT' },
    { id: 'outGate', type: 'out_bit', x: 19, y: 4, locked: true, label: 'GATE' },
    { id: 'outGo', type: 'out_bit', x: 19, y: 8, locked: true, label: 'GO' },
  ];
  const wires: CircuitWire[] = [
    { id: 'w1', fromComp: 'inW', fromPin: 0, toComp: 'or1', toPin: 0 },
    { id: 'w2', fromComp: 'inE', fromPin: 0, toComp: 'or1', toPin: 1 },
    { id: 'w3', fromComp: 'or1', fromPin: 2, toComp: 'outGate', toPin: 0 },
    { id: 'w4', fromComp: 'or1', fromPin: 2, toComp: 'inv1', toPin: 0 },
    { id: 'w5', fromComp: 'inv1', fromPin: 1, toComp: 'outGo', toPin: 0 },
  ];

  const res = runRailwayMegaTrial(comps, wires);
  assert.equal(res.passed, false);
  assert.equal(res.failedAtWave, 4);
  assert.equal(res.waveOutcomes[0].status, 'passed');
  assert.equal(res.waveOutcomes[1].status, 'passed');
  assert.equal(res.waveOutcomes[2].status, 'passed');
  assert.equal(res.waveOutcomes[3].status, 'failed');
  assert.ok(res.timeline.some((s) => s.crashOccurred === true));
});

test('Railway Gold 3-gate reference solution passes all 16 ticks with 3 stars and positive car throughput', () => {
  const proj = getMegaProjectById('mega-railway');
  assert.ok(proj.solutionDigital);

  const cost = computeMegaBuildCost(proj, [], proj.solutionDigital.components);
  assert.equal(cost, 3);

  const res = runRailwayMegaTrial(
    proj.solutionDigital.components,
    proj.solutionDigital.wires
  );

  assert.equal(res.passed, true);
  assert.equal(res.stars, 3);
  assert.equal(res.gateCount, 3);
  assert.equal(res.timeline.length, 16);
  assert.ok(res.waveOutcomes.every((w) => w.status === 'passed'));
  const finalSnap = res.timeline[res.timeline.length - 1];
  assert.ok((finalSnap.carsPassed ?? 0) > 0, 'Cars must pass through when clear');
  assert.equal(
    res.timeline.some((s) => s.crashOccurred || s.gridlockOccurred),
    false
  );
});

/* ==================== MEGA-03: HOSPITAL ICU DUAL-POWER BUS ==================== */

test('Hospital starter board passes Wave 1 (12V grid) and flatlines on Wave 2 (0V blackout)', () => {
  const proj = getMegaProjectById('mega-hospital');
  assert.ok(proj.initialAnalog);

  const res = runHospitalMegaTrial(
    proj.initialAnalog.components,
    proj.initialAnalog.wires
  );

  assert.equal(res.passed, false);
  assert.equal(res.stars, 0);
  assert.equal(res.failedAtWave, 2);
  assert.equal(res.waveOutcomes[0].status, 'passed');
  assert.equal(res.waveOutcomes[1].status, 'failed');
});

test('Hospital naive direct parallel (12V wired to 9V without diodes) fails Wave 1 cross-battery backfeed', () => {
  const proj = getMegaProjectById('mega-hospital');
  assert.ok(proj.initialAnalog);

  const wires: CircuitWire[] = [
    ...proj.initialAnalog.wires,
    { id: 'w_bad_par', fromComp: 'bat_bak', fromPin: 0, toComp: 'bat_grid', toPin: 0 },
  ];
  const res = runHospitalMegaTrial(proj.initialAnalog.components, wires);
  assert.equal(res.passed, false);
  assert.equal(res.failedAtWave, 1);
});

test('Hospital missing grid diode D1 fails Wave 2 when 9V backup backfeeds dead 0V grid', () => {
  const proj = getMegaProjectById('mega-hospital');
  assert.ok(proj.solutionAnalog);

  const comps = proj.solutionAnalog.components.filter((c) => c.id !== 'd_grid');
  const wires = proj.solutionAnalog.wires
    .filter((w) => w.fromComp !== 'd_grid' && w.toComp !== 'd_grid')
    .concat([{ id: 'w_nogrid_d', fromComp: 'bat_grid', fromPin: 0, toComp: 'r_bus', toPin: 0 }]);

  const res = runHospitalMegaTrial(comps, wires);
  assert.equal(res.passed, false);
  assert.equal(res.failedAtWave, 2);
});

test('Hospital missing bus resistor r_bus passes Waves 1-2 and burns out ICU monitor on Wave 3 (18V surge)', () => {
  const proj = getMegaProjectById('mega-hospital');
  assert.ok(proj.solutionAnalog);

  const comps = proj.solutionAnalog.components.filter((c) => c.id !== 'r_bus');
  const wires = proj.solutionAnalog.wires
    .filter((w) => w.fromComp !== 'r_bus' && w.toComp !== 'r_bus')
    .concat([
      { id: 'wn1', fromComp: 'd_grid', fromPin: 1, toComp: 'icu_ekg', toPin: 0 },
      { id: 'wn2', fromComp: 'd_grid', fromPin: 1, toComp: 'or_lamp', toPin: 0 },
      { id: 'wn3', fromComp: 'd_bak', fromPin: 1, toComp: 'icu_ekg', toPin: 0 },
      { id: 'wn4', fromComp: 'd_bak', fromPin: 1, toComp: 'or_lamp', toPin: 0 },
    ]);

  const res = runHospitalMegaTrial(comps, wires);
  assert.equal(res.passed, false);
  assert.equal(res.failedAtWave, 3);
  assert.ok(res.timeline.some((s) => s.burnedOut === true));
});

test('Hospital Gold Diode-OR solution (¥55) passes all 4 waves (16 ticks) with 3 stars & 0ms backup failover', () => {
  const proj = getMegaProjectById('mega-hospital');
  assert.ok(proj.solutionAnalog);

  const cost = computeMegaBuildCost(proj, proj.solutionAnalog.components, []);
  assert.equal(cost, 55);

  const res = runHospitalMegaTrial(
    proj.solutionAnalog.components,
    proj.solutionAnalog.wires
  );

  assert.equal(res.passed, true);
  assert.equal(res.stars, 3);
  assert.equal(res.buildCost, 55);
  assert.equal(res.timeline.length, 16);
  assert.ok(res.peakTempC < 74, `Expected peakTempC < 74, got ${res.peakTempC}`);
  assert.ok(res.waveOutcomes.every((w) => w.status === 'passed'));
  const wave2 = res.timeline.filter((s) => s.waveIndex === 2);
  assert.ok(wave2.every((s) => s.activePowerSource === 'backup'));
  const wave4 = res.timeline.filter((s) => s.waveIndex === 4);
  assert.ok(wave4.every((s) => s.diodeBlocking === true));
});

/* ==================== MEGA-04: NUCLEAR REACTOR SEQUENTIAL LATCH ==================== */

test('Reactor starter board fails Wave 1 (SAFE unwired)', () => {
  const proj = getMegaProjectById('mega-reactor');
  assert.ok(proj.initialDigital);
  assert.equal(REACTOR_SCENARIO_TICKS.length, 16);

  const res = runReactorMegaTrial(
    proj.initialDigital.components,
    proj.initialDigital.wires
  );
  assert.equal(res.passed, false);
  assert.equal(res.failedAtWave, 1);
});

test('Reactor naive combinational OVER->ALARM & NOT(OVER)->SAFE fails Wave 2 meltdown (no hardware memory)', () => {
  const comps: DigitalComponent[] = [
    { id: 'inOver', type: 'in_bit', x: 3, y: 4, value: 0, locked: true, label: 'OVER' },
    { id: 'inAck', type: 'in_bit', x: 3, y: 9, value: 0, locked: true, label: 'ACK' },
    { id: 'inv1', type: 'not', x: 11, y: 9, label: 'NOT' },
    { id: 'outAlarm', type: 'out_bit', x: 20, y: 4, locked: true, label: 'ALARM' },
    { id: 'outSafe', type: 'out_bit', x: 20, y: 9, locked: true, label: 'SAFE' },
  ];
  const wires: CircuitWire[] = [
    { id: 'w1', fromComp: 'inOver', fromPin: 0, toComp: 'outAlarm', toPin: 0 },
    { id: 'w2', fromComp: 'inOver', fromPin: 0, toComp: 'inv1', toPin: 0 },
    { id: 'w3', fromComp: 'inv1', fromPin: 1, toComp: 'outSafe', toPin: 0 },
  ];

  const res = runReactorMegaTrial(comps, wires);
  assert.equal(res.passed, false);
  assert.equal(res.failedAtWave, 2);
  assert.equal(res.waveOutcomes[0].status, 'passed');
  assert.equal(res.waveOutcomes[1].status, 'failed');
  assert.ok(res.timeline.some((s) => s.meltdownOccurred === true));
});

test('Reactor reset-dominant latch fails Wave 4 when ACK=1 dangerously silences live OVER=1', () => {
  // Wrong priority: ALARM = NOT(ACK) AND (OVER OR MEM)
  const comps: DigitalComponent[] = [
    { id: 'inOver', type: 'in_bit', x: 3, y: 4, value: 0, locked: true, label: 'OVER' },
    { id: 'inAck', type: 'in_bit', x: 3, y: 9, value: 0, locked: true, label: 'ACK' },
    { id: 'memDelay', type: 'delay', x: 10, y: 2, label: 'MEM' },
    { id: 'or1', type: 'or', x: 9, y: 5, label: 'OR' },
    { id: 'invAck', type: 'not', x: 9, y: 9, label: 'NOT' },
    { id: 'andOut', type: 'and', x: 14, y: 6, label: 'AND' },
    { id: 'invSafe', type: 'not', x: 17, y: 9, label: 'NOT' },
    { id: 'outAlarm', type: 'out_bit', x: 21, y: 4, locked: true, label: 'ALARM' },
    { id: 'outSafe', type: 'out_bit', x: 21, y: 9, locked: true, label: 'SAFE' },
  ];
  const wires: CircuitWire[] = [
    { id: 'w1', fromComp: 'inOver', fromPin: 0, toComp: 'or1', toPin: 0 },
    { id: 'w2', fromComp: 'memDelay', fromPin: 1, toComp: 'or1', toPin: 1 },
    { id: 'w3', fromComp: 'inAck', fromPin: 0, toComp: 'invAck', toPin: 0 },
    { id: 'w4', fromComp: 'or1', fromPin: 2, toComp: 'andOut', toPin: 0 },
    { id: 'w5', fromComp: 'invAck', fromPin: 1, toComp: 'andOut', toPin: 1 },
    { id: 'w6', fromComp: 'andOut', fromPin: 2, toComp: 'memDelay', toPin: 0 },
    { id: 'w7', fromComp: 'andOut', fromPin: 2, toComp: 'outAlarm', toPin: 0 },
    { id: 'w8', fromComp: 'andOut', fromPin: 2, toComp: 'invSafe', toPin: 0 },
    { id: 'w9', fromComp: 'invSafe', fromPin: 1, toComp: 'outSafe', toPin: 0 },
  ];

  const res = runReactorMegaTrial(comps, wires);
  assert.equal(res.passed, false);
  assert.equal(res.failedAtWave, 4);
  assert.equal(res.waveOutcomes[0].status, 'passed');
  assert.equal(res.waveOutcomes[1].status, 'passed');
  assert.equal(res.waveOutcomes[2].status, 'passed');
  assert.equal(res.waveOutcomes[3].status, 'failed');
  assert.ok(res.timeline.some((s) => s.meltdownOccurred === true));
});

test('Reactor Gold 5-element Set-Dominant Latch passes all 16 ticks with 3 stars & zero meltdowns', () => {
  const proj = getMegaProjectById('mega-reactor');
  assert.ok(proj.solutionDigital);

  const cost = computeMegaBuildCost(proj, [], proj.solutionDigital.components);
  assert.equal(cost, 5);

  const res = runReactorMegaTrial(
    proj.solutionDigital.components,
    proj.solutionDigital.wires
  );

  assert.equal(res.passed, true);
  assert.equal(res.stars, 3);
  assert.equal(res.gateCount, 5);
  assert.equal(res.timeline.length, 16);
  assert.ok(res.waveOutcomes.every((w) => w.status === 'passed'));
  assert.equal(
    res.timeline.some((s) => s.meltdownOccurred === true),
    false
  );
});

/* ==================== MEGA-05: CITY MICROGRID 2-BIT ALU ADDER ==================== */

test('DataGrid starter board fails Wave 1 (missing bit-1 & carry)', () => {
  const proj = getMegaProjectById('mega-datagrid');
  assert.ok(proj.initialDigital);
  assert.equal(DATAGRID_SCENARIO_TICKS.length, 16);

  const res = runDataGridMegaTrial(
    proj.initialDigital.components,
    proj.initialDigital.wires
  );
  assert.equal(res.passed, false);
  assert.equal(res.failedAtWave, 1);
});

test('DataGrid naive MSB-only carry (AND(A1,B1)->TRIP) passes Waves 1-2 and fails Wave 3 ripple-carry 3+1=4MW overload', () => {
  const proj = getMegaProjectById('mega-datagrid');
  assert.ok(proj.solutionDigital);

  // Replace OR(G1, G2) with direct G1 (A1 & B1) so ripple carry G2 is lost!
  const comps = proj.solutionDigital.components.filter((c) => c.id !== 'orCarry');
  const wires = proj.solutionDigital.wires
    .filter((w) => w.fromComp !== 'orCarry' && w.toComp !== 'orCarry')
    .concat([{ id: 'w_naive_trip', fromComp: 'ha1', fromPin: 3, toComp: 'outTrip', toPin: 0 }]);

  const res = runDataGridMegaTrial(comps, wires);
  assert.equal(res.passed, false);
  assert.equal(res.failedAtWave, 3);
  assert.equal(res.waveOutcomes[0].status, 'passed');
  assert.equal(res.waveOutcomes[1].status, 'passed');
  assert.equal(res.waveOutcomes[2].status, 'failed');
  assert.ok(res.timeline.some((s) => s.gridOverloadFault === true));
});

test('DataGrid Gold 4-element 2-bit Ripple-Carry Adder passes all 16 ticks with 3 stars', () => {
  const proj = getMegaProjectById('mega-datagrid');
  assert.ok(proj.solutionDigital);

  const cost = computeMegaBuildCost(proj, [], proj.solutionDigital.components);
  assert.equal(cost, 4);

  const res = runDataGridMegaTrial(
    proj.solutionDigital.components,
    proj.solutionDigital.wires
  );
  assert.equal(res.passed, true);
  assert.equal(res.stars, 3);
  assert.equal(res.gateCount, 4);
  assert.equal(res.timeline.length, 16);
  assert.ok(res.waveOutcomes.every((w) => w.status === 'passed'));
});

/* ==================== MEGA-06: MARS ROVER ARC-8 CPU CAPSTONE ==================== */

test('Mars Rover invalid syntax fails cleanly on Wave 1 with line error', () => {
  const res = runRoverMegaTrial('INVALID_OP 123');
  assert.equal(res.passed, false);
  assert.equal(res.failedAtWave, 1);
  assert.ok(res.failReasonEn?.includes('line 1'));
});

test('Mars Rover starter straight-only firmware passes Wave 1 and fails Wave 2 cliff', () => {
  const proj = getMegaProjectById('mega-rover');
  assert.ok(proj.initialCpuCode);
  assert.equal(ROVER_CRATER_WAVES.length, 4);

  const res = runRoverMegaTrial(proj.initialCpuCode);
  assert.equal(res.passed, false);
  assert.equal(res.failedAtWave, 2);
  assert.equal(res.waveOutcomes[0].status, 'passed');
  assert.equal(res.waveOutcomes[1].status, 'failed');
});

test('Mars Rover naive left-turn-only firmware passes Waves 1-2 and stalls in Wave 3 S-Bend', () => {
  const naiveLeft = `
loop:
  MOV IN, R1
  IMM 1
  MOV R0, R2
  SUB
  JEQ turn_left
  IMM 1
  MOV R0, OUT
  JMP loop
turn_left:
  IMM 0
  MOV R0, OUT
  JMP loop
`;
  const res = runRoverMegaTrial(naiveLeft);
  assert.equal(res.passed, false);
  assert.equal(res.failedAtWave, 3);
  assert.equal(res.waveOutcomes[0].status, 'passed');
  assert.equal(res.waveOutcomes[1].status, 'passed');
  assert.equal(res.waveOutcomes[2].status, 'failed');
});

test('Mars Rover Gold 16-instruction Right-Hand Rule kernel clears all 4 craters with 3 stars', () => {
  const proj = getMegaProjectById('mega-rover');
  assert.ok(proj.solutionCpuCode);

  const cost = computeMegaBuildCost(proj, [], [], proj.solutionCpuCode);
  assert.equal(cost, 16);

  const res = runRoverMegaTrial(proj.solutionCpuCode);
  assert.equal(res.passed, true);
  assert.equal(res.stars, 3);
  assert.equal(res.gateCount, 16);
  assert.ok(res.waveOutcomes.every((w) => w.status === 'passed'));
  assert.ok(res.timeline.some((s) => s.waveIndex === 4 && s.roverReachedExit === true));
});

test('Complete 6-Chapter Volts-to-Turing Campaign Contract (18★ max)', () => {
  assert.equal(MEGA_PROJECTS.length, 6);
  for (const proj of MEGA_PROJECTS) {
    assert.equal(proj.waves.length, 4, `${proj.id} must have 4 waves`);
    assert.equal(proj.hints.length, 3, `${proj.id} must have 3-tier hints`);
    assert.equal(proj.feynmanQuestion.options.length, 3, `${proj.id} must have 3 Feynman options`);
    assert.ok(proj.feynmanQuestion.options.some((o) => o.kind === 'truth'));

    const starterRes = runMegaProjectTrial(
      proj.id,
      proj.initialAnalog?.components ?? [],
      proj.initialAnalog?.wires ?? [],
      proj.initialDigital?.components ?? [],
      proj.initialDigital?.wires ?? [],
      proj.initialCpuCode
    );
    assert.equal(starterRes.passed, false, `${proj.id} starter must fail`);

    const goldRes = runMegaProjectTrial(
      proj.id,
      proj.solutionAnalog?.components ?? [],
      proj.solutionAnalog?.wires ?? [],
      proj.solutionDigital?.components ?? [],
      proj.solutionDigital?.wires ?? [],
      proj.solutionCpuCode
    );
    assert.equal(goldRes.passed, true, `${proj.id} Gold solution must pass`);
    assert.equal(goldRes.stars, 3, `${proj.id} Gold solution must earn 3 stars`);
  }
});

test('computeMegaCampaignMastery calculates rank ladder, graduation, and perfection accurately', () => {
  const empty = computeMegaCampaignMastery({});
  assert.equal(empty.totalStars, 0);
  assert.equal(empty.maxStars, 18);
  assert.equal(empty.completedCount, 0);
  assert.equal(empty.rankTier, 1);
  assert.equal(empty.isGraduated, false);
  assert.equal(empty.isPerfect, false);

  const mid = computeMegaCampaignMastery({
    'mega-lighthouse': { completed: true, bestStars: 3, bestCost: 35, feynmanPassed: true },
    'mega-railway': { completed: true, bestStars: 3, bestCost: 3, feynmanPassed: true },
    'mega-hospital': { completed: true, bestStars: 2, bestCost: 65, feynmanPassed: false },
  });
  assert.equal(mid.totalStars, 8);
  assert.equal(mid.completedCount, 3);
  assert.equal(mid.feynmanCount, 2);
  assert.equal(mid.goldCount, 2);
  assert.equal(mid.rankTier, 3);
  assert.equal(mid.isGraduated, false);

  const fullGoldNoFeynman = Object.fromEntries(
    MEGA_CAMPAIGN_ORDER.map((id) => [
      id,
      { completed: true, bestStars: 3 as const, bestCost: 10, feynmanPassed: false },
    ])
  );
  const grand = computeMegaCampaignMastery(fullGoldNoFeynman);
  assert.equal(grand.totalStars, 18);
  assert.equal(grand.completedCount, 6);
  assert.equal(grand.rankTier, 5);
  assert.equal(grand.isGraduated, true);
  assert.equal(grand.isPerfect, false);

  const perfectRecords = Object.fromEntries(
    MEGA_CAMPAIGN_ORDER.map((id) => [
      id,
      { completed: true, bestStars: 3 as const, bestCost: 10, feynmanPassed: true },
    ])
  );
  const perfect = computeMegaCampaignMastery(perfectRecords);
  assert.equal(perfect.totalStars, 18);
  assert.equal(perfect.feynmanCount, 6);
  assert.equal(perfect.isGraduated, true);
  assert.equal(perfect.isPerfect, true);
});

test('Mars Rover single-step ARC-8 debugger advances PC/ticks cleanly on Wave 4 Dead-End Abyss', () => {
  const { instructions, errors } = assembleArc8(ROVER_GOLD_CODE);
  assert.equal(errors.length, 0);
  const crater4 = ROVER_CRATER_WAVES[3];
  let st = createArc8State([], {
    grid: crater4.grid,
    startX: crater4.startX,
    startY: crater4.startY,
    startDir: crater4.startDir,
  });

  // Step 6 instructions and verify deterministic progression
  for (let i = 0; i < 6; i++) {
    st = stepArc8(st, instructions);
  }
  assert.equal(st.ticks, 6);
  assert.ok(st.pc > 0, 'Program counter must advance on single-step');

  // Continue single-stepping to completion within wave budget
  while (!st.halted && st.ticks < crater4.maxTicks) {
    st = stepArc8(st, instructions);
  }
  assert.equal(st.maze?.reachedExit, true, 'Single-stepping Gold kernel must solve Wave 4');
});

test('First Principles 9-Card Handbook maps cleanly to all 6 Mega-Projects and evaluates One-Page Worksheet', () => {
  assert.equal(FP_HANDBOOK_CARDS.length, 9);
  assert.equal(FP_FIVE_QUESTIONS.length, 5);
  assert.ok(FP_WORKSHEET_PRESETS.length >= 3);

  const validMegaIds = new Set(MEGA_PROJECTS.map((p) => p.id));
  for (const card of FP_HANDBOOK_CARDS) {
    assert.ok(
      card.imagePath.startsWith('/assets/aistudio/image_'),
      `Card ${card.index} must reference bundled local asset`
    );
    assert.ok(
      validMegaIds.has(card.engineeringLink.megaId),
      `Card ${card.index} must link to a valid Mega-Project`
    );
  }

  const preset = FP_WORKSHEET_PRESETS[0];
  // 1. Fresh worksheet: assumptions still intact
  const initialAudit = evaluateOnePageWorksheet(preset.beliefs, {});
  assert.equal(initialAudit.isCleanFoundation, false);
  assert.equal(initialAudit.struckUnverifiedCount, 0);

  // 2. Mistakenly striking a verified fact triggers Chesterton's Fence alert
  const wrongStrike = preset.beliefs.map((b) =>
    b.isVerifiedFact ? { ...b, struckOut: true } : { ...b, struckOut: true }
  );
  const fenceAudit = evaluateOnePageWorksheet(wrongStrike, {});
  assert.ok(fenceAudit.mistakenlyStruckFacts > 0);
  assert.equal(fenceAudit.isCleanFoundation, false);

  // 3. Striking only unverified assumptions + answering all 5 questions yields 100% readiness
  const cleanBeliefs = preset.beliefs.map((b) => ({
    ...b,
    struckOut: !b.isVerifiedFact,
  }));
  const allQs = Object.fromEntries(FP_FIVE_QUESTIONS.map((q) => [q.id, true]));
  const perfectAudit = evaluateOnePageWorksheet(cleanBeliefs, allQs);
  assert.equal(perfectAudit.isCleanFoundation, true);
  assert.equal(perfectAudit.readinessScore, 100);
  assert.equal(perfectAudit.answeredQuestions, 5);
});

test('explainArc8Instruction and computeMegaLiveXRay provide accurate live physics & CPU semantics', () => {
  const { instructions } = assembleArc8(ROVER_GOLD_CODE);
  const movIn = instructions.find((i) => i.raw.toUpperCase() === 'MOV IN, R1');
  assert.ok(movIn);
  const decoded = explainArc8Instruction(movIn);
  assert.ok(decoded.zh.includes('激光雷达'));
  assert.ok(decoded.en.includes('radar'));

  const lh = getMegaProjectById('mega-lighthouse');
  const lhFail = runLighthouseMegaTrial(
    lh.initialAnalog!.components,
    lh.initialAnalog!.wires
  );
  const lhFailSnap = lhFail.timeline[lhFail.timeline.length - 1];
  const lhXRay = computeMegaLiveXRay({
    projectId: 'mega-lighthouse',
    snapshot: lhFailSnap,
  });
  assert.equal(lhXRay.status, 'danger');
  assert.ok(lhXRay.explanation.zh.includes('欧姆定律'));

  const hosp = getMegaProjectById('mega-hospital');
  const badParWires: CircuitWire[] = [
    ...hosp.initialAnalog!.wires,
    { id: 'w_bp', fromComp: 'bat_bak', fromPin: 0, toComp: 'bat_grid', toPin: 0 },
  ];
  const hospFail = runHospitalMegaTrial(hosp.initialAnalog!.components, badParWires);
  const hospXRay = computeMegaLiveXRay({
    projectId: 'mega-hospital',
    snapshot: hospFail.timeline[hospFail.timeline.length - 1],
  });
  assert.equal(hospXRay.status, 'danger');
  assert.ok(hospXRay.explanation.zh.includes('倒灌'));

  const hospBlackout = runHospitalMegaTrial(
    hosp.initialAnalog!.components,
    hosp.initialAnalog!.wires
  );
  const hospBlackoutXRay = computeMegaLiveXRay({
    projectId: 'mega-hospital',
    snapshot: hospBlackout.timeline[hospBlackout.timeline.length - 1],
  });
  assert.equal(hospBlackoutXRay.status, 'danger');
  assert.ok(hospBlackoutXRay.explanation.zh.includes('断电'));

  const roverXRay = computeMegaLiveXRay({
    projectId: 'mega-rover',
    snapshot: null,
    idleRover: {
      waveIndex: 4,
      grid: ROVER_CRATER_WAVES[3].grid,
      x: ROVER_CRATER_WAVES[3].startX,
      y: ROVER_CRATER_WAVES[3].startY,
      dir: ROVER_CRATER_WAVES[3].startDir,
      regs: { R0: 2, R1: 0, R2: 0, R3: 0, R4: 0, R5: 0 },
      pc: movIn.address,
      ticks: 2,
    },
    cpuInstructions: instructions,
  });
  assert.equal(roverXRay.status, 'safe');
  assert.ok(roverXRay.explanation.zh.includes('MOV IN, R1'));
});

test('buildMegaFailureAutopsy returns structured Symptom, Root Cause & Fix for every Mega-Project starter failure', () => {
  for (const proj of MEGA_PROJECTS) {
    const failSummary = runMegaProjectTrial(
      proj.id,
      proj.initialAnalog?.components ?? [],
      proj.initialAnalog?.wires ?? [],
      proj.initialDigital?.components ?? [],
      proj.initialDigital?.wires ?? [],
      proj.initialCpuCode
    );
    const autopsy = buildMegaFailureAutopsy(proj.id, failSummary);
    assert.ok(autopsy, `${proj.id} starter failure must produce an autopsy`);
    assert.equal(autopsy.waveIndex, failSummary.failedAtWave);
    assert.ok(autopsy.symptom.zh.length > 5);
    assert.ok(autopsy.rootCause.zh.length > 10);
    assert.ok(autopsy.firstPrinciplesFix.zh.length > 10);

    const goldSummary = runMegaProjectTrial(
      proj.id,
      proj.solutionAnalog?.components ?? [],
      proj.solutionAnalog?.wires ?? [],
      proj.solutionDigital?.components ?? [],
      proj.solutionDigital?.wires ?? [],
      proj.solutionCpuCode
    );
    assert.equal(
      buildMegaFailureAutopsy(proj.id, goldSummary),
      null,
      `${proj.id} passing trial must not produce failure autopsy`
    );
  }
});



