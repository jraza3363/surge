import { NextResponse } from 'next/server';
import Detail from '@/model/details';
import { connectDB } from '@/lib/mongodb';

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectDB();
    const { id } = await params;
    const details = await Detail.findOne({ productID: id });
    if (!details) {
      return NextResponse.json({ error: 'Details not found' }, { status: 404 });
    }
    return NextResponse.json(details);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch details' }, { status: 500 });
  }
} 