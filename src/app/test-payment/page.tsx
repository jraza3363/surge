"use client";
import PricingCard from '@/components/subscription/PricingCard';

export default function TestPage() {
  const testPlan = {
    name: 'Test Plan',
    price: 5,
    features: ['Test Feature 1', 'Test Feature 2']
  };

  return (
    <div className="p-10 max-w-sm mx-auto">
      <h1 className="text-2xl font-bold mb-6">Test Payment</h1>
      <div className="bg-primaryBlack/5 rounded-lg p-6">
        <PricingCard plan={testPlan} />
      </div>
    </div>
  );
} 