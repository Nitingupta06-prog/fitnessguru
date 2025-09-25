import { NextRequest, NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import { User } from '@/models';

// Sync user (equivalent to convex syncUser mutation)
export async function POST(request: NextRequest) {
  try {
    await connectToDatabase();
    
    const { name, email, clerkId, image } = await request.json();

    // Check if user already exists
    const existingUser = await User.findOne({ clerkId });
    
    if (existingUser) {
      return NextResponse.json({ message: 'User already exists', user: existingUser });
    }

    // Create new user
    const newUser = await User.create({
      name,
      email,
      clerkId,
      image,
    });

    return NextResponse.json({ 
      message: 'User created successfully', 
      user: newUser 
    });

  } catch (error) {
    console.error('Error syncing user:', error);
    return NextResponse.json(
      { error: 'Failed to sync user' }, 
      { status: 500 }
    );
  }
}

// Update user (equivalent to convex updateUser mutation)
export async function PUT(request: NextRequest) {
  try {
    await connectToDatabase();
    
    const { name, email, clerkId, image } = await request.json();

    const updatedUser = await User.findOneAndUpdate(
      { clerkId },
      { name, email, image },
      { new: true }
    );

    if (!updatedUser) {
      return NextResponse.json(
        { error: 'User not found' }, 
        { status: 404 }
      );
    }

    return NextResponse.json({ 
      message: 'User updated successfully', 
      user: updatedUser 
    });

  } catch (error) {
    console.error('Error updating user:', error);
    return NextResponse.json(
      { error: 'Failed to update user' }, 
      { status: 500 }
    );
  }
}