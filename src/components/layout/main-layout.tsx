"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Search, ChevronLeft, ChevronRight } from "lucide-react";
import { UserButton } from "@clerk/nextjs";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import Image from "next/image";
import {
  CalenderIcon,
  DashboardIcon,
  EarningsIcon,
  InboxIcon,
  MapIcons,
  MarketingIcon,
  PipelineIcon,
  SettingIcon,
  SupportIcons,
  TeamIcon,
  UniversityIcon,
} from "@/assets/icons";
import { ScrollArea } from "../ui/scroll-area";
import { Input } from "../ui/input";
import { useSearchStore } from "@/store/useSearchStore";
import { useRouter } from "next/navigation";

const DotIcon = () => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 512 512"
      fill="currentColor"
    >
      <path d="M256 512A256 256 0 1 0 256 0a256 256 0 1 0 0 512z" />
    </svg>
  );
};

function MainLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const router = useRouter();
  const setQuery = useSearchStore((state) => state.setQuery);
  const menuSections = [
    {
      items: [
        { icon: DashboardIcon, label: "Dashboard", href: "/dashboard" },
        { icon: PipelineIcon, label: "Pipeline", href: "/pipeline" },
        { icon: InboxIcon, label: "Inbox", href: "/inbox" },
        { icon: MarketingIcon, label: "Marketing", href: "/marketing" },
        { icon: EarningsIcon, label: "Earnings", href: "/earnings" },
        { icon: TeamIcon, label: "Team", href: "/team" },
        { icon: CalenderIcon, label: "Calendar", href: "/calendar" },
        { icon: MapIcons, label: "Map", href: "/map" },
      ],
    },
    {
      items: [
        { icon: UniversityIcon, label: "Training", href: "/training" },
        { icon: SupportIcons, label: "Support", href: "/support" },
        { icon: SettingIcon, label: "Settings", href: "/settings" },
      ],
    },
  ];

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setQuery(value);

    router.push("/pipeline");
  };
  return (
    <div className="flex  relative  min-h-screen bg-primaryBlack">
      {/* Sidebar */}
      <aside
        className={` group bg-primaryGray  transition-all  duration-300 ${
          isCollapsed ? "w-20" : "2xl:w-72 w-60"
        }`}
      >
        <div className="sticky top-0  flex flex-col p-4">
          {/* Logo and Toggle */}
          <div
            className={`mb-3 flex items-center ${
              isCollapsed ? " justify-center" : "justify-between"
            }`}
          >
            <div className="flex items-center  justify-center gap-2">
              {!isCollapsed ? (
                <>
                  <Link href="/dashboard" className="flex items-center gap-2">
                    <svg
                      width="162"
                      className="2xl:w-5 w-4 h-10"
                      height="281"
                      viewBox="0 0 162 281"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M162 131.734L44.6186 281L66.5847 177.316H0L120.127 0L95.4153 126.725L162 131.734Z"
                        fill="#E3FF00"
                      />
                    </svg>
                    <Image
                      src="/logo.png"
                      alt="logo"
                      className="2xl:w-28 w-20 "
                      width={400}
                      height={400}
                    />
                  </Link>
                </>
              ) : (
                <button
                  className="flex items-center gap-2 relative cursor-pointer"
                  onClick={() => setIsCollapsed(!isCollapsed)}
                >
                  <svg
                    width="162"
                    className="w-6 h-12 group-hover:opacity-0 absolute top-[50%] left-[50%] translate-x-[-50%] translate-y-[-50%]"
                    height="281"
                    viewBox="0 0 162 281"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M162 131.734L44.6186 281L66.5847 177.316H0L120.127 0L95.4153 126.725L162 131.734Z"
                      fill="#E3FF00"
                    />
                  </svg>
                  <Tooltip>
                    <TooltipTrigger className="group-hover:opacity-100 opacity-0">
                      <button className="border h-10 w-10 grid place-content-center rounded-full ">
                        {/* <Icon className="h-5 w-5" /> */}
                        <ChevronRight size={28} />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent side="right" className="rounded-full">
                      <p>Show Navigation</p>
                    </TooltipContent>
                  </Tooltip>
                </button>
              )}
            </div>
            {!isCollapsed && (
              <button
                onClick={() => setIsCollapsed(!isCollapsed)}
                className="hover:border h-10 w-10 grid place-content-center rounded-full "
              >
                {/* <Icon className="h-5 w-5" /> */}
                <ChevronLeft size={24} />
              </button>
            )}
          </div>
          {/* Search */}
          {!isCollapsed && (
            <div className="relative mb-8 flex-shrink-0">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-white h-4 w-4" />
              <Input
                type="text"
                onChange={handleSearch}
                placeholder="Search for..."
                className="w-full bg-[#2A2A2B] text-white rounded-full pl-10 h-10 text-sm border-none focus:outline-none focus:ring-1 focus:ring-[#262626]"
              />
            </div>
          )}
          {/* Navigation - will take remaining height */}
          <ScrollArea className="h-[70vh]">
            <nav className="flex-1 space-y-2">
              {menuSections.map((section, sectionIndex) => (
                <React.Fragment key={sectionIndex}>
                  {sectionIndex > 0 && (
                    <div className={`my-4 ${isCollapsed ? "mx-2" : "mx-4"}`}>
                      <div className="border-t border-[#262626]"></div>
                    </div>
                  )}
                  <div className="space-y-2">
                    {section.items.map((item) => {
                      const Icon = item.icon;
                      const isActive = pathname === item.href;
                      return (
                        <React.Fragment key={item.href}>
                          {isCollapsed ? (
                            <>
                              <Tooltip key={`tooltip-${item.href}`}>
                                <TooltipTrigger className="block">
                                  {item.label === "Support" ? (
                                    <>
                                      <button
                                        onClick={() =>
                                          window.open(
                                            "https://help.usesurge.com/en/",
                                            "_blank",
                                            "noopener,noreferrer"
                                          )
                                        }
                                        className={`flex items-center gap-3 border p-1.5 justify-center rounded-full transition-colors ${
                                          isActive
                                            ? "bg-gradient-to-r from-[#e1ff0025] to-transparent text-primaryColor fill-primaryColor"
                                            : "text-gray-400 hover:bg-[#1A1A1A] hover:text-white fill-white"
                                        } ${
                                          isCollapsed
                                            ? "justify-center h-12 w-12 "
                                            : ""
                                        }`}
                                      >
                                        <Icon className="" />
                                        {!isCollapsed && (
                                          <span className="font-medium">
                                            {item.label}
                                          </span>
                                        )}
                                      </button>
                                    </>
                                  ) : (
                                    <>
                                      <Link
                                        href={item.href}
                                        className={`flex items-center gap-3 border p-1.5 justify-center rounded-full transition-colors ${
                                          isActive
                                            ? "bg-gradient-to-r from-[#e1ff0025] to-transparent text-primaryColor fill-primaryColor"
                                            : "text-gray-400 hover:bg-[#1A1A1A] hover:text-white fill-white"
                                        } ${
                                          isCollapsed
                                            ? "justify-center h-12 w-12 "
                                            : ""
                                        }`}
                                      >
                                        <Icon className="" />
                                        {!isCollapsed && (
                                          <span className="font-medium">
                                            {item.label}
                                          </span>
                                        )}
                                      </Link>
                                    </>
                                  )}
                                </TooltipTrigger>
                                <TooltipContent
                                  side="right"
                                  className="rounded-full"
                                >
                                  <p>{item.label}</p>
                                </TooltipContent>
                              </Tooltip>
                            </>
                          ) : (
                            <>
                              {item.label === "Support" ? (
                                <>
                                  <button
                                    key={item.href}
                                    className={`flex items-center w-full gap-3 p-0.5 rounded-full transition-colors ${
                                      isActive
                                        ? "bg-gradient-to-r from-primaryColor/10 to-white/10 "
                                        : "text-gray-400 hover:bg-[#1A1A1A] hover:text-white"
                                    } ${
                                      isCollapsed
                                        ? "justify-center h-10 w-10 py-0 px-0"
                                        : ""
                                    }`}
                                    onClick={() =>
                                      window.open(
                                        "https://help.usesurge.com/en/",
                                        "_blank",
                                        "noopener,noreferrer"
                                      )
                                    }
                                  >
                                    <span
                                      className={`flex items-center gap-3 px-4 py-2.5 rounded-full w-full transition-colors ${
                                        isActive
                                          ? "bg-gradient-to-r from-[#1A1F1C]  bg-primaryColor fill-primaryColor"
                                          : "text-gray-400 hover:bg-[#1A1A1A] hover:text-white fill-white"
                                      } ${
                                        isCollapsed
                                          ? "justify-center h-10 w-10 py-0 px-0"
                                          : ""
                                      }`}
                                    >
                                      <Icon className="h-4 w-4" />
                                      {!isCollapsed && (
                                        <span className="font-medium capitalize">
                                          {item.label}
                                        </span>
                                      )}
                                    </span>
                                  </button>
                                </>
                              ) : (
                                <>
                                  <Link
                                    key={item.href}
                                    href={item.href}
                                    className={`flex items-center gap-3 p-0.5 rounded-full transition-colors ${
                                      isActive
                                        ? "   bg-gradient-to-r from-primaryColor/10 to-white/10 "
                                        : "text-gray-400 hover:bg-[#1A1A1A] hover:text-white"
                                    } ${
                                      isCollapsed
                                        ? "justify-center h-10 w-10 py-0 px-0"
                                        : ""
                                    }`}
                                  >
                                    <span
                                      className={`flex items-center gap-3 px-4 py-2.5 rounded-full w-full transition-colors ${
                                        isActive
                                          ? "bg-gradient-to-r from-[#1A1F1C]  bg-primaryColor fill-primaryColor"
                                          : "text-gray-400 hover:bg-[#1A1A1A] hover:text-white fill-white"
                                      } ${
                                        isCollapsed
                                          ? "justify-center h-10 w-10 py-0 px-0"
                                          : ""
                                      }`}
                                    >
                                      <Icon className="h-4 w-4" />
                                      {!isCollapsed && (
                                        <span className="font-medium">
                                          {item.label}
                                        </span>
                                      )}
                                    </span>
                                  </Link>
                                </>
                              )}
                            </>
                          )}
                        </React.Fragment>
                      );
                    })}
                  </div>
                </React.Fragment>
              ))}
            </nav>
          </ScrollArea>
          {/* <UserButton showName /> */}
          <UserButton
            showName
            appearance={{
              elements: {
                userButtonBox: "text-white",
                userButtonName: "text-white",
              },
            }}
          />
        </div>
      </aside>

      {/* Main Content - Add margin to account for fixed sidebar */}
      <main className={`flex-1 overflow-auto transition-all duration-300  p-4`}>
        {children}
      </main>
    </div>
  );
}

export default MainLayout;
