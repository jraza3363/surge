import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    return NextResponse.json({ success: true, message: 'Simple test route works!' });
  } catch (error) {
    console.error('Error in simple test route:', error);
    return NextResponse.json({ success: false, error: 'Something went wrong' }, { status: 500 });
  }
} 