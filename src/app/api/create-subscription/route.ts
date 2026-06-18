import { stripe } from '@/lib/stripe';
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({} as any));
    const priceId = body?.priceId || process.env.NEXT_PUBLIC_STRATEGIST_PRICE_ID; // prefer configured price

    let finalPriceId = priceId as string | undefined;
    if (!finalPriceId) {
      // Fallback: create a temporary test price (dev only)
      const price = await stripe.prices.create({
        unit_amount: 9900,
        currency: 'usd',
        recurring: { interval: 'month' },
        product_data: { name: 'Strategist Monthly' },
      });
      finalPriceId = price.id;
    }

    const baseUrl = process.env.NEXTAUTH_URL || process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3002';

    const session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      payment_method_types: ['card'],
      line_items: [
        { price: finalPriceId!, quantity: 1 }
      ],
      success_url: `${baseUrl}/subscription/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${baseUrl}/subscription/cancel`,
    });

    return NextResponse.json({ sessionId: session.id });
  } catch (error) {
    console.error('Subscription creation error:', error);
    return NextResponse.json(
      { error: 'Failed to create subscription' },
      { status: 500 }
    );
  }
}