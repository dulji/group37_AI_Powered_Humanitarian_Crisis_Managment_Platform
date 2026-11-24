import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { X, Lock, Mail, ShieldAlert, Eye, EyeOff } from "lucide-react";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  const { login, quickLogin, error } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
      onClose();
    } catch {
      // Handled by AuthContext
    } finally {
      setLoading(false);
    }
  };

  const handleQuick = async (role: "admin" | "manager" | "responder") => {
    setLoading(true);
    try {
      await quickLogin(role);
      onClose();
    } catch {
      // Handled
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs"
    >
      <div className="bg-surface border border-line w-full max-w-md p-6 sm:p-7 rounded-2xl shadow-2xl relative text-fg font-ui space-y-5">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute top-5 right-5 text-muted hover:text-fg p-1.5 rounded-lg hover:bg-surface-subtle transition"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3 pb-3 border-b border-line">
          <div className="h-10 w-10 bg-accent/10 border border-accent/20 rounded-lg flex items-center justify-center shrink-0 text-accent">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <div>
            <h2 id="auth-modal-title" className="text-xl font-extrabold text-fg">
              Sign In to CrisisSync
            </h2>
            <p className="text-xs text-muted">
              Secure role-based incident operations
            </p>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-600 rounded-lg text-xs font-semibold">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="auth-email" className="block text-xs font-bold text-muted uppercase tracking-wider mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="h-4 w-4 text-muted absolute left-3.5 top-3" />
              <input
                id="auth-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@crisis.org"
                className="w-full h-10 bg-surface border border-line-strong rounded-lg pl-10 pr-3 text-sm text-fg focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition"
              />
            </div>
          </div>

          <div>
            <label htmlFor="auth-pass" className="block text-xs font-bold text-muted uppercase tracking-wider mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="h-4 w-4 text-muted absolute left-3.5 top-3" />
              <input
                id="auth-pass"
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full h-10 bg-surface border border-line-strong rounded-lg pl-10 pr-10 text-sm text-fg font-mono focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-2.5 top-2.5 text-muted hover:text-fg p-1 rounded-md"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-11 bg-accent hover:bg-accent-hover text-on-accent font-semibold text-sm rounded-lg shadow-xs hover:shadow transition mt-2 flex items-center justify-center"
          >
            {loading ? "Authenticating..." : "Sign in"}
          </button>
        </form>

        {/* Demo Accounts */}
        <div className="pt-3 border-t border-line">
          <p className="text-xs font-semibold text-muted uppercase tracking-wider text-center mb-2.5">
            Quick-fill demo roles:
          </p>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => handleQuick("admin")}
              className="h-9 bg-surface border border-line hover:bg-surface-subtle text-fg text-xs font-semibold rounded-lg shadow-xs transition text-center"
            >
              SuperAdmin
            </button>
            <button
              type="button"
              onClick={() => handleQuick("manager")}
              className="h-9 bg-surface border border-line hover:bg-surface-subtle text-fg text-xs font-semibold rounded-lg shadow-xs transition text-center"
            >
              Manager
            </button>
            <button
              type="button"
              onClick={() => handleQuick("responder")}
              className="h-9 bg-surface border border-line hover:bg-surface-subtle text-fg text-xs font-semibold rounded-lg shadow-xs transition text-center"
            >
              Responder
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
