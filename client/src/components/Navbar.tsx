import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { LogOut, LogIn, Languages, Sun, Moon, User } from "lucide-react";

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
        <div className="flex items-center gap-2.5">
          <svg
            viewBox="0 0 24 24"
            className="h-12 w-12 shrink-0 text-accent"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <path
              d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M12 8v8M8 12h8"
              stroke="var(--fg)"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
          </svg>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-xl tracking-tight text-fg">
                Saven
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
                title="Sign out of Saven"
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
