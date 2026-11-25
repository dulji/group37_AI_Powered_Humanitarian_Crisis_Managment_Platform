import React, { useEffect, useState } from "react";
import { Undo2 } from "lucide-react";

interface UndoToastProps {
  message: string;
  onUndo: () => void;
  durationSeconds?: number;
  onDismiss: () => void;
}

export const UndoToast: React.FC<UndoToastProps> = ({
  message,
  onUndo,
  durationSeconds = 15,
  onDismiss,
}) => {
  const [secondsRemaining, setSecondsRemaining] = useState(durationSeconds);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused) return;
    if (secondsRemaining <= 0) {
      onDismiss();
      return;
    }

    const timer = setTimeout(() => {
      setSecondsRemaining((prev) => prev - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [secondsRemaining, isPaused, onDismiss]);

  return (
    <div
      role="status"
      aria-live="polite"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="fixed bottom-6 right-6 z-50 bg-surface border border-line text-fg p-4 rounded-xl shadow-xl flex items-center gap-4 max-w-md font-ui transition-all"
    >
      <div className="flex-1 text-sm">
        <p className="font-semibold text-fg">{message}</p>
        <span className="text-xs text-muted font-mono">
          Undo window: {secondsRemaining}s
        </span>
      </div>

      <button
        type="button"
        onClick={() => {
          onUndo();
          onDismiss();
        }}
        className="h-9 px-3.5 bg-accent hover:bg-accent-hover text-on-accent font-semibold text-xs rounded-lg shadow-xs flex items-center gap-1.5 transition"
      >
        <Undo2 className="h-4 w-4" />
        <span>Undo</span>
      </button>
    </div>
  );
};
