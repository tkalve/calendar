// Shared puzzle data — used by both App.tsx and solver.ts

export const CELL = 100;
export const R = 15;
export const BOARD_W = 700;
export const BOARD_H = 800;
export const BOARD_X = 12;
export const BOARD_Y = 12;
export const SVG_W = BOARD_W + 24;
export const SVG_H = BOARD_H + 24;

import type { Pt, Rot, PieceDef } from "@/types";

// ─── Geometry helpers ─────────────────────────────────────────────────────────
export function insetPoly(pts: Pt[], d: number): Pt[] {
  const n = pts.length;
  return pts.map((_, i) => {
    const a = pts[(i - 1 + n) % n],
      b = pts[i],
      c = pts[(i + 1) % n];
    const d1x = b[0] - a[0],
      d1y = b[1] - a[1],
      len1 = Math.hypot(d1x, d1y);
    const d2x = c[0] - b[0],
      d2y = c[1] - b[1],
      len2 = Math.hypot(d2x, d2y);
    const n1x = -d1y / len1,
      n1y = d1x / len1;
    const n2x = -d2y / len2,
      n2y = d2x / len2;
    const p1x = a[0] + d * n1x,
      p1y = a[1] + d * n1y;
    const p2x = b[0] + d * n2x,
      p2y = b[1] + d * n2y;
    const denom = d1x * d2y - d1y * d2x;
    if (Math.abs(denom) < 1e-10) return [b[0] + d * n1x, b[1] + d * n1y] as Pt;
    const t = ((p2x - p1x) * d2y - (p2y - p1y) * d2x) / denom;
    return [p1x + t * d1x, p1y + t * d1y] as Pt;
  });
}

export function roundedPoly(pts: Pt[], r: number): string {
  const n = pts.length;
  let d = "";
  for (let i = 0; i < n; i++) {
    const prev = pts[(i - 1 + n) % n],
      curr = pts[i],
      next = pts[(i + 1) % n];
    const ax = prev[0] - curr[0],
      ay = prev[1] - curr[1];
    const bx = next[0] - curr[0],
      by = next[1] - curr[1];
    const la = Math.hypot(ax, ay),
      lb = Math.hypot(bx, by);
    const ra = Math.min(r, la / 2),
      rb = Math.min(r, lb / 2);
    const p1: Pt = [curr[0] + (ax / la) * ra, curr[1] + (ay / la) * ra];
    const p2: Pt = [curr[0] + (bx / lb) * rb, curr[1] + (by / lb) * rb];
    d += i === 0 ? `M${p1[0]} ${p1[1]}` : `L${p1[0]} ${p1[1]}`;
    d += ` Q${curr[0]} ${curr[1]} ${p2[0]} ${p2[1]}`;
  }
  return d + "Z";
}

// ─── Orientation helpers ──────────────────────────────────────────────────────
export function orientStr(rot: Rot, flip: boolean, W: number, H: number): string {
  const f = flip ? `translate(${W},0) scale(-1,1)` : "";
  switch (rot) {
    case 0:
      return f;
    case 1:
      return `translate(${H},0) rotate(90)${f ? " " + f : ""}`;
    case 2:
      return `translate(${W},${H}) rotate(180)${f ? " " + f : ""}`;
    case 3:
      return `translate(0,${W}) rotate(270)${f ? " " + f : ""}`;
  }
}

export function visDims(rot: Rot, Wc: number, Hc: number) {
  return rot === 1 || rot === 3 ? { cols: Hc, rows: Wc } : { cols: Wc, rows: Hc };
}

export function xformCells(cells: Pt[], rot: Rot, flip: boolean, Wc: number, Hc: number): Pt[] {
  return cells.map(([lc, lr]) => {
    const fc = flip ? Wc - 1 - lc : lc;
    switch (rot) {
      case 0:
        return [fc, lr] as Pt;
      case 1:
        return [Hc - 1 - lr, fc] as Pt;
      case 2:
        return [Wc - 1 - fc, Hc - 1 - lr] as Pt;
      case 3:
        return [lr, Wc - 1 - fc] as Pt;
    }
  });
}

