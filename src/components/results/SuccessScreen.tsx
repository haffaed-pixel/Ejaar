"use client";

import { Check } from "lucide-react";

interface SuccessScreenProps {
    onContinue: () => void;
}

export default function SuccessScreen({ onContinue }: SuccessScreenProps) {
    return (
        <div className="form-step text-center py-4">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Check className="w-10 h-10 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Pré-éligibilité validée !
            </h2>
            <p className="text-gray-600 mb-8 max-w-md mx-auto">
                Votre ratio financier est excellent. Finalisez votre demande maintenant
                en ajoutant vos pièces justificatives.
            </p>
            <button
                onClick={onContinue}
                className="w-full bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-bold py-4 px-6 rounded-lg shadow-lg transition duration-300"
            >
                CONTINUER - SOUMETTRE LES DOCUMENTS
            </button>
        </div>
    );
}
