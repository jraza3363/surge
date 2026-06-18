"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useSignIn } from "@clerk/nextjs";
import { toast } from "sonner";
import { Eye, EyeOff } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function ResetPasswordClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlEmail = searchParams.get("email");
  const [passwordErrors, setPasswordErrors] = useState<string[]>([]);

  const { signIn, setActive, isLoaded: isSignInLoaded } = useSignIn();

  const [email, setEmail] = useState(
    urlEmail ? decodeURIComponent(urlEmail) : ""
  );
  const [resetCode, setResetCode] = useState("");
  const [needsResetCode, setNeedsResetCode] = useState(false);

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);

  const sendResetCode = async () => {
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      toast.error("Please enter your email.");
      return;
    }

    if (!isSignInLoaded || !signIn) {
      toast.error("Authentication is still loading. Try again.");
      return;
    }

    try {
      setLoading(true);

      await signIn.create({
        strategy: "reset_password_email_code",
        identifier: trimmedEmail,
      });

      setNeedsResetCode(true);
      toast.success("Reset code sent to your email.");
    } catch (err: any) {
      console.error("[ResetPassword] sendResetCode error", err);
      toast.error(
        err?.errors?.[0]?.longMessage || "Failed to send reset code."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    const trimmedCode = resetCode.trim();

    if (!trimmedCode) {
      toast.error("Please enter the reset code sent to your email.");
      return;
    }

    if (!password) {
      toast.error("Please enter a new password.");
      return;
    }

    if (password !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    if (!isSignInLoaded || !signIn) {
      toast.error("Authentication is still loading. Try again.");
      return;
    }

    try {
      setLoading(true);

      const result = await signIn.attemptFirstFactor({
        strategy: "reset_password_email_code",
        code: trimmedCode,
        password,
      });

      if (result.status === "complete") {
        if (setActive && result.createdSessionId) {
          await setActive({ session: result.createdSessionId });
        }

        toast.success("Password has been reset successfully.");
        router.push("/dashboard");
      } else {
        toast.error("Password reset failed. Please try again.");
      }
    } catch (err: any) {
      console.error("[ResetPassword] handleResetPassword error", err);
      toast.error(
        err?.errors?.[0]?.longMessage ||
          "Invalid code or password. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const validatePasswordRules = (value: string) => {
    const errors: string[] = [];

    if (value.length < 8) errors.push("Must be at least 8 characters");
    if (!/[A-Z]/.test(value))
      errors.push("Must contain at least one uppercase letter");
    if (!/\d/.test(value)) errors.push("Must contain at least one number");
    if (!/[!@#$%^&*(),.?\":{}|<>]/.test(value))
      errors.push("Must contain at least one special character");

    setPasswordErrors(errors);
  };

  return (
    <div className="min-h-screen bg-primaryBlack text-white flex items-center justify-center px-4">
      <div className="w-full max-w-md rounded-2xl border border-[#2A2A2B] bg-[#111111] p-8 shadow-xl">
        <h1 className="text-2xl font-bold text-theme-green">
          Reset your password
        </h1>
        <p className="mt-2 text-sm text-neutral-400">
          Enter your email and we&apos;ll send you a reset code. Then use that
          code to set a new password.
        </p>

        {/* Email input (step 1) */}
        <div className="mt-6 space-y-2">
          <Label className="text-sm text-neutral-300">Email</Label>
          <Input
            type="email"
            value={email}
            disabled={needsResetCode} // lock email once code is sent
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="h-12 rounded-full border border-[#2A2A2B] bg-[#1A1A1A] px-3 text-white"
          />
        </div>

        {!needsResetCode && (
          <Button
            type="button"
            onClick={sendResetCode}
            disabled={loading}
            className="mt-6 w-full h-12 rounded-full font-medium"
          >
            {loading ? "Sending code..." : "Send reset code"}
          </Button>
        )}

        {/* Step 2: code + new password */}
        {needsResetCode && (
          <div className="mt-6 space-y-4">
            <div className="space-y-2">
              <Label className="text-sm text-neutral-300">
                Reset code (sent to your email)
              </Label>
              <Input
                value={resetCode}
                onChange={(e) => setResetCode(e.target.value)}
                placeholder="Enter 6-digit code"
                maxLength={6}
                className="h-12 rounded-full border border-[#2A2A2B] bg-[#1A1A1A] px-3 text-white"
              />
            </div>

            <div className="space-y-2">
              <Label>New Password</Label>
              <div className="relative">
                <Input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => {
                    const val = e.target.value;
                    setPassword(val);
                    validatePasswordRules(val);
                  }}
                  className="h-12 rounded-full bg-neutral-800 border-neutral-600 pr-12"
                />
                <button
                  type="button"
                  className="absolute right-4 top-1/2 -translate-y-1/2"
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5 text-neutral-400" />
                  ) : (
                    <Eye className="h-5 w-5 text-neutral-400" />
                  )}
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Confirm Password</Label>
              <Input
                type={showPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="h-12 rounded-full bg-neutral-800 border-neutral-600"
              />
            </div>

            {/* LIVE PASSWORD ERROR BOX */}
            {passwordErrors.length > 0 && (
              <div className="p-3 rounded-xl bg-red-900/30 border border-red-700 text-red-400 text-sm space-y-1">
                {passwordErrors.map((err, idx) => (
                  <p key={idx}>• {err}</p>
                ))}
              </div>
            )}

            <Button
              type="button"
              onClick={handleResetPassword}
              disabled={loading}
              className="mt-2 w-full h-12 rounded-full font-medium"
            >
              {loading ? "Processing..." : "Reset password"}
            </Button>

            <button
              type="button"
              onClick={() => {
                // allow user to go back and change email / resend
                setNeedsResetCode(false);
                setResetCode("");
              }}
              className="mt-2 w-full text-xs text-neutral-400 underline underline-offset-4"
            >
              Use a different email or resend code
            </button>
          </div>
        )}

        <a
          href="/signin"
          className="mt-4 w-full text-center inline-block text-neutral-400 underline underline-offset-4"
        >
          Back to sign in
        </a>
      </div>
    </div>
  );
}
