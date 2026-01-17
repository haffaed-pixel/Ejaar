"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase";
import {
    ArrowLeft,
    CheckCircle,
    XCircle,
    Clock,
    FileText,
    Upload,
    Image,
    ExternalLink,
    User,
    Mail,
    Phone,
    DollarSign,
    Home,
    Calendar,
    AlertCircle,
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
    id_recto_url?: string;
    id_verso_url?: string;
    payslip_1_url?: string;
    payslip_2_url?: string;
    payslip_3_url?: string;
    bank_statement_url?: string;
}

export default function ApplicationDetailPage() {
    const router = useRouter();
    const params = useParams();
    const { user, loading: authLoading } = useAuth();
    const [application, setApplication] = useState<Application | null>(null);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState<string | null>(null);

    const applicationId = params.id as string;

    const fetchApplication = useCallback(async () => {
        if (!applicationId) return;

        try {
            // Use API route that uses service role (bypasses RLS)
            const response = await fetch(`/api/user/applications/${applicationId}`);
            const result = await response.json();

            console.log("[DEBUG] Application fetch result:", result);

            if (result.application) {
                setApplication(result.application);
            }
        } catch (error) {
            console.error("Error fetching application:", error);
        } finally {
            setLoading(false);
        }
    }, [applicationId]);

    useEffect(() => {
        if (!authLoading && !user) {
            router.push("/login");
        }
    }, [user, authLoading, router]);

    useEffect(() => {
        if (user && applicationId) {
            fetchApplication();
        }
    }, [user, applicationId, fetchApplication]);

    const handleFileUpload = async (
        e: React.ChangeEvent<HTMLInputElement>,
        fileType: string
    ) => {
        const file = e.target.files?.[0];
        if (!file || !applicationId) return;

        setUploading(fileType);

        const formData = new FormData();
        formData.append("applicationId", applicationId);
        formData.append("fileType", fileType);
        formData.append("file", file);

        try {
            const response = await fetch("/api/upload", {
                method: "POST",
                body: formData,
            });

            if (response.ok) {
                // Refresh application data
                fetchApplication();
            }
        } catch (error) {
            console.error("Upload error:", error);
        } finally {
            setUploading(null);
        }
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat("fr-DZ").format(amount);
    };

    const getStatusInfo = (status: string, isEligible: boolean) => {
        if (status === "approved") {
            return {
                label: "Approuvé",
                color: "text-green-600",
                bg: "bg-green-100",
                icon: CheckCircle,
                message: "Votre candidature a été approuvée ! Nous vous contacterons bientôt.",
            };
        }
        if (status === "rejected") {
            return {
                label: "Rejeté",
                color: "text-red-600",
                bg: "bg-red-100",
                icon: XCircle,
                message: "Votre candidature n'a pas été retenue.",
            };
        }
        if (!isEligible) {
            return {
                label: "Non éligible",
                color: "text-red-500",
                bg: "bg-red-50",
                icon: XCircle,
                message: "Le ratio loyer/revenu dépasse 40%.",
            };
        }
        return {
            label: "En cours d'examen",
            color: "text-yellow-600",
            bg: "bg-yellow-100",
            icon: Clock,
            message: "Votre dossier est en cours d'analyse. Nous vous tiendrons informé.",
        };
    };

    if (authLoading || !user) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="w-8 h-8 border-4 border-teal-600 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="w-8 h-8 border-4 border-teal-600 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    if (!application) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <AlertCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <h2 className="text-xl font-bold text-gray-900 mb-2">Candidature introuvable</h2>
                    <Link href="/profile" className="text-teal-600 hover:underline">
                        Retour au profil
                    </Link>
                </div>
            </div>
        );
    }

    const statusInfo = getStatusInfo(application.status, application.is_eligible);
    const StatusIcon = statusInfo.icon;

    const documents = [
        { key: "id_recto", label: "Pièce d'identité (Recto)", url: application.id_recto_url },
        { key: "id_verso", label: "Pièce d'identité (Verso)", url: application.id_verso_url },
        { key: "payslip_1", label: "Fiche de paie 1", url: application.payslip_1_url },
        { key: "payslip_2", label: "Fiche de paie 2", url: application.payslip_2_url },
        { key: "payslip_3", label: "Fiche de paie 3", url: application.payslip_3_url },
        { key: "bank_statement", label: "Relevé bancaire", url: application.bank_statement_url },
    ];

    const missingDocs = documents.filter((d) => !d.url);
    const uploadedDocs = documents.filter((d) => d.url);

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <header className="bg-white shadow-sm sticky top-0 z-50">
                <div className="max-w-4xl mx-auto px-4 py-4 flex items-center gap-4">
                    <Link
                        href="/profile"
                        className="flex items-center gap-2 text-gray-500 hover:text-gray-700"
                    >
                        <ArrowLeft className="w-5 h-5" />
                        Retour
                    </Link>
                    <div className="flex-1">
                        <h1 className="text-lg font-bold text-gray-900">Suivi de candidature</h1>
                    </div>
                </div>
            </header>

            <main className="max-w-4xl mx-auto px-4 py-8 space-y-6">
                {/* Status Card */}
                <div className={`rounded-2xl p-6 ${statusInfo.bg}`}>
                    <div className="flex items-start gap-4">
                        <div className={`p-3 rounded-full ${statusInfo.bg}`}>
                            <StatusIcon className={`w-8 h-8 ${statusInfo.color}`} />
                        </div>
                        <div>
                            <h2 className={`text-xl font-bold ${statusInfo.color}`}>
                                {statusInfo.label}
                            </h2>
                            <p className="text-gray-600 mt-1">{statusInfo.message}</p>
                            {application.admin_notes && (
                                <p className="text-sm text-gray-500 mt-2 italic">
                                    Note: {application.admin_notes}
                                </p>
                            )}
                        </div>
                    </div>
                </div>

                {/* Timeline */}
                <div className="bg-white rounded-2xl shadow-sm border p-6">
                    <h3 className="font-bold text-gray-900 mb-4">Suivi du dossier</h3>
                    <div className="space-y-4">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center">
                                <CheckCircle className="w-4 h-4 text-white" />
                            </div>
                            <div>
                                <p className="font-medium text-gray-900">Candidature soumise</p>
                                <p className="text-sm text-gray-500">
                                    {new Date(application.created_at).toLocaleDateString("fr-FR", {
                                        day: "numeric",
                                        month: "long",
                                        year: "numeric",
                                        hour: "2-digit",
                                        minute: "2-digit",
                                    })}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            <div
                                className={`w-8 h-8 rounded-full flex items-center justify-center ${application.is_eligible ? "bg-green-500" : "bg-red-500"
                                    }`}
                            >
                                {application.is_eligible ? (
                                    <CheckCircle className="w-4 h-4 text-white" />
                                ) : (
                                    <XCircle className="w-4 h-4 text-white" />
                                )}
                            </div>
                            <div>
                                <p className="font-medium text-gray-900">Vérification d&apos;éligibilité</p>
                                <p className="text-sm text-gray-500">
                                    Ratio: {(application.eligibility_ratio * 100).toFixed(1)}% (max 40%)
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            <div
                                className={`w-8 h-8 rounded-full flex items-center justify-center ${application.status === "pending"
                                    ? "bg-gray-300"
                                    : application.status === "approved"
                                        ? "bg-green-500"
                                        : "bg-red-500"
                                    }`}
                            >
                                {application.status === "pending" ? (
                                    <Clock className="w-4 h-4 text-white" />
                                ) : application.status === "approved" ? (
                                    <CheckCircle className="w-4 h-4 text-white" />
                                ) : (
                                    <XCircle className="w-4 h-4 text-white" />
                                )}
                            </div>
                            <div>
                                <p className="font-medium text-gray-900">Décision administrative</p>
                                <p className="text-sm text-gray-500">
                                    {application.status === "pending"
                                        ? "En attente de validation"
                                        : application.status === "approved"
                                            ? "Candidature approuvée"
                                            : "Candidature rejetée"}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Info Card */}
                <div className="bg-white rounded-2xl shadow-sm border p-6">
                    <h3 className="font-bold text-gray-900 mb-4">Informations du dossier</h3>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="flex items-center gap-2 text-gray-600">
                            <User className="w-4 h-4" />
                            <span>{application.name}</span>
                        </div>
                        <div className="flex items-center gap-2 text-gray-600">
                            <Mail className="w-4 h-4" />
                            <span className="truncate">{application.email}</span>
                        </div>
                        <div className="flex items-center gap-2 text-gray-600">
                            <Phone className="w-4 h-4" />
                            <span>{application.phone || "-"}</span>
                        </div>
                        <div className="flex items-center gap-2 text-gray-600">
                            <Calendar className="w-4 h-4" />
                            <span>
                                {application.marital_status === "single"
                                    ? "Célibataire"
                                    : application.marital_status === "married"
                                        ? "Marié(e)"
                                        : "Marié(e) + enfants"}
                            </span>
                        </div>
                        <div className="flex items-center gap-2 text-gray-600">
                            <DollarSign className="w-4 h-4" />
                            <span>Revenu: {formatCurrency(application.income)} DZD</span>
                        </div>
                        <div className="flex items-center gap-2 text-gray-600">
                            <Home className="w-4 h-4" />
                            <span>Loyer: {formatCurrency(application.rent)} DZD</span>
                        </div>
                    </div>
                </div>

                {/* Documents Card */}
                <div className="bg-white rounded-2xl shadow-sm border p-6">
                    <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                        <FileText className="w-5 h-5 text-teal-600" />
                        Documents
                    </h3>

                    {/* Uploaded Docs */}
                    {uploadedDocs.length > 0 && (
                        <div className="mb-6">
                            <p className="text-sm text-gray-500 mb-2">Documents fournis</p>
                            <div className="grid grid-cols-2 gap-2">
                                {uploadedDocs.map((doc) => (
                                    <a
                                        key={doc.key}
                                        href={doc.url!}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex items-center gap-2 p-3 bg-green-50 hover:bg-green-100 rounded-lg text-green-700 text-sm transition"
                                    >
                                        {doc.url!.match(/\.(jpg|jpeg|png|gif|webp)$/i) ? (
                                            <Image className="w-4 h-4" />
                                        ) : (
                                            <FileText className="w-4 h-4" />
                                        )}
                                        <span className="truncate flex-1">{doc.label}</span>
                                        <ExternalLink className="w-3 h-3" />
                                    </a>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Missing Docs - Can upload */}
                    {missingDocs.length > 0 && application.status === "pending" && (
                        <div>
                            <p className="text-sm text-gray-500 mb-2">
                                Documents manquants (cliquez pour ajouter)
                            </p>
                            <div className="grid grid-cols-2 gap-2">
                                {missingDocs.map((doc) => (
                                    <label
                                        key={doc.key}
                                        className={`flex items-center gap-2 p-3 rounded-lg text-sm transition cursor-pointer ${uploading === doc.key
                                            ? "bg-teal-100 text-teal-700"
                                            : "bg-orange-50 hover:bg-orange-100 text-orange-700"
                                            }`}
                                    >
                                        {uploading === doc.key ? (
                                            <div className="w-4 h-4 border-2 border-teal-600 border-t-transparent rounded-full animate-spin" />
                                        ) : (
                                            <Upload className="w-4 h-4" />
                                        )}
                                        <span className="truncate flex-1">{doc.label}</span>
                                        <input
                                            type="file"
                                            accept="image/*,.pdf"
                                            className="hidden"
                                            onChange={(e) => handleFileUpload(e, doc.key)}
                                            disabled={uploading !== null}
                                        />
                                    </label>
                                ))}
                            </div>
                        </div>
                    )}

                    {missingDocs.length > 0 && application.status !== "pending" && (
                        <p className="text-sm text-gray-400 italic">
                            Les documents ne peuvent plus être modifiés après traitement du dossier.
                        </p>
                    )}
                </div>
            </main>
        </div>
    );
}
