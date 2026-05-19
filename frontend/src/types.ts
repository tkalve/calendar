export type Pt = [number, number];
export type Rot = 0 | 1 | 2 | 3;

export interface PieceDef {
  id: string;
  color: string;
  pts: Pt[];
  cells: Pt[];
  path: string;
  W: number;
  H: number;
  Wc: number;
  Hc: number;
}

export interface PlacedPiece {
  id: string;
  gridCol: number;
  gridRow: number;
  rot: Rot;
  flipped: boolean;
}

export interface SolveRequest {
  month: string;
  day: string;
  dow: string;
}

export interface Placed {
  id: string;
  gridCol: number;
  gridRow: number;
}

export interface Orient {
  rot: Rot;
  flipped: boolean;
}

export interface DragState {
  id: string;
  grabX: number;
  grabY: number;
  curX: number;
  curY: number;
  clientX: number;
  clientY: number;
}

export interface Pending {
  id: string;
  loc: string;
  grabX: number;
  grabY: number;
  startClientX: number;
  startClientY: number;
}
