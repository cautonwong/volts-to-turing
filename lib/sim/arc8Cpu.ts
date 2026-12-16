import {
  Arc8AluOp,
  Arc8Instruction,
  Arc8RegName,
  Arc8State,
  MazeState,
} from './types';

const ALU_OPCODES: Record<Arc8AluOp, number> = {
  OR: 0,
  NAND: 1,
  NOR: 2,
  AND: 3,
  ADD: 4,
  SUB: 5,
  XOR: 6,
  SHL: 7,
};

const REG_CODES: Record<Arc8RegName, number> = {
  R0: 0,
  R1: 1,
  R2: 2,
  R3: 3,
  R4: 4,
  R5: 5,
  IN: 6,
  OUT: 6,
};

const COND_CODES: Record<
  'JMP' | 'JEQ' | 'JNE' | 'JLT' | 'JLE' | 'JGT' | 'JGE',
  number
> = {
  JMP: 7,
  JEQ: 1,
  JNE: 6,
  JLT: 2,
  JLE: 3,
  JGT: 4,
  JGE: 5,
};

export interface AssembleResult {
  instructions: Arc8Instruction[];
  labels: Record<string, number>;
  errors: Array<{ line: number; message: string }>;
}

/**
 * ARC-8 Assembler
 * Supports:
 * - Labels: `loop:`
 * - Comments: `; comment` or `# comment`
 * - Immediate: `IMM 5` or `IMM loop`
 * - ALU: `ADD`, `SUB`, `AND`, `OR`, `NAND`, `NOR`, `XOR`, `SHL` (operates on R1, R2 -> R3)
 * - Copy: `MOV IN, R1` / `MOV R3, OUT`
 * - Conditional Jumps: `JMP`, `JEQ`, `JNE`, `JLT`, `JLE`, `JGT`, `JGE` (optionally with label: `JMP loop` emits IMM loop + JMP)
 */
export function assembleArc8(source: string): AssembleResult {
  const lines = source.split('\n');
  const labels: Record<string, number> = {};
  const errors: Array<{ line: number; message: string }> = [];

  interface ParsedStmt {
    line: number;
    raw: string;
    tokens: string[];
  }
  const stmts: ParsedStmt[] = [];

  // Pass 1: strip comments, collect labels and instruction count
  let addr = 0;
  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i];
    const noComment = rawLine.split(';')[0].split('#')[0].trim();
    if (!noComment) continue;

    // Check for label
    if (noComment.endsWith(':')) {
      const labelName = noComment.slice(0, -1).trim();
      if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(labelName)) {
        errors.push({ line: i + 1, message: `Invalid label "${labelName}"` });
      } else {
        labels[labelName] = addr;
      }
      continue;
    }

    const tokens = noComment
      .replace(/,/g, ' ')
      .split(/\s+/)
      .filter(Boolean);
    const op = tokens[0].toUpperCase();

    // Sugar: `JMP label` expands to 2 instructions (IMM label + JMP)
    if (op in COND_CODES && tokens.length === 2) {
      stmts.push({ line: i + 1, raw: noComment, tokens: ['IMM', tokens[1]] });
      addr++;
      stmts.push({ line: i + 1, raw: noComment, tokens: [op] });
      addr++;
    } else {
      stmts.push({ line: i + 1, raw: noComment, tokens });
      addr++;
    }
  }

  // Pass 2: emit 8-bit machine instructions
  const instructions: Arc8Instruction[] = [];
  for (let idx = 0; idx < stmts.length; idx++) {
    const { line, raw, tokens } = stmts[idx];
    const op = tokens[0].toUpperCase();

    if (op === 'IMM') {
      if (tokens.length !== 2) {
        errors.push({ line, message: 'IMM requires 1 operand (number 0-63 or label)' });
        continue;
      }
      const arg = tokens[1];
      let val: number;
      if (arg in labels) {
        val = labels[arg];
      } else if (/^0x[0-9a-fA-F]+$/.test(arg)) {
        val = parseInt(arg, 16);
      } else if (/^-?\d+$/.test(arg)) {
        val = parseInt(arg, 10);
      } else {
        errors.push({ line, message: `Unknown label or number "${arg}"` });
        continue;
      }
      const masked = val & 0x3f;
      instructions.push({
        address: instructions.length,
        line,
        raw,
        opcode: masked, // 00xxxxxx
        kind: 'IMM',
        imm: masked,
        targetLabel: arg in labels ? arg : undefined,
      });
    } else if (op in ALU_OPCODES) {
      const aluOp = op as Arc8AluOp;
      instructions.push({
        address: instructions.length,
        line,
        raw,
        opcode: 0x40 | ALU_OPCODES[aluOp], // 01000xxx
        kind: 'ALU',
        aluOp,
      });
    } else if (op === 'MOV') {
      if (tokens.length !== 3) {
        errors.push({ line, message: 'MOV requires 2 operands: MOV SRC, DST' });
        continue;
      }
      const src = tokens[1].toUpperCase() as Arc8RegName;
      const dst = tokens[2].toUpperCase() as Arc8RegName;
      if (!(src in REG_CODES) || src === 'OUT') {
        errors.push({ line, message: `Invalid source register "${tokens[1]}"` });
        continue;
      }
      if (!(dst in REG_CODES) || dst === 'IN') {
        errors.push({ line, message: `Invalid destination register "${tokens[2]}"` });
        continue;
      }
      const opcode = 0x80 | (REG_CODES[src] << 3) | REG_CODES[dst]; // 10sssddd
      instructions.push({
        address: instructions.length,
        line,
        raw,
        opcode,
        kind: 'MOV',
        src,
        dst,
      });
    } else if (op in COND_CODES) {
      const cond = op as keyof typeof COND_CODES;
      instructions.push({
        address: instructions.length,
        line,
        raw,
        opcode: 0xc0 | COND_CODES[cond], // 11000ccc
        kind: 'JMP',
        cond,
      });
    } else {
      errors.push({ line, message: `Unknown instruction "${tokens[0]}"` });
    }
  }

  return { instructions, labels, errors };
}

