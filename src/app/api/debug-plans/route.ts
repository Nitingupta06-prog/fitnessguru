import { NextRequest, NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import { Plan } from '@/models';

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();
    
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    console.log("🔍 Debug: Searching for plans...");
    console.log("🆔 User ID:", userId);

    // Get all plans (for debugging)
    const allPlans = await Plan.find({}).sort({ createdAt: -1 }).lean();
    console.log("📊 Total plans in database:", allPlans.length);

    // Get plans for this specific user
    const userPlans = userId ? await Plan.find({ userId }).sort({ createdAt: -1 }).lean() : [];
    console.log("👤 Plans for this user:", userPlans.length);

    // Get recent plans (last 7 days)
    const recentDate = new Date();
    recentDate.setDate(recentDate.getDate() - 7);
    const recentPlans = await Plan.find({ 
      createdAt: { $gte: recentDate } 
    }).sort({ createdAt: -1 }).lean();
    console.log("📅 Recent plans (last 7 days):", recentPlans.length);

    return NextResponse.json({
      debug: true,
      summary: {
        allPlansCount: allPlans.length,
        userPlansCount: userPlans.length,
        recentPlansCount: recentPlans.length,
        searchedUserId: userId
      },
      allPlans: allPlans.map(plan => ({
        _id: (plan._id as any).toString(),
        userId: plan.userId,
        name: plan.name,
        isActive: plan.isActive,
        createdAt: plan.createdAt
      })),
      userPlans: userPlans.map(plan => ({
        _id: (plan._id as any).toString(),
        userId: plan.userId,
        name: plan.name,
        isActive: plan.isActive,
        createdAt: plan.createdAt
      })),
      recentPlans: recentPlans.map(plan => ({
        _id: (plan._id as any).toString(),
        userId: plan.userId,
        name: plan.name,
        isActive: plan.isActive,
        createdAt: plan.createdAt
      }))
    });

  } catch (error) {
    console.error('Debug error:', error);
    return NextResponse.json(
      { 
        error: 'Debug failed', 
        details: error instanceof Error ? error.message : String(error)
      }, 
      { status: 500 }
    );
  }
}