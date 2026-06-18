import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';

// Initialize Stripe with your secret key
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2025-02-24.acacia',
});

// Base URL for the application
const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    console.log('POST request received to /api/stripe/create-account');
    console.log('Request body:', body);

    const { userId, email = '' } = body;

    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      );
    }

    // Create a Stripe Connect account with minimal fields
    const account = await stripe.accounts.create({
      type: 'standard',
      email: email,
      metadata: {
        userId: userId,
      },
    });

    console.log('Created Stripe account:', account.id);

    // Create an account link for onboarding
    const accountLink = await stripe.accountLinks.create({
      account: account.id,
      refresh_url: `${APP_URL}/settings?tab=integrations`,
      return_url: `${APP_URL}/settings?tab=integrations&stripe=success&stripeAccountId=${account.id}`,
      type: 'account_onboarding',
    });

    return NextResponse.json({ 
      url: accountLink.url,
      stripeAccountId: account.id 
    });
  } catch (error: any) {
    console.error('Error creating Stripe account:', error);
    
    // Return more specific error messages
    if (error?.type === 'StripeInvalidRequestError') {
      return NextResponse.json(
        { 
          error: error.message || 'Failed to create Stripe account',
          details: error.code || error.type
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to create Stripe account' },
      { status: 500 }
    );
  }
} 