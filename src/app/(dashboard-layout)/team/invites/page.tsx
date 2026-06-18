"use client";

import React, { useState, useMemo } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { getInvitedPeople } from "@/actions/get-team-members";
import { useQuery } from "@tanstack/react-query";
import Image from "next/image";
import { cn } from "@/lib/utils";

interface TeamMember {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  state: string | null;
  userType: "Admin" | "Member" | "Viewer"; // Adjust roles as necessary
  updatedAt: string; // ISO date string
  status: "Active" | "Pending" | "Inactive"; // Adjust statuses as necessary
  photos: { imageUrl: string } | null;
}

// Define the shape of the data returned by the API call
interface InvitedPeopleResponse {
  teamMembersCorrect: TeamMember[];
  // Include any other properties the API returns
  meta: { total: number };
}

// Define the possible fields that can be used for sorting
type SortableField = keyof Pick<
  TeamMember,
  "firstName" | "email" | "state" | "userType" | "updatedAt" | "status"
>;

// Define the possible sorting directions
type SortDirection = "asc" | "desc";

// Define the props for the Th component
interface ThProps {
  label: string;
  field: SortableField;
  extrafield?: string;
  onSort: (field: SortableField) => void;
  sortBy: SortableField | null;
  sortDir: SortDirection;
}

function Th({ label, field, onSort, sortBy, sortDir }: ThProps) {
  const isSorting = sortBy === field;
  const isAsc = sortDir === "asc";

  return (
    <th
      onClick={() => onSort(field)}
      className="py-3 cursor-pointer select-none"
    >
      <div className="flex items-center gap-1">
        {label}
        <span className="text-xs">
          {isAsc ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </span>
      </div>
    </th>
  );
}

// --- 4. InvitesPage Component (Type-Safe) ---

export default function InvitesPage() {
  const {
    data: teamMembers,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["invitedMember"],
    queryFn: () => getInvitedPeople(),
    staleTime: 0, // never consider cached data fresh
    gcTime: 0, // remove it from cache immediately
  });

  // State for search and sorting, using defined types
  const [search, setSearch] = useState<string>("");
  const [sortBy, setSortBy] = useState<SortableField | null>(null);
  const [sortDir, setSortDir] = useState<SortDirection>("asc");

  console.log(teamMembers);

  const members: TeamMember[] = teamMembers?.teamMembersCorrect || [];
  // Filter by search
  const filtered: TeamMember[] = useMemo(() => {
    return members.filter((m) => {
      const full = `${m.firstName} ${m.lastName} ${m.email}`.toLowerCase();
      return full.includes(search.toLowerCase());
    });
  }, [members, search]);

  // Sorting logic (Type-safe using SortableField)
  const sorted: TeamMember[] = useMemo(() => {
    if (!sortBy) return filtered;

    return [...filtered].sort((a, b) => {
      // Use index signature to safely access the property
      // Ensure the property is a string for localeCompare, defaulting to ""
      const valueA = String(a[sortBy] ?? "");
      const valueB = String(b[sortBy] ?? "");

      if (sortDir === "asc") {
        return valueA.localeCompare(valueB);
      } else {
        return valueB.localeCompare(valueA);
      }
    });
  }, [filtered, sortBy, sortDir]);

  const toggleSort = (column: SortableField) => {
    if (sortBy === column) {
      setSortDir(sortDir === "asc" ? "desc" : "asc");
    } else {
      setSortBy(column);
      setSortDir("asc");
    }
  };

  const formatDate = (iso: string): string =>
    new Date(iso).toLocaleDateString("en-US", {
      month: "numeric",
      day: "numeric",
      year: "2-digit",
    });

  if (isLoading)
    return (
      <div className="px-5">
        <div className="relative w-full h-12 animate-pulse my-10 bg-[#121212] border rounded-xl">
          
        </div>
        <div className="">
          {Array.from({ length: 8 }).map((_, index) => (
            <div
              key={index}
              className="bg-[#121212] rounded-2xl overflow-hidden group animate-pulse w-full h-14 border-t my-2"
            >
              <div className="aspect-square relative p-3">
                {/* Content goes here */}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  if (error) return <p className="p-4">Error loading data: {error.message}</p>;

  return (
    <div className="p-4 space-y-4">
      {/* Search input */}
      <input
        type="text"
        placeholder="Search users..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full p-3 rounded-xl bg-[#1a1a1a] border border-neutral-700 text-white focus:border-neutral-500 outline-none mb-6"
      />

      <div className="w-full overflow-x-auto">
        <table className="w-full text-left text-white">
          <thead className="text-gray-300 text-sm border-b border-neutral-700">
            <tr>
              {/* Th components now use SortableField for the 'field' prop */}
              <Th
                label="User"
                field="firstName"
                onSort={toggleSort}
                sortBy={sortBy}
                sortDir={sortDir}
              />
              <Th
                label="Contact"
                field="email"
                extrafield="phone"
                onSort={toggleSort}
                sortBy={sortBy}
                sortDir={sortDir}
              />
              <Th
                label="Location"
                field="state"
                onSort={toggleSort}
                sortBy={sortBy}
                sortDir={sortDir}
              />
              <Th
                label="Role"
                field="userType"
                onSort={toggleSort}
                sortBy={sortBy}
                sortDir={sortDir}
              />
              <Th
                label="Date Invited"
                field="updatedAt"
                onSort={toggleSort}
                sortBy={sortBy}
                sortDir={sortDir}
              />
              <Th
                label="Status"
                field="status"
                onSort={toggleSort}
                sortBy={sortBy}
                sortDir={sortDir}
              />
            </tr>
          </thead>

          <tbody className="text-sm">
            {sorted.map((m: TeamMember) => (
              <tr
                key={m._id}
                className="border-b border-neutral-800 hover:bg-[#111]"
              >
                {/* User */}
                <td className="py-3 flex items-center gap-3">
                  <Image
                    src={m.photos?.imageUrl || "/demo-user.png"}
                    width={32}
                    height={32}
                    className="rounded-full object-cover"
                    alt={`${m.firstName} ${m.lastName}'s avatar`}
                  />
                  <span className="font-medium">
                    {m.firstName} {m.lastName}
                  </span>
                </td>

                {/* Contact */}
                <td className="py-3 text-gray-300 ">
                  <span className="block">({m.phone})</span>
                  {/* You had both phone and email here. Displaying email for context */}
                  <strong>{m.email}</strong>
                </td>

                {/* Location */}
                <td className="py-3 text-gray-300">{m.state || "—"}</td>

                {/* Role */}
                <td className="py-3">{m.userType}</td>

                {/* Date Invited */}
                <td className="py-3">{formatDate(m.updatedAt)}</td>

                {/* Status */}
                <td className="py-3">
                  <span
                    className={cn(
                      "px-3 py-1 text-xs rounded-full",
                      m.status === "Pending" &&
                        "bg-yellow-900/30 text-yellow-400",
                      m.status === "Active" && "text-green-400 bg-green-900/30",
                      m.status === "Inactive" && "text-red-400 bg-red-900/30"
                    )}
                  >
                    {m.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// Ensure you save this file with a .tsx extension for React and TypeScript.
