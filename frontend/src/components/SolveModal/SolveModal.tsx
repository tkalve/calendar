import { useEffect, useRef, useState } from "react";
import { getDateCode } from "@/utils/dateCode";
import "./SolveModal.css";

interface SolveModalProps {
  date: Date;
  solving: boolean;
  onClose: () => void;
  onSubmitCode: (code: string) => void;
  onFreePlay: () => void;
}

export function SolveModal({ date, solving, onClose, onSubmitCode, onFreePlay }: SolveModalProps) {
  const [codeInput, setCodeInput] = useState("");
  const [codeError, setCodeError] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.showModal();
    // Close on click outside (backdrop)
    const handleClick = (e: MouseEvent) => {
      if ((e.target as Element) === dialog) onClose();
    };
    dialog.addEventListener("click", handleClick);
    return () => dialog.removeEventListener("click", handleClick);
  }, [onClose]);

  const handleSubmit = () => {
    const code = codeInput.toUpperCase();
    if (code !== getDateCode(date)) {
      setCodeError(true);
      return;
    }
    onSubmitCode(code);
  };

  return (
    <dialog ref={dialogRef} className="modal-backdrop" onClose={onClose}>
      <div className="modal">
        <button className="modal-close" onClick={onClose} aria-label="Lukk">
          ✕
        </button>
        <h2 className="modal-title">Vil du ha løsningen?</h2>
        <p className="modal-body">
          Godsnakk med <strong>@tkalve</strong> for å få dagens kode. Han liker godt Monster Ultra
          Strawberry og Twist (Nøtti, Marsipan, Cocos og Nougatcrisp er favorittene).
        </p>
        <input
          className={`modal-input${codeError ? " modal-input--error" : ""}`}
          type="text"
          maxLength={4}
          placeholder="Kode"
          aria-label="Kode"
          value={codeInput}
          autoFocus
          onChange={(e) => {
            setCodeInput(e.target.value.toUpperCase());
            setCodeError(false);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleSubmit();
          }}
          spellCheck={false}
        />
        {codeError && <p className="modal-error">Feil kode – prøv igjen.</p>}
        <div className="modal-actions">
          <button
            className="modal-btn modal-btn--primary"
            onClick={handleSubmit}
            disabled={solving || codeInput.length === 0}
          >
            {solving ? "Løser…" : "Løs med kode"}
          </button>
          <button
            className="modal-btn modal-btn--secondary"
            onClick={onFreePlay}
            disabled={solving}
          >
            Prøv gratis
          </button>
        </div>
      </div>
    </dialog>
  );
}