export function createArc8State(
  inputQueue: number[] = [],
  mazePreset?: {
    grid: number[][];
    startX: number;
    startY: number;
    startDir: 0 | 1 | 2 | 3;
  }
): Arc8State {
  const maze: MazeState | undefined = mazePreset
    ? {
        width: mazePreset.grid[0].length,
        height: mazePreset.grid.length,
        grid: mazePreset.grid.map((r) => [...r]),
        x: mazePreset.startX,
        y: mazePreset.startY,
        dir: mazePreset.startDir,
        reachedExit: false,
        steps: 0,
        trail: [{ x: mazePreset.startX, y: mazePreset.startY }],
      }
    : undefined;

  return {
    regs: { R0: 0, R1: 0, R2: 0, R3: 0, R4: 0, R5: 0 },
    pc: 0,
    ticks: 0,
    halted: false,
    inputQueue: [...inputQueue],
    inputIndex: 0,
    outputs: [],
    lastExecutedLine: null,
    maze,
  };
}

const DIR_DX = [0, 1, 0, -1];
const DIR_DY = [-1, 0, 1, 0];

function senseMazeFront(maze: MazeState): number {
  const nx = maze.x + DIR_DX[maze.dir];
  const ny = maze.y + DIR_DY[maze.dir];
  if (ny < 0 || ny >= maze.height || nx < 0 || nx >= maze.width) return 1; // wall
  return maze.grid[ny][nx]; // 0 = open, 1 = wall, 2 = exit
}

function applyMazeAction(maze: MazeState, cmd: number): MazeState {
  const next: MazeState = {
    ...maze,
    trail: [...maze.trail],
  };
  // Maze robot protocol (clean & intuitive):
  // 0 = Turn Left, 1 = Move Forward, 2 = Turn Right
  if (cmd === 0) {
    next.dir = ((next.dir + 3) % 4) as 0 | 1 | 2 | 3;
    next.steps++;
  } else if (cmd === 2) {
    next.dir = ((next.dir + 1) % 4) as 0 | 1 | 2 | 3;
    next.steps++;
  } else if (cmd === 1) {
    const nx = next.x + DIR_DX[next.dir];
    const ny = next.y + DIR_DY[next.dir];
    if (
      ny >= 0 &&
      ny < next.height &&
      nx >= 0 &&
      nx < next.width &&
      next.grid[ny][nx] !== 1
    ) {
      next.x = nx;
      next.y = ny;
      next.trail.push({ x: nx, y: ny });
      if (next.grid[ny][nx] === 2) {
        next.reachedExit = true;
      }
    }
    next.steps++;
  }
  return next;
}

