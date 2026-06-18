import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      );
    }

    // This is a simplified implementation
    // In a real app, you would check if this user has a Stripe account
    // For now, we'll return 'not connected' to show the Connect button
    
    return NextResponse.json({
      connected: false,
      accountId: null
    });
  } catch (error) {
    console.error('Error checking Stripe connection:', error);
    return NextResponse.json(
      { error: 'Failed to check Stripe connection' },
      { status: 500 }
    );
  }
} 