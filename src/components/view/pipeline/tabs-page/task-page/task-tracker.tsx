import type { TaskData } from "@/types/task-types"
import TaskSection from "./task-section"
import OverviewPanel from "./overview-plan"
import { useEffect, useRef } from "react";
import { requestProposal } from "@/actions/lead";

interface TaskTrackerProps {
    projectId: string
    taskData: TaskData[]
    refetchData:() => Promise<any> ;
    projectData?: any;
    projectDetails?: any;
}

export default function TaskTracker({projectId, taskData,refetchData, projectData, projectDetails}: TaskTrackerProps) {
    // Calculate completion percentage
    const totalTasks = taskData.reduce((acc, section) => acc + section.tasks.length, 0)
    const completedTasks = taskData.reduce((acc, section) => acc + section.tasks.filter((task) => task.checked).length, 0)
    const completionPercentage = Math.round((completedTasks / totalTasks) * 100)

    // Find the current active section index
    const findActiveSection = () => {
        // First check if any section is partially completed (in progress)
        const inProgressIndex = taskData.findIndex(
            (section) => section.tasks.some((task) => task.checked) && !section.tasks.every((task) => task.checked),
        )

        if (inProgressIndex !== -1) return inProgressIndex

        // If no section is in progress, find the first incomplete section
        return taskData.findIndex((section) => !section.tasks.every((task) => task.checked))
    }

    const activeSectionIndex = findActiveSection()

    // Determine section status
    const getSectionStatus = (section: TaskData, index: number) => {
        const allTasksCompleted = section.tasks.every((task) => task.checked)

        if (allTasksCompleted) return "COMPLETED"

        // If this is the active section, it's in progress
        if (index === activeSectionIndex) return "IN PROGRESS"

        // If this is the next section after the active one, it's up next
        if (index === activeSectionIndex + 1) return "UP NEXT"

        return ""
    }

    // Determine if a section should be disabled
    const isSectionDisabled = (index: number) => {
        // If this is the active section, it should be enabled
        if (index === activeSectionIndex) return false

        // All other sections should be disabled
        return true
    }

    // Auto-trigger proposal request when first three Lead tasks are checked
    const hasRequestedProposal = useRef(false);
    useEffect(() => {
        // Find the Lead section
        const leadSection = taskData.find(section => section.subTaskId === "lead");
        if (!leadSection) return;
        // Check if the first three lead tasks are checked
        const firstThreeChecked = leadSection.tasks.slice(0, 3).every(task => task.checked);
        // Only trigger if all three checked, not already triggered, and 'Request Proposal' is not already checked
        if (firstThreeChecked && !hasRequestedProposal.current && !leadSection.tasks[3].checked) {
            hasRequestedProposal.current = true;
            // Call backend to request proposal
            requestProposal(projectId, true).then(() => {
                // Optionally show a toast/notification here
                refetchData(); // Refresh data to update UI
            });
        }
        // Reset flag if not all three checked (so it can trigger again if needed)
        if (!firstThreeChecked) {
            hasRequestedProposal.current = false;
        }
    }, [taskData, projectId, refetchData]);

    return (
        <div className="flex w-full p-4 gap-4 ">
            {/* Left side - Task details */}
            <div className="w-3/5  bg-neutral-900 border border-gray-950 rounded-2xl">
                {taskData.map((section, index) => (
                    <TaskSection
                        key={section.subTaskId}
                        section={section}
                        projectId={projectId}
                        status={getSectionStatus(section, index)}
                        isDisabled={isSectionDisabled(index)}
                        completionPercentage={completionPercentage} 
                        refetchData={refetchData}
                    />
                ))}
            </div>

            {/* Right side - Overview */}
            <div className="w-2/5 relative">
                <div className="sticky top-4">
                    <OverviewPanel taskData={taskData} completionPercentage={completionPercentage} />
                </div>
            </div>
        </div>
    )
}

