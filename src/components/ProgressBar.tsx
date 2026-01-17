"use client";

interface ProgressBarProps {
    currentStep: number;
}

export default function ProgressBar({ currentStep }: ProgressBarProps) {
    const steps = [
        { number: 1, label: "Infos" },
        { number: 2, label: "Finance" },
        { number: 3, label: "Documents" },
    ];

    return (
        <div className="bg-gray-50 px-4 md:px-8 py-4 border-b border-gray-100 flex justify-between items-center">
            {steps.map((step, index) => (
                <div key={step.number} className="flex items-center flex-1">
                    {/* Step Indicator */}
                    <div className="flex flex-col items-center relative z-10">
                        <span
                            className={`flex items-center justify-center w-8 h-8 rounded-full font-bold text-sm shadow-sm transition-colors duration-300 ${currentStep >= step.number
                                    ? "bg-teal-600 text-white"
                                    : "bg-gray-200 text-gray-500"
                                }`}
                        >
                            {step.number}
                        </span>
                        <span
                            className={`text-xs font-medium mt-1 ${currentStep >= step.number ? "text-gray-700" : "text-gray-500"
                                }`}
                        >
                            {step.label}
                        </span>
                    </div>

                    {/* Progress Line */}
                    {index < steps.length - 1 && (
                        <div className="h-1 flex-1 mx-2 bg-gray-200 rounded-full relative">
                            <div
                                className={`absolute h-1 bg-teal-600 rounded-full transition-all duration-500 ${currentStep > step.number ? "w-full" : "w-0"
                                    }`}
                            />
                        </div>
                    )}
                </div>
            ))}
        </div>
    );
}