export function stepArc8(
  state: Arc8State,
  instructions: Arc8Instruction[]
): Arc8State {
  if (state.halted || state.pc < 0 || state.pc >= instructions.length) {
    return { ...state, halted: true };
  }

  const inst = instructions[state.pc];
  const regs = { ...state.regs };
  let pc = state.pc + 1;
  let inputIndex = state.inputIndex;
  const outputs = [...state.outputs];
  let maze = state.maze;
  let halted = false;

  if (inst.kind === 'IMM') {
    regs.R0 = (inst.imm ?? 0) & 0xff;
  } else if (inst.kind === 'ALU') {
    const a = regs.R1 & 0xff;
    const b = regs.R2 & 0xff;
    let res = 0;
    switch (inst.aluOp) {
      case 'OR':
        res = (a | b) & 0xff;
        break;
      case 'NAND':
        res = ~(a & b) & 0xff;
        break;
      case 'NOR':
        res = ~(a | b) & 0xff;
        break;
      case 'AND':
        res = (a & b) & 0xff;
        break;
      case 'ADD':
        res = (a + b) & 0xff;
        break;
      case 'SUB':
        res = (a - b) & 0xff;
        break;
      case 'XOR':
        res = (a ^ b) & 0xff;
        break;
      case 'SHL':
        res = (a << 1) & 0xff;
        break;
    }
    regs.R3 = res;
  } else if (inst.kind === 'MOV') {
    let val = 0;
    if (inst.src === 'IN') {
      if (maze) {
        val = senseMazeFront(maze);
      } else {
        val = state.inputQueue[inputIndex] ?? 0;
        inputIndex++;
      }
    } else if (inst.src && inst.src !== 'OUT') {
      val = regs[inst.src];
    }

    if (inst.dst === 'OUT') {
      outputs.push(val & 0xff);
      if (maze) {
        maze = applyMazeAction(maze, val & 0xff);
        if (maze.reachedExit) {
          halted = true;
        }
      }
    } else if (inst.dst && inst.dst !== 'IN') {
      regs[inst.dst] = val & 0xff;
    }
  } else if (inst.kind === 'JMP') {
    // Signed 8-bit view of R3 for branch comparison
    const signedR3 = regs.R3 >= 128 ? regs.R3 - 256 : regs.R3;
    let take = false;
    switch (inst.cond) {
      case 'JMP':
        take = true;
        break;
      case 'JEQ':
        take = signedR3 === 0;
        break;
      case 'JNE':
        take = signedR3 !== 0;
        break;
      case 'JLT':
        take = signedR3 < 0;
        break;
      case 'JLE':
        take = signedR3 <= 0;
        break;
      case 'JGT':
        take = signedR3 > 0;
        break;
      case 'JGE':
        take = signedR3 >= 0;
        break;
    }
    if (take) {
      pc = regs.R0;
    }
  }

  if (pc >= instructions.length) {
    halted = true;
  }

  return {
    ...state,
    regs,
    pc,
    ticks: state.ticks + 1,
    halted,
    inputIndex,
    outputs,
    lastExecutedLine: inst.line,
    maze,
  };
}

export function runArc8IoTests(
  source: string,
  tests: Array<{ inputs: number[]; expectedOutputs: number[] }>,
  maxTicks = 600
): {
  passed: boolean;
  errors: Array<{ line: number; message: string }>;
  instructionCount: number;
  totalTicks: number;
  results: Array<{
    inputs: number[];
    expected: number[];
    actual: number[];
    passed: boolean;
  }>;
} {
  const { instructions, errors } = assembleArc8(source);
  if (errors.length > 0 || instructions.length === 0) {
    return {
      passed: false,
      errors:
        errors.length > 0
          ? errors
          : [{ line: 1, message: 'Program has no executable instructions' }],
      instructionCount: instructions.length,
      totalTicks: 0,
      results: [],
    };
  }

  let allPassed = true;
  let totalTicks = 0;
  const results = tests.map((t) => {
    let st = createArc8State(t.inputs);
    while (!st.halted && st.ticks < maxTicks && st.outputs.length < t.expectedOutputs.length) {
      st = stepArc8(st, instructions);
    }
    totalTicks += st.ticks;
    const ok =
      st.outputs.length === t.expectedOutputs.length &&
      t.expectedOutputs.every((v, i) => st.outputs[i] === v);
    if (!ok) allPassed = false;
    return {
      inputs: t.inputs,
      expected: t.expectedOutputs,
      actual: st.outputs,
      passed: ok,
    };
  });

  return {
    passed: allPassed,
    errors: [],
    instructionCount: instructions.length,
    totalTicks,
    results,
  };
}

export function runArc8MazeTest(
  source: string,
  mazePreset: {
    grid: number[][];
    startX: number;
    startY: number;
    startDir: 0 | 1 | 2 | 3;
  },
  maxTicks = 900
): {
  passed: boolean;
  errors: Array<{ line: number; message: string }>;
  instructionCount: number;
  finalState: Arc8State;
} {
  const { instructions, errors } = assembleArc8(source);
  let st = createArc8State([], mazePreset);
  if (errors.length > 0 || instructions.length === 0) {
    return {
      passed: false,
      errors:
        errors.length > 0
          ? errors
          : [{ line: 1, message: 'Program has no executable instructions' }],
      instructionCount: instructions.length,
      finalState: st,
    };
  }

  while (!st.halted && st.ticks < maxTicks) {
    st = stepArc8(st, instructions);
  }
  return {
    passed: Boolean(st.maze?.reachedExit),
    errors: [],
    instructionCount: instructions.length,
    finalState: st,
  };
}
