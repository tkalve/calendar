import { useRef, useCallback, useEffect } from "react";

const decode = (input: string): { name: string; sequence: string[] } => {
  const sequence = atob(input).split("|");
  const name = sequence.shift() || "";
  return { name, sequence };
};

export function useCheatCode(input: string, callback: () => void): void {
  const { name, sequence } = decode(input);
  const buffer = useRef<string[]>([]);

  const keySequence = useCallback(
    (event: KeyboardEvent) => {
      if (event.defaultPrevented) return;

      if (event.key === sequence[buffer.current.length]) {
        buffer.current = [...buffer.current, event.key];
      } else {
        buffer.current = [];
      }

      if (buffer.current.length === sequence.length) {
        if (sequence.toString() === buffer.current.toString()) {
          console.trace("Code entered: ", name);
          callback();
        }
      }
    },
    [sequence, callback]
  );

  useEffect(() => {
    document.addEventListener("keydown", keySequence);
    return () => document.removeEventListener("keydown", keySequence);
  }, [keySequence]);
}
