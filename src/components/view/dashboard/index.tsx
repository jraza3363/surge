"use client";

import Image from "next/image";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Label,
} from "recharts";
import backgroundImage from "@/assets/images/backgrounds/2 10.png";
import checkIcon from "@/assets/images/backgrounds/Icon Avatar.png";
import messageIcon from "@/assets/images/backgrounds/Icon Avatar (1).png";
import documentIcon from "@/assets/images/backgrounds/Icon Avatar (2).png";
import teamIcon from "@/assets/images/backgrounds/Icon Avatar(1).png";
import usMap from "@/assets/images/backgrounds/United States.png";
import plusIcon from "@/assets/images/backgrounds/Secondary.png";
import minusIcon from "@/assets/images/backgrounds/Secondary(1).png";
import { Input } from "@/components/ui/input";
import { IActivity } from "@/model/activity";
import { useEffect, useState } from "react";

const iconMap: Record<string, any> = {
  detail: checkIcon,
  product: teamIcon,
  document: documentIcon,
  photo: documentIcon,
  message: messageIcon,
};

// Helper function to get status display info
const getStatusDisplay = (statusType: string) => {
  const statusMap: Record<string, { label: string; color: string; bgGradient: string }> = {
    "lead": { label: "Lead", color: "#8B5CF6", bgGradient: "from-[#1A0F2E] to-[#2D1B4E]" },
    "opportunity": { label: "Opportunity", color: "#06B6D4", bgGradient: "from-[#0A1F2E] to-[#0F2F3E]" },
    "quick-quoted": { label: "Quick Quoted", color: "#10B981", bgGradient: "from-[#0A1F1A] to-[#0F2F1F]" },
    "final-proposal": { label: "Final Proposal", color: "#F59E0B", bgGradient: "from-[#1F1A0A] to-[#2F250F]" },
    "allocating-partners": { label: "Allocating Partners", color: "#EC4899", bgGradient: "from-[#2E0A1F] to-[#3E0F2F]" },
    "site-assessment": { label: "Site Assessment", color: "#6366F1", bgGradient: "from-[#0F0A2E] to-[#1F0F3E]" },
    "final-contract": { label: "Final Contract", color: "#8B5CF6", bgGradient: "from-[#1A0F2E] to-[#2A1F3E]" },
    "engineering-permitting": { label: "Engineering", color: "#3B82F6", bgGradient: "from-[#0A192F] to-[#172554]" },
    "installation": { label: "Installation", color: "#F97316", bgGradient: "from-[#1F0F0A] to-[#2F1A0F]" },
    "pto": { label: "PTO", color: "#22C55E", bgGradient: "from-[#0A1A0F] to-[#152A1A]" },
    "closed": { label: "Closed", color: "#22C55E", bgGradient: "from-[#0A1A0F] to-[#152A1A]" },
  };

  return statusMap[statusType?.toLowerCase()] || { label: statusType, color: "#6B7280", bgGradient: "from-[#1A1A1A] to-[#2A2A2A]" };
};

// Helper function to format date
const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", {
    month: "2-digit",
    day: "2-digit",
    year: "numeric",
  });
};

// Helper function to get user initials
const getInitials = (firstName?: string, lastName?: string, email?: string) => {
  if (firstName && lastName) {
    return `${firstName[0]}${lastName[0]}`.toUpperCase();
  }
  if (firstName) {
    return firstName.substring(0, 2).toUpperCase();
  }
  if (email) {
    return email.substring(0, 2).toUpperCase();
  }
  return "NA";
};

// Helper function to format system size
const formatSystemSize = (size?: number) => {
  if (!size) return "N/A";
  return size >= 1000 ? `${(size / 1000).toFixed(1)}k kW` : `${size} kW`;
};

