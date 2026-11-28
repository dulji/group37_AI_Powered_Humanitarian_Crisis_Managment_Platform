import React, { createContext, useContext, useState, useEffect } from "react";
import { apiClient } from "../api/apiClient";
import type { AuthResponse, UserSession, RegisterData } from "../types/api";

interface AuthContextType {
    user: UserSession | null;
    isAuthenticated: boolean;
    login: (email: string, password: string) => Promise<void>;
    register: (data: RegisterData) => Promise<void>;
    logout: () => void;
    error: string | null;
    loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<UserSession | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        // Restore session from localStorage on app load
        const storedUser = localStorage.getItem("crisis_user");
        const storedToken = localStorage.getItem("crisis_access_token");

        if (storedUser && storedToken) {
            try {
                setUser(JSON.parse(storedUser));
            } catch {
                localStorage.clear();
            }
        }
        setLoading(false);
    }, []);

    const saveAuthSession = (auth: AuthResponse) => {
        const session: UserSession = {
            userId: auth.userId,
            email: auth.email,
            role: auth.role,
            accessToken: auth.accessToken,
        };

        localStorage.setItem("crisis_access_token", auth.accessToken);
        localStorage.setItem("crisis_refresh_token", auth.refreshToken);
        localStorage.setItem("crisis_user", JSON.stringify(session));
        setUser(session);
        setError(null);
    };

    const login = async (email: string, password: string) => {
        setError(null);
        try {
            const res = await apiClient.post<AuthResponse>("/auth/login", { email, password });
            saveAuthSession(res.data);
        } catch (err: any) {
            const msg = err.response?.data?.message || err.response?.data?.title || "Login failed. Verify credentials.";
            setError(msg);
            throw new Error(msg);
        }
    };



    const register = async (data: RegisterData) => {
        setError(null);
        try {
            const res = await apiClient.post<AuthResponse>("/auth/register", data);
            saveAuthSession(res.data);
        } catch (err: any) {
            const msg = err.response?.data?.message || err.response?.data?.title || "Registration failed. Verify details.";
            setError(msg);
            throw new Error(msg);
        }
    };

    const logout = async () => {
        const refreshToken = localStorage.getItem("crisis_refresh_token");
        if (refreshToken) {
            try {
                await apiClient.post("/auth/revoke-token", { refreshToken });
            } catch {
                // Ignore failure on revoke
            }
        }
        localStorage.removeItem("crisis_access_token");
        localStorage.removeItem("crisis_refresh_token");
        localStorage.removeItem("crisis_user");
        setUser(null);
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                isAuthenticated: !!user,
                login,
                register,
                logout,
                error,
                loading,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
};