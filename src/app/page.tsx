"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";

export default function Home() {
  const router = useRouter();
  const { isLoaded, isSignedIn } = useUser();

  useEffect(() => {
    if (isLoaded) {
      if (isSignedIn) {
        router.push("/dashboard");
      } else {
        router.push("/signin");
      }
    }
  }, [isLoaded, isSignedIn, router]);

  // Show loading state while checking auth
  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-primaryBlack flex items-center justify-center">
        <div className="animate-pulse flex items-center gap-2">
          <div className="w-6 h-12">
            <svg width="100%" height="100%" viewBox="0 0 162 281" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M162 131.734L44.6186 281L66.5847 177.316H0L120.127 0L95.4153 126.725L162 131.734Z" fill="#E3FF00"/>
            </svg>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
