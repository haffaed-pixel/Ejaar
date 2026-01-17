"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { User, LogIn } from "lucide-react";

export default function Header() {
    const { user, loading } = useAuth();

    return (
        <header className="bg-white shadow-sm sticky top-0 z-50">
            <div className="container mx-auto max-w-4xl px-6 py-4 flex justify-between items-center">
                <Link href="/" className="flex items-center gap-2">
                    {/* Logo */}
                    <div className="w-8 h-8 bg-teal-600 rounded-lg flex items-center justify-center text-white font-bold text-xl">
                        E
                    </div>
                    <span className="text-2xl font-bold text-teal-600 tracking-tight">
                        EJAAR
                    </span>
                </Link>

                <div className="flex items-center gap-4">
                    <span className="text-sm text-gray-500 font-medium hidden sm:block">
                        Service de Location
                    </span>

                    {/* Auth Buttons */}
                    {!loading && (
                        <>
                            {user ? (
                                <Link
                                    href="/profile"
                                    className="flex items-center gap-2 bg-teal-50 hover:bg-teal-100 text-teal-700 px-4 py-2 rounded-lg transition text-sm font-medium"
                                >
                                    <User className="w-4 h-4" />
                                    <span className="hidden sm:inline">Mon profil</span>
                                </Link>
                            ) : (
                                <Link
                                    href="/login"
                                    className="flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-lg transition text-sm font-medium"
                                >
                                    <LogIn className="w-4 h-4" />
                                    <span className="hidden sm:inline">Connexion</span>
                                </Link>
                            )}
                        </>
                    )}
                </div>
            </div>
        </header>
    );
}
