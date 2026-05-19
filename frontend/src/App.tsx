import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import confetti from "canvas-confetti";
import { CELL, PIECES, dateToTargets, orientStr, visDims } from "./puzzle";
import type { PlacedPiece } from "@/types";
import { useCheatCode, useDragDrop, usePuzzleState, useSolver } from "@/hooks";
import { DateNav } from "@/components/DateNav/DateNav";
import { PuzzleBoard } from "@/components/PuzzleBoard/PuzzleBoard";
import { PieceTray } from "@/components/PieceTray/PieceTray";
import { SolveModal } from "@/components/SolveModal/SolveModal";
import { CheatToast } from "@/components/CheatToast/CheatToast";
import { getDateCode } from "@/utils/dateCode";
import "./App.css";

const TRAY_CELL = 110;

export default function App() {
  const [date, setDate] = useState(() => new Date());
  const today = useMemo(() => dateToTargets(date), [date]);
  const svgRef = useRef<SVGSVGElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [showModal, setShowModal] = useState(false);
  const [cheatCode, setCheatCode] = useState<string | null>(null);
  const cheatTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { placed, setPlaced, setOrients, getOrient, placedIds, targets, errorIds, solved } =
    usePuzzleState(today);
  const { solving, runSolver } = useSolver(today);
  const { drag, onDown, onMove, onUp, onContextMenu } = useDragDrop({
    svgRef,
    wrapRef,
    placed,
    getOrient,
    setPlaced,
    setOrients,
  });

  const applySolution = useCallback(
    (solution: PlacedPiece[] | null, limit?: number) => {
      if (!solution) return;
      const pieces =
        limit != null ? [...solution].sort(() => Math.random() - 0.5).slice(0, limit) : solution;
      setPlaced(pieces.map(({ id, gridCol, gridRow }) => ({ id, gridCol, gridRow })));
      setOrients(Object.fromEntries(pieces.map(({ id, rot, flipped }) => [id, { rot, flipped }])));
    },
    [setOrients, setPlaced]
  );

  const handleCodeSubmit = useCallback(
    (code: string) => {
      void code;
      setShowModal(false);
      runSolver((solution) => applySolution(solution));
    },
    [applySolution, runSolver]
  );

  const handleFreePlay = useCallback(() => {
    setShowModal(false);
    runSolver((solution) => applySolution(solution, 5));
  }, [applySolution, runSolver]);

  useCheatCode(
    "S29uYW1pIGNvZGV8QXJyb3dVcHxBcnJvd1VwfEFycm93RG93bnxBcnJvd0Rvd258QXJyb3dMZWZ0fEFycm93UmlnaHR8QXJyb3dMZWZ0fEFycm93UmlnaHR8YnxhfEVudGVy",
    useCallback(() => {
      const code = getDateCode(date);
      setCheatCode(code);
      if (cheatTimerRef.current) clearTimeout(cheatTimerRef.current);
      cheatTimerRef.current = setTimeout(() => setCheatCode(null), 4000);
    }, [date])
  );

  useEffect(() => {
    if (!solved) return;
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const x = (rect.left + rect.width / 2) / window.innerWidth;
    const y = rect.top / window.innerHeight;
    const end = Date.now() + 2200;
    const colors = ["#79FE9D", "#11133C", "#F9A86F", "#F9EAD4", "#EB1D4B"];
    const frame = () => {
      confetti({ particleCount: 12, spread: 80, startVelocity: 35, origin: { x, y }, colors });
      if (Date.now() < end) requestAnimationFrame(frame);
    };
    frame();
  }, [solved]);

  const floatingPiece =
    drag &&
    (() => {
      const def = PIECES.find((piece) => piece.id === drag.id);
      if (!def) return null;
      const { rot, flipped } = getOrient(drag.id);
      const os = orientStr(rot, flipped, def.W, def.H);
      const { cols: vCols, rows: vRows } = visDims(rot, def.Wc, def.Hc);
      const vW = vCols * CELL;
      const vH = vRows * CELL;
      const scale = Math.min(TRAY_CELL / vW, TRAY_CELL / vH) * 0.85;
      const w = vW * scale;
      const h = vH * scale;
      return (
        <div
          style={{
            position: "fixed",
            left: drag.clientX - w / 2,
            top: drag.clientY - h / 2,
            pointerEvents: "none",
            zIndex: 1000,
          }}
        >
          <svg width={w} height={h} viewBox={`0 0 ${vW} ${vH}`}>
            <g transform={os || undefined}>
              <path d={def.path} fill={def.color} />
            </g>
          </svg>
        </div>
      );
    })();

  return (
    <div className="app">
      <div
        className="puzzle-area"
        ref={wrapRef}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onContextMenu={onContextMenu}
        style={{ touchAction: "none" }}
      >
        <div className="board-col">
          <div className="svg-wrap">
            <PuzzleBoard
              svgRef={svgRef}
              placed={placed}
              getOrient={getOrient}
              targets={targets}
              errorIds={errorIds}
              drag={drag}
            />
          </div>
          <DateNav
            date={date}
            setDate={setDate}
            solving={solving}
            solved={solved}
            onOpenModal={() => setShowModal(true)}
          />
        </div>
        <PieceTray placedIds={placedIds} getOrient={getOrient} drag={drag} />
      </div>
      {floatingPiece}
      <CheatToast code={cheatCode} />
      {showModal && (
        <SolveModal
          date={date}
          solving={solving}
          onClose={() => setShowModal(false)}
          onSubmitCode={handleCodeSubmit}
          onFreePlay={handleFreePlay}
        />
      )}
    </div>
  );
}
