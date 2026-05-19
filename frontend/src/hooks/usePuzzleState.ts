import { useCallback, useEffect, useMemo, useState } from "react";
import { GRID, isValidCell, PIECES, xformCells } from "@/puzzle";
import type { Placed, Orient, Rot } from "@/types";

export function usePuzzleState(today: { month: string; day: string; dow: string }) {
  const [placed, setPlaced] = useState<Placed[]>([]);
  const [orients, setOrients] = useState<Record<string, Orient>>({});

  useEffect(() => {
    setPlaced([]);
    setOrients({});
  }, [today.month, today.day, today.dow]);

  const getOrient = useCallback(
    (id: string): Orient => orients[id] ?? { rot: 0 as Rot, flipped: false },
    [orients]
  );

  const placedIds = useMemo(() => new Set(placed.map((p) => p.id)), [placed]);

  const covered = useMemo(() => {
    const s = new Set<string>();
    for (const p of placed) {
      const def = PIECES.find((d) => d.id === p.id)!;
      const { rot, flipped } = getOrient(p.id);
      const cells = xformCells(def.cells, rot, flipped, def.Wc, def.Hc);
      for (const [lc, lr] of cells) s.add(`${p.gridCol + lc},${p.gridRow + lr}`);
    }
    return s;
  }, [placed, getOrient]);

  const targets = useMemo(
    () => new Set([today.month, today.day, today.dow]),
    [today.day, today.dow, today.month]
  );

  const errorIds = useMemo(() => {
    const cellMap = new Map<string, string[]>();
    for (const p of placed) {
      const def = PIECES.find((d) => d.id === p.id)!;
      const { rot, flipped } = getOrient(p.id);
      const cells = xformCells(def.cells, rot, flipped, def.Wc, def.Hc);
      for (const [lc, lr] of cells) {
        const key = `${p.gridCol + lc},${p.gridRow + lr}`;
        if (!cellMap.has(key)) cellMap.set(key, []);
        cellMap.get(key)!.push(p.id);
      }
    }

    const errors = new Set<string>();
    for (const [key, ids] of cellMap) {
      const [c, r] = key.split(",").map(Number);
      if (!isValidCell(c, r) || ids.length > 1) ids.forEach((id) => errors.add(id));
    }
    return errors;
  }, [placed, getOrient]);

  const solved = useMemo(() => {
    if (placed.length != PIECES.length) return false;
    const exposed = Object.entries(GRID)
      .filter(([key]) => {
        const [c, r] = key.split(",").map(Number);
        return isValidCell(c, r) && !covered.has(key);
      })
      .map(([, value]) => value);
    return exposed.length === 3 && exposed.every((label) => targets.has(label));
  }, [covered, placed.length, targets]);

  return {
    placed,
    setPlaced,
    orients,
    setOrients,
    getOrient,
    placedIds,
    covered,
    targets,
    errorIds,
    solved,
  };
}
