"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { IActivity } from "@/model/activity";
import { motion, AnimatePresence } from "motion/react";

export default function ActivityTab({
  activityData,
}: {
  activityData: IActivity[];
}) {
  const [sortBy, setSortBy] = useState<
    "date" | "username" | "event" | "status"
  >("date");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

  const sortedData = [...activityData].sort((a, b) => {
    let valA: string | number = "";
    let valB: string | number = "";

    if (sortBy === "date") {
      valA = new Date(a.createdAt!).getTime();
      valB = new Date(b.createdAt!).getTime();
    } else if (sortBy === "username") {
      valA = a.userName.toLowerCase();
      valB = b.userName.toLowerCase();
    } else if (sortBy === "event") {
      valA = a.messageData?.messageType.toLowerCase();
      valB = b.messageData?.messageType.toLowerCase();
    } else if (sortBy === "status") {
      valA = a.status.toLowerCase();
      valB = b.status.toLowerCase();
    }

    if (valA < valB) return sortOrder === "asc" ? -1 : 1;
    if (valA > valB) return sortOrder === "asc" ? 1 : -1;
    return 0;
  });

  const handleSort = (field: "date" | "username" | "event" | "status") => {
    if (sortBy === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(field);
      setSortOrder("asc");
    }
  };

  return (
    <div className="bg-primaryBlack min-h-screen">
      {/* Header */}
      <div className="hidden md:grid grid-cols-[200px_1fr_200px_120px] items-center py-4 px-8 border-b border-neutral-800">
        {["username", "event", "date", "status"].map((field) => (
          <button
            key={field}
            className={`flex items-center gap-1 text-white/80 hover:text-white text-sm font-medium ${
              field === "date" || field === "status" ? "justify-end" : ""
            }`}
            onClick={() =>
              handleSort(field as "date" | "username" | "event" | "status")
            }
          >
            {field.charAt(0).toUpperCase() + field.slice(1)}
            {sortBy === field && (
              <span className="text-xs">{sortOrder === "asc" ? "↑" : "↓"}</span>
            )}
            <ChevronDown className="w-4 h-4 opacity-50" />
          </button>
        ))}
      </div>

      {/* Activity List */}
      <div className="mt-4 space-y-2 px-4 md:px-8">
        <AnimatePresence>
          {sortedData.map((activity, index) => (
            <motion.div
              key={index}
              layout
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
              className="grid grid-cols-1 md:grid-cols-[200px_1fr_200px_120px] items-start md:items-center gap-3 md:gap-0 px-6 py-4 bg-[#111] rounded-xl"
            >
              {/* User */}
              <div>
                <p className="text-white text-[15px]">{activity.userName}</p>
              </div>

              {/* Event */}
              <div>
                <p className="text-neutral-600 text-xs uppercase tracking-wider mb-1">
                  {activity.messageData?.messageType}
                </p>
                <p className="text-white text-[15px]">
                  {activity.messageData?.message}
                </p>
              </div>

              {/* Date */}
              <div className="text-left md:text-right">
                <p className="text-neutral-600 text-[13px]">
                  {new Date(activity.createdAt!).toLocaleString("en-US", {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </p>
              </div>

              {/* Status */}
              <div className="text-left md:text-right">
                <span className="inline-block px-2 py-0.5 bg-[#1A422D] text-[#22C55E] text-[11px] rounded">
                  {activity.status}
                </span>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
