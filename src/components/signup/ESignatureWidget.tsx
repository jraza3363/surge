"use client";

import { useState } from "react";

interface ESignatureWidgetProps {
  onComplete: () => void;
  userRole: "strategist" | "scout";
}

export default function ESignatureWidget({ onComplete, userRole }: ESignatureWidgetProps) {
  const [isSigning, setIsSigning] = useState(false);
  const [signatureComplete, setSignatureComplete] = useState(false);

  const handleStartSignature = () => {
    setIsSigning(true);
    
    // Simulate DocuSeal integration
    // TODO: Replace with actual DocuSeal API call
    setTimeout(() => {
      setSignatureComplete(true);
      setIsSigning(false);
    }, 3000);
  };

  const handleComplete = () => {
    onComplete();
  };

  if (signatureComplete) {
    return (
      <div className="text-center">
        <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100 mb-4">
          <svg className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h3 className="text-lg font-semibold text-green-900 mb-2">
          E-Signature Complete!
        </h3>
        <p className="text-green-700 mb-4">
          Your digital signature has been successfully captured and verified.
        </p>
        <button
          onClick={handleComplete}
          className="w-full bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 transition-colors"
        >
          Continue to {userRole === "strategist" ? "Payment" : "Dashboard"}
        </button>
      </div>
    );
  }

  if (isSigning) {
    return (
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          Processing Signature...
        </h3>
        <p className="text-gray-600">
          Please wait while we process your e-signature with DocuSeal.
        </p>
      </div>
    );
  }

  return (
    <div className="text-center">
      <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-blue-100 mb-4">
        <svg className="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
        </svg>
      </div>
      
      <h3 className="text-lg font-semibold text-gray-900 mb-2">
        Digital Signature Required
      </h3>
      
      <p className="text-gray-600 mb-6">
        Please provide your digital signature to complete the registration process.
      </p>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
        <h4 className="font-medium text-blue-900 mb-2">What you're signing:</h4>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• Terms of Service Agreement</li>
          <li>• Privacy Policy Acknowledgment</li>
          <li>• {userRole === "strategist" ? "Subscription Agreement" : "Referral Agreement"}</li>
          <li>• Commission Structure Agreement</li>
        </ul>
      </div>

      <button
        onClick={handleStartSignature}
        className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 transition-colors"
      >
        Start E-Signature Process
      </button>

      <p className="text-xs text-gray-500 mt-4">
        Your signature is legally binding and will be stored securely.
      </p>
    </div>
  );
}
