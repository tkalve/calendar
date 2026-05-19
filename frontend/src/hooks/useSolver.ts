import { useCallback, useEffect, useRef, useState } from "react";
import { solve as solveSync } from "@/solver";
import type { PlacedPiece, SolveRequest } from "@/types";

export function useSolver(today: { month: string; day: string; dow: string }) {
  const [solving, setSolving] = useState(false);
  const workerRef = useRef<Worker | null>(null);
  const solveIdRef = useRef(0);

  useEffect(
    () => () => {
      workerRef.current?.terminate();
    },
    []
  );

  const runSolver = useCallback(
    (onDone: (solution: PlacedPiece[] | null) => void): void => {
      workerRef.current?.terminate();
      setSolving(true);
      const myId = ++solveIdRef.current;
      const req: SolveRequest = { month: today.month, day: today.day, dow: today.dow };

      try {
        const worker = new Worker(new URL("../solver.worker.ts", import.meta.url), {
          type: "module",
        });
        workerRef.current = worker;
        worker.onmessage = (e: MessageEvent<PlacedPiece[] | null>) => {
          if (solveIdRef.current !== myId) return;
          setSolving(false);
          workerRef.current = null;
          onDone(e.data);
        };
        worker.onerror = () => {
          if (solveIdRef.current !== myId) return;
          setSolving(false);
          workerRef.current = null;
          onDone(solveSync(req));
        };
        worker.postMessage(req);
      } catch {
        const result = solveSync(req);
        setSolving(false);
        onDone(result);
      }
    },
    [today.day, today.dow, today.month]
  );

  return { solving, runSolver };
}
