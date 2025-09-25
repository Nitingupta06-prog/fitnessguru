import { NextRequest, NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import { Plan } from '@/models';

// Create plan (equivalent to convex createPlan mutation)
export async function POST(request: NextRequest) {
  try {
    await connectToDatabase();
    
    const { userId, name, workoutPlan, dietPlan, isActive } = await request.json();

    // If this plan should be active, deactivate all other plans for this user
    if (isActive) {
      await Plan.updateMany(
        { userId, isActive: true },
        { isActive: false }
      );
    }

    // Create new plan
    const newPlan = await Plan.create({
      userId,
      name,
      workoutPlan,
      dietPlan,
      isActive,
    });

    return NextResponse.json({ 
      message: 'Plan created successfully', 
      plan: newPlan,
      planId: newPlan._id.toString()
    });

  } catch (error) {
    console.error('Error creating plan:', error);
    return NextResponse.json(
      { error: 'Failed to create plan' }, 
      { status: 500 }
    );
  }
}

// Get user plans (equivalent to convex getUserPlans query)
export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();
    
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json(
        { error: 'userId is required' }, 
        { status: 400 }
      );
    }

    const plans = await Plan.find({ userId })
      .sort({ createdAt: -1 })
      .lean();

    // Convert MongoDB ObjectIds to strings for JSON serialization
    const serializedPlans = plans.map(plan => ({
      ...plan,
      _id: (plan._id as any).toString(),
    }));

    return NextResponse.json({ plans: serializedPlans });

  } catch (error) {
    console.error('Error fetching user plans:', error);
    return NextResponse.json(
      { error: 'Failed to fetch plans' }, 
      { status: 500 }
    );
  }
}