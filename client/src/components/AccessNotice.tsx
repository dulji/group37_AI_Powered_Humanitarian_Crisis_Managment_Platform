import React from "react";
import { ShieldAlert, LogIn, Lock } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";

interface AccessNoticeProps {
  title: string;
  description: string;
  currentRole?: string | null;
  isAuthenticated: boolean;
  onOpenLogin?: () => void;
  compact?: boolean;
}

export const AccessNotice: React.FC<AccessNoticeProps> = ({
  title,
  description,
  currentRole,
  isAuthenticated,
  onOpenLogin,
  compact = false,
}) => {
  const { t } = useLanguage();

  return (
    <div
      role="status"
      className={`bg-surface border border-line rounded-2xl shadow-card text-center flex flex-col items-center justify-center font-ui ${
        compact ? "p-8 sm:p-10" : "p-10 sm:p-14"
      }`}
    >
      <div className="h-12 w-12 rounded-xl bg-accent/10 border border-accent/20 text-accent flex items-center justify-center mb-4">
        {isAuthenticated ? (
          <ShieldAlert className="h-6 w-6" />
        ) : (
          <Lock className="h-6 w-6" />
        )}
      </div>

      <h3 className="text-lg sm:text-xl font-extrabold text-fg">{title}</h3>

      <p className="text-sm text-muted max-w-lg mt-2 leading-relaxed">
        {description}
      </p>

      <div className="flex flex-wrap items-center justify-center gap-2 mt-5 text-xs">
        <span className="px-3 py-1.5 rounded-md bg-surface-subtle border border-line text-muted font-medium">
          {isAuthenticated && currentRole ? (
            <>
              {t("accessSignedInAs")}{" "}
              <strong className="text-fg font-semibold">{currentRole}</strong>
            </>
          ) : (
            <span>{t("accessNotSignedIn")}</span>
          )}
        </span>
      </div>

      {!isAuthenticated && onOpenLogin && (
        <button
          type="button"
          onClick={onOpenLogin}
          className="mt-6 h-10 px-5 bg-accent hover:bg-accent-hover text-on-accent text-xs font-semibold rounded-lg shadow-xs inline-flex items-center gap-2 transition cursor-pointer"
        >
          <LogIn className="h-4 w-4" />
          <span>{t("accessSignInBtn")}</span>
        </button>
      )}
    </div>
  );
};
