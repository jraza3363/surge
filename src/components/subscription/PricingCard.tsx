"use client";

import { useState } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import { Check as CheckIcon, X as XIcon } from 'lucide-react';

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!);

export default function PricingCard({ plan }: { plan: any }) {
  const [loading, setLoading] = useState(false);

  const handleSubscribe = async () => {
    try {
      setLoading(true);
      
      const response = await fetch('/api/create-subscription', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          priceId: plan.priceId,
        }),
      });

      const data = await response.json();
      
      const stripe = await stripePromise;
      if (stripe) {
        const { error } = await stripe.redirectToCheckout({
          sessionId: data.sessionId,
        });
        if (error) {
          console.error('Stripe error:', error);
        }
      }
    } catch (error) {
      console.error('Subscription error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-xl border p-6">
      <h2 className="text-2xl font-bold">{plan.name}</h2>
      <p className="text-3xl font-bold">${plan.price}/month</p>
      
      <ul className="mt-4 space-y-2">
        {plan.features.map((feature: any, index: number) => (
          <li key={index} className="flex items-center gap-2">
            {typeof feature === 'string' ? (
              <>
                <CheckIcon className="text-green-500" />
                {feature}
              </>
            ) : (
              <>
                {feature.included ? (
                  <CheckIcon className="text-green-500" />
                ) : (
                  <XIcon className="text-red-500" />
                )}
                {feature.title}
              </>
            )}
          </li>
        ))}
      </ul>

      <button
        onClick={handleSubscribe}
        disabled={loading}
        className="mt-6 w-full rounded-md bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 transition-colors"
      >
        {loading ? 'Processing...' : 'Choose Plan'}
      </button>
    </div>
  );
} 