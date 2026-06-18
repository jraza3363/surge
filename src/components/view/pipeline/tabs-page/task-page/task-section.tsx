"use client";

import { useState } from "react";
import type { TaskData } from "@/types/task-types";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import TaskModalManager from "./task-modal-manager";
import { updateUtitliBillAnalyzed } from "@/actions/opportunity";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import toast from "react-hot-toast";

interface TaskSectionProps {
  projectId: string;
  section: TaskData;
  status: string;
  isDisabled: boolean;
  completionPercentage?: number;
  refetchData: () => Promise<any>;
}

export default function TaskSection({
  section,
  projectId,
  status,
  isDisabled,
  completionPercentage,
  refetchData,
}: TaskSectionProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [currentTask, setCurrentTask] = useState<{
    subTaskId: string;
    taskType: string;
    taskLabel: string;
  } | null>(null);

  // Current user info
  const { role, userType, isLoading: userLoading } = useCurrentUser();
  const isSeller =
    (typeof userType === "string" && userType.toLowerCase() === "seller") ||
    (typeof role === "string" && role.toLowerCase().includes("seller"));
  const isMentor =
    (typeof userType === "string" && userType.toLowerCase() === "mentor") ||
    (typeof role === "string" && role.toLowerCase().includes("mentor"));
  
  // Both seller and mentor have same restrictions
  const isRestrictedUser = isSeller || isMentor;

  const isCompleted = status === "COMPLETED";
  const isInProgress = status === "IN PROGRESS";
  const isUpNext = status === "UP NEXT";

  // Tasks that can be directly checked without a modal
  // const directCheckTasks = ["utilityBill", "sellerReview"]
  const directCheckTasks = ["utilityBill"];

  // Seller/Mentor-allowed tasks mapping per section/subTaskId
  // Only these tasks can be proceeded by sellers and mentors; everything else is blocked
  const SELLER_MENTOR_ALLOWED: Record<string, Set<string>> = {
    // Lead
    lead: new Set(["mentor", "additionalInfo"]),
    // Opportunity (none for seller)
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

  const handleTaskClick = async (
    taskType: string,
    taskLabel: string,
    index: number
  ) => {
    // Wait for user role to load before allowing any actions
    if (userLoading) {
      toast("Loading permissions...", { icon: "⏳" });
      return;
    }
    // Restrict sellers and mentors from proceeding tasks not in their allow-list
    if (isRestrictedUser) {
      const allowed = SELLER_MENTOR_ALLOWED[section.subTaskId] || new Set<string>();
      if (!allowed.has(taskType)) {
        const userTypeText = isSeller ? "Seller" : "Mentor";
        toast.error(`${userTypeText} is not allowed to proceed this step.`);
        return;
      }
    }

    // For completed sections, allow viewing any task
    if (isCompleted) {
      setCurrentTask({
        subTaskId: section.subTaskId,
        taskType,
        taskLabel,
      });
      setIsModalOpen(true);
      return;
    }

    // If section is disabled, don't allow interaction
    if (isDisabled) return;

    // For in-progress sections, enforce sequential completion
    if (isInProgress) {
      // Find the first uncompleted task index
      const firstUncompleteIndex = section.tasks.findIndex(
        (task) => !task.checked
      );

      // Only allow clicking the first uncompleted task
      if (index !== firstUncompleteIndex) {
        console.log("Please complete previous tasks first");
        return;
      }

      // For tasks that can be directly checked without a modal
      if (directCheckTasks.includes(taskType)) {
        setIsLoading(true);
        if (directCheckTasks.includes("utilityBill")) {
          await updateUtitliBillAnalyzed(projectId);
          refetchData();
          setIsLoading(false);
        }
        // if(directCheckTasks.includes("sellerReview")){
        //     await updateUtitliBillAnalyzed(projectId)
        //     refetchData()
        //     setIsLoading(false)
        // }
        setIsLoading(false);
        return;
      }
    }

    setCurrentTask({
      subTaskId: section.subTaskId,
      taskType,
      taskLabel,
    });
    setIsModalOpen(true);
  };
  return (
    <>
      <div
        className={cn(
          "border-t rounded-md overflow-hidden transition-colors rounded-t-2xl shadow-sm",

          isInProgress ? "bg-neutral-950" : isUpNext && "bg-neutral-900"
        )}
      >
        <div
          className={cn(
            "flex justify-between items-center p-4",
            isCompleted &&
              "cursor-pointer hover:bg-neutral-800/50 transition-colors"
          )}
          onClick={() => isCompleted && setIsExpanded(!isExpanded)}
        >
          <h2
            className={cn(
              "text-xl font-medium",
              isCompleted
                ? "text-primaryColor"
                : isDisabled
                ? "text-whtie/40"
                : "text-white"
            )}
          >
            {section.title}
          </h2>
          <div className="flex items-center gap-2">
            <div
              className={cn(
                "text-sm px-2 py-1 rounded",
                isCompleted
                  ? "text-primaryColor"
                  : isInProgress
                  ? "text-white"
                  : isUpNext
                  ? "text-white"
                  : "text-gray-500"
              )}
            >
              {isCompleted
                ? "(COMPLETED)"
                : isInProgress
                ? "(IN PROGRESS)"
                : isUpNext
                ? "(UP NEXT)"
                : ""}
            </div>
            {isCompleted && (
              <div className="text-white">{isExpanded ? "▲" : "▼"}</div>
            )}
          </div>
        </div>

        {/* Show tasks for in-progress sections */}
        {!isCompleted && (
          <div className="p-4 space-y-3">
            {section.tasks.map((task, index) => {
              const isDirectCheckTask = directCheckTasks.includes(task.type);
              const isFirstUncompleted =
                index === section.tasks.findIndex((t) => !t.checked);
              const canInteract =
                !isDisabled && isInProgress && isFirstUncompleted && !userLoading;

              return (
                <div
                  key={task.type}
                  className={cn(
                    "flex items-center gap-3",
                    canInteract
                      ? "cursor-pointer"
                      : "cursor-not-allowed opacity-60"
                  )}
                  onClick={() => handleTaskClick(task.type, task.label, index)}
                >
                  {/* <div
                    className={cn(
                      "w-5 h-5 rounded-full border flex items-center justify-center",
                      task.checked
                        ? "bg-green-500 border-green-500"
                        : "border-gray-600"
                    )}
                  >
                    {task.checked && (
                      <div className="w-2 h-2 bg-white rounded-full"></div>
                    )}
                  </div> */}
                  {task.checked ? (
                    <>
                      <div
                        className={
                          "w-5 h-5 rounded-full border flex items-center justify-center"
                        }
                      >
                        <img
                          src="/checkmark.png"
                          alt="checkmark"
                          className="w-full h-full object-contain"
                        />
                      </div>
                    </>
                  ) : (
                    <>
                      <div
                        className={cn(
                          "w-5 h-5 rounded-full border flex items-center justify-center border-gray-600"
                        )}
                      />
                    </>
                  )}
                  <span
                    className={cn(
                      task.checked ? "text-white" : "text-gray-400"
                    )}
                  >
                    {task.label}
                    {isDirectCheckTask && canInteract && (
                      <span className="ml-2 text-xs text-gray-500">
                        {isLoading ? "Loading.." : "(click to check)"}
                      </span>
                    )}
                  </span>
                </div>
              );
            })}
          </div>
        )}

        {/* Show completed tasks when expanded */}
        {isCompleted && isExpanded && (
          <div className="p-4 space-y-3 border-t border-neutral-800">
            {section.tasks.map((task, index) => {
              return (
                <div
                  key={task.type}
                  className="flex items-center gap-3 p-2 rounded"
                >
                  {task.checked ? (
                    <>
                      <div
                        className={
                          "w-5 h-5 rounded-full border flex items-center justify-center"
                        }
                      >
                        <img
                          src="/checkmark.png"
                          alt="checkmark"
                          className="w-full h-full object-contain"
                        />
                      </div>
                    </>
                  ) : (
                    <>
                      <div
                        className={cn(
                          "w-5 h-5 rounded-full border flex items-center justify-center border-gray-600"
                        )}
                      />
                    </>
                  )}

                  <span
                    className={cn(
                      task.checked ? "text-white" : "text-gray-400"
                    )}
                  >
                    {task.label}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {isModalOpen && (
        <TaskModalManager
          projectId={projectId}
          isOpen={isModalOpen}
          completionPercentage={completionPercentage}
          setIsOpen={setIsModalOpen}
          onClose={() => setIsModalOpen(false)}
          currentTask={currentTask}
          isCompleted={isCompleted}
        />
      )}
    </>
  );
}
