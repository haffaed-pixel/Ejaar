"use client";

import { ThumbsUp } from "lucide-react";

interface FinalSuccessProps {
    onReset: () => void;
}

export default function FinalSuccess({ onReset }: FinalSuccessProps) {
    return (
        <div className="form-step text-center py-8">
            <div className="w-24 h-24 bg-teal-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <ThumbsUp className="w-12 h-12 text-teal-600" />
            </div>
            <h2 className="text-3xl font-extrabold text-gray-900 mb-4">
                Candidature Envoyée !
            </h2>
            <h3
                className="text-xl font-medium text-gray-600 mb-6"
                style={{ fontFamily: "var(--font-cairo)", direction: "rtl" }}
            >
                تم إرسال طلبكم بنجاح
            </h3>

            <div className="bg-teal-50 border border-teal-200 rounded-xl p-6 max-w-sm mx-auto mb-8">
                <p className="text-teal-900 font-semibold mb-2">
                    Délai de réponse estimé :
                </p>
                <div className="text-3xl font-bold text-teal-700">48 Heures</div>
                <p className="text-xs text-teal-600 mt-2">
                    Vous recevrez un SMS et un Email.
                </p>
            </div>

            <button
                onClick={onReset}
                className="text-gray-400 hover:text-gray-600 font-medium transition underline"
            >
                Retour à l&apos;accueil
            </button>
        </div>
    );
}
