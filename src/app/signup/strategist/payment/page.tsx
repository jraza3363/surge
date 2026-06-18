"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth, useSignIn, useUser } from "@clerk/nextjs";
import PaymentWidget from "@/components/signup/PaymentWidget";
import { loadStripe } from "@stripe/stripe-js";
import { useStrategistStore } from "@/store/strategistStore";

export default function StrategistPaymentPage() {
  const { user } = useUser();
  const router = useRouter();
  const { email, password, clearCredentials } = useStrategistStore();
  const [isLoading, setIsLoading] = useState(true);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const stripePromise = loadStripe(
    process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || ""
  );
  const { signIn, setActive, isLoaded } = useSignIn();
  const { signOut } = useAuth();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    console.log("🔍 Payment page loaded");
    console.log(
      "👤 User status:",
      user ? "Authenticated" : "Not authenticated"
    );
    console.log("🔄 Setting loading to false");
    // For testing - skip authentication check
    setIsLoading(false);
  }, [user, router]);

  const handlePaymentComplete = async () => {
    console.log("💳 Starting payment process...");
    setPaymentLoading(true);

    try {
      console.log("🧾 Creating checkout session...");
      const res = await fetch("/api/create-subscription", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: "strategist" }),
      });

      const data = await res.json();
      if (!res.ok || !data.sessionId) {
        throw new Error(data?.error || "Failed to create Stripe session");
      }

      const stripe = await stripePromise;
      if (!stripe) throw new Error("Stripe failed to initialize");

      console.log("➡️ Redirecting to Stripe Checkout", data.sessionId);
      const { error } = await stripe.redirectToCheckout({
        sessionId: data.sessionId,
      });
      if (error) throw error;
    } catch (error) {
      console.error("❌ Payment error:", error);
      setPaymentLoading(false);
    }
  };

  const handleSkipPayment = async () => {
    if (!isLoaded || !signIn || !setActive) return;

    try {
      setIsLoading(true);

      if (!email || !password) {
        setError("Missing credentials. Please try logging in manually.");
        return;
      }
      
      localStorage.setItem("isReauthenticating", "true");

      // ensure clean session
      try {
        await signOut();
      } catch {}

      const result = await signIn.create({
        identifier: email,
        password,
      });

      if (result.status === "complete") {
        await setActive({ session: result.createdSessionId });
        clearCredentials();
        router.push("/signup/strategist/success");
      } else {
        setError("Authentication failed. Please check your credentials.");
      }
    } catch (err: any) {
      console.error("Skip sign-in error:", err);
      setError(err?.message || "An error occurred during sign in");
    } finally {
      setIsLoading(false);
    }
  };

  const handleOnComplete = async () => {
    if (!isLoaded || !signIn || !setActive) {
      console.warn("Clerk not fully loaded yet");
      return;
    }

    try {
      setIsLoading(true);

      if (!email || !password) {
        setError("Missing credentials. Please try logging in manually.");
        return;
      }
      localStorage.setItem("isReauthenticating", "true");
      try {
        await signOut();
      } catch {}

      const result = await signIn.create({
        identifier: email,
        password,
      });

      if (result.status === "complete") {
        await setActive({ session: result.createdSessionId });
        clearCredentials();
        router.push("/dashboard");
      } else {
        console.log("Sign in status:", result.status);
        setError("Authentication failed. Please check your credentials.");
      }
    } catch (err: any) {
      console.error("Sign in error:", err);
      if (err.message?.includes("single session mode")) {
        setError("Please sign out of other sessions before signing in.");
      } else {
        setError(err?.message || "An error occurred during sign in");
      }
    } finally {
      setIsLoading(false);
    }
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
            Complete Your Registration
          </h1>
          <p className="text-gray-400">
            Final step to become a Strategist on Surge
          </p>
        </div>

        <PaymentWidget
          onComplete={handleOnComplete}
          onStartPayment={handlePaymentComplete}
          userRole="strategist"
        />

        <div className="mt-6">
          <button
            onClick={handleSkipPayment}
            disabled={paymentLoading}
            className="w-full bg-gray-800 text-gray-300 py-3 px-4 rounded-lg hover:bg-gray-700 transition-colors disabled:opacity-50"
          >
            Skip Payment (Demo)
          </button>
        </div>

        <div className="mt-6 text-center">
          <p className="text-xs text-gray-500">
            By completing payment, you agree to our Terms of Service and Privacy
            Policy
          </p>
        </div>

        <div className="mt-4 text-center">
          <button
            onClick={() => router.push("/signup/strategist/esignature")}
            className="text-sm text-gray-400 hover:text-gray-200"
          >
            ← Back to E-Signature
          </button>
        </div>
      </div>
    </div>
  );
}
