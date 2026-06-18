"use client";

import { useRouter, useSearchParams } from "next/navigation";

export default function TempEsignaturePage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const token = searchParams.get("token") ?? "";
  const rawEmail = searchParams.get("email") ?? "";
  const email = decodeURIComponent(rawEmail);

  const handleBack = () => {
    if (!token || !email) {
      router.push("/signin");
      return;
    }

    router.push(
      `/signup/temp?token=${encodeURIComponent(
        token
      )}&email=${encodeURIComponent(email)}`
    );
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-950 px-4 text-white">
      <div className="max-w-xl w-full bg-gray-900 border border-gray-800 rounded-2xl shadow-xl p-6 md:p-8">
        <div className="mb-6">
          <h1 className="text-2xl md:text-3xl font-bold text-theme-green mb-2">
            Check your email to sign
          </h1>
          <p className="text-gray-300">
            We&apos;ve sent your Surge 2.0 onboarding documents via DocuSeal to
            your email address. Please open the email, review the packet, and
            complete the signatures there.
          </p>
          <p className="mt-3 text-sm text-gray-400">
            Once everything is signed, you can sign in and continue using Surge
            2.0 normally.
          </p>
        </div>

        <div className="mt-6 space-y-3">
          <button
            onClick={() => router.push("/dashboard")}
            className="w-full bg-theme-green text-black py-3 px-4 rounded-lg hover:bg-lime-300 transition-colors font-medium"
          >
            I&apos;ve signed the documents – go to dashboard
          </button>
          <button
            onClick={handleBack}
            className="w-full border border-gray-600 text-sm text-gray-200 py-2.5 px-4 rounded-lg hover:bg-gray-800 transition-colors"
          >
            ← Back to profile step
          </button>
        </div>
      </div>
    </div>
  );
}
