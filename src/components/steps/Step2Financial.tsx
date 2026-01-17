"use client";

import { Calculator, Info } from "lucide-react";

interface FinancialData {
    income: string;
    rent: string;
}

interface Step2FinancialProps {
    formData: FinancialData;
    onUpdate: (data: Partial<FinancialData>) => void;
    onBack: () => void;
    onCalculate: () => void;
}

export default function Step2Financial({
    formData,
    onUpdate,
    onBack,
    onCalculate,
}: Step2FinancialProps) {
    const handleSubmit = () => {
        if (!formData.income || !formData.rent) {
            alert("Veuillez remplir le revenu et le loyer.");
            return;
        }
        onCalculate();
    };

    return (
        <div className="form-step space-y-5">
            <h3 className="text-lg font-bold text-gray-800 border-l-4 border-teal-600 pl-3">
                Votre capacité financière
            </h3>

            <div className="bg-blue-50 border border-blue-100 p-4 rounded-lg mb-4 flex gap-3">
                <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-blue-800">
                    Indiquez le revenu net total du foyer. Ces montants seront vérifiés à
                    l&apos;étape suivante.
                </div>
            </div>

            {/* Income */}
            <div>
                <label className="block text-sm font-semibold text-gray-700">
                    Revenu Mensuel Net Total
                </label>
                <label
                    className="block text-xs text-gray-400 mb-1"
                    style={{ fontFamily: "var(--font-cairo)", direction: "rtl" }}
                >
                    الدخل الشهري الصافي
                </label>
                <div className="relative">
                    <input
                        type="number"
                        value={formData.income}
                        onChange={(e) => onUpdate({ income: e.target.value })}
                        required
                        className="w-full pl-4 pr-12 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition outline-none"
                        placeholder="Ex: 150000"
                    />
                    <span className="absolute right-4 top-3 text-gray-400 font-medium">
                        DZD
                    </span>
                </div>
            </div>

            {/* Rent */}
            <div>
                <label className="block text-sm font-semibold text-gray-700">
                    Loyer du bien visé
                </label>
                <label
                    className="block text-xs text-gray-400 mb-1"
                    style={{ fontFamily: "var(--font-cairo)", direction: "rtl" }}
                >
                    سعر الكراء للمنزل المستهدف
                </label>
                <div className="relative">
                    <input
                        type="number"
                        value={formData.rent}
                        onChange={(e) => onUpdate({ rent: e.target.value })}
                        required
                        className="w-full pl-4 pr-12 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition outline-none"
                        placeholder="Ex: 50000"
                    />
                    <span className="absolute right-4 top-3 text-gray-400 font-medium">
                        DZD
                    </span>
                </div>
            </div>

            <div className="flex gap-4 mt-6">
                <button
                    type="button"
                    onClick={onBack}
                    className="w-1/3 bg-gray-100 hover:bg-gray-200 text-gray-600 font-bold py-4 rounded-lg transition duration-300"
                >
                    Retour
                </button>
                <button
                    type="button"
                    onClick={handleSubmit}
                    className="w-2/3 bg-teal-600 hover:bg-teal-700 text-white font-bold py-4 rounded-lg shadow-lg transition duration-300 flex items-center justify-center gap-2"
                >
                    Vérifier l&apos;éligibilité
                    <Calculator className="w-5 h-5" />
                </button>
            </div>
        </div>
    );
}
