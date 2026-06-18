"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Eye, EyeOff, User, Lock } from "lucide-react";
import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSignIn, useAuth } from "@clerk/nextjs";
import { useRouter } from "next/navigation";

export default function LoginForm() {
  const [showPassword, setShowPassword] = useState(false);
  const { signIn, setActive, isLoaded } = useSignIn();
  const { signOut } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSignupLoading, setIsSignupLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const reauth = localStorage.getItem("isReauthenticating");

    if (reauth === "true") {
      setIsLoading(true);
      setIsSignupLoading(true);
    }
  }, []);

  if (!isLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center relative">
        <div className="w-full h-full z-[-1] absolute bottom-0 left-0 bg-[url('/authbg.png')] bg-cover bg-center"></div>
        <div className="w-[460px] h-[60vh] animate-pulse bg-neutral-800 border border-[#2A2A2B] rounded-2xl p-8 shadow-2xl" />
      </div>
    );
  }

  if (isSignupLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center relative">
        <div className="w-full h-full z-[-1] absolute bottom-0 left-0 bg-[url('/authbg.png')] bg-cover bg-center"></div>
        <div className="w-[460px] h-[60vh] animate-pulse bg-neutral-800 border border-[#2A2A2B] rounded-2xl p-8 shadow-2xl">
          {isSignupLoading && (
            <div className="w-full h-full flex items-center justify-center">
              <p className="text-gray-200 text-xl">
                Preparing your dashboard...
              </p>
            </div>
          )}
        </div>
      </div>
    );
  }

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoaded || isLoading) return;

    try {
      setIsLoading(true);
      setError(null);

      if (!email || !password) {
        setError("Please enter both email and password");
        return;
      }

      // First try to sign out if there's an existing session
      try {
        await signOut();
      } catch (error) {
        // Ignore error if no session exists
      }

      const result = await signIn.create({
        identifier: email,
        password,
      });
      console.log(result);
      if (result.status === "complete") {
        await setActive({ session: result.createdSessionId });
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

  return (
    <div className="min-h-screen flex items-center justify-center relative">
      <div className="w-full h-full z-[-1] absolute bottom-0 left-0 bg-[url('/authbg.png')] bg-cover bg-center"></div>

      <div className="w-[460px] bg-[#101010] border border-[#2A2A2B] rounded-2xl p-8 shadow-2xl">
        {/* Logo */}
        <div className="flex items-center justify-center gap-1 mb-8">
          <Image
            src="/img/logo.png"
            width={300}
            height={300}
            alt="logo"
            className="w-48"
          />
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-500/10 border border-red-500/50 rounded-lg text-red-500 text-sm">
            {error}
          </div>
        )}

        <form className="space-y-6" onSubmit={handleSignIn}>
          {/* Email Input */}
          <div className="space-y-2">
            <label className="text-white text-sm" htmlFor="email">
              Email
            </label>
            <div className="relative">
              <User className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 h-5 w-5" />
              <Input
                type="email"
                id="email"
                placeholder="your@gmail.com"
                className="bg-[#1A1A1A] rounded-full border border-[#2A2A2B] pl-12 h-14 text-white"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isLoading}
              />
            </div>
          </div>

          {/* Password Input */}
          <div className="space-y-2">
            <label className="text-white text-sm" htmlFor="password">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 h-5 w-5" />
              <Input
                type={showPassword ? "text" : "password"}
                id="password"
                placeholder="••••••••"
                className="bg-[#1A1A1A] rounded-full border border-[#2A2A2B] pl-12 h-14 text-white"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-300"
                disabled={isLoading}
              >
                {showPassword ? (
                  <EyeOff className="h-5 w-5" />
                ) : (
                  <Eye className="h-5 w-5" />
                )}
              </button>
            </div>
          </div>

          {/* Remember Me and Forgot Password */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="remember"
                className="border-gray-600 rounded-xl data-[state=checked]:bg-theme-green data-[state=checked]:border-theme-green"
                disabled={isLoading}
              />
              <label htmlFor="remember" className="text-white text-sm">
                Remember Me
              </label>
            </div>
            <a
              href="/reset-password"
              className="text-theme-green text-sm hover:underline"
            >
              Forgot Password?
            </a>
          </div>

          <div className="grid gap-3">
            {/* Login Button */}
            <Button
              type="submit"
              variant={"auth"}
              className="w-full h-12 flex items-center justify-center rounded-full font-medium"
              disabled={isLoading}
            >
              {isLoading ? "SIGNING IN..." : "LOGIN"}
            </Button>

            {/* Sign Up Button */}
            <Link href={"/signup"}>
              <Button
                variant="transparent"
                className="w-full rounded-full h-12 font-medium "
                disabled={isLoading}
              >
                SIGN UP
              </Button>
            </Link>
          </div>

          {/* Divider */}
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-700"></div>
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-[#101010] px-2 text-gray-400">
                Or continue with
              </span>
            </div>
          </div>

          {/* Google Sign In */}
          <button
            type="button"
            className="bg-transparent mx-auto hover:bg-transparent w-fit flex justify-center"
            disabled={isLoading}
          >
            <Image
              src="/img/auth/google-logo.png"
              alt="Google"
              width={200}
              height={200}
              className="w-10"
            />
          </button>
        </form>
      </div>
    </div>
  );
}
