import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { X, Lock, Mail, ShieldAlert, Eye, EyeOff, User, Phone, HeartHandshake } from "lucide-react";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  const { login, register, error } = useAuth();
  const { t } = useLanguage();
  const [mode, setMode] = useState<"signin" | "register">("signin");
  
  // Form states
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [role, setRole] = useState<"Citizen" | "Volunteer">("Citizen");
  
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const resetForm = () => {
    setEmail("");
    setPassword("");
    setFirstName("");
    setLastName("");
    setPhoneNumber("");
    setShowPassword(false);
  };

  // Reset form whenever modal closes or opens fresh
  useEffect(() => {
    if (!isOpen) {
      resetForm();
      setMode("signin");
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === "signin") {
        await login(email, password);
      } else {
        await register({
          email,
          password,
          firstName,
          lastName,
          phoneNumber: phoneNumber.trim() || undefined,
          role,
        });
      }
      resetForm();
      onClose();
    } catch {
      // Handled by AuthContext
    } finally {
      setLoading(false);
    }
  };

  const switchMode = (newMode: "signin" | "register") => {
    setMode(newMode);
    setPassword(""); // Never carry over password between modes
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      className="fixed inset-0 !mt-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm overflow-y-auto"
    >
      <div className="bg-surface border border-line w-full max-w-md p-6 sm:p-7 rounded-2xl shadow-2xl relative text-fg font-ui space-y-5 my-8">
        {/* Close Button */}
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close"
          className="absolute top-5 right-5 text-muted hover:text-fg p-1.5 rounded-lg hover:bg-surface-subtle transition cursor-pointer"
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
              {mode === "signin" ? t("authSignInTitle") : t("authRegisterTitle")}
            </h2>
            <p className="text-xs text-muted">
              {mode === "signin"
                ? "Secure role-based incident operations"
                : "Register for relief assistance or field volunteering"}
            </p>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-600 rounded-lg text-xs font-semibold">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {/* Registration-only fields */}
          {mode === "register" && (
            <>
              {/* Account Type Selector */}
              <div>
                <label className="block text-xs font-bold text-muted uppercase tracking-wider mb-1.5">
                  Registering As:
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setRole("Citizen")}
                    className={`h-9 px-3 rounded-lg border text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                      role === "Citizen"
                        ? "bg-accent/10 border-accent text-accent font-bold shadow-xs"
                        : "bg-surface border-line text-muted hover:text-fg hover:bg-surface-subtle"
                    }`}
                  >
                    <User className="h-3.5 w-3.5" />
                    <span>Citizen (Victim / Resident)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole("Volunteer")}
                    className={`h-9 px-3 rounded-lg border text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                      role === "Volunteer"
                        ? "bg-accent/10 border-accent text-accent font-bold shadow-xs"
                        : "bg-surface border-line text-muted hover:text-fg hover:bg-surface-subtle"
                    }`}
                  >
                    <HeartHandshake className="h-3.5 w-3.5" />
                    <span>Volunteer (Field Helper)</span>
                  </button>
                </div>
              </div>

              {/* Name Fields */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="reg-first-name" className="block text-xs font-bold text-muted uppercase tracking-wider mb-1">
                    First Name *
                  </label>
                  <input
                    id="reg-first-name"
                    type="text"
                    required
                    autoComplete="given-name"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="Kasun"
                    className="w-full h-10 bg-surface border border-line-strong rounded-lg px-3 text-sm text-fg focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition"
                  />
                </div>
                <div>
                  <label htmlFor="reg-last-name" className="block text-xs font-bold text-muted uppercase tracking-wider mb-1">
                    Last Name *
                  </label>
                  <input
                    id="reg-last-name"
                    type="text"
                    required
                    autoComplete="family-name"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="Perera"
                    className="w-full h-10 bg-surface border border-line-strong rounded-lg px-3 text-sm text-fg focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition"
                  />
                </div>
              </div>

              {/* Phone Field */}
              <div>
                <label htmlFor="reg-phone" className="block text-xs font-bold text-muted uppercase tracking-wider mb-1">
                  Phone Number (Optional)
                </label>
                <div className="relative">
                  <Phone className="h-4 w-4 text-muted absolute left-3.5 top-3" />
                  <input
                    id="reg-phone"
                    type="tel"
                    autoComplete="tel"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="+94 77 123 4567"
                    className="w-full h-10 bg-surface border border-line-strong rounded-lg pl-10 pr-3 text-sm text-fg focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition"
                  />
                </div>
              </div>
            </>
          )}

          {/* Email Field */}
          <div>
            <label htmlFor="auth-email" className="block text-xs font-bold text-muted uppercase tracking-wider mb-1">
              Email Address *
            </label>
            <div className="relative">
              <Mail className="h-4 w-4 text-muted absolute left-3.5 top-3" />
              <input
                id="auth-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@crisis.org"
                className="w-full h-10 bg-surface border border-line-strong rounded-lg pl-10 pr-3 text-sm text-fg focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition"
              />
            </div>
          </div>

          {/* Password Field */}
          <div>
            <label htmlFor="auth-pass" className="block text-xs font-bold text-muted uppercase tracking-wider mb-1">
              Password * {mode === "register" && <span className="text-[11px] font-normal text-muted">(min. 6 chars)</span>}
            </label>
            <div className="relative">
              <Lock className="h-4 w-4 text-muted absolute left-3.5 top-3" />
              <input
                id="auth-pass"
                type={showPassword ? "text" : "password"}
                required
                minLength={6}
                autoComplete={mode === "register" ? "new-password" : "current-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full h-10 bg-surface border border-line-strong rounded-lg pl-10 pr-10 text-sm text-fg font-mono focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-2.5 top-2.5 text-muted hover:text-fg p-1 rounded-md cursor-pointer"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-11 bg-accent hover:bg-accent-hover text-on-accent font-semibold text-sm rounded-lg shadow-xs hover:shadow transition mt-3 flex items-center justify-center cursor-pointer"
          >
            {loading
              ? mode === "signin"
                ? "Authenticating..."
                : "Creating account..."
              : mode === "signin"
              ? t("authSubmitLogin")
              : t("authSubmitRegister")}
          </button>
        </form>

        {/* Toggle between Sign In and Register */}
        <div className="pt-3 border-t border-line text-center text-xs text-muted">
          {mode === "signin" ? (
            <p>
              {t("authNoAccount")}{" "}
              <button
                type="button"
                onClick={() => switchMode("register")}
                className="text-accent font-bold hover:underline cursor-pointer ml-1"
              >
                {t("authRegisterLink")}
              </button>
            </p>
          ) : (
            <p>
              {t("authHaveAccount")}{" "}
              <button
                type="button"
                onClick={() => switchMode("signin")}
                className="text-accent font-bold hover:underline cursor-pointer ml-1"
              >
                {t("authLoginLink")}
              </button>
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
