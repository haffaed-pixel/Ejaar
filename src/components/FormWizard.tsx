"use client";

import { useState, useEffect } from "react";
import ProgressBar from "./ProgressBar";
import Step1Identity from "./steps/Step1Identity";
import Step2Financial from "./steps/Step2Financial";
import Step3Documents from "./steps/Step3Documents";
import SuccessScreen from "./results/SuccessScreen";
import FailScreen from "./results/FailScreen";
import FinalSuccess from "./results/FinalSuccess";
import { useAuth } from "@/context/AuthContext";

type FormState =
    | "step1"
    | "step2"
    | "eligibility_success"
    | "eligibility_fail"
    | "step3"
    | "submitting"
    | "final_success";

interface IdentityData {
    name: string;
    email: string;
    phone: string;
    maritalStatus: string;
}

interface FinancialData {
    income: string;
    rent: string;
}

interface DocumentData {
    nin: string;
    idRectoFile: File | null;
    idVersoFile: File | null;
    payslipsFiles: FileList | null;
    bankStmtFiles: FileList | null;
}

const initialIdentityData: IdentityData = {
    name: "",
    email: "",
    phone: "",
    maritalStatus: "single",
};

const initialFinancialData: FinancialData = {
    income: "",
    rent: "",
};

const initialDocumentData: DocumentData = {
    nin: "",
    idRectoFile: null,
    idVersoFile: null,
    payslipsFiles: null,
    bankStmtFiles: null,
};

export default function FormWizard() {
    const { user } = useAuth();
    const [formState, setFormState] = useState<FormState>("step1");
    const [identityData, setIdentityData] =
        useState<IdentityData>(initialIdentityData);
    const [financialData, setFinancialData] =
        useState<FinancialData>(initialFinancialData);
    const [documentData, setDocumentData] =
        useState<DocumentData>(initialDocumentData);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [applicationId, setApplicationId] = useState<string | null>(null);

    // Pre-fill form with logged-in user data
    useEffect(() => {
        if (user) {
            setIdentityData((prev) => ({
                ...prev,
                name: user.name || prev.name,
                email: user.email || prev.email,
                phone: user.phone || prev.phone,
            }));
        }
    }, [user]);

    const getCurrentStep = (): number => {
        switch (formState) {
            case "step1":
                return 1;
            case "step2":
            case "eligibility_success":
            case "eligibility_fail":
                return 2;
            case "step3":
            case "submitting":
            case "final_success":
                return 3;
            default:
                return 1;
        }
    };

    const calculateEligibility = () => {
        const income = parseFloat(financialData.income);
        const rent = parseFloat(financialData.rent);

        if (!income || !rent) return;

        const monthlyInstallment = rent * 1.15;
        const ratio = monthlyInstallment / income;
        const MAX_RATIO = 0.4;

        if (ratio <= MAX_RATIO) {
            setFormState("eligibility_success");
        } else {
            setFormState("eligibility_fail");
        }
    };

    const submitApplication = async () => {
        setIsSubmitting(true);
        setFormState("submitting");

        try {
            // First, create the application
            const response = await fetch("/api/applications", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    // User ID
                    userId: user?.id,
                    // Identity data
                    name: identityData.name,
                    email: identityData.email,
                    phone: identityData.phone,
                    maritalStatus: identityData.maritalStatus,
                    // Financial data
                    income: financialData.income,
                    rent: financialData.rent,
                    // Document data
                    nin: documentData.nin,
                }),
            });

            const data = await response.json();

            if (response.ok && data.success) {
                const appId = data.applicationId;
                setApplicationId(appId);

                // Upload files if present
                const uploadFile = async (file: File | null, fileType: string) => {
                    if (!file) return;
                    const formData = new FormData();
                    formData.append("applicationId", appId);
                    formData.append("fileType", fileType);
                    formData.append("file", file);

                    try {
                        await fetch("/api/upload", {
                            method: "POST",
                            body: formData,
                        });
                    } catch (err) {
                        console.error(`Failed to upload ${fileType}:`, err);
                    }
                };

                // Upload all documents
                await uploadFile(documentData.idRectoFile, "id_recto");
                await uploadFile(documentData.idVersoFile, "id_verso");

                // Upload payslips (up to 3)
                if (documentData.payslipsFiles) {
                    for (let i = 0; i < Math.min(documentData.payslipsFiles.length, 3); i++) {
                        await uploadFile(documentData.payslipsFiles[i], `payslip_${i + 1}`);
                    }
                }

                // Upload bank statement (first file only)
                if (documentData.bankStmtFiles && documentData.bankStmtFiles.length > 0) {
                    await uploadFile(documentData.bankStmtFiles[0], "bank_statement");
                }

                setFormState("final_success");
            } else {
                console.error("Submission failed:", data.error);
                alert("Une erreur est survenue. Veuillez réessayer.");
                setFormState("step3");
            }
        } catch (error) {
            console.error("Network error:", error);
            alert("Erreur de connexion. Veuillez réessayer.");
            setFormState("step3");
        } finally {
            setIsSubmitting(false);
        }
    };

    const resetForm = () => {
        setFormState("step1");
        setIdentityData(initialIdentityData);
        setFinancialData(initialFinancialData);
        setDocumentData(initialDocumentData);
        setApplicationId(null);
    };

    const showProgressBar =
        formState !== "eligibility_fail" && formState !== "final_success";

    return (
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
            {/* Progress Bar */}
            {showProgressBar && <ProgressBar currentStep={getCurrentStep()} />}

            {/* Form Content */}
            <div className="p-6 md:p-8">
                {/* Step 1: Identity */}
                {formState === "step1" && (
                    <Step1Identity
                        formData={identityData}
                        onUpdate={(data) =>
                            setIdentityData((prev) => ({ ...prev, ...data }))
                        }
                        onNext={() => setFormState("step2")}
                    />
                )}

                {/* Step 2: Financial */}
                {formState === "step2" && (
                    <Step2Financial
                        formData={financialData}
                        onUpdate={(data) =>
                            setFinancialData((prev) => ({ ...prev, ...data }))
                        }
                        onBack={() => setFormState("step1")}
                        onCalculate={calculateEligibility}
                    />
                )}

                {/* Eligibility Success - Intermediate Screen */}
                {formState === "eligibility_success" && (
                    <SuccessScreen onContinue={() => setFormState("step3")} />
                )}

                {/* Eligibility Fail */}
                {formState === "eligibility_fail" && <FailScreen onRetry={resetForm} />}

                {/* Step 3: Documents */}
                {formState === "step3" && (
                    <Step3Documents
                        formData={documentData}
                        onUpdate={(data) =>
                            setDocumentData((prev) => ({ ...prev, ...data }))
                        }
                        onSubmit={submitApplication}
                    />
                )}

                {/* Submitting State */}
                {formState === "submitting" && (
                    <div className="text-center py-12">
                        <div className="w-16 h-16 border-4 border-teal-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                        <p className="text-gray-600 font-medium">
                            Envoi de votre candidature...
                        </p>
                    </div>
                )}

                {/* Final Success */}
                {formState === "final_success" && <FinalSuccess onReset={resetForm} />}
            </div>
        </div>
    );
}

export { type IdentityData, type FinancialData, type DocumentData };