// ─── Board ────────────────────────────────────────────────────────────────────
export const BOARD_PATH = roundedPoly(
  [
    [0, 0],
    [600, 0],
    [600, 200],
    [700, 200],
    [700, 800],
    [400, 800],
    [400, 700],
    [0, 700],
  ],
  R
);

export const WEEKDAYS = ["SØN", "MAN", "TIR", "ONS", "TOR", "FRE", "LØR"];
export const MONTHS = [
  "JAN",
  "FEB",
  "MAR",
  "APR",
  "MAI",
  "JUN",
  "JUL",
  "AUG",
  "SEP",
  "OKT",
  "NOV",
  "DES",
];
export const MONTHS_LONG = [
  "januar",
  "februar",
  "mars",
  "april",
  "mai",
  "juni",
  "juli",
  "august",
  "september",
  "oktober",
  "november",
  "desember",
];

export const GRID: Record<string, string> = {
  "0,0": MONTHS[0],
  "1,0": MONTHS[1],
  "2,0": MONTHS[2],
  "3,0": MONTHS[3],
  "4,0": MONTHS[4],
  "5,0": MONTHS[5],
  "0,1": MONTHS[6],
  "1,1": MONTHS[7],
  "2,1": MONTHS[8],
  "3,1": MONTHS[9],
  "4,1": MONTHS[10],
  "5,1": MONTHS[11],
  "0,2": "1",
  "1,2": "2",
  "2,2": "3",
  "3,2": "4",
  "4,2": "5",
  "5,2": "6",
  "6,2": "7",
  "0,3": "8",
  "1,3": "9",
  "2,3": "10",
  "3,3": "11",
  "4,3": "12",
  "5,3": "13",
  "6,3": "14",
  "0,4": "15",
  "1,4": "16",
  "2,4": "17",
  "3,4": "18",
  "4,4": "19",
  "5,4": "20",
  "6,4": "21",
  "0,5": "22",
  "1,5": "23",
  "2,5": "24",
  "3,5": "25",
  "4,5": "26",
  "5,5": "27",
  "6,5": "28",
  "0,6": "29",
  "1,6": "30",
  "2,6": "31",
  "3,6": WEEKDAYS[1],
  "4,6": WEEKDAYS[2],
  "5,6": WEEKDAYS[3],
  "6,6": WEEKDAYS[4],
  "4,7": WEEKDAYS[5],
  "5,7": WEEKDAYS[6],
  "6,7": WEEKDAYS[0],
};

export const isValidCell = (col: number, row: number): boolean => {
  if (col < 0 || col > 6 || row < 0 || row > 7) return false;
  if ((row === 0 || row === 1) && col === 6) return false;
  if (row === 7 && col < 4) return false;
  return true;
};

// ─── Date helpers ─────────────────────────────────────────────────────────────

export const dateToTargets = (d: Date) => ({
  month: MONTHS[d.getMonth()],
  day: String(d.getDate()),
  dow: WEEKDAYS[d.getDay()],
});

export const toInputValue = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export const formatDisplay = (d: Date) =>
  `${d.getDate()}. ${MONTHS_LONG[d.getMonth()]} ${d.getFullYear()}`;

export const addDays = (d: Date, n: number) => {
  const r = new Date(d);
  r.setDate(r.getDate() + n);
  return r;
};

// ─── Piece definitions ────────────────────────────────────────────────────────

