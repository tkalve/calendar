import "./CheatToast.css";

interface CheatToastProps {
  code: string | null;
}

export function CheatToast({ code }: CheatToastProps) {
  if (!code) return null;

  return (
    <div className="cheat-toast">
      <span className="cheat-toast__label">Dagens kode</span>
      <span className="cheat-toast__code">{code}</span>
    </div>
  );
}
