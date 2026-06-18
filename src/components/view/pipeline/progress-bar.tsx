"use client";
import useGetAllSubTasks from "@/hooks/getAllSubtask";
import { useTaskStore } from "@/hooks/useTaskStore";
import { cn } from "@/lib/utils";
import React, { useEffect, useRef, useMemo, useState } from "react";

function TaskProgressBar({
  id,
  className,
  progressbarClassName,
}: {
  id: string;
  className?: string;
  progressbarClassName?: string;
}) {
  const [isHovered, setIsHovered] = useState(false);
  const [hasLoaded, setHasLoaded] = useState(false);
  const {
    taskData,
    fetchTaskData,
    getProductCompletion,
    isLoading,
    productCompletions,
  } = useTaskStore();

  // Only fetch when card is hovered or if we already have cached data
  // Check if we already have completion data for this product
  const hasCachedData = productCompletions[id] !== undefined;
  const shouldFetch = isHovered || hasCachedData || hasLoaded;

  const [allSubtask, refetch, isAllallSubtaskLoading] = useGetAllSubTasks(
    id,
    shouldFetch
  );
  const lastFetchedData = useRef<string>("");
  const lastIdRef = useRef<string>("");

  // Mark as loaded once we have data
  useEffect(() => {
    if (allSubtask && Object.keys(allSubtask).length > 0) {
      setHasLoaded(true);
    }
  }, [allSubtask]);

  useEffect(() => {
    // Only fetch if id changed or allSubtask data actually changed
    if (
      allSubtask &&
      Object.keys(allSubtask).length > 0 &&
      (lastIdRef.current !== id ||
        JSON.stringify(allSubtask) !== lastFetchedData.current)
    ) {
      // This check helps prevent unnecessary re-fetches
      if (
        taskData.length === 0 ||
        JSON.stringify(allSubtask) !== lastFetchedData.current
      ) {
        fetchTaskData(id, allSubtask);
        lastFetchedData.current = JSON.stringify(allSubtask);
        lastIdRef.current = id;
      }
    }
  }, [allSubtask, id, fetchTaskData, taskData.length]);

  const completionPercentage = useMemo(() => {
    // Use cached completion if available, otherwise return 0
    return getProductCompletion(id);
  }, [id, getProductCompletion]);
  return (
    <>
      <div
        className="mt-4"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {isLoading && !hasCachedData ? (
          <div className="animate-pulse">
            <div className="h-2 bg-gray-700 rounded-full"></div>
          </div>
        ) : (
          <div className={cn("py-1 flex items-center gap-2 w-full", className)}>
            <div className="flex gap-1.5">
              <span className="text-xs font-medium text-white">
                {completionPercentage}%
              </span>
              <span className="text-xs text-gray-400 uppercase">Complete</span>
            </div>

            <div
              className={cn(
                "bg-primaryGray border rounded-full h-3.5 flex-1 overflow-hidden",
                progressbarClassName
              )}
            >
              <div
                className={cn(
                  "bg-gradient-to-r from-primaryColor h-full rounded-full transition-all duration-700",
                  completionPercentage === 100 && "to-primaryColor"
                )}
                style={{ width: `${completionPercentage}%` }}
              />
            </div>
          </div>
        )}
      </div>
    </>
  );
}

// Memoize component to prevent unnecessary re-renders when props haven't changed
export default React.memo(TaskProgressBar, (prevProps, nextProps) => {
  // Only re-render if id or className props change
  return (
    prevProps.id === nextProps.id &&
    prevProps.className === nextProps.className &&
    prevProps.progressbarClassName === nextProps.progressbarClassName
  );
});
