"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import DocuSealEmbed from "@/components/signup/DocuSealEmbed";
import SignaturePad from "@/components/signup/SignaturePad";

export default function ScoutESignaturePage() {
  const { user } = useUser();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [signatureDataUrl, setSignatureDataUrl] = useState<string | null>(null);

  useEffect(() => {
    // For testing - skip authentication check
    setIsLoading(false);
  }, []);

  const handleSignatureComplete = () => {
    // For scout: redirect directly to dashboard (no success page)
    router.push("/dashboard");
  };

  const handleSkipSignature = () => {
    // For demo purposes, allow skipping to dashboard
    router.push("/dashboard");
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-950">
      <div className="max-w-xl w-full bg-gray-900 border border-gray-800 rounded-2xl shadow-xl p-6 md:p-8">
        <div className="mb-6">
          <h1 className="text-2xl md:text-3xl font-bold text-theme-green mb-2">
            E‑Signature Required
          </h1>
          <p className="text-gray-400">
            Please complete your e‑signature to continue as a Scout
          </p>
        </div>

        <div className="bg-emerald-900/20 border border-emerald-800 rounded-lg p-4 mb-6">
          <div className="flex items-start">
            <div className="flex-shrink-0 mt-0.5">
              <svg className="h-5 w-5 text-emerald-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-emerald-300">No Payment Required</h3>
              <p className="mt-1 text-sm text-emerald-400">Scouts can join for free! No subscription fees required.</p>
            </div>
          </div>
        </div>

        {process.env.NEXT_PUBLIC_DOCUSEAL_SCOUT_URL ? (
          <DocuSealEmbed
            templateUrl={process.env.NEXT_PUBLIC_DOCUSEAL_SCOUT_URL}
            redirectTo="/signup/scout/success"
            height={480}
          />
        ) : (
          <SignaturePad
            height={220}
            onComplete={(data) => setSignatureDataUrl(data)}
          />
        )}

        <div className="mt-6">
          {/* Enable after user provides a signature in fallback pad */}
          <button
            onClick={handleSignatureComplete}
            disabled={!process.env.NEXT_PUBLIC_DOCUSEAL_SCOUT_URL && !signatureDataUrl}
            className={`w-full py-3 px-4 rounded-lg font-medium transition-colors ${
              !process.env.NEXT_PUBLIC_DOCUSEAL_SCOUT_URL && !signatureDataUrl
                ? "bg-gray-800 text-gray-400 cursor-not-allowed"
                : "bg-theme-green text-black hover:bg-lime-300"
            }`}
          >
            Go to Dashboard
          </button>
        </div>

        <div className="mt-6 text-center">
          <button
            onClick={() => router.push("/signup/scout")}
            className="text-sm text-gray-400 hover:text-gray-200"
          >
            ← Back to Sign Up
          </button>
        </div>
      </div>
    </div>
  );
}
