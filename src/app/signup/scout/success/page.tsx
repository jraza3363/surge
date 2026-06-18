"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";

export default function ScoutSuccessPage() {
  const { user } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (!user) {
      router.push("/signup/scout");
      return;
    }
  }, [user, router]);

  const goToDashboard = () => {
    router.push("/dashboard");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full bg-white rounded-lg shadow-md p-6">
        <div className="text-center">
          <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100 mb-4">
            <svg className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Welcome to Surge!
          </h1>
          
          <p className="text-gray-600 mb-6">
            Your Scout account has been successfully created. You can now start finding and referring solar opportunities.
          </p>

          <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
            <h3 className="text-lg font-semibold text-green-900 mb-2">
              Free Scout Benefits
            </h3>
            <ul className="text-green-800 text-sm space-y-1">
              <li>• Find solar opportunities</li>
              <li>• Refer leads to strategists</li>
              <li>• Earn referral commissions</li>
              <li>• Track your referrals</li>
            </ul>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <h3 className="text-lg font-semibold text-blue-900 mb-2">
              What's Next?
            </h3>
            <ul className="text-blue-800 text-sm space-y-1">
              <li>• Complete your profile</li>
              <li>• Start scouting opportunities</li>
              <li>• Connect with strategists</li>
              <li>• Begin earning referrals</li>
            </ul>
          </div>

          <button
            onClick={goToDashboard}
            className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
}
