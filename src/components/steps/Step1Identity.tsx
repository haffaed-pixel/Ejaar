"use client";

import { ArrowRight } from "lucide-react";

interface FormData {
    name: string;
    email: string;
    phone: string;
    maritalStatus: string;
}

interface Step1IdentityProps {
    formData: FormData;
    onUpdate: (data: Partial<FormData>) => void;
    onNext: () => void;
}

export default function Step1Identity({
    formData,
    onUpdate,
    onNext,
}: Step1IdentityProps) {
    const handleSubmit = () => {
        if (!formData.name || !formData.email) {
            alert("Veuillez remplir votre nom et votre email.");
            return;
        }
        onNext();
    };

    return (
        <div className="form-step space-y-5">
            <h3 className="text-lg font-bold text-gray-800 border-l-4 border-teal-600 pl-3">
                Qui êtes-vous ?
            </h3>

            {/* Name */}
            <div>
                <label className="block text-sm font-semibold text-gray-700">
                    Nom & Prénom
                </label>
                <label
                    className="block text-xs text-gray-400 mb-1"
                    style={{ fontFamily: "var(--font-cairo)", direction: "rtl" }}
                >
                    الاسم واللقب
                </label>
                <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => onUpdate({ name: e.target.value })}
                    required
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition outline-none"
                    placeholder="Ex: Amine Benali"
                />
            </div>

            {/* Email */}
            <div>
                <label className="block text-sm font-semibold text-gray-700">
                    Email (Vital pour la suite)
                </label>
                <label
                    className="block text-xs text-gray-400 mb-1"
                    style={{ fontFamily: "var(--font-cairo)", direction: "rtl" }}
                >
                    البريد الإلكتروني
                </label>
                <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => onUpdate({ email: e.target.value })}
                    required
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition outline-none"
                    placeholder="exemple@gmail.com"
                />
            </div>

            {/* Phone */}
            <div>
                <label className="block text-sm font-semibold text-gray-700">
                    Numéro de Téléphone
                </label>
                <label
                    className="block text-xs text-gray-400 mb-1"
                    style={{ fontFamily: "var(--font-cairo)", direction: "rtl" }}
                >
                    رقم الهاتف
                </label>
                <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => onUpdate({ phone: e.target.value })}
                    required
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition outline-none"
                    placeholder="05 XX XX XX XX"
                />
            </div>

            {/* Marital Status */}
            <div>
                <label className="block text-sm font-semibold text-gray-700">
                    Situation Familiale
                </label>
                <label
                    className="block text-xs text-gray-400 mb-1"
                    style={{ fontFamily: "var(--font-cairo)", direction: "rtl" }}
                >
                    الحالة العائلية
                </label>
                <select
                    value={formData.maritalStatus}
                    onChange={(e) => onUpdate({ maritalStatus: e.target.value })}
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition outline-none bg-white"
                >
                    <option value="single">Célibataire (أعزب / عزباء)</option>
                    <option value="married">Marié(e) (متزوج / متزوجة)</option>
                    <option value="married_kids">
                        Marié(e) avec enfants (متزوج / متزوجة ولديه أطفال)
                    </option>
                </select>
            </div>

            <button
                type="button"
                onClick={handleSubmit}
                className="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold py-4 rounded-lg shadow-lg transition duration-300 flex items-center justify-center gap-2 group mt-4"
            >
                Suivant
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
        </div>
    );
}
