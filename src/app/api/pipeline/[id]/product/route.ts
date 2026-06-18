import { NextResponse } from 'next/server';
import { Product } from '@/model/product/product';
import User from '@/model/user';
import { connectDB } from '@/lib/mongodb';

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectDB();
    const { id } = await params;
    const product = await Product.findOne({ productID: id });
    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }
    let user = null;
    if (product.userId) {
      user = await User.findById(product.userId);
    } else if (product.userEmail) {
      user = await User.findOne({ email: product.userEmail });
    }
    return NextResponse.json({ ...product.toObject(), user });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch product' }, { status: 500 });
  }
} 