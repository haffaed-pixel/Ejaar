"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";

interface User {
    id: string;
    email: string;
    name?: string;
    phone?: string;
    created_at?: string;
}

interface AuthContextType {
    user: User | null;
    loading: boolean;
    signUp: (email: string, password: string, name?: string) => Promise<{ error: string | null }>;
    signIn: (email: string, password: string) => Promise<{ error: string | null }>;
    signOut: () => void;
    updateProfile: (data: { name?: string; phone?: string }) => Promise<{ error: string | null }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const USER_STORAGE_KEY = "ejaar_user";

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    // Load user from localStorage on mount
    useEffect(() => {
        const storedUser = localStorage.getItem(USER_STORAGE_KEY);
        if (storedUser) {
            try {
                setUser(JSON.parse(storedUser));
            } catch {
                localStorage.removeItem(USER_STORAGE_KEY);
            }
        }
        setLoading(false);
    }, []);

    // Save user to localStorage when it changes
    useEffect(() => {
        if (user) {
            localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
        }
    }, [user]);

    const signUp = async (email: string, password: string, name?: string) => {
        try {
            const response = await fetch("/api/auth/register", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password, name }),
            });

            const data = await response.json();

            if (!response.ok) {
                return { error: data.error || "Erreur lors de l'inscription" };
            }

            // Auto-login after registration
            setUser(data.user);
            return { error: null };
        } catch {
            return { error: "Erreur de connexion au serveur" };
        }
    };

    const signIn = async (email: string, password: string) => {
        try {
            const response = await fetch("/api/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password }),
            });

            const data = await response.json();

            if (!response.ok) {
                return { error: data.error || "Erreur de connexion" };
            }

            setUser(data.user);
            return { error: null };
        } catch {
            return { error: "Erreur de connexion au serveur" };
        }
    };

    const signOut = () => {
        setUser(null);
        localStorage.removeItem(USER_STORAGE_KEY);
    };

    const updateProfile = async (data: { name?: string; phone?: string }) => {
        if (!user) return { error: "Non connecté" };

        try {
            const response = await fetch("/api/auth/profile", {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    "x-user-id": user.id,
                },
                body: JSON.stringify(data),
            });

            const result = await response.json();

            if (!response.ok) {
                return { error: result.error || "Erreur lors de la mise à jour" };
            }

            setUser(result.user);
            return { error: null };
        } catch {
            return { error: "Erreur de connexion au serveur" };
        }
    };

    return (
        <AuthContext.Provider value={{ user, loading, signUp, signIn, signOut, updateProfile }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
}
