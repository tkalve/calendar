import { PIECES, GRID, isValidCell, xformCells } from "./puzzle";
import type { Pt, Rot, PieceDef, PlacedPiece, SolveRequest } from "@/types";

// ─── Pre-compute all unique orientations for each piece ───────────────────────
interface Orientation {
  cells: Pt[];
  rot: Rot;
  flipped: boolean;
}

function normalizeOrientation(cells: Pt[]): Pt[] {
  const minC = Math.min(...cells.map(([c]) => c));
  const minR = Math.min(...cells.map(([, r]) => r));
  return cells
    .map(([c, r]) => [c - minC, r - minR] as Pt)
    .sort((a, b) => (a[1] !== b[1] ? a[1] - b[1] : a[0] - b[0]));
}

function getOrientations(piece: PieceDef): Orientation[] {
  const seen = new Set<string>();
  const result: Orientation[] = [];
  for (const rot of [0, 1, 2, 3] as Rot[]) {
    for (const flipped of [false]) {
      const transformed = xformCells(piece.cells, rot, flipped, piece.Wc, piece.Hc);
      const normalized = normalizeOrientation(transformed);
      const key = JSON.stringify(normalized);
      if (!seen.has(key)) {
        seen.add(key);
        result.push({ cells: normalized, rot, flipped });
      }
    }
  }
  return result;
}

const ALL_ORIENTATIONS: Map<string, Orientation[]> = new Map(
  PIECES.map((p) => [p.id, getOrientations(p)])
);

// ─── Board constants ──────────────────────────────────────────────────────────
const COLS = 7;
const ROWS = 8;

// ─── Main solve entry point ───────────────────────────────────────────────────
export function solve(req: SolveRequest): PlacedPiece[] | null {
  // Board: 0 = free to fill, 1 = blocked (invalid cell or target cell)
  const board = new Uint8Array(COLS * ROWS);

  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      if (!isValidCell(col, row)) board[row * COLS + col] = 1;
    }
  }

  // Mark the 3 target cells as blocked so pieces don't cover them
  for (const [key, label] of Object.entries(GRID)) {
    if (label === req.month || label === req.day || label === req.dow) {
      const [col, row] = key.split(",").map(Number);
      board[row * COLS + col] = 1;
    }
  }

  const active = Array.from({ length: PIECES.length }, () => true) as boolean[];
  const solution: PlacedPiece[] = [];

  if (backtrack(board, active, solution)) return solution;
  return null;
}

// ─── Backtracking solver ──────────────────────────────────────────────────────
function backtrack(board: Uint8Array, active: boolean[], solution: PlacedPiece[]): boolean {
  // Find the first free cell (reading order = most constrained heuristic for row-dense grids)
  let firstIdx = -1;
  for (let i = 0; i < board.length; i++) {
    if (board[i] === 0) {
      firstIdx = i;
      break;
    }
  }
  if (firstIdx === -1) return true; // all cells covered → solution found

  const fc = firstIdx % COLS;
  const fr = (firstIdx - fc) / COLS;

  for (let pi = 0; pi < PIECES.length; pi++) {
    if (!active[pi]) continue;

    const piece = PIECES[pi];
    active[pi] = false;

    for (const { cells, rot, flipped } of ALL_ORIENTATIONS.get(piece.id)!) {
      // Try each cell of this orientation as the one aligned with firstIdx
      for (const [oc, or_] of cells) {
        const gridCol = fc - oc;
        const gridRow = fr - or_;

        // Collect board indices; skip if any cell is out-of-bounds or occupied
        const indices: number[] = [];
        let valid = true;
        for (const [c, r] of cells) {
          const col = gridCol + c,
            row = gridRow + r;
          if (col < 0 || col >= COLS || row < 0 || row >= ROWS) {
            valid = false;
            break;
          }
          const idx = row * COLS + col;
          if (board[idx] !== 0) {
            valid = false;
            break;
          }
          indices.push(idx);
        }
        if (!valid) continue;

        // Place piece
        for (const idx of indices) board[idx] = 1;
        solution.push({ id: piece.id, gridCol, gridRow, rot, flipped });

        if (backtrack(board, active, solution)) return true;

        // Undo
        solution.pop();
        for (const idx of indices) board[idx] = 0;
      }
    }

    active[pi] = true;
  }

  return false;
}
