import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { X, Lock, Mail, ShieldAlert } from "lucide-react";

interface AuthModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
    const { login, quickLogin, error } = useAuth();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);

    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            await login(email, password);
            onClose();
        } catch {
            // Error handled by AuthContext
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
            <div className="bg-gray-900 border border-gray-800 rounded-2xl w-full max-w-md p-6 shadow-2xl relative">
                <button
                    onClick={onClose}
                    className="absolute top-5 right-5 text-gray-400 hover:text-white"
                >
                    <X className="h-5 w-5" />
                </button>

                <div className="flex items-center space-x-3 mb-4">
                    <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-sky-500 to-indigo-600 flex items-center justify-center">
                        <ShieldAlert className="h-6 w-6 text-white" />
                    </div>
                    <div>
                        <h2 className="text-lg font-bold text-white">Crisis Management Sign In</h2>
                        <p className="text-xs text-gray-400">Secure JWT Authentication</p>
                    </div>
                </div>

                {error && (
                    <div className="mb-4 p-3 bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs rounded-xl">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4 text-sm">
                    <div>
                        <label className="block text-xs font-semibold text-gray-300 mb-1">Email</label>
                        <div className="relative">
                            <Mail className="h-4 w-4 text-gray-500 absolute left-3 top-3" />
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="user@crisis.org"
                                className="w-full bg-gray-800 border border-gray-700 rounded-xl pl-9 pr-3 py-2.5 text-white focus:outline-none focus:border-sky-500"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-gray-300 mb-1">Password</label>
                        <div className="relative">
                            <Lock className="h-4 w-4 text-gray-500 absolute left-3 top-3" />
                            <input
                                type="password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                className="w-full bg-gray-800 border border-gray-700 rounded-xl pl-9 pr-3 py-2.5 text-white focus:outline-none focus:border-sky-500"
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white font-semibold py-2.5 rounded-xl shadow-lg shadow-sky-500/20 text-sm transition"
                    >
                        {loading ? "Signing In..." : "Sign In with Password"}
                    </button>
                </form>

                <div className="mt-5 pt-4 border-t border-gray-800">
                    <p className="text-[11px] text-gray-400 text-center uppercase tracking-wider font-semibold mb-2">
                        1-Click Test Accounts (From Seeder)
                    </p>
                    <div className="grid grid-cols-3 gap-2 text-xs">
                        <button
                            onClick={() => handleQuick("admin")}
                            className="p-2 bg-gray-800 hover:bg-gray-750 border border-gray-700 rounded-lg text-sky-400 font-semibold truncate"
                        >
                            SuperAdmin
                        </button>
                        <button
                            onClick={() => handleQuick("manager")}
                            className="p-2 bg-gray-800 hover:bg-gray-750 border border-gray-700 rounded-lg text-indigo-400 font-semibold truncate"
                        >
                            CrisisManager
                        </button>
                        <button
                            onClick={() => handleQuick("responder")}
                            className="p-2 bg-gray-800 hover:bg-gray-750 border border-gray-700 rounded-lg text-emerald-400 font-semibold truncate"
                        >
                            Responder
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};