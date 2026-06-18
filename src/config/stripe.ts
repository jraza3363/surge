export const SUBSCRIPTION_PLANS = {
  INTRO: {
    name: 'Intro Plan',
    price: 20,
    priceId: 'price_XXXX', // Stripe price ID for $20 plan
    features: [
      'Unlimited Links',
      'Own analytics platform',
      { title: 'Chat support', included: false },
      { title: 'Optimize Projects', included: false },
      { title: 'Unlimited users', included: false }
    ]
  },
  STANDARD: {
    name: 'Standard Plan',
    price: 40,
    priceId: 'price_YYYY', // Stripe price ID for $40 plan
    features: [
      'Unlimited Links',
      'Own analytics platform',
      'Chat support',
      { title: 'Optimize Projects', included: false },
      { title: 'Unlimited users', included: false }
    ]
  },
  PRO: {
    name: 'Pro Plan',
    price: 80,
    priceId: 'price_ZZZZ', // Stripe price ID for $80 plan
    features: [
      'Unlimited Links',
      'Own analytics platform',
      'Chat support',
      'Optimize Projects',
      'Unlimited users'
    ]
  }
}; 