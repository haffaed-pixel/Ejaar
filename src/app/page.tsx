"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import FormWizard from "@/components/FormWizard";

export default function Home() {
  const router = useRouter();
  const { user, loading } = useAuth();

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [user, loading, router]);

  // Show loading while checking auth
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="w-10 h-10 border-4 border-teal-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Don't render if not authenticated (will redirect)
  if (!user) {
    return null;
  }

  return (
    <>
      <Header />

      <main className="flex-grow container mx-auto max-w-2xl px-4 py-8 md:py-12">
        {/* Intro Text */}
        <div className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-2">
            Dossier de Candidature
          </h1>
          <p className="text-gray-500">Réponse immédiate. 100% Sécurisé.</p>
        </div>

        {/* Form Card */}
        <FormWizard />
      </main>

      <Footer />
    </>
  );
}
