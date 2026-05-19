import { type RefObject } from "react";
import {
  BOARD_H,
  BOARD_PATH,
  BOARD_W,
  BOARD_X,
  BOARD_Y,
  CELL,
  GRID,
  PIECES,
  R,
  SVG_H,
  SVG_W,
  orientStr,
} from "@/puzzle";
import type { DragState, Orient, Placed } from "@/types";
import "./PuzzleBoard.css";

interface PuzzleBoardProps {
  svgRef: RefObject<SVGSVGElement | null>;
  placed: Placed[];
  getOrient: (id: string) => Orient;
  targets: Set<string>;
  errorIds: Set<string>;
  drag: DragState | null;
}

export function PuzzleBoard({
  svgRef,
  placed,
  getOrient,
  targets,
  errorIds,
  drag,
}: PuzzleBoardProps) {
  const ghostDef = drag ? PIECES.find((p) => p.id === drag.id)! : null;
  const ghostCol = drag ? Math.round((drag.curX - BOARD_X - drag.grabX) / CELL) : 0;
  const ghostRow = drag ? Math.round((drag.curY - BOARD_Y - drag.grabY) / CELL) : 0;
  const overBoard = drag
    ? drag.curX >= BOARD_X &&
      drag.curX <= BOARD_X + BOARD_W &&
      drag.curY >= BOARD_Y &&
      drag.curY <= BOARD_Y + BOARD_H
    : false;

  return (
    <svg ref={svgRef} viewBox={`0 0 ${SVG_W} ${SVG_H}`} className="puzzle-svg">
      <rect x={0} y={0} width={SVG_W} height={SVG_H} rx={28} fill="#11133C" />
      <g transform={`translate(${BOARD_X},${BOARD_Y})`}>
        <path d={BOARD_PATH} fill="#FFFFFF" />

        {Object.entries(GRID).map(([key, label]) => {
          const [col, row] = key.split(",").map(Number);
          const isTarget = targets.has(label);
          return (
            <g key={key}>
              {isTarget && (
                <rect
                  x={col * CELL + 4}
                  y={row * CELL + 4}
                  width={CELL - 8}
                  height={CELL - 8}
                  fill="#F9D4BB"
                  rx={R}
                />
              )}
              <text
                x={col * CELL + CELL / 2}
                y={row * CELL + CELL / 2}
                textAnchor="middle"
                dominantBaseline="central"
                className={`cell-text${isTarget ? " target" : ""}`}
              >
                {label}
              </text>
            </g>
          );
        })}

        <svg
          x={(400 - 201) / 2}
          y={700 + (100 - 50) / 2}
          width={201}
          height={50}
          viewBox="0 0 201 50"
          preserveAspectRatio="xMidYMid meet"
        >
          <path
            d="M136.584 16.3943L126.87 41.3227L117.08 16.3943H109.439L123.045 48.6099H129.987L143.602 16.3943H136.584ZM98.1158 16.3943V33.4035C98.1158 39.5114 95.1334 43.0581 89.9268 43.0581C84.7203 43.0581 81.7294 39.5114 81.7294 33.4035V16.3943H74.9222V33.6815C74.9222 43.2687 80.6848 49.3008 89.9184 49.3008C99.152 49.3008 104.915 43.2603 104.915 33.6815V16.3943H98.1073H98.1158ZM53.7421 15.6276C51.1978 15.6276 48.6788 16.2005 46.3956 17.3126C40.7341 20.0758 37.162 25.8551 37.221 32.1567C37.221 40.4212 44.9297 50 51.5264 50C53.1945 49.9832 54.7362 49.1238 55.6209 47.7085C58.3337 43.6142 61.1054 41.2553 65.1999 39.444C69.0248 37.7759 70.061 36.1078 70.061 31.8787C70.061 22.7127 62.9083 15.6276 53.7421 15.6276ZM60.9622 37.2199C58.182 38.9554 56.7329 40.4128 55.6124 42.7043C55.1491 43.6226 54.2055 44.187 53.1777 44.1618C48.7293 44.1618 43.666 38.3235 43.666 33.1929C43.666 27.4305 47.9037 23.1255 53.6663 23.1255C59.134 23.1424 63.5486 27.5906 63.5234 33.0581C63.5234 33.1003 63.5234 33.1508 63.5234 33.1929C63.5234 34.9958 62.8999 36.0404 60.9538 37.2199H60.9622ZM16.9424 15.6276C13.1259 15.5855 9.43583 17.0345 6.66406 19.6546L6.59667 0.00842479H0V48.6099H6.80729V45.3496C9.58749 47.8517 13.2017 49.2334 16.9424 49.2334C26.1086 49.2334 33.0507 41.9461 33.0507 32.4347C33.0507 22.9233 26.1086 15.6361 16.9424 15.6361V15.6276ZM16.3863 42.9823C10.8259 42.9823 6.66406 38.4667 6.66406 32.4263C6.66406 26.3858 10.8259 21.8703 16.3863 21.8703C21.9467 21.8703 26.1086 26.3858 26.1086 32.4263C26.1086 38.4667 21.9467 42.9823 16.3863 42.9823ZM201 16.3858H191.143L191.067 0H184.47V16.3858H179.938V22.2831H184.47V48.6015H191.21L191.143 22.2831H201V16.3858Z"
            fill="white"
          />
          <path
            d="M177.149 34.6083H152.254C152.759 37.7338 153.998 40.337 156.82 41.9208C158.311 42.7211 159.979 43.134 161.673 43.1087C164.605 43.1508 167.376 42.5611 169.744 40.6992C170.46 40.0842 171.142 39.4271 171.783 38.7363L176.332 43.1761C175.422 44.2713 174.369 45.2401 173.206 46.0489C169.449 48.6773 165.253 49.6377 160.746 49.385C157.09 49.2586 153.593 47.8517 150.872 45.4086C147.789 42.6369 146.163 39.0986 145.708 34.9958C145.236 31.4659 145.775 27.8686 147.275 24.6335C149.659 19.663 153.661 16.8745 159.011 16.0489C162.322 15.4676 165.725 15.9393 168.75 17.3968C172.987 19.4861 175.447 23.0329 176.627 27.5484C177.217 29.8484 177.394 32.2409 177.158 34.5998L177.149 34.6083ZM152.389 29.1491H170.207C169.634 25.0548 166.239 21.9292 162.111 21.7018C156.93 21.4069 153.273 24.2039 152.389 29.1491Z"
            fill="white"
          />
        </svg>

        {placed.map(({ id, gridCol, gridRow }) => {
          const def = PIECES.find((p) => p.id === id)!;
          const { rot, flipped } = getOrient(id);
          const os = orientStr(rot, flipped, def.W, def.H);
          const hasError = errorIds.has(id);
          return (
            <g
              key={id}
              data-pid={id}
              data-loc="board"
              transform={`translate(${gridCol * CELL},${gridRow * CELL})${os ? ` ${os}` : ""}`}
              style={{ cursor: "grab" }}
            >
              <path d={def.path} fill={hasError ? "rgba(235,29,75,0.2)" : def.color} />
              {hasError && (
                <path
                  d={def.path}
                  fill="none"
                  stroke="#555"
                  strokeWidth={6}
                  strokeDasharray="12 8"
                  strokeLinejoin="round"
                />
              )}
            </g>
          );
        })}

        {overBoard &&
          ghostDef &&
          (() => {
            const { rot, flipped } = getOrient(drag!.id);
            const os = orientStr(rot, flipped, ghostDef.W, ghostDef.H);
            return (
              <g
                transform={`translate(${ghostCol * CELL},${ghostRow * CELL})${os ? ` ${os}` : ""}`}
                style={{ pointerEvents: "none" }}
              >
                <path
                  d={ghostDef.path}
                  fill="rgba(0,0,0,0.06)"
                  stroke={ghostDef.color}
                  strokeOpacity={0.2}
                  strokeWidth={9}
                  strokeDasharray="16 9"
                  strokeLinejoin="round"
                />
              </g>
            );
          })()}
      </g>
    </svg>
  );
}
