import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { ShieldAlert, LogOut, LogIn, Languages, Sun, Moon } from "lucide-react";

interface NavbarProps {
  onOpenLogin: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenLogin }) => {
  const { user, isAuthenticated, logout, quickLogin } = useAuth();
  const [lang, setLang] = useState<"en" | "si" | "ta">("en");
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof window !== "undefined") {
      return document.documentElement.getAttribute("data-theme") === "dark";
    }
    return false;
  });

  const toggleTheme = () => {
    const nextDark = !isDark;
    setIsDark(nextDark);
    if (nextDark) {
      document.documentElement.setAttribute("data-theme", "dark");
    } else {
      document.documentElement.setAttribute("data-theme", "light");
    }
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
              Humanitarian Crisis Management Platform
            </p>
          </div>
        </div>

        {/* Controls: Language, Theme, Role, Auth */}
        <div className="flex items-center gap-2.5 flex-wrap">
          {/* Language Switcher */}
          <div className="flex items-center rounded-lg border border-line bg-surface-subtle p-0.5 text-xs font-semibold">
            <Languages className="h-3.5 w-3.5 text-muted mx-1.5" />
            <button
              type="button"
              onClick={() => setLang("en")}
              className={`px-2.5 py-1 rounded-md transition ${
                lang === "en"
                  ? "bg-surface text-fg shadow-xs font-bold"
                  : "text-muted hover:text-fg"
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => setLang("si")}
              className={`px-2.5 py-1 rounded-md transition ${
                lang === "si"
                  ? "bg-surface text-fg shadow-xs font-bold"
                  : "text-muted hover:text-fg"
              }`}
            >
              සිංහල
            </button>
            <button
              type="button"
              onClick={() => setLang("ta")}
              className={`px-2.5 py-1 rounded-md transition ${
                lang === "ta"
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
            className="h-9 px-2.5 bg-surface border border-line rounded-lg text-fg hover:bg-surface-subtle flex items-center gap-1.5 text-xs font-semibold shadow-xs transition"
          >
            {isDark ? <Sun className="h-4 w-4 text-accent" /> : <Moon className="h-4 w-4 text-muted" />}
            <span className="hidden md:inline">{isDark ? "Light" : "Dark"}</span>
          </button>

          {/* Demo Roles */}
          <div className="hidden lg:flex items-center rounded-lg border border-line bg-surface-subtle p-0.5 text-xs font-semibold">
            <span className="text-muted px-2 text-[11px] font-mono">Role:</span>
            <button
              type="button"
              onClick={() => quickLogin("admin")}
              className={`px-2.5 py-1 rounded-md transition ${
                user?.role === "SuperAdmin"
                  ? "bg-surface text-fg shadow-xs font-bold"
                  : "text-muted hover:text-fg"
              }`}
            >
              SuperAdmin
            </button>
            <button
              type="button"
              onClick={() => quickLogin("manager")}
              className={`px-2.5 py-1 rounded-md transition ${
                user?.role === "CrisisManager"
                  ? "bg-surface text-fg shadow-xs font-bold"
                  : "text-muted hover:text-fg"
              }`}
            >
              Manager
            </button>
            <button
              type="button"
              onClick={() => quickLogin("responder")}
              className={`px-2.5 py-1 rounded-md transition ${
                user?.role === "FieldResponder" || user?.role === "ReliefCoordinator"
                  ? "bg-surface text-fg shadow-xs font-bold"
                  : "text-muted hover:text-fg"
              }`}
            >
              Responder
            </button>
          </div>

          {/* Auth Action */}
          {isAuthenticated ? (
            <button
              type="button"
              onClick={logout}
              title={`Signed in as ${user?.email} (${user?.role})`}
              className="h-9 px-3.5 bg-surface border border-line rounded-lg text-fg hover:bg-surface-subtle flex items-center gap-1.5 text-xs font-semibold shadow-xs transition"
            >
              <LogOut className="h-3.5 w-3.5 text-muted" />
              <span>Log out</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenLogin}
              className="h-9 px-4 bg-accent hover:bg-accent-hover text-on-accent rounded-lg text-xs font-semibold shadow-xs flex items-center gap-1.5 transition"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>Sign in</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
