import { NextResponse } from 'next/server';
import { EmailService } from '@/services/email.service';

export async function POST(request: Request) {
  try {
    const { strategistEmail, strategistName } = await request.json();

    if (!strategistEmail || !strategistName) {
      return NextResponse.json(
        { error: 'Email and name are required' },
        { status: 400 }
      );
    }

    // Send welcome email
    await EmailService.sendStrategistWelcome({
      strategistEmail,
      strategistName
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error sending strategist welcome email:', error);
    return NextResponse.json(
      { error: 'Failed to send welcome email' },
      { status: 500 }
    );
  }
}
