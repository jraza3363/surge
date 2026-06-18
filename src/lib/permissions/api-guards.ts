import { auth, currentUser } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import User from '@/model/user';

/**
 * Check if current user is seller or mentor (restricted roles)
 * Returns user info and restriction status
 */
export async function checkUserRestrictions() {
  try {
    // AuthN
    const { userId } = await auth();
    if (!userId) {
      return { 
        success: false, 
        response: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }),
        userType: null 
      };
    }

    const clerkUser = await currentUser();
    const userEmail = clerkUser?.emailAddresses?.[0]?.emailAddress;
    
    if (!userEmail) {
      return { 
        success: false, 
        response: NextResponse.json({ error: 'User email not found' }, { status: 401 }),
        userType: null 
      };
    }

    const dbUser = await User.findOne({ email: userEmail });
    const userType = dbUser?.userType?.toLowerCase();

    return {
      success: true,
      response: null,
      userType,
      isRestricted: userType === 'seller' || userType === 'mentor'
    };
  } catch (error) {
    console.error('Error checking user restrictions:', error);
    return { 
      success: false, 
      response: NextResponse.json({ error: 'Failed to check permissions' }, { status: 500 }),
      userType: null 
    };
  }
}

/**
 * Check if a specific task is allowed for seller/mentor
 */
export function isTaskAllowedForRestrictedUser(subTaskId: string, taskType: string): boolean {
  const SELLER_MENTOR_ALLOWED: Record<string, Set<string>> = {
    // Lead
    lead: new Set(["mentor", "additionalInfo"]),
    // Opportunity (none for seller/mentor)
    opportunity: new Set([]),
    // Quick Quoted
    "quick-quoted": new Set([
      "sellerReview",
      "clientReviewScheduled", 
      "clientReviewCompleted",
    ]),
    // Final Proposal (none)
    "final-proposal": new Set([]),
    // Allocating Partners (none)
    "allocating-partners": new Set([]),
    // Site Assessment
    "site-assessment": new Set(["sitevisit-schedule"]),
    // Final Contract (none)
    "final-contract": new Set([]),
    // Engineering + Permitting (none)
    "engineering-permitting": new Set([]),
    // Installation (none)
    installation: new Set([]),
    // PTO
    pto: new Set(["party-complete"]),
  };

  const allowed = SELLER_MENTOR_ALLOWED[subTaskId] || new Set<string>();
  return allowed.has(taskType);
}
