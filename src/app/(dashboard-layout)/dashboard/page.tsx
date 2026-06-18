export const dynamic = "force-dynamic";

import React from "react";
import Link from "next/link";
import DashboardPage from "@/components/view/dashboard/index";
import { getDashboardData } from "@/actions/dashboard";

export const metadata = {
  title: "Dashboard",
  description: "Dashboard",
};

// Removed force-dynamic to prevent constant re-rendering
// If you need fresh data, use revalidate instead
export const revalidate = 60; // Revalidate every 60 seconds

async function page() {
  const getDashboadData = await getDashboardData();
  console.log("getDashboadData", getDashboadData);
  return (
    <>
      <div className="min-h-screen bg-primaryBlack text-white p-8">
        {/* Welcome Section + Add Project Button */}
        <div className="mb-8 flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-medium flex items-center gap-2">
              WELCOME BACK, {getDashboadData?.data?.userData?.firstName}{" "}
              <span className="text-2xl">👋</span>
            </h1>
            <p className="text-primaryColor mt-1">LET'S MAKE IT A GREAT DAY</p>
          </div>
          <Link
            href="/pipeline?openNewProject=1"
            className="w-fit bg-gradient-to-t from-[#E3FF00] via-[#EBF44B] to-[#FFFFFF] text-theme-black px-6 h-10 rounded-full font-semibold grid place-items-center"
          >
            + ADD PROJECT
          </Link>
        </div>
        <DashboardPage
          activityData={getDashboadData?.data?.activityData || []}
          recentProjects={getDashboadData?.data?.recentProjects || []}
          companyNews={getDashboadData?.data?.companyNews || []}
        />
      </div>
    </>
  );
}

export default page;