// Helper function to format activity message
const formatActivityMessage = (messageType: string, message: string, companyName?: string) => {
  const company = companyName || "Project";

  // Map technical messages to human-readable ones
  const messageMap: Record<string, (msg: string, company: string) => string> = {
    "lead": () => `${company} lead submitted`,
    "opportunity": () => `${company} moved to opportunity stage`,
    "quick-quoted": () => `Quick quote generated for ${company}`,
    "final-proposal": () => `Final proposal created for ${company}`,
    "allocating-partners": () => `Partners allocated for ${company}`,
    "site-assessment": () => `Site assessment scheduled for ${company}`,
    "final-contract": () => `${company} moved to contract stage`,
    "engineering-permitting": () => `Engineering & permitting started for ${company}`,
    "installation": () => `Installation scheduled for ${company}`,
    "pto": () => `PTO submitted for ${company}`,
    "document": () => `Document uploaded for ${company}`,
    "photo": () => `Photos added to ${company}`,
    "detail": (msg: string) => {
      // Extract detail type from message if available
      if (msg.includes("Contact Details")) return `Contact details updated for ${company}`;
      if (msg.includes("Organization Details")) return `Organization details updated for ${company}`;
      if (msg.includes("Product Details")) return `Product details updated for ${company}`;
      return `${company} details updated`;
    },
    "project": (msg: string) => {
      if (msg.includes("created")) return `${company} project created`;
      return `${company} updated`;
    },
  };

  const formatter = messageMap[messageType];
  if (formatter) {
    return formatter(message, company);
  }

  // Fallback: use the original message but include company name if available
  return message.includes(company) ? message : `${company}: ${message}`;
};

interface IProject {
  productID: string;
  statusData: {
    statusType: string;
  };
  updatedAt: string;
  detailId?: {
    contactDetails?: {
      companyName?: string;
      contact?: {
        name?: string;
        contactEmail?: string;
        phone?: string;
      };
    };
    organizationDetails?: {
      address?: string;
      city?: string;
      state?: string;
      zip?: string;
    };
  };
  userId?: {
    email?: string;
    firstName?: string;
    lastName?: string;
    photos?: any;
  };
  systemSize?: number;
}

interface ICompanyNews {
  headline: string;
  description: string;
  imageUrl?: string;
  linkUrl?: string;
  startDate: string;
  endDate: string;
}

