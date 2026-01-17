"use client";

import { AlertTriangle } from "lucide-react";

interface FailScreenProps {
    onRetry: () => void;
}

export default function FailScreen({ onRetry }: FailScreenProps) {
    return (
        <div className="form-step text-center py-4">
            <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <AlertTriangle className="w-10 h-10 text-red-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Capacité insuffisante
            </h2>
            <p className="text-gray-600 mb-6 max-w-md mx-auto">
                Désolé, le loyer demandé représente une part trop importante de vos
                revenus actuels (&gt;40%).
            </p>

            <div className="bg-orange-50 border-l-4 border-orange-400 p-4 text-left mb-8">
                <p className="font-bold text-orange-800 mb-1">
                    💡 Comment débloquer la situation ?
                </p>
                <p className="text-sm text-orange-700">
                    Vous pouvez refaire une demande en ajoutant un{" "}
                    <strong>Garant (Co-signataire)</strong>. Ajoutez ses revenus aux
                    vôtres dans la case &quot;Revenu&quot;.
                </p>
            </div>

            <button
                onClick={onRetry}
                className="w-full bg-gray-800 hover:bg-gray-900 text-white font-bold py-4 rounded-lg transition duration-300"
            >
                Refaire une simulation
            </button>
        </div>
    );
}
