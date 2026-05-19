import { CELL, PIECES, orientStr, visDims } from "@/puzzle";
import type { DragState, Orient } from "@/types";
import "./PieceTray.css";

interface PieceTrayProps {
  placedIds: Set<string>;
  getOrient: (id: string) => Orient;
  drag: DragState | null;
}

const TRAY_CELL = 110;
const PADDING = 16;

// One global scale: fit the largest piece dimension into (TRAY_CELL - PADDING)
const GLOBAL_SCALE = (() => {
  let maxDim = 0;
  for (const def of PIECES) {
    for (const rot of [0, 1, 2, 3] as const) {
      const { cols, rows } = visDims(rot, def.Wc, def.Hc);
      maxDim = Math.max(maxDim, cols * CELL, rows * CELL);
    }
  }
  return (TRAY_CELL - PADDING) / maxDim;
})();

export function PieceTray({ placedIds, getOrient, drag }: PieceTrayProps) {
  return (
    <div className="piece-panel">
      <div className="piece-grid">
        {PIECES.map((def) => {
          if (placedIds.has(def.id) || def.id === drag?.id) return null;
          const { rot, flipped } = getOrient(def.id);
          const os = orientStr(rot, flipped, def.W, def.H);
          const { cols: vCols, rows: vRows } = visDims(rot, def.Wc, def.Hc);
          const vW = vCols * CELL;
          const vH = vRows * CELL;

          return (
            <div
              key={def.id}
              data-pid={def.id}
              data-loc="tray"
              className="piece-cell"
              style={{ cursor: "grab" }}
            >
              <svg
                width={vW * GLOBAL_SCALE}
                height={vH * GLOBAL_SCALE}
                viewBox={`0 0 ${vW} ${vH}`}
                style={{ pointerEvents: "none", display: "block" }}
              >
                <g transform={os || undefined}>
                  <path d={def.path} fill={def.color} />
                </g>
              </svg>
            </div>
          );
        })}
      </div>
      <p className="hints">Klikk en brikke for å rotere.</p>
    </div>
  );
}