function makePiece(id: string, color: string, rawPts: Pt[], rawCells: Pt[]): PieceDef {
  const xs = rawPts.map((p) => p[0]),
    ys = rawPts.map((p) => p[1]);
  const minX = Math.min(...xs),
    minY = Math.min(...ys);
  const pts = rawPts.map(([x, y]) => [x - minX, y - minY] as Pt);
  const cells = rawCells.map(([c, r]) => [c - minX / CELL, r - minY / CELL] as Pt);
  const W = Math.max(...pts.map((p) => p[0]));
  const H = Math.max(...pts.map((p) => p[1]));
  return {
    id,
    color,
    pts,
    cells,
    path: roundedPoly(insetPoly(pts, 2), R),
    W,
    H,
    Wc: W / CELL,
    Hc: H / CELL,
  };
}

export const PIECES: PieceDef[] = [
  // Blues
  makePiece(
    "purple",
    "#0617BF",
    [
      [600, 200],
      [200, 200],
      [200, 100],
      [500, 100],
      [500, 0],
      [600, 0],
    ],
    [
      [5, 0],
      [2, 1],
      [3, 1],
      [4, 1],
      [5, 1],
    ]
  ),
  makePiece(
    "teal",
    "#1D43C6",
    [
      [200, 200],
      [400, 200],
      [400, 300],
      [100, 300],
      [100, 200],
      [0, 200],
      [0, 100],
      [200, 100],
    ],
    [
      [0, 1],
      [1, 1],
      [1, 2],
      [2, 2],
      [3, 2],
    ]
  ),
  makePiece(
    "brown",
    "#C3D5E1",
    [
      [100, 300],
      [300, 300],
      [300, 400],
      [100, 400],
      [100, 500],
      [0, 500],
      [0, 200],
      [100, 200],
    ],
    [
      [0, 2],
      [0, 3],
      [1, 3],
      [2, 3],
      [0, 4],
    ]
  ),
  // Reds
  makePiece(
    "darkred",
    "#EB1D4B",
    [
      [200, 700],
      [0, 700],
      [0, 500],
      [100, 500],
      [100, 400],
      [200, 400],
    ],
    [
      [1, 4],
      [0, 5],
      [1, 5],
      [0, 6],
      [1, 6],
    ]
  ),
  makePiece(
    "pink",
    "#EB6381",
    [
      [700, 800],
      [400, 800],
      [400, 700],
      [600, 700],
      [600, 600],
      [700, 600],
    ],
    [
      [6, 6],
      [4, 7],
      [5, 7],
      [6, 7],
    ]
  ),
  makePiece(
    "red",
    "#EBA9B8",
    [
      [300, 700],
      [200, 700],
      [200, 500],
      [400, 500],
      [400, 400],
      [500, 400],
      [500, 600],
      [300, 600],
    ],
    [
      [4, 4],
      [2, 5],
      [3, 5],
      [4, 5],
      [2, 6],
    ]
  ),
  // Oranges
  makePiece(
    "orange",
    "#F9A86F",
    [
      [400, 0],
      [400, 100],
      [0, 100],
      [0, 0],
    ],
    [
      [0, 0],
      [1, 0],
      [2, 0],
      [3, 0],
    ]
  ),
  makePiece(
    "yellow",
    "#F9BC90",
    [
      [500, 600],
      [500, 500],
      [700, 500],
      [700, 600],
      [600, 600],
      [600, 700],
      [400, 700],
      [400, 600],
    ],
    [
      [5, 5],
      [6, 5],
      [4, 6],
      [5, 6],
    ]
  ),
  // Green
  makePiece(
    "green",
    "#79FE9D",
    [
      [600, 500],
      [500, 500],
      [500, 400],
      [400, 400],
      [400, 500],
      [300, 500],
      [300, 300],
      [600, 300],
    ],
    [
      [3, 3],
      [4, 3],
      [5, 3],
      [3, 4],
      [5, 4],
    ]
  ),
  // Colossus
  makePiece(
    "olive",
    "#11133C",
    [
      [700, 200],
      [700, 500],
      [600, 500],
      [600, 300],
      [400, 300],
      [400, 200],
    ],
    [
      [4, 2],
      [5, 2],
      [6, 2],
      [6, 3],
      [6, 4],
    ]
  ),
];
