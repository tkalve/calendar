import { solve } from "./solver";
import type { SolveRequest, PlacedPiece } from "@/types";

self.onmessage = (e: MessageEvent<SolveRequest>) => {
  const result: PlacedPiece[] | null = solve(e.data);
  self.postMessage(result);
};
