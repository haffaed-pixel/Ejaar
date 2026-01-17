"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase";
import {
    User,
    Mail,
    Phone,
    LogOut,
    FileText,
    CheckCircle,
    XCircle,
    Clock,
    Plus,
    Home,
    Edit2,
    Save,
    X,
} from "lucide-react";

interface Application {
    id: string;
    name: string;
    income: number;
    rent: number;
    is_eligible: boolean;
    status: string;
    created_at: string;
}

export default function ProfilePage() {
    const router = useRouter();
    const { user, loading: authLoading, signOut, updateProfile } = useAuth();
    const [applications, setApplications] = useState<Application[]>([]);
    const [loading, setLoading] = useState(true);
    const [editing, setEditing] = useState(false);
    const [name, setName] = useState("");
    const [phone, setPhone] = useState("");
    const [saving, setSaving] = useState(false);

    const fetchApplications = useCallback(async () => {
        if (!user) {
            console.log("[DEBUG] No user, skipping fetch");
            return;
        }

        console.log("[DEBUG] Fetching applications for user:", {
            userId: user.id,
            userEmail: user.email,
        });

        try {
            // Use API route that uses service role (bypasses RLS)
            const response = await fetch(
                `/api/user/applications?userId=${user.id}&email=${encodeURIComponent(user.email)}`
            );
            const result = await response.json();

            console.log("[DEBUG] API response:", result);

            if (result.applications) {
                console.log("[DEBUG] Applications found:", result.applications.length);
                setApplications(result.applications);
            }
        } catch (error) {
            console.error("[DEBUG] Fetch error:", error);
        } finally {
            setLoading(false);
        }
    }, [user]);

    useEffect(() => {
        if (!authLoading && !user) {
            router.push("/login");
        }
    }, [user, authLoading, router]);

    useEffect(() => {
        if (user) {
            setName(user.name || "");
            setPhone(user.phone || "");
            fetchApplications();
        }
    }, [user, fetchApplications]);

    const handleSignOut = () => {
        signOut();
        router.push("/");
    };

    const handleSaveProfile = async () => {
        setSaving(true);
        const { error } = await updateProfile({ name, phone });
        if (!error) {
            setEditing(false);
        }
        setSaving(false);
    };

    const getStatusBadge = (status: string, isEligible: boolean) => {
        if (status === "approved") {
            return (
                <span className="flex items-center gap-1 text-green-600 text-sm font-medium">
                    <CheckCircle className="w-4 h-4" /> Approuvé
                </span>
            );
        }
        if (status === "rejected") {
            return (
                <span className="flex items-center gap-1 text-red-600 text-sm font-medium">
                    <XCircle className="w-4 h-4" /> Rejeté
                </span>
            );
        }
        if (!isEligible) {
            return (
                <span className="flex items-center gap-1 text-red-500 text-sm font-medium">
                    <XCircle className="w-4 h-4" /> Non éligible
                </span>
            );
        }
        return (
            <span className="flex items-center gap-1 text-yellow-600 text-sm font-medium">
                <Clock className="w-4 h-4" /> En attente
            </span>
        );
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat("fr-DZ").format(amount);
    };

    if (authLoading || !user) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="w-8 h-8 border-4 border-teal-600 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <header className="bg-white shadow-sm sticky top-0 z-50">
                <div className="max-w-4xl mx-auto px-4 py-4 flex justify-between items-center">
                    <Link href="/" className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-teal-600 rounded-lg flex items-center justify-center text-white font-bold">
                            E
                        </div>
                        <span className="text-xl font-bold text-teal-600">EJAAR</span>
                    </Link>
                    <button
                        onClick={handleSignOut}
                        className="flex items-center gap-2 text-gray-500 hover:text-red-600 transition text-sm"
                    >
                        <LogOut className="w-4 h-4" />
                        Déconnexion
                    </button>
                </div>
            </header>

            <main className="max-w-4xl mx-auto px-4 py-8">
                {/* Profile Card */}
                <div className="bg-white rounded-2xl shadow-sm border p-6 mb-6">
                    <div className="flex items-start justify-between mb-6">
                        <div className="flex items-center gap-4">
                            <div className="w-16 h-16 bg-teal-100 rounded-full flex items-center justify-center">
                                <User className="w-8 h-8 text-teal-600" />
                            </div>
                            <div>
                                <h1 className="text-xl font-bold text-gray-900">
                                    {user.name || "Utilisateur"}
                                </h1>
                                <p className="text-gray-500 text-sm flex items-center gap-1">
                                    <Mail className="w-4 h-4" />
                                    {user.email}
                                </p>
                            </div>
                        </div>
                        {!editing ? (
                            <button
                                onClick={() => setEditing(true)}
                                className="flex items-center gap-1 text-teal-600 hover:text-teal-700 text-sm font-medium"
                            >
                                <Edit2 className="w-4 h-4" />
                                Modifier
                            </button>
                        ) : (
                            <button
                                onClick={() => setEditing(false)}
                                className="flex items-center gap-1 text-gray-400 hover:text-gray-600 text-sm"
                            >
                                <X className="w-4 h-4" />
                                Annuler
                            </button>
                        )}
                    </div>

                    {editing ? (
                        <div className="space-y-4 pt-4 border-t">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Nom complet
                                </label>
                                <input
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Téléphone
                                </label>
                                <input
                                    type="tel"
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                    className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none"
                                    placeholder="05 XX XX XX XX"
                                />
                            </div>
                            <button
                                onClick={handleSaveProfile}
                                disabled={saving}
                                className="flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-lg font-medium transition"
                            >
                                {saving ? (
                                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                ) : (
                                    <Save className="w-4 h-4" />
                                )}
                                Enregistrer
                            </button>
                        </div>
                    ) : (
                        <div className="pt-4 border-t">
                            <div className="flex items-center gap-2 text-gray-600">
                                <Phone className="w-4 h-4" />
                                <span>{user.phone || "Non renseigné"}</span>
                            </div>
                        </div>
                    )}
                </div>

                {/* Applications Section */}
                <div className="bg-white rounded-2xl shadow-sm border overflow-hidden">
                    <div className="p-6 border-b flex justify-between items-center">
                        <div>
                            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                                <FileText className="w-5 h-5 text-teal-600" />
                                Mes candidatures
                            </h2>
                            <p className="text-sm text-gray-500 mt-1">
                                {applications.length} candidature{applications.length > 1 ? "s" : ""}
                            </p>
                        </div>
                        <Link
                            href="/"
                            className="flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-lg font-medium transition text-sm"
                        >
                            <Plus className="w-4 h-4" />
                            Nouvelle candidature
                        </Link>
                    </div>

                    {loading ? (
                        <div className="p-12 text-center">
                            <div className="w-8 h-8 border-4 border-teal-600 border-t-transparent rounded-full animate-spin mx-auto" />
                        </div>
                    ) : applications.length === 0 ? (
                        <div className="p-12 text-center">
                            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Home className="w-8 h-8 text-gray-400" />
                            </div>
                            <h3 className="text-lg font-medium text-gray-900 mb-2">
                                Aucune candidature
                            </h3>
                            <p className="text-gray-500 mb-6">
                                Vous n&apos;avez pas encore soumis de candidature.
                            </p>
                            <Link
                                href="/"
                                className="inline-flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white px-6 py-3 rounded-lg font-medium transition"
                            >
                                <Plus className="w-5 h-5" />
                                Faire une demande
                            </Link>
                        </div>
                    ) : (
                        <div className="divide-y">
                            {applications.map((app) => (
                                <Link
                                    key={app.id}
                                    href={`/application/${app.id}`}
                                    className="block p-4 hover:bg-gray-50 transition"
                                >
                                    <div className="flex items-center justify-between">
                                        <div className="flex-1">
                                            <div className="font-medium text-gray-900">{app.name}</div>
                                            <div className="text-sm text-gray-500 mt-1">
                                                Revenu: {formatCurrency(app.income)} DZD • Loyer: {formatCurrency(app.rent)} DZD
                                            </div>
                                            <div className="text-xs text-gray-400 mt-1">
                                                {new Date(app.created_at).toLocaleDateString("fr-FR", {
                                                    day: "numeric",
                                                    month: "long",
                                                    year: "numeric",
                                                })}
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            {getStatusBadge(app.status, app.is_eligible)}
                                            <svg className="w-5 h-5 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                            </svg>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}
