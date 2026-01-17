"use client";

import { useRef } from "react";
import {
    Check,
    UploadCloud,
    FileText,
    Building,
    Lock,
    Send,
} from "lucide-react";

interface DocumentData {
    nin: string;
    idRectoFile: File | null;
    idVersoFile: File | null;
    payslipsFiles: FileList | null;
    bankStmtFiles: FileList | null;
}

interface Step3DocumentsProps {
    formData: DocumentData;
    onUpdate: (data: Partial<DocumentData>) => void;
    onSubmit: () => void;
}

export default function Step3Documents({
    formData,
    onUpdate,
    onSubmit,
}: Step3DocumentsProps) {
    const idRectoRef = useRef<HTMLInputElement>(null);
    const idVersoRef = useRef<HTMLInputElement>(null);
    const payslipsRef = useRef<HTMLInputElement>(null);
    const bankStmtRef = useRef<HTMLInputElement>(null);

    const handleSubmit = () => {
        if (!formData.idRectoFile) {
            alert("Veuillez au moins ajouter votre Pièce d'Identité.");
            return;
        }
        onSubmit();
    };

    const getFileName = (file: File | null) => {
        return file ? file.name : "";
    };

    const getFileCount = (files: FileList | null) => {
        if (!files || files.length === 0) return "";
        if (files.length === 1) return files[0].name;
        return `${files.length} fichiers sélectionnés`;
    };

    return (
        <div className="form-step space-y-6">
            <div className="text-center mb-6">
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-2">
                    <Check className="w-6 h-6 text-green-600" />
                </div>
                <h3 className="text-lg font-bold text-green-700">
                    Vous êtes pré-éligible !
                </h3>
                <p className="text-sm text-gray-500">
                    Complétez votre dossier pour validation finale.
                </p>
            </div>

            <h3 className="text-lg font-bold text-gray-800 border-l-4 border-teal-600 pl-3">
                Vos Justificatifs
            </h3>

            {/* NIN */}
            <div>
                <label className="block text-sm font-semibold text-gray-700">
                    Numéro d&apos;Identification National (NIN)
                </label>
                <label
                    className="block text-xs text-gray-400 mb-1"
                    style={{ fontFamily: "var(--font-cairo)", direction: "rtl" }}
                >
                    رقم التعريف الوطني
                </label>
                <input
                    type="text"
                    value={formData.nin}
                    onChange={(e) => onUpdate({ nin: e.target.value })}
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition outline-none"
                    placeholder="Ex: 111xxxxxxxxxxxxx"
                />
            </div>

            {/* ID Card Uploads */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Recto */}
                <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Pièce d&apos;Identité (Recto)
                    </label>
                    <label
                        className="block text-xs text-gray-400 mb-1"
                        style={{ fontFamily: "var(--font-cairo)", direction: "rtl" }}
                    >
                        بطاقة الهوية (الوجه الأمامي)
                    </label>
                    <div
                        className="file-upload-wrapper cursor-pointer"
                        onClick={() => idRectoRef.current?.click()}
                    >
                        <UploadCloud className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                        <span className="text-xs text-gray-500 block">
                            Cliquez pour ajouter
                        </span>
                        <input
                            type="file"
                            ref={idRectoRef}
                            className="hidden"
                            accept="image/*,application/pdf"
                            onChange={(e) =>
                                onUpdate({ idRectoFile: e.target.files?.[0] || null })
                            }
                        />
                        <span className="text-xs text-teal-600 font-medium mt-1 block truncate">
                            {getFileName(formData.idRectoFile)}
                        </span>
                    </div>
                </div>

                {/* Verso */}
                <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Pièce d&apos;Identité (Verso)
                    </label>
                    <label
                        className="block text-xs text-gray-400 mb-1"
                        style={{ fontFamily: "var(--font-cairo)", direction: "rtl" }}
                    >
                        بطاقة الهوية (الوجه الخلفي)
                    </label>
                    <div
                        className="file-upload-wrapper cursor-pointer"
                        onClick={() => idVersoRef.current?.click()}
                    >
                        <UploadCloud className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                        <span className="text-xs text-gray-500 block">
                            Cliquez pour ajouter
                        </span>
                        <input
                            type="file"
                            ref={idVersoRef}
                            className="hidden"
                            accept="image/*,application/pdf"
                            onChange={(e) =>
                                onUpdate({ idVersoFile: e.target.files?.[0] || null })
                            }
                        />
                        <span className="text-xs text-teal-600 font-medium mt-1 block truncate">
                            {getFileName(formData.idVersoFile)}
                        </span>
                    </div>
                </div>
            </div>

            {/* Payslips */}
            <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                    3 Dernières Fiches de Paie
                </label>
                <label
                    className="block text-xs text-gray-400 mb-1"
                    style={{ fontFamily: "var(--font-cairo)", direction: "rtl" }}
                >
                    كشف الراتب (آخر 3 أشهر)
                </label>
                <div
                    className="file-upload-wrapper cursor-pointer"
                    onClick={() => payslipsRef.current?.click()}
                >
                    <FileText className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <span className="text-xs text-gray-500 block">
                        Sélectionnez les 3 fichiers
                    </span>
                    <input
                        type="file"
                        ref={payslipsRef}
                        className="hidden"
                        multiple
                        accept="image/*,application/pdf"
                        onChange={(e) => onUpdate({ payslipsFiles: e.target.files })}
                    />
                    <span className="text-xs text-teal-600 font-medium mt-1 block truncate">
                        {getFileCount(formData.payslipsFiles)}
                    </span>
                </div>
            </div>

            {/* Bank Statement */}
            <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Relevé Bancaire (6 derniers mois)
                </label>
                <label
                    className="block text-xs text-gray-400 mb-1"
                    style={{ fontFamily: "var(--font-cairo)", direction: "rtl" }}
                >
                    كشف الحساب البنكي (آخر 6 أشهر)
                </label>
                <div
                    className="file-upload-wrapper cursor-pointer"
                    onClick={() => bankStmtRef.current?.click()}
                >
                    <Building className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <span className="text-xs text-gray-500 block">PDF ou Images</span>
                    <input
                        type="file"
                        ref={bankStmtRef}
                        className="hidden"
                        multiple
                        accept="image/*,application/pdf"
                        onChange={(e) => onUpdate({ bankStmtFiles: e.target.files })}
                    />
                    <span className="text-xs text-teal-600 font-medium mt-1 block truncate">
                        {getFileCount(formData.bankStmtFiles)}
                    </span>
                </div>
            </div>

            <div className="bg-gray-50 p-3 rounded text-xs text-gray-500 flex items-start gap-2">
                <Lock className="w-4 h-4 mt-0.5" />
                Vos documents sont chiffrés et stockés de manière sécurisée. Ils ne
                seront utilisés que pour l&apos;analyse de votre solvabilité.
            </div>

            <button
                type="button"
                onClick={handleSubmit}
                className="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold py-4 rounded-lg shadow-lg transition duration-300 flex items-center justify-center gap-2 group"
            >
                Envoyer ma candidature
                <Send className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
        </div>
    );
}
