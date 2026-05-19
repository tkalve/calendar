import { type RefObject, useCallback, useRef, useState } from "react";
import { BOARD_H, BOARD_W, BOARD_X, BOARD_Y, CELL, PIECES, visDims } from "@/puzzle";
import type { Pt, Rot, Orient, Placed, DragState, Pending } from "@/types";

interface UseDragDropOptions {
  svgRef: RefObject<SVGSVGElement | null>;
  wrapRef: RefObject<HTMLDivElement | null>;
  placed: Placed[];
  getOrient: (id: string) => Orient;
  setPlaced: React.Dispatch<React.SetStateAction<Placed[]>>;
  setOrients: React.Dispatch<React.SetStateAction<Record<string, Orient>>>;
}

const DRAG_THRESHOLD = 6;

export function useDragDrop(opts: UseDragDropOptions) {
  const { svgRef, wrapRef, placed, getOrient, setPlaced, setOrients } = opts;
  const [dragState, setDragState] = useState<DragState | null>(null);
  const dragRef = useRef<DragState | null>(null);
  const pendingRef = useRef<Pending | null>(null);

  const setDrag = useCallback((drag: DragState | null) => {
    dragRef.current = drag;
    setDragState(drag);
  }, []);

  const toSVG = useCallback(
    (cx: number, cy: number): Pt => {
      const svg = svgRef.current!;
      const r = svg.getBoundingClientRect();
      const vb = svg.viewBox.baseVal;
      return [
        ((cx - r.left) / r.width) * vb.width + vb.x,
        ((cy - r.top) / r.height) * vb.height + vb.y,
      ];
    },
    [svgRef]
  );

  const onDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.button !== 0) return;
      const g = (e.target as Element).closest<Element>("[data-pid]");
      if (!g) return;
      e.preventDefault();
      wrapRef.current!.setPointerCapture(e.pointerId);

      const id = (g as HTMLElement).dataset.pid!;
      const loc = (g as HTMLElement).dataset.loc!;
      const def = PIECES.find((p) => p.id === id)!;
      const { rot } = getOrient(id);
      const { cols: vCols, rows: vRows } = visDims(rot, def.Wc, def.Hc);
      const [sx, sy] = toSVG(e.clientX, e.clientY);

      let grabX: number;
      let grabY: number;
      if (loc === "board") {
        const p = placed.find((pl) => pl.id === id);
        grabX = p ? sx - (BOARD_X + p.gridCol * CELL) : (vCols * CELL) / 2;
        grabY = p ? sy - (BOARD_Y + p.gridRow * CELL) : (vRows * CELL) / 2;
      } else {
        grabX = (vCols * CELL) / 2;
        grabY = (vRows * CELL) / 2;
      }

      pendingRef.current = {
        id,
        loc,
        grabX,
        grabY,
        startClientX: e.clientX,
        startClientY: e.clientY,
      };
    },
    [getOrient, placed, toSVG, wrapRef]
  );

  const onMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const pending = pendingRef.current;
      if (pending) {
        const moved = Math.hypot(
          e.clientX - pending.startClientX,
          e.clientY - pending.startClientY
        );
        if (moved > DRAG_THRESHOLD) {
          if (pending.loc === "board") {
            setPlaced((prev) => prev.filter((p) => p.id !== pending.id));
          }
          const [sx, sy] = toSVG(e.clientX, e.clientY);
          setDrag({
            id: pending.id,
            grabX: pending.grabX,
            grabY: pending.grabY,
            curX: sx,
            curY: sy,
            clientX: e.clientX,
            clientY: e.clientY,
          });
          pendingRef.current = null;
        }
        return;
      }

      if (!dragRef.current) return;
      e.preventDefault();
      const [sx, sy] = toSVG(e.clientX, e.clientY);
      setDrag({
        ...dragRef.current,
        curX: sx,
        curY: sy,
        clientX: e.clientX,
        clientY: e.clientY,
      });
    },
    [setDrag, setPlaced, toSVG]
  );

  const onUp = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      wrapRef.current?.releasePointerCapture(e.pointerId);

      const pending = pendingRef.current;
      if (pending) {
        pendingRef.current = null;
        const def = PIECES.find((p) => p.id === pending.id)!;
        setOrients((prev) => {
          const cur = prev[pending.id] ?? { rot: 0 as Rot, flipped: false };
          const newRot = ((cur.rot + 1) % 4) as Rot;
          if (pending.loc === "board") {
            setPlaced((ps) =>
              ps.map((pl) => {
                if (pl.id !== pending.id) return pl;
                const { cols: oc, rows: or_ } = visDims(cur.rot, def.Wc, def.Hc);
                const { cols: nc, rows: nr } = visDims(newRot, def.Wc, def.Hc);
                return {
                  ...pl,
                  gridCol: Math.round(pl.gridCol + (oc - nc) / 2),
                  gridRow: Math.round(pl.gridRow + (or_ - nr) / 2),
                };
              })
            );
          }
          return { ...prev, [pending.id]: { ...cur, rot: newRot } };
        });
        return;
      }

      const drag = dragRef.current;
      if (!drag) return;
      e.preventDefault();
      const [sx, sy] = toSVG(e.clientX, e.clientY);
      const gridCol = Math.round((sx - BOARD_X - drag.grabX) / CELL);
      const gridRow = Math.round((sy - BOARD_Y - drag.grabY) / CELL);
      const bx = sx - BOARD_X;
      const by = sy - BOARD_Y;
      if (bx >= 0 && bx <= BOARD_W && by >= 0 && by <= BOARD_H) {
        setPlaced((prev) => [
          ...prev.filter((p) => p.id !== drag.id),
          { id: drag.id, gridCol, gridRow },
        ]);
      }
      setDrag(null);
    },
    [setDrag, setOrients, setPlaced, toSVG, wrapRef]
  );

  const onContextMenu = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const g = (e.target as Element).closest<Element>("[data-pid]");
    if (!g) return;
    e.preventDefault();
  }, []);

  return {
    drag: dragState,
    onDown,
    onMove,
    onUp,
    onContextMenu,
    toSVG,
  };
}
