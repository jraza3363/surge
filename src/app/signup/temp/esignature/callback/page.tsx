"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";

function TempEsignatureCallbackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const token = searchParams.get("token") ?? "";
  const rawEmail = searchParams.get("email") ?? "";
  const email = decodeURIComponent(rawEmail);

  const [isProcessing, setIsProcessing] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const handleCallback = async () => {
      if (!token || !email) {
        setError("Invalid or missing parameters.");
        setIsProcessing(false);
        return;
      }

      try {
        setIsProcessing(true);
        const response = await fetch("/api/temp-signup", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            token,
            email,
            action: "docuseal",
          }),
        });

        if (!response.ok) {
          const body = await response.json().catch(() => ({}));
          throw new Error(body.error ?? "Failed to record signature.");
        }

        toast.success("Thanks! Documents are signed. You can log in now.");
        setTimeout(() => {
          router.push("/dashboard");
        }, 1500);
      } catch (err) {
        console.error("[TempEsignatureCallback] Failed to record signature", err);
        setError(
          err instanceof Error ? err.message : "Failed to record signature."
        );
        setIsProcessing(false);
      }
    };

    void handleCallback();
  }, [email, token, router]);

  if (isProcessing && !error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-primaryBlack">
        <div className="text-center text-neutral-300">
          <div className="mx-auto h-14 w-14 animate-spin rounded-full border-b-2 border-theme-green" />
          <p className="mt-4 text-sm text-neutral-400">
            Recording your signature...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-primaryBlack p-6 text-white">
        <div className="max-w-lg rounded-xl border border-red-500/40 bg-neutral-900/70 p-8 text-center shadow-2xl">
          <h1 className="text-2xl font-semibold text-red-400">
            Error Recording Signature
          </h1>
          <p className="mt-4 text-sm text-neutral-300">{error}</p>
          <div className="mt-6 flex gap-4 justify-center">
            <Button
              variant="default"
              onClick={() => router.push("/dashboard")}
            >
              Go to Dashboard
            </Button>
            <Button
              variant="ghost"
              onClick={() =>
                router.push(
                  `/signup/temp/esignature?token=${encodeURIComponent(
                    token
                  )}&email=${encodeURIComponent(email)}`
                )
              }
            >
              Try Again
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}

export default function TempEsignatureCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-primaryBlack">
          <div className="text-center text-neutral-300">
            <div className="mx-auto h-14 w-14 animate-spin rounded-full border-b-2 border-theme-green" />
            <p className="mt-4 text-sm text-neutral-400">Loading...</p>
          </div>
        </div>
      }
    >
      <TempEsignatureCallbackContent />
    </Suspense>
  );
}

