"use client";

import { useState } from "react";

interface PaymentWidgetProps {
  onComplete: () => void;
  userRole: "strategist";
  // Optional: when provided, this will be used to start payment (e.g., Stripe Checkout)
  onStartPayment?: () => Promise<void>;
}

export default function PaymentWidget({ onComplete, userRole, onStartPayment }: PaymentWidgetProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentComplete, setPaymentComplete] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState("monthly");

  const handleStartPayment = async () => {
    setIsProcessing(true);
    
    try {
      if (onStartPayment) {
        // Delegate payment to caller (e.g., Stripe Checkout)
        await onStartPayment();
      } else {
        // Fallback: simulate payment processing
        await new Promise(resolve => setTimeout(resolve, 3000));
      }
      
      setPaymentComplete(true);
      setIsProcessing(false);
    } catch (error) {
      console.error("Payment error:", error);
      setIsProcessing(false);
    }
  };

  const handleComplete = () => {
    onComplete();
  };

  if (paymentComplete) {
    return (
      <div className="text-center">
        <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100 mb-4">
          <svg className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h3 className="text-lg font-semibold text-green-900 mb-2">
          Payment Successful!
        </h3>
        <p className="text-green-700 mb-4">
          Your subscription has been activated. Welcome to Surge!
        </p>
        <button
          onClick={handleComplete}
          className="w-full bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 transition-colors"
        >
          Complete Registration
        </button>
      </div>
    );
  }

  if (isProcessing) {
    return (
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          Processing Payment...
        </h3>
        <p className="text-gray-600">
          Please wait while we process your payment securely.
        </p>
      </div>
    );
  }

  // If onStartPayment is provided, show a minimal Stripe Checkout CTA (no local plan UI)
  if (onStartPayment) {
    return (
      <div className="text-left">
        <div className="mb-6">
          <div className="inline-flex items-center px-3 py-1 rounded-full bg-emerald-900/40 border border-emerald-800 text-emerald-300 text-xs">
            Secure Checkout
          </div>
          <h3 className="mt-3 text-xl font-semibold text-gray-100">Pay with card</h3>
          <p className="text-gray-400 text-sm">You will be redirected to Stripe to enter your card details.</p>
        </div>

        <button
          onClick={handleStartPayment}
          className="w-full bg-theme-green text-black py-3 px-4 rounded-lg hover:bg-lime-300 transition-colors font-medium"
        >
          Proceed to Secure Checkout
        </button>

        <p className="text-xs text-gray-500 mt-4">
          Test with 4242 4242 4242 4242, any future date, any CVC.
        </p>
      </div>
    );
  }

  // Fallback legacy (plan selection) if no onStartPayment provided
  return (
    <div className="text-center">
      <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100 mb-4">
        <svg className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
        </svg>
      </div>
      <h3 className="text-lg font-semibold text-gray-900 mb-2">Choose Your Plan</h3>
      <p className="text-gray-600 mb-6">Select a subscription plan to start your journey as a Strategist.</p>
      {/* ...legacy content omitted for brevity... */}
      <button onClick={handleStartPayment} className="w-full bg-green-600 text-white py-3 px-4 rounded-lg hover:bg-green-700 transition-colors">Pay</button>
    </div>
  );
}
