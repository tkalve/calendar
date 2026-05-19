# Bouvet Calendar Puzzle — Frontend

A browser-based daily calendar puzzle (A-Puzzle-A-Day style). Place 10 irregularly shaped pieces on the board so that exactly three cells remain uncovered: today's month, day number, and weekday.

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

## How to play

- **Drag** a piece from the tray onto the board
- **Click** a piece to rotate it 90°
- **Right-click** a piece to flip it
- All 10 pieces must be placed, leaving only the current date exposed

The solver button finds a solution automatically (runs in a Web Worker).

## Commands

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server |
| `npm run build` | Type-check + production build |
| `npm run preview` | Preview production build |
| `npm run lint` | Lint with oxlint |
| `npm run lint:fix` | Auto-fix lint issues |
| `npm run fmt` | Format with oxfmt |
| `npm run fmt:check` | Check formatting |

## Validating solver logic

No test suite — use this smoke test to verify solver changes:

```bash
npx tsx -e "import { solve } from './src/solver.ts'; console.log(solve({ month:'MAI', day:'19', dow:'TIR' }))"
```

## Tech stack

- React 19 + TypeScript + Vite 8
- Plain CSS with [Bouvet design tokens](../.github/instructions/bouvet-design.instructions.md)
- Web Worker for the backtracking solver

