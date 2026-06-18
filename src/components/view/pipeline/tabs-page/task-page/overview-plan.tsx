import type { TaskData } from "@/types/task-types";
import { cn } from "@/lib/utils";

interface OverviewPanelProps {
  taskData: TaskData[];
  completionPercentage: number;
}

export default function OverviewPanel({
  taskData,
  completionPercentage,
}: OverviewPanelProps) {
  const isSectionCompleted = (section: TaskData) => {
    return section.tasks.every((task) => task.checked);
  };

  return (
    <div className="bg-neutral-950 border border-neutral-900 rounded-2xl p-6 sticky top-0">
      <div className="flex gap-4 items-center mb-5">
        <h2 className="text-2xl font-medium">Overview</h2>

        <div className="w-full relative bg-primaryGray border rounded-full h-7 flex-1 overflow-hidden">
          <div className="text-primaryLight text-xs font-medium px-2 py-0.5 rounded absolute top-[3px] left-0">
            {completionPercentage}% COMPLETE
          </div>
            <div
              className="bg-gradient-to-r from-primaryColor h-full rounded-full transition-all duration-700"
              style={{ width: `${completionPercentage}%` }}
            />
        </div>
      </div>

      {/* Section overview */}
      <div className="grid grid-cols-1 gap-y-4 gap-x-8">
        {taskData.map((section) => {
          const completed = isSectionCompleted(section);

          return (
            <div key={section.subTaskId} className="flex items-center gap-3">
              <div
                className={cn(
                  "w-5 h-5 rounded-full flex items-center justify-center",
                  completed ? "bg-primaryColor" : "border border-gray-600"
                )}
              >
                {completed && (
                  <div className="w-2 h-2 bg-white rounded-full"></div>
                )}
              </div>
              <span
                className={cn(
                  "uppercase text-sm",
                  completed ? "text-white" : "text-gray-400"
                )}
              >
                {section.title}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