export default function DashboardPage({
  activityData,
  recentProjects = [],
  companyNews = [],
}: {
  activityData?: IActivity[];
  recentProjects?: IProject[];
  companyNews?: ICompanyNews[];
}) {
  const [currentNewsIndex, setCurrentNewsIndex] = useState(0);

  // Auto-slide news every 10 seconds
  useEffect(() => {
    if (companyNews.length > 1) {
      const interval = setInterval(() => {
        setCurrentNewsIndex((prev) => (prev + 1) % companyNews.length);
      }, 10000); // 10 seconds
      return () => clearInterval(interval);
    }
  }, [companyNews.length]);

  console.log("activityData", activityData);
  console.log("recentProjects", recentProjects);
  console.log("companyNews", companyNews);
  const chartData = [
    {
      month: "4/24",
      value: 35000,
      Personal: 15000,
      Sponsored: 12000,
      Finance: 8000,
    },
    {
      month: "5/24",
      value: 42000,
      Personal: 18000,
      Sponsored: 14000,
      Finance: 10000,
    },
    {
      month: "6/24",
      value: 28000,
      Personal: 12000,
      Sponsored: 10000,
      Finance: 6000,
    },
    {
      month: "7/24",
      value: 41200,
      Personal: 17000,
      Sponsored: 15200,
      Finance: 9000,
    },
    {
      month: "8/24",
      value: 38000,
      Personal: 16000,
      Sponsored: 14000,
      Finance: 8000,
    },
    {
      month: "9/24",
      value: 45000,
      Personal: 19000,
      Sponsored: 16000,
      Finance: 10000,
    },
  ];

  useEffect(() => {
    const reauth = localStorage.getItem("isReauthenticating");
    console.log("Reauthenticating:", reauth);
    if (reauth === "true") {
      localStorage.removeItem("isReauthenticating");
    }
  }, []);

  return (
    <>
      {/* Top Row - Calendar and Massachusetts */}
      <div className="grid grid-cols-12 gap-6 mb-6">
        {/* Calendar */}
        <div className="col-span-5">
          <div className="bg-[#0A0A0A] rounded-2xl h-[360px]">
            <div className="flex items-center justify-between p-6">
              <h2 className="text-lg font-medium">TODAY'S CALENDAR</h2>
              <div className="flex items-center gap-2 text-sm text-neutral-400">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path
                    d="M4 7h8M4 9h8"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                </svg>
                October 16th
              </div>
            </div>

            {/* Calendar Events */}
            <div className="relative h-[260px] border-l border-[#1A1A1A] ml-12">
              {/* Time Labels */}
              <div className="absolute left-0 top-0 h-full flex flex-col justify-between text-left">
                {[
                  "7AM",
                  "8AM",
                  "9AM",
                  "10AM",
                  "11AM",
                  "12PM",
                  "1PM",
                  "2PM",
                ].map((time) => (
                  <div key={time} className="-ml-10 h-8 flex items-center">
                    <span className="text-sm text-neutral-500">{time}</span>
                  </div>
                ))}
              </div>

              {/* Events */}
              <div className="absolute left-6 right-6">
                {/* Green Event */}
                <div className="absolute top-[72px] left-0 right-0 rounded-lg overflow-hidden">
                  <div className="relative bg-gradient-to-r from-[#464e07] to-transparent p-3">
                    <p className="text-primaryColor text-sm font-medium">
                      Mercedes of Naples: Energy Savings Opportunity
                    </p>
                    <p className="text-primaryColor text-xs mt-1">
                      09:00AM - 11:00PM
                    </p>
                  </div>
                </div>

                {/* Blue Event */}
                <div className="absolute top-[180px] left-0 right-0 rounded-lg overflow-hidden">
                  <div className="relative bg-gradient-to-r from-[#172554] to-transparent p-3">
                    <p className="text-[#3B82F6] text-sm font-medium">
                      Blocked for Lunch
                    </p>
                    <p className="text-[#3B82F6] text-xs mt-1">
                      12:15AM - 02:20PM
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Company News */}
        <div className="col-span-7">
          <div className="bg-[#0A0A0A] rounded-2xl p-8 h-[360px] relative overflow-hidden">
            {companyNews.length > 0 ? (
              <>
                {/* Background Image if provided */}
                {companyNews[currentNewsIndex]?.imageUrl && (
                  <div className="absolute right-0 top-0 w-[35%] h-full">
                    <Image
                      src={companyNews[currentNewsIndex].imageUrl}
                      alt={companyNews[currentNewsIndex].headline}
                      fill
                      className="object-contain object-right scale-75"
                      priority
                    />
                  </div>
                )}

                {/* News Content */}
                <div className="relative z-10 max-w-[70%]">
                  {companyNews[currentNewsIndex].linkUrl ? (
                    <Link
                      href={companyNews[currentNewsIndex].linkUrl!}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block"
                    >
                      <h2 className="text-3xl font-medium mb-2 uppercase hover:text-primaryColor transition-colors">
                        {companyNews[currentNewsIndex].headline}
                      </h2>
                    </Link>
                  ) : (
                    <h2 className="text-3xl font-medium mb-2 uppercase">
                      {companyNews[currentNewsIndex].headline}
                    </h2>
                  )}
                  <p className="text-neutral-400 leading-relaxed">
                    {companyNews[currentNewsIndex].description}
                  </p>
                </div>

                {/* Slider Controls */}
                {companyNews.length > 1 && (
                  <div className="absolute bottom-6 left-8 flex items-center gap-3">
                    <button
                      onClick={() =>
                        setCurrentNewsIndex((prev) =>
                          prev === 0 ? companyNews.length - 1 : prev - 1
                        )
                      }
                      className="w-8 h-8 bg-neutral-800 hover:bg-neutral-700 rounded-full flex items-center justify-center"
                    >
                      ‹
                    </button>
                    <div className="flex gap-2">
                      {companyNews.map((_, idx) => (
                        <button
                          key={idx}
                          onClick={() => setCurrentNewsIndex(idx)}
                          className={`w-2 h-2 rounded-full transition-all ${
                            idx === currentNewsIndex
                              ? "bg-primaryColor w-6"
                              : "bg-neutral-600 hover:bg-neutral-500"
                          }`}
                        />
                      ))}
                    </div>
                    <button
                      onClick={() =>
                        setCurrentNewsIndex((prev) => (prev + 1) % companyNews.length)
                      }
                      className="w-8 h-8 bg-neutral-800 hover:bg-neutral-700 rounded-full flex items-center justify-center"
                    >
                      ›
                    </button>
                  </div>
                )}
              </>
            ) : (
              <>
                {/* Default fallback when no news */}
                <div className="absolute right-0 top-0 w-[35%] h-full">
                  <Image
                    src={backgroundImage}
                    alt="Background"
                    fill
                    className="object-contain object-right scale-75"
                    priority
                  />
                </div>
                <div className="relative z-10 max-w-[70%]">
                  <h2 className="text-3xl font-medium mb-2">COMPANY NEWS</h2>
                  <p className="text-neutral-400 leading-relaxed">
                    No company news at this time. Check back later for updates!
                  </p>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Row - Projects, Earnings, Activity */}
      <div className="grid grid-cols-12 gap-6 mb-6">
        {/* Projects */}
        <div className="col-span-4 bg-[#0A0A0A] rounded-2xl p-6 h-[500px]">
          <h2 className="text-lg font-medium mb-6">PROJECTS</h2>
          <div className="space-y-3">
            {recentProjects.length > 0 ? (
              recentProjects.map((project, idx) => {
                const status = getStatusDisplay(project.statusData?.statusType);
                const companyName = project.detailId?.contactDetails?.companyName || "Unnamed Project";
                const address = project.detailId?.organizationDetails?.address || "";
                const city = project.detailId?.organizationDetails?.city || "";
                const state = project.detailId?.organizationDetails?.state || "";
                const zip = project.detailId?.organizationDetails?.zip || "";
                const fullAddress = [address, city, state, zip].filter(Boolean).join(", ");
                const contactName = project.detailId?.contactDetails?.contact?.name ||
                                   (project.userId?.firstName && project.userId?.lastName
                                     ? `${project.userId.firstName} ${project.userId.lastName}`
                                     : project.userId?.email || "");
                const initials = getInitials(
                  project.userId?.firstName,
                  project.userId?.lastName,
                  project.userId?.email
                );

                return (
                  <div key={project.productID}>
                    {idx > 0 && <hr className="border-[#1A1A1A]" />}
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <svg
                          className="w-4 h-4 text-neutral-400"
                          viewBox="0 0 24 24"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <rect
                            x="3"
                            y="4"
                            width="18"
                            height="18"
                            rx="2"
                            stroke="currentColor"
                            strokeWidth="2"
                          />
                          <path
                            d="M16 2V6M8 2V6M3 10H21"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                          />
                        </svg>
                        <span className="text-sm text-neutral-400">
                          {formatDate(project.updatedAt)}
                        </span>
                      </div>
                      <Link href={`/pipeline/${project.productID}`} className="block">
                        <h3 className="text-base font-medium flex items-center justify-between">
                          {companyName}
                          <span
                            className={`bg-gradient-to-r ${status.bgGradient} px-4 py-0 rounded-full text-sm`}
                            style={{ color: status.color }}
                          >
                            {status.label}
                          </span>
                        </h3>
                        <p className="text-sm text-neutral-400 mt-1">
                          {fullAddress || "Address not available"}
                        </p>
                        <div className="flex items-center gap-3 mt-3">
                          <div className="flex items-center gap-2">
                            <svg
                              className="w-4 h-4 text-neutral-400"
                              viewBox="0 0 24 24"
                              fill="none"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <path
                                d="M13 2.5V9H19.5"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                              />
                              <path
                                d="M19 21H5C3.89543 21 3 20.1046 3 19V5C3 3.89543 3.89543 3 5 3H13L21 11V19C21 20.1046 20.1046 21 19 21Z"
                                stroke="currentColor"
                                strokeWidth="2"
                              />
                            </svg>
                            <span className="text-sm">{formatSystemSize(project.systemSize)}</span>
                          </div>
                          {contactName && (
                            <div className="flex items-center gap-2">
                              <div className="w-6 h-6 rounded-full bg-neutral-800 flex items-center justify-center text-xs">
                                {initials}
                              </div>
                              <span className="text-sm">{contactName}</span>
                            </div>
                          )}
                        </div>
                      </Link>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="text-center text-neutral-400 py-8">
                <p>No active projects found</p>
                <p className="text-sm mt-2">Create a new project to get started</p>
              </div>
            )}
          </div>
        </div>

        {/* Earnings */}
        <div className="col-span-4 bg-[#0A0A0A] rounded-2xl p-6 h-[500px]">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-medium mb-10">EARNINGS</h2>
            <div className="flex items-center gap-2 text-sm text-neutral-400">
              April - September 2024
              <ChevronDown className="w-4 h-4" />
            </div>
          </div>

          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                barSize={40}
                margin={{ top: 20, right: 0, left: -20, bottom: 0 }}
              >
                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#666666", fontSize: 12 }}
                  dy={10}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#666666", fontSize: 12 }}
                  tickFormatter={(value) => `${value / 1000}k`}
                  domain={[0, 60000]}
                />
                <Tooltip
                  cursor={false}
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="bg-[#1A1A1A] px-3 py-2 rounded-lg">
                          <p className="text-white text-sm">
                            ${payload[0].payload.value.toLocaleString()}
                          </p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar dataKey="Personal" stackId="a" fill="#4D4D00" />
                <Bar dataKey="Sponsored" stackId="a" fill="#808000" />
                <Bar dataKey="Finance" stackId="a" fill="#B3B300" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="flex justify-start gap-6 mt-6 ml-4">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-[#4D4D00]" />
              <span className="text-xs text-neutral-400">Personal Sales</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-[#808000]" />
              <span className="text-xs text-neutral-400">Sponsored Sales</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-[#B3B300]" />
              <span className="text-xs text-neutral-400">Finance Rebates</span>
            </div>
          </div>
        </div>

        {/* Activity */}
        <div className="col-span-4 bg-[#0A0A0A] rounded-2xl p-6 h-[500px] overflow-y-auto">
          <h2 className="text-lg font-medium mb-2">ACTIVITY</h2>
          <div className="space-y-0">
            {(activityData || []).map((activity, idx) => {
              // @ts-ignore
              const { messageData, createdAt, userName, companyName } = activity;
              const icon = iconMap[messageData.messageType] || checkIcon;
              const formattedMessage = formatActivityMessage(
                messageData.messageType,
                messageData.message,
                companyName
              );

              return (
                <div
                  key={idx}
                  className="flex items-start gap-4 w-full p-4 border-b border-[#1A1A1A]"
                >
                  <Image
                    src={icon}
                    alt={`${messageData.messageType} icon`}
                    width={42}
                    height={42}
                    className="mt-0.5"
                  />
                  <div className="flex-1">
                    <p className="text-base">{formattedMessage}</p>
                    <div className="flex justify-between gap-2 pt-2">
                      <p className="text-xs border text-neutral-300 bg-neutral-800 px-2 py-1 rounded-full w-fit">
                        {userName || "User"}
                      </p>
                      <span className="text-xs text-neutral-500">
                        {new Date(createdAt!).toLocaleString("en-US", {
                          month: "2-digit",
                          day: "2-digit",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                          hour12: true,
                        })}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Map Section */}
      <div className="bg-[#0A0A0A] rounded-2xl p-4">
        {/* Map Content */}
        <div className="relative h-[500px]">
          <Image
            src={usMap}
            alt="United States Map"
            fill
            className="object-contain"
            priority
          />

          {/* Title and Search - Positioned at top left */}
          <div className="absolute top-6 left-6 z-10">
            <h1 className="text-4xl font-medium mb-4">MAP</h1>
            <div className="relative w-[300px]">
              <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
                <svg
                  className="w-4 h-4 text-neutral-400"
                  viewBox="0 0 24 24"
                  fill="none"
                >
                  <path
                    d="M21 21L15 15M17 10C17 13.866 13.866 17 10 17C6.13401 17 3 13.866 3 10C3 6.13401 6.13401 3 10 3C13.866 3 17 6.13401 17 10Z"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
              <Input
                type="text"
                placeholder="Search property address..."
                className="w-full bg-[#1A1A1A] rounded-full pl-10 pr-4 py-2 text-sm text-white placeholder-neutral-400 focus:outline-none focus:ring-1 focus:ring-[#E3FF00]"
              />
            </div>
          </div>

          {/* Lightning Bolt Markers */}
          <div className="absolute inset-0">
            {/* Nevada */}
            <div className="absolute top-[45%] left-[65%]">
              <div className="w-6 h-6 bg-primaryColor">⚡</div>
            </div>
            {/* Utah */}
            <div className="absolute top-[40%] left-[20%]">
              {/* <div className="w-6 h-6 text-[#808000]">⚡</div> */}
            </div>
            {/* Colorado */}
            <div className="absolute top-[42%] left-[28%]">
              {/* <div className="w-6 h-6 text-[#4D4D00]">⚡</div> */}
            </div>
            {/* Kansas */}
            <div className="absolute top-[45%] left-[35%]">
              {/* <div className="w-6 h-6 bg-primaryColor">⚡</div> */}
            </div>
            {/* Texas */}
            <div className="absolute top-[40%] left-[30%]">
              <div className="w-6 h-6 text-[#808000]">⚡</div>
            </div>
            {/* Minnesota */}
            <div className="absolute top-[25%] left-[35%]">
              <div className="w-6 h-6 text-[#4D4D00]">⚡</div>
            </div>
            {/* Wisconsin */}
            <div className="absolute top-[30%] left-[40%]">
              <div className="w-6 h-6 bg-primaryColor">⚡</div>
            </div>
            {/* Illinois */}
            <div className="absolute top-[40%] left-[42%]">
              <div className="w-6 h-6 text-[#808000]">⚡</div>
            </div>
            {/* Tennessee */}
            <div className="absolute top-[50%] left-[45%]">
              <div className="w-6 h-6 text-[#4D4D00]">⚡</div>
            </div>
            {/* Georgia */}
            <div className="absolute top-[55%] left-[50%]">
              <div className="w-6 h-6 bg-primaryColor">⚡</div>
            </div>
            {/* Virginia */}
            <div className="absolute top-[45%] left-[55%]">
              <div className="w-6 h-6 text-[#808000]">⚡</div>
            </div>
            {/* New York */}
            <div className="absolute top-[30%] left-[60%]">
              <div className="w-6 h-6 text-[#4D4D00]">⚡</div>
            </div>
            {/* Maine */}
            <div className="absolute top-[20%] left-[65%]">
              <div className="w-6 h-6 bg-primaryColor">⚡</div>
            </div>
            {/* Florida */}
            <div className="absolute top-[70%] left-[55%]">
              {/* <div className="w-6 h-6 text-[#808000]">⚡</div> */}
            </div>
            {/* California */}
            <div className="absolute top-[75%] left-[35%]">
              <div className="w-6 h-6 text-[#4D4D00]">⚡</div>
            </div>
          </div>

          {/* Legend - Positioned at bottom left */}
          <div className="absolute bottom-4 left-4 flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-[#4D4D00]" />
              <span className="text-sm">Personal Sales</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-[#808000]" />
              <span className="text-sm">Sponsored Sales</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-[#B3B300]" />
              <span className="text-sm">Finance Rebates</span>
            </div>
          </div>

          {/* Zoom Controls - Positioned at bottom right */}
          <div className="absolute bottom-4 right-4 flex flex-col gap-2">
            <button className="w-10 h-10 flex items-center justify-center">
              <Image
                src={plusIcon}
                alt="Zoom In"
                width={40}
                height={40}
                className="w-full h-full"
              />
            </button>
            <button className="w-10 h-10 flex items-center justify-center">
              <Image
                src={minusIcon}
                alt="Zoom Out"
                width={40}
                height={40}
                className="w-full h-full"
              />
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
