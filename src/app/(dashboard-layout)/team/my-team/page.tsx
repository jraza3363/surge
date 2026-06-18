"use client";

import Image from "next/image";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useQuery } from "@tanstack/react-query";
import {
  bulkUpdateUsers,
  getInvitedPeople,
  getMissingUser,
  getTeamMembers,
} from "@/actions/get-team-members";
import userData from "./user-data.json";
import userTree from "./user-tree.json";
import { cn } from "@/lib/utils";
import { useState } from "react";
type Role = "Sales Pro" | "EPC" | "Admin" | "Ambassador";

interface TeamMember {
  id: number;
  name: string;
  role: Role;
  image: string;
}

const roleColors: Record<Role, string> = {
  "Sales Pro": "bg-primaryColor text-primaryBlack",
  EPC: "bg-[#FF6B00] text-white",
  Admin: "bg-[#00FFB2] text-primaryBlack",
  Ambassador: "bg-[#FFB800] text-primaryBlack",
};

export default function MyTeamPage() {
  const {
    data: teamMembers,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["teamMembers"],
    queryFn: () => getInvitedPeople(),
    staleTime: 0, // never consider cached data fresh
    gcTime: 0, // remove it from cache immediately
  });

  const [search, setSearch] = useState("");
  const filteredMembers = teamMembers?.teamMembersCorrect?.filter(
    (member: any) => {
      const fullName = `${member.firstName} ${member.lastName}`.toLowerCase();
      return fullName.includes(search.toLowerCase());
    }
  );

  if (isLoading)
    return (
      <div className="px-10">
        <div className="relative w-[280px] h-10 animate-pulse my-10 bg-[#121212] border rounded-xl"></div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <div
              key={index}
              className="bg-[#121212] rounded-2xl overflow-hidden group animate-pulse"
            >
              <div className="aspect-square relative p-3">
                {/* Content goes here */}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  if (error) return <p>Error: {(error as Error).message}</p>;

  // const teamMembers = data?.teamMembers || [];

  // const handleDataSubmition = () => {
  //   const emailMap = {};
  //   userData.forEach((u) => {
  //     if (u.Name) emailMap[u.Name.trim()] = u.Email || "";
  //   });

  //   // Merge email into tree
  //   const updatedTree = userTree.map((node) => {
  //     const name = node.Name?.trim();
  //     return {
  //       ...node,
  //       Email: emailMap[name] || "", // add matched email
  //     };
  //   });

  //   console.log("updatedTree",updatedTree);

  // };

  const handleDataSubmition = async () => {
    const missingUserData = await bulkUpdateUsers();
    console.log(missingUserData);
  };

  return (
    <div className="p-6">
      {/* Search and Filters */}
      <div className="flex justify-between mb-8">
        <div className="relative w-[280px]">
          <Search
            className="absolute left-2 top-5 transform -translate-y-1/2 text-gray-400"
            size={20}
          />
          <Input
            type="text"
            placeholder="Search team members..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full mb-6 p-3 h-10 pl-9 rounded-xl bg-[#1a1a1a] text-white border border-gray-700 focus:outline-none focus:border-gray-500"
          />
        </div>
        {/* <div className="flex gap-3">
          <button className="px-4 py-1 rounded-full bg-[#262626] text-sm text-white hover:bg-[#333]">
            Sales Pro
          </button>
          <button className="px-4 py-1 rounded-full bg-[#262626] text-sm text-white hover:bg-[#333]">
            EPC
          </button>
          <button className="px-4 py-1 rounded-full bg-[#262626] text-sm text-white hover:bg-[#333]">
            Admin
          </button>
          <button className="px-4 py-1 rounded-full bg-[#262626] text-sm text-white hover:bg-[#333]">
            Ambassador
          </button>
        </div> */}
      </div>
      {/* <button onClick={handleDataSubmition}>
        click to update user sponsor
      </button> */}
      {/* Team Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filteredMembers?.map((member: any) => (
          <div
            key={member.email}
            className="bg-[#121212] rounded-2xl overflow-hidden group"
          >
            {/* Member Image */}
            <div className="aspect-square relative p-3">
              <div className="relative w-full h-full rounded-xl overflow-hidden">
                <Image
                  src={member?.photos?.imageUrl || "/demo-user.png"}
                  alt={member.firstName}
                  fill
                  className={cn(
                    !member?.photos?.imageUrl && "opacity-50",
                    "object-cover hover:scale-105 transition-transform duration-300"
                  )}
                />
              </div>
            </div>
            {/* Member Info */}
            <div className="p-4 bg-[#121212]">
              <h3 className="text-xl font-medium tracking-wide mb-1">
                {member.firstName} {member.lastName}{" "}
                <p className="text-gray-400 text-sm">({member.userType})</p>
              </h3>
              <p className="text-gray-400 text-sm mb-4">{member?.email}</p>
              <span
                className={cn(
                  "px-3 py-1 text-xs rounded-full",
                  member.status === "Pending" &&
                    "bg-yellow-900/30 text-yellow-400",
                  member.status === "Active" &&
                    "text-green-400 bg-green-900/30",
                  member.status === "Inactive" && "text-red-400 bg-red-900/30"
                )}
              >
                {member?.status}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
