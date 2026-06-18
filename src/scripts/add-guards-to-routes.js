// Script to add seller/mentor guards to all pipeline API routes
// This is a helper script - run manually to add guards to remaining routes

const routesToUpdate = [
  'src/app/api/pipeline/[id]/tasks/commission-m1/route.ts',
  'src/app/api/pipeline/[id]/tasks/commission-m2/route.ts', 
  'src/app/api/pipeline/[id]/tasks/final-contract-signed/route.ts',
  'src/app/api/pipeline/[id]/tasks/allocating-partners/build-partner-signed/route.ts',
  'src/app/api/pipeline/[id]/stage/route.ts',
  'src/app/api/pipeline/[id]/tasks/adjustments-completed/route.ts',
  'src/app/api/pipeline/[id]/client-review/route.ts',
  'src/app/api/pipeline/[id]/quick-quote/route.ts',
  'src/app/api/pipeline/[id]/product/route.ts',
  'src/app/api/pipeline/[id]/details/route.ts',
  'src/app/api/pipeline/[id]/notifications/route.ts',
  'src/app/api/pipeline/[id]/accept-mentor/route.ts'
];

// For each route, add:
// 1. Import: import { checkUserRestrictions } from "@/lib/permissions/api-guards";
// 2. Guard at start of POST/PUT function:
/*
    // Check user restrictions
    const restrictionCheck = await checkUserRestrictions();
    if (!restrictionCheck.success) {
      return restrictionCheck.response!;
    }
    
    // Block seller/mentor from [specific step]
    if (restrictionCheck.isRestricted) {
      return NextResponse.json({ error: `Forbidden for ${restrictionCheck.userType}` }, { status: 403 });
    }
*/

console.log('Routes that need guards added:', routesToUpdate);
console.log('Add the guard code manually to each route.');
