import { useRef } from "react";
import {
  FaAngleLeft,
  FaAngleRight,
  FaCalendarCheck,
  FaCalendarDays,
  FaPuzzlePiece,
} from "react-icons/fa6";
import { addDays, formatDisplay, toInputValue } from "@/puzzle";
import "./DateNav.css";

interface DateNavProps {
  date: Date;
  setDate: (d: Date) => void;
  solving: boolean;
  solved: boolean;
  onOpenModal: () => void;
}

export function DateNav({ date, setDate, solving, solved, onOpenModal }: DateNavProps) {
  const datePickerRef = useRef<HTMLInputElement>(null);

  return (
    <div className="date-nav">
      <button
        className="nav-btn"
        data-tooltip="Gå til forrige dato"
        onClick={() => setDate(addDays(date, -1))}
      >
        <FaAngleLeft /> Forrige
      </button>
      <div className="date-center">
        <span className="date-label">{formatDisplay(date)}</span>
        <button
          className="nav-btn icon-btn"
          data-tooltip="Velg dato"
          onClick={() => datePickerRef.current?.showPicker()}
        >
          <FaCalendarDays />
        </button>
        <button
          className={`nav-btn icon-btn solve-icon-btn${solved ? " solve-icon-btn--solved" : ""}`}
          data-tooltip={solved ? "Løst!" : "Løs puslespillet"}
          onClick={() => {
            if (!solved) onOpenModal();
          }}
          disabled={solving}
        >
          {solved ? <FaCalendarCheck /> : <FaPuzzlePiece />}
        </button>
      </div>
      <button
        className="nav-btn"
        data-tooltip="Gå til neste dato"
        onClick={() => setDate(addDays(date, 1))}
      >
        Neste <FaAngleRight />
      </button>
      <input
        ref={datePickerRef}
        type="date"
        aria-label="Velg dato"
        value={toInputValue(date)}
        onChange={(e) => {
          if (e.target.value) setDate(new Date(`${e.target.value}T12:00:00`));
        }}
        style={{ position: "absolute", opacity: 0, pointerEvents: "none", width: 0, height: 0 }}
      />
    </div>
  );
}
