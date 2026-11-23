import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { ShieldAlert, LogOut, LogIn, ChevronDown } from "lucide-react";

interface NavbarProps {
    onOpenLogin: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenLogin }) => {
    const { user, isAuthenticated, logout, quickLogin } = useAuth();
    const [dropdownOpen, setDropdownOpen] = useState(false);

    return (
        <header className="bg-gray-900 border-b border-gray-800 sticky top-0 z-40 backdrop-blur-md bg-opacity-90">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">

                {/* Brand / Logo */}
                <div className="flex items-center space-x-3">
                    <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-sky-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-sky-500/20">
                        <ShieldAlert className="h-6 w-6 text-white" />
                    </div>
                    <div>
                        <div className="flex items-center space-x-2">
                            <span className="font-extrabold text-lg text-white tracking-tight">CrisisSync</span>
                            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-sky-500/20 text-sky-400 border border-sky-500/30">
                                Group 37
                            </span>
                        </div>
                        <p className="text-xs text-gray-400 hidden sm:block">AI-Powered Humanitarian Crisis Management</p>
                    </div>
                </div>

                {/* Right Side: Quick Login & Profile */}
                <div className="flex items-center space-x-3">
                    {/* Quick-Switch Role Buttons */}
                    <div className="hidden md:flex items-center space-x-1.5 bg-gray-800/80 p-1 rounded-lg border border-gray-700/60 text-xs">
                        <span className="text-gray-400 px-2 font-medium">Quick Role:</span>
                        <button
                            onClick={() => quickLogin("admin")}
                            className={`px-2.5 py-1 rounded transition-colors ${user?.role === "SuperAdmin"
                                    ? "bg-sky-500 text-white font-bold"
                                    : "text-gray-300 hover:text-white hover:bg-gray-700"
                                }`}
                        >
                            SuperAdmin
                        </button>
                        <button
                            onClick={() => quickLogin("manager")}
                            className={`px-2.5 py-1 rounded transition-colors ${user?.role === "CrisisManager"
                                    ? "bg-indigo-500 text-white font-bold"
                                    : "text-gray-300 hover:text-white hover:bg-gray-700"
                                }`}
                        >
                            CrisisManager
                        </button>
                        <button
                            onClick={() => quickLogin("responder")}
                            className={`px-2.5 py-1 rounded transition-colors ${user?.role === "ReliefCoordinator"
                                    ? "bg-emerald-500 text-white font-bold"
                                    : "text-gray-300 hover:text-white hover:bg-gray-700"
                                }`}
                        >
                            Responder
                        </button>
                    </div>

                    {/* User Session Info / Login Button */}
                    {isAuthenticated && user ? (
                        <div className="relative">
                            <button
                                onClick={() => setDropdownOpen(!dropdownOpen)}
                                className="flex items-center space-x-3 bg-gray-800 hover:bg-gray-750 px-3 py-1.5 rounded-xl border border-gray-700 text-sm transition"
                            >
                                <div className="h-7 w-7 rounded-full bg-sky-600/30 text-sky-400 border border-sky-500/40 flex items-center justify-center font-bold text-xs">
                                    {user.email.charAt(0).toUpperCase()}
                                </div>
                                <div className="text-left hidden sm:block">
                                    <p className="text-xs font-semibold text-gray-200">{user.email}</p>
                                    <p className="text-[10px] text-sky-400 uppercase tracking-wider font-mono">{user.role}</p>
                                </div>
                                <ChevronDown className="h-4 w-4 text-gray-400" />
                            </button>

                            {dropdownOpen && (
                                <div className="absolute right-0 mt-2 w-56 rounded-xl bg-gray-800 border border-gray-700 shadow-xl py-1 text-sm z-50">
                                    <div className="px-4 py-2 border-b border-gray-700">
                                        <p className="text-xs text-gray-400">Signed in as</p>
                                        <p className="text-xs font-bold text-white truncate">{user.email}</p>
                                        <span className="inline-block mt-1 text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                                            {user.role}
                                        </span>
                                    </div>
                                    <button
                                        onClick={() => {
                                            setDropdownOpen(false);
                                            logout();
                                        }}
                                        className="w-full text-left px-4 py-2 text-rose-400 hover:bg-gray-700/60 flex items-center space-x-2 transition"
                                    >
                                        <LogOut className="h-4 w-4" />
                                        <span>Sign Out</span>
                                    </button>
                                </div>
                            )}
                        </div>
                    ) : (
                        <button
                            onClick={onOpenLogin}
                            className="flex items-center space-x-2 bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white font-semibold px-4 py-2 rounded-xl text-sm shadow-md shadow-sky-500/25 transition"
                        >
                            <LogIn className="h-4 w-4" />
                            <span>Sign In</span>
                        </button>
                    )}
                </div>
            </div>
        </header>
    );
};