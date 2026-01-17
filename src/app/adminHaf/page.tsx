"use client";

import { useState, useEffect, useCallback } from "react";
import {
    Users,
    CheckCircle,
    XCircle,
    Clock,
    TrendingUp,
    Download,
    Lock,
    LogOut,
    Home,
    DollarSign,
    BarChart3,
    RefreshCw,
    Eye,
    FileText,
    Image,
    ExternalLink,
} from "lucide-react";

interface Application {
    id: string;
    name: string;
    email: string;
    phone: string;
    marital_status: string;
    income: number;
    rent: number;
    nin: string;
    is_eligible: boolean;
    eligibility_ratio: number;
    status: string;
    created_at: string;
    admin_notes: string;
    // Document URLs
    id_recto_url?: string;
    id_verso_url?: string;
    payslip_1_url?: string;
    payslip_2_url?: string;
    payslip_3_url?: string;
    bank_statement_url?: string;
}

interface Stats {
    total: number;
    eligible: number;
    notEligible: number;
    pending: number;
    approved: number;
    rejected: number;
    avgIncome: number;
    avgRent: number;
    maritalStatus: Record<string, number>;
    byDate: { date: string; count: number }[];
}

export default function AdminPage() {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [password, setPassword] = useState("");
    const [passwordError, setPasswordError] = useState("");
    const [applications, setApplications] = useState<Application[]>([]);
    const [stats, setStats] = useState<Stats | null>(null);
    const [loading, setLoading] = useState(false);
    const [selectedApp, setSelectedApp] = useState<Application | null>(null);

    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            const response = await fetch("/api/admin/applications", {
                headers: {
                    "x-admin-password": "1234",
                },
            });

            if (response.ok) {
                const data = await response.json();
                setApplications(data.applications || []);
                setStats(data.stats);
            }
        } catch (error) {
            console.error("Failed to fetch data:", error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (isAuthenticated) {
            fetchData();
        }
    }, [isAuthenticated, fetchData]);

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        if (password === "1234") {
            setIsAuthenticated(true);
            setPasswordError("");
        } else {
            setPasswordError("Mot de passe incorrect");
        }
    };

    const handleLogout = () => {
        setIsAuthenticated(false);
        setPassword("");
        setApplications([]);
        setStats(null);
    };

    const updateStatus = async (id: string, status: string) => {
        try {
            const response = await fetch("/api/admin/applications", {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    "x-admin-password": "1234",
                },
                body: JSON.stringify({ id, status }),
            });

            if (response.ok) {
                fetchData();
            }
        } catch (error) {
            console.error("Failed to update status:", error);
        }
    };

    const exportToCSV = () => {
        if (!applications.length) return;

        const headers = [
            "ID",
            "Nom",
            "Email",
            "Téléphone",
            "Situation",
            "Revenu",
            "Loyer",
            "NIN",
            "Éligible",
            "Ratio",
            "Statut",
            "Date",
        ];

        const rows = applications.map((app) => [
            app.id,
            app.name,
            app.email,
            app.phone,
            app.marital_status,
            app.income,
            app.rent,
            app.nin || "",
            app.is_eligible ? "Oui" : "Non",
            (app.eligibility_ratio * 100).toFixed(1) + "%",
            app.status,
            new Date(app.created_at).toLocaleDateString("fr-FR"),
        ]);

        const csvContent = [headers, ...rows]
            .map((row) => row.map((cell) => `"${cell}"`).join(","))
            .join("\n");

        const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = `ejaar-candidatures-${new Date().toISOString().split("T")[0]}.csv`;
        link.click();
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat("fr-DZ", {
            style: "decimal",
            minimumFractionDigits: 0,
        }).format(amount);
    };

    const getStatusBadge = (status: string) => {
        const styles: Record<string, string> = {
            pending: "bg-yellow-100 text-yellow-800",
            approved: "bg-green-100 text-green-800",
            rejected: "bg-red-100 text-red-800",
            reviewing: "bg-blue-100 text-blue-800",
        };
        const labels: Record<string, string> = {
            pending: "En attente",
            approved: "Approuvé",
            rejected: "Rejeté",
            reviewing: "En cours",
        };
        return (
            <span
                className={`px-2 py-1 rounded-full text-xs font-medium ${styles[status] || "bg-gray-100 text-gray-800"}`}
            >
                {labels[status] || status}
            </span>
        );
    };

    // Login Screen
    if (!isAuthenticated) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 flex items-center justify-center p-4">
                <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
                    <div className="text-center mb-8">
                        <div className="w-16 h-16 bg-teal-600 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Lock className="w-8 h-8 text-white" />
                        </div>
                        <h1 className="text-2xl font-bold text-gray-900">
                            Admin Ejaar
                        </h1>
                        <p className="text-gray-500 mt-2">Accès restreint</p>
                    </div>

                    <form onSubmit={handleLogin} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Mot de passe
                            </label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition outline-none"
                                placeholder="••••••••"
                            />
                            {passwordError && (
                                <p className="text-red-500 text-sm mt-2">{passwordError}</p>
                            )}
                        </div>
                        <button
                            type="submit"
                            className="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold py-3 rounded-lg transition"
                        >
                            Connexion
                        </button>
                    </form>
                </div>
            </div>
        );
    }

    // Admin Dashboard
    return (
        <div className="min-h-screen bg-gray-100">
            {/* Header */}
            <header className="bg-white shadow-sm sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-teal-600 rounded-lg flex items-center justify-center text-white font-bold text-xl">
                            E
                        </div>
                        <div>
                            <h1 className="text-xl font-bold text-gray-900">Admin Ejaar</h1>
                            <p className="text-xs text-gray-500">Tableau de bord</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <button
                            onClick={fetchData}
                            disabled={loading}
                            className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition"
                        >
                            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
                            Actualiser
                        </button>
                        <button
                            onClick={handleLogout}
                            className="flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                        >
                            <LogOut className="w-4 h-4" />
                            Déconnexion
                        </button>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-4 py-8">
                {/* Stats Cards */}
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 mb-8">
                    <div className="bg-white rounded-xl p-4 shadow-sm">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                                <Users className="w-5 h-5 text-blue-600" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold text-gray-900">{stats?.total || 0}</p>
                                <p className="text-xs text-gray-500">Total</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl p-4 shadow-sm">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                                <CheckCircle className="w-5 h-5 text-green-600" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold text-gray-900">{stats?.eligible || 0}</p>
                                <p className="text-xs text-gray-500">Éligibles</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl p-4 shadow-sm">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                                <XCircle className="w-5 h-5 text-red-600" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold text-gray-900">{stats?.notEligible || 0}</p>
                                <p className="text-xs text-gray-500">Non éligibles</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl p-4 shadow-sm">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center">
                                <Clock className="w-5 h-5 text-yellow-600" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold text-gray-900">{stats?.pending || 0}</p>
                                <p className="text-xs text-gray-500">En attente</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl p-4 shadow-sm">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-teal-100 rounded-lg flex items-center justify-center">
                                <DollarSign className="w-5 h-5 text-teal-600" />
                            </div>
                            <div>
                                <p className="text-lg font-bold text-gray-900">{formatCurrency(stats?.avgIncome || 0)}</p>
                                <p className="text-xs text-gray-500">Revenu moy.</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl p-4 shadow-sm">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                                <Home className="w-5 h-5 text-purple-600" />
                            </div>
                            <div>
                                <p className="text-lg font-bold text-gray-900">{formatCurrency(stats?.avgRent || 0)}</p>
                                <p className="text-xs text-gray-500">Loyer moy.</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Charts Row */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                    {/* Applications by Date */}
                    <div className="bg-white rounded-xl p-6 shadow-sm">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                            <BarChart3 className="w-5 h-5 text-teal-600" />
                            Candidatures (7 derniers jours)
                        </h3>
                        <div className="flex items-end gap-2 h-40">
                            {stats?.byDate.map((day, index) => {
                                const maxCount = Math.max(...(stats?.byDate.map((d) => d.count) || [1]), 1);
                                const height = (day.count / maxCount) * 100;
                                return (
                                    <div key={index} className="flex-1 flex flex-col items-center gap-1">
                                        <span className="text-xs font-medium text-gray-600">{day.count}</span>
                                        <div
                                            className="w-full bg-teal-500 rounded-t-md transition-all"
                                            style={{ height: `${Math.max(height, 4)}%` }}
                                        />
                                        <span className="text-xs text-gray-400">
                                            {new Date(day.date).toLocaleDateString("fr-FR", { weekday: "short" })}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Status Distribution */}
                    <div className="bg-white rounded-xl p-6 shadow-sm">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                            <TrendingUp className="w-5 h-5 text-teal-600" />
                            Répartition des statuts
                        </h3>
                        <div className="space-y-3">
                            {[
                                { label: "En attente", value: stats?.pending || 0, color: "bg-yellow-500" },
                                { label: "Approuvés", value: stats?.approved || 0, color: "bg-green-500" },
                                { label: "Rejetés", value: stats?.rejected || 0, color: "bg-red-500" },
                            ].map((item, index) => {
                                const total = stats?.total || 1;
                                const percentage = (item.value / total) * 100;
                                return (
                                    <div key={index} className="space-y-1">
                                        <div className="flex justify-between text-sm">
                                            <span className="text-gray-600">{item.label}</span>
                                            <span className="font-medium text-gray-900">
                                                {item.value} ({percentage.toFixed(0)}%)
                                            </span>
                                        </div>
                                        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                                            <div
                                                className={`h-full ${item.color} transition-all`}
                                                style={{ width: `${percentage}%` }}
                                            />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Marital Status Pie */}
                        <div className="mt-6 pt-6 border-t">
                            <h4 className="text-sm font-medium text-gray-700 mb-3">Situation familiale</h4>
                            <div className="flex flex-wrap gap-2">
                                {stats?.maritalStatus &&
                                    Object.entries(stats.maritalStatus).map(([key, value]) => {
                                        const labels: Record<string, string> = {
                                            single: "Célibataire",
                                            married: "Marié(e)",
                                            married_kids: "Marié(e) avec enfants",
                                        };
                                        return (
                                            <span
                                                key={key}
                                                className="px-3 py-1 bg-gray-100 rounded-full text-sm text-gray-700"
                                            >
                                                {labels[key] || key}: <strong>{value}</strong>
                                            </span>
                                        );
                                    })}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Applications Table */}
                <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                    <div className="p-4 border-b flex justify-between items-center">
                        <h3 className="text-lg font-semibold text-gray-900">
                            Toutes les candidatures
                        </h3>
                        <button
                            onClick={exportToCSV}
                            className="flex items-center gap-2 px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg transition text-sm font-medium"
                        >
                            <Download className="w-4 h-4" />
                            Exporter CSV
                        </button>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                        Candidat
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                        Contact
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                        Revenu
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                        Loyer
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                        Ratio
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                        Éligible
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                        Statut
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                        Date
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {applications.length === 0 ? (
                                    <tr>
                                        <td colSpan={9} className="px-4 py-12 text-center text-gray-500">
                                            {loading ? "Chargement..." : "Aucune candidature pour le moment"}
                                        </td>
                                    </tr>
                                ) : (
                                    applications.map((app) => (
                                        <tr key={app.id} className="hover:bg-gray-50">
                                            <td className="px-4 py-3">
                                                <div className="font-medium text-gray-900">{app.name}</div>
                                                <div className="text-xs text-gray-500">
                                                    {app.marital_status === "single"
                                                        ? "Célibataire"
                                                        : app.marital_status === "married"
                                                            ? "Marié(e)"
                                                            : "Marié(e) + enfants"}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="text-sm text-gray-900">{app.email}</div>
                                                <div className="text-xs text-gray-500">{app.phone}</div>
                                            </td>
                                            <td className="px-4 py-3 text-sm font-medium text-gray-900">
                                                {formatCurrency(app.income)} DZD
                                            </td>
                                            <td className="px-4 py-3 text-sm text-gray-900">
                                                {formatCurrency(app.rent)} DZD
                                            </td>
                                            <td className="px-4 py-3 text-sm text-gray-900">
                                                {app.eligibility_ratio
                                                    ? (app.eligibility_ratio * 100).toFixed(1) + "%"
                                                    : "-"}
                                            </td>
                                            <td className="px-4 py-3">
                                                {app.is_eligible ? (
                                                    <CheckCircle className="w-5 h-5 text-green-500" />
                                                ) : (
                                                    <XCircle className="w-5 h-5 text-red-500" />
                                                )}
                                            </td>
                                            <td className="px-4 py-3">{getStatusBadge(app.status)}</td>
                                            <td className="px-4 py-3 text-sm text-gray-500">
                                                {new Date(app.created_at).toLocaleDateString("fr-FR")}
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="flex gap-1">
                                                    <button
                                                        onClick={() => setSelectedApp(app)}
                                                        className="p-1 text-gray-400 hover:text-gray-600"
                                                        title="Voir détails"
                                                    >
                                                        <Eye className="w-4 h-4" />
                                                    </button>
                                                    {app.status === "pending" && (
                                                        <>
                                                            <button
                                                                onClick={() => updateStatus(app.id, "approved")}
                                                                className="p-1 text-green-500 hover:text-green-700"
                                                                title="Approuver"
                                                            >
                                                                <CheckCircle className="w-4 h-4" />
                                                            </button>
                                                            <button
                                                                onClick={() => updateStatus(app.id, "rejected")}
                                                                className="p-1 text-red-500 hover:text-red-700"
                                                                title="Rejeter"
                                                            >
                                                                <XCircle className="w-4 h-4" />
                                                            </button>
                                                        </>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </main>

            {/* Detail Modal */}
            {selectedApp && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
                        <div className="p-6 border-b">
                            <div className="flex justify-between items-start">
                                <div>
                                    <h3 className="text-xl font-bold text-gray-900">{selectedApp.name}</h3>
                                    <p className="text-sm text-gray-500">{selectedApp.email}</p>
                                </div>
                                <button
                                    onClick={() => setSelectedApp(null)}
                                    className="text-gray-400 hover:text-gray-600"
                                >
                                    ✕
                                </button>
                            </div>
                        </div>
                        <div className="p-6 space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <p className="text-xs text-gray-500">Téléphone</p>
                                    <p className="font-medium">{selectedApp.phone || "-"}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-gray-500">Situation</p>
                                    <p className="font-medium">
                                        {selectedApp.marital_status === "single"
                                            ? "Célibataire"
                                            : selectedApp.marital_status === "married"
                                                ? "Marié(e)"
                                                : "Marié(e) + enfants"}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-xs text-gray-500">Revenu mensuel</p>
                                    <p className="font-medium">{formatCurrency(selectedApp.income)} DZD</p>
                                </div>
                                <div>
                                    <p className="text-xs text-gray-500">Loyer visé</p>
                                    <p className="font-medium">{formatCurrency(selectedApp.rent)} DZD</p>
                                </div>
                                <div>
                                    <p className="text-xs text-gray-500">NIN</p>
                                    <p className="font-medium">{selectedApp.nin || "-"}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-gray-500">Ratio d&apos;éligibilité</p>
                                    <p className="font-medium">
                                        {selectedApp.eligibility_ratio
                                            ? (selectedApp.eligibility_ratio * 100).toFixed(2) + "%"
                                            : "-"}
                                    </p>
                                </div>
                            </div>
                            <div className="pt-4 border-t">
                                <p className="text-xs text-gray-500 mb-2">Statut actuel</p>
                                {getStatusBadge(selectedApp.status)}
                            </div>

                            {/* Documents Section */}
                            <div className="pt-4 border-t">
                                <p className="text-sm font-medium text-gray-700 mb-3 flex items-center gap-2">
                                    <FileText className="w-4 h-4" />
                                    Documents joints
                                </p>
                                <div className="grid grid-cols-2 gap-2">
                                    {[
                                        { label: "Pièce d'identité (Recto)", url: selectedApp.id_recto_url },
                                        { label: "Pièce d'identité (Verso)", url: selectedApp.id_verso_url },
                                        { label: "Fiche de paie 1", url: selectedApp.payslip_1_url },
                                        { label: "Fiche de paie 2", url: selectedApp.payslip_2_url },
                                        { label: "Fiche de paie 3", url: selectedApp.payslip_3_url },
                                        { label: "Relevé bancaire", url: selectedApp.bank_statement_url },
                                    ].map((doc, idx) => (
                                        <div key={idx}>
                                            {doc.url ? (
                                                <a
                                                    href={doc.url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="flex items-center gap-2 p-2 bg-teal-50 hover:bg-teal-100 rounded-lg text-teal-700 text-xs transition"
                                                >
                                                    {doc.url.match(/\.(jpg|jpeg|png|gif|webp)$/i) ? (
                                                        <Image className="w-4 h-4" />
                                                    ) : (
                                                        <FileText className="w-4 h-4" />
                                                    )}
                                                    <span className="truncate flex-1">{doc.label}</span>
                                                    <ExternalLink className="w-3 h-3" />
                                                </a>
                                            ) : (
                                                <div className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg text-gray-400 text-xs">
                                                    <FileText className="w-4 h-4" />
                                                    <span className="truncate">{doc.label}</span>
                                                    <span className="text-[10px]">(vide)</span>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="flex gap-2 pt-4">
                                <button
                                    onClick={() => {
                                        updateStatus(selectedApp.id, "approved");
                                        setSelectedApp(null);
                                    }}
                                    className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg font-medium"
                                >
                                    Approuver
                                </button>
                                <button
                                    onClick={() => {
                                        updateStatus(selectedApp.id, "rejected");
                                        setSelectedApp(null);
                                    }}
                                    className="flex-1 bg-red-600 hover:bg-red-700 text-white py-2 rounded-lg font-medium"
                                >
                                    Rejeter
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
