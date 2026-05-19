<!-- Keep this file brief — it is loaded in every session -->
# Bouvet Calendar Puzzle — Copilot Instructions

## Project Overview
A browser-based daily calendar puzzle (A-Puzzle-A-Day style). The player places 10 irregularly shaped pieces on a 7×8 board so that exactly 3 cells remain exposed — the current month, day number, and weekday. Built as a single-page React app with a built-in automatic solver.

## Technology Stack
- React 19 + TypeScript (strict), Vite 8
- `react-icons/fa6` for icons, `canvas-confetti` for win animation
- Web Workers for the solver (Vite-native `new Worker(new URL(...))` syntax)
- Plain CSS with Bouvet design tokens (no CSS-in-JS, no Tailwind)
- **Linter:** `oxlint` — **Formatter:** `oxfmt`

## Build & Dev Commands

All commands run from `frontend/`:

```bash
npm run dev         # dev server
npm run build       # tsc -b && vite build
npm run lint        # oxlint
npm run lint:fix    # oxlint --fix
npm run fmt         # oxfmt (format)
npm run fmt:check   # oxfmt --check
```

No test suite — validate logic changes with the Node smoke test:
```bash
cd frontend && npx tsx -e "import { solve } from './src/solver.ts'; console.log(solve({ month:'MAI', day:'19', dow:'TIR' }))"
```

## Architecture

```
frontend/src/
  puzzle.ts                    # Single source of truth: piece defs, GRID, board helpers, date utils
  solver.ts                    # Backtracking exact-cover solver (Uint8Array, pre-computed orientations)
  solver.worker.ts             # Thin Web Worker wrapper; falls back to sync solve on error
  types.ts                     # Shared TypeScript types (PieceDef, PlacedPiece, DragState, …)
  utils/dateCode.ts            # getDateCode(date) — deterministic hash → 4-char hex solve-gate
  hooks/
    usePuzzleState.ts          # placed/orients state, covered cells, errorIds, solved detection
    useDragDrop.ts             # Pointer-event drag-and-drop; click = rotate 90°
    useSolver.ts               # Worker lifecycle + sync fallback
    useCheatCode.ts            # Generic keyboard-sequence hook (Konami → date code reveal)
  components/
    PuzzleBoard/               # SVG board rendering
    PieceTray/                 # Unplaced pieces sidebar
    DateNav/                   # Date navigation header
    SolveModal/                # Solve-gate modal (code entry)
    CheatToast/                # Cheat-code confirmation toast
  App.tsx / App.css            # Root component: wires all hooks and components
  index.css                    # Bouvet design tokens + global CSS reset
```

**Key data flow:** `puzzle.ts` → imported by both `solver.ts` and all UI code. Never duplicate piece data elsewhere.

**Solver fallback:** `useSolver` spawns a Web Worker; on worker error it falls back to synchronous `solve()` from `solver.ts` inline.

## Key Conventions

- **Piece coordinates** are in cell units (1 unit = `CELL` px = 100px). `xformCells(cells, rot, flip, Wc, Hc)` produces cells relative to `(0,0)` — relied upon by both UI and solver.
- **Board grid** is 7 columns × 8 rows. Invalid cells: col 6 in rows 0–1; cols 0–3 in row 7. Always use `isValidCell(col, row)` to check.
- **Orientations** are deduplicated at solver init — 4 rotations × 2 flips → up to 8, but symmetric pieces yield fewer. Canonical form = sorted normalized cell array.
- **Path aliases:** `@/` maps to `src/` (configured in `tsconfig.json` and `vite.config.ts`).
- **Drag vs click:** A pointer-down followed by movement > 6px is a drag (move piece); no movement → click (rotate 90°). Right-click is suppressed on pieces.
- **Date code** for the solve-gate: `getDateCode(date)` in `src/utils/dateCode.ts` (deterministic hash → 4-char hex). Compute externally: `node -e "const [y,m,d]=process.argv[1].split('-').map(Number);let h=(((y&0xFF)<<16)|(m<<8)|d)^0x7A3F;h=Math.imul(h^(h>>>16),0x45D9F3B)>>>0;h=Math.imul(h^(h>>>16),0x45D9F3B)>>>0;h=(h^(h>>>16))>>>0;console.log((h&0xFFFF).toString(16).toUpperCase().padStart(4,'0'))" 2026-05-19`
- **CSS** uses Bouvet design tokens from `index.css`. No `border-radius` or `box-shadow` on UI elements (enforced globally). See `.github/instructions/bouvet-design.instructions.md` for the full design system.
- **Tooltips** are pure CSS via `data-tooltip` attribute + `::after` pseudo-element — no JS tooltip library.
- **Component co-location:** each component lives in its own folder with a `.tsx` and a `.css` file side by side.
