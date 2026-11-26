import React from "react";
import { Radio, Cpu } from "lucide-react";

interface StatusStripProps {
  online?: boolean;
  outboxPendingCount?: number;
  aiMode?: "Gemini" | "Standard";
}

export const StatusStrip: React.FC<StatusStripProps> = ({
  online = true,
  outboxPendingCount = 0,
  aiMode = "Standard",
}) => {
  return (
    <div className="w-full bg-surface-subtle/80 border-b border-line px-4 sm:px-8 py-1.5 flex flex-wrap items-center justify-between gap-3 text-xs text-muted font-ui">
      {/* Online / Offline status */}
      <div className="flex items-center gap-2">
        <span
          className={`h-2 w-2 rounded-full ${
            online ? "bg-emerald-500 shadow-xs" : "bg-slate-400"
          }`}
        />
        <span className="font-semibold text-fg">
          {online ? "System Online" : "Offline · Local Queue Mode"}
        </span>
      </div>

      {/* Operational State Indicators */}
      <div className="flex items-center gap-5">
        <div className="flex items-center gap-1.5">
          <Radio className="h-3.5 w-3.5 text-muted" />
          <span>
            Outbox:{" "}
            <strong className="font-mono text-fg">
              {outboxPendingCount === 0
                ? "All events delivered"
                : `${outboxPendingCount} pending`}
            </strong>
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <Cpu className="h-3.5 w-3.5 text-muted" />
          <span>
            AI Engine:{" "}
            <strong className="text-fg">
              {!online ? (
                <span className="text-muted italic">Unavailable (Offline)</span>
              ) : aiMode === "Gemini" ? (
                <span className="text-accent font-bold">Google Gemini 3.5 Flash (Live)</span>
              ) : (
                "Standard Rules Engine"
              )}
            </strong>
          </span>
        </div>
      </div>
    </div>
  );
};
