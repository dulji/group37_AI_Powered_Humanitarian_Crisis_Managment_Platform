import React from "react";
import { Radio, Cpu } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";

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
  const { t } = useLanguage();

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
          {online ? t("statusOnline") : t("statusOffline")}
        </span>
      </div>

      {/* Operational State Indicators */}
      <div className="flex items-center gap-5">
        <div className="flex items-center gap-1.5">
          <Radio className="h-3.5 w-3.5 text-muted" />
          <span>
            {t("outboxLabel")}:{" "}
            <strong className="font-mono text-fg">
              {outboxPendingCount === 0
                ? t("outboxAllDelivered")
                : `${outboxPendingCount} ${t("outboxPending")}`}
            </strong>
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <Cpu className="h-3.5 w-3.5 text-muted" />
          <span>
            {t("aiEngineLabel")}:{" "}
            <strong className="text-fg">
              {!online ? (
                <span className="text-muted italic">{t("aiUnavailable")}</span>
              ) : aiMode === "Gemini" ? (
                <span className="text-accent font-bold">{t("aiGeminiLive")}</span>
              ) : (
                t("aiStandard")
              )}
            </strong>
          </span>
        </div>
      </div>
    </div>
  );
};
