import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { userId, stripeAccountId } = await request.json();

    if (!userId || !stripeAccountId) {
      return NextResponse.json(
        { error: 'User ID and Stripe Account ID are required' },
        { status: 400 }
      );
    }

    console.log('Saving Stripe account for user', { userId, stripeAccountId });
    
    // In a real implementation, you would save this to a database
    // For now, we'll just return success
    
    return NextResponse.json({ 
      success: true,
      message: 'Stripe account saved successfully'
    });
  } catch (error) {
    console.error('Error saving Stripe account:', error);
    return NextResponse.json(
      { error: 'Failed to save Stripe account' },
      { status: 500 }
    );
  }
} 