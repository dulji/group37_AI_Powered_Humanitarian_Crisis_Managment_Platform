import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { ShieldAlert, LogOut, LogIn, Languages, Sun, Moon, User } from "lucide-react";

interface NavbarProps {
  onOpenLogin: () => void;
}

const THEME_STORAGE_KEY = "crisissync_theme";

function getInitialTheme(): boolean {
  if (typeof window === "undefined") return false;
  const saved = localStorage.getItem(THEME_STORAGE_KEY);
  if (saved === "dark") return true;
  if (saved === "light") return false;
  const attr = document.documentElement.getAttribute("data-theme");
  if (attr === "dark") return true;
  if (attr === "light") return false;
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenLogin }) => {
  const { user, isAuthenticated, logout } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const [isDark, setIsDark] = useState<boolean>(getInitialTheme);

  useEffect(() => {
    const root = document.documentElement;
    const theme = isDark ? "dark" : "light";
    root.setAttribute("data-theme", theme);
    root.classList.toggle("dark", isDark);
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  }, [isDark]);

  const toggleTheme = () => {
    setIsDark((prev) => !prev);
  };

  return (
    <header className="bg-surface border-b border-line sticky top-0 z-40 text-fg shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-[60px] flex flex-wrap items-center justify-between gap-4 py-2">
        {/* Brand / Logo */}
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 bg-accent/10 border border-accent/20 rounded-lg flex items-center justify-center shrink-0 text-accent">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-xl tracking-tight text-fg">
                CrisisSync
              </span>
              <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded-md border border-line bg-surface-subtle text-muted">
                Group 37
              </span>
            </div>
            <p className="text-xs text-muted hidden sm:block">
              {t("brandSubtitle")}
            </p>
          </div>
        </div>

        {/* Controls: Language, Theme, Auth */}
        <div className="flex items-center gap-2.5 flex-wrap">
          {/* Language Switcher */}
          <div className="flex items-center rounded-lg border border-line bg-surface-subtle p-0.5 text-xs font-semibold">
            <Languages className="h-3.5 w-3.5 text-muted mx-1.5" />
            <button
              type="button"
              onClick={() => setLanguage("en")}
              className={`px-2.5 py-1 rounded-md transition cursor-pointer ${
                language === "en"
                  ? "bg-surface text-fg shadow-xs font-bold"
                  : "text-muted hover:text-fg"
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => setLanguage("si")}
              className={`px-2.5 py-1 rounded-md transition cursor-pointer ${
                language === "si"
                  ? "bg-surface text-fg shadow-xs font-bold"
                  : "text-muted hover:text-fg"
              }`}
            >
              සිංහල
            </button>
            <button
              type="button"
              onClick={() => setLanguage("ta")}
              className={`px-2.5 py-1 rounded-md transition cursor-pointer ${
                language === "ta"
                  ? "bg-surface text-fg shadow-xs font-bold"
                  : "text-muted hover:text-fg"
              }`}
            >
              தமிழ்
            </button>
          </div>

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
            className="h-9 px-2.5 bg-surface border border-line rounded-lg text-fg hover:bg-surface-subtle flex items-center gap-1.5 text-xs font-semibold shadow-xs transition cursor-pointer"
          >
            {isDark ? <Sun className="h-4 w-4 text-accent" /> : <Moon className="h-4 w-4 text-muted" />}
            <span className="hidden md:inline">{isDark ? t("lightMode") : t("darkMode")}</span>
          </button>

          {/* Auth Action & Active User Profile */}
          {isAuthenticated ? (
            <div className="flex items-center gap-2">
              <div className="hidden sm:flex items-center gap-2 px-3 py-1 bg-surface-subtle border border-line rounded-lg text-xs">
                <User className="h-3.5 w-3.5 text-accent" />
                <span className="font-semibold text-fg">{user?.email}</span>
                <span className="text-[10px] font-mono font-bold uppercase px-1.5 py-0.5 bg-surface border border-line rounded text-muted">
                  {user?.role}
                </span>
              </div>
              <button
                type="button"
                onClick={logout}
                title="Sign out of CrisisSync"
                className="h-9 px-3 bg-surface border border-line rounded-lg text-fg hover:bg-surface-subtle flex items-center gap-1.5 text-xs font-semibold shadow-xs transition cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5 text-muted" />
                <span>{t("logOut")}</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenLogin}
              className="h-9 px-4 bg-accent hover:bg-accent-hover text-on-accent rounded-lg text-xs font-semibold shadow-xs flex items-center gap-1.5 transition cursor-pointer"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>{t("logIn")}</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
