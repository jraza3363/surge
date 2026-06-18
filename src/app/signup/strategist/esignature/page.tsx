"use client";

import { useRouter } from "next/navigation";

export default function StrategistESignaturePage() {
  const router = useRouter();

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-950">
      <div className="max-w-xl w-full bg-gray-900 border border-gray-800 rounded-2xl shadow-xl p-6 md:p-8">
        <div className="mb-6">
          <h1 className="text-2xl md:text-3xl font-bold text-theme-green mb-2">
            Check your email to sign
          </h1>
          <p className="text-gray-300">
            We&apos;ve sent your Strategist agreement via DocuSeal to your email
            address. Please open the email, review the document, and complete
            the signature there.
          </p>
          <p className="mt-3 text-sm text-gray-400">
            Once you&apos;ve signed the agreement, click the button below to
            continue to the payment step.
          </p>
        </div>

        <div className="mt-6">
          <button
            onClick={() => router.push("/signup/strategist/payment")}
            className="w-full bg-theme-green text-black py-3 px-4 rounded-lg hover:bg-lime-300 transition-colors font-medium"
          >
            I&apos;ve signed the agreement – continue to payment
          </button>
        </div>

        <div className="mt-6 text-center">
          <button
            onClick={() => router.push("/signup/strategist")}
            className="text-sm text-gray-400 hover:text-gray-200"
          >
            ← Back to Sign Up
          </button>
        </div>
      </div>
    </div>
  );
}
