"use client";
import React, { useEffect, useRef, useState } from "react";
import useGetAllSubTasks from "@/hooks/getAllSubtask";
import TaskTracker from "./task-tracker";
import { mapMongoDBToTaskData } from "@/utils/task-mappers";
import { useTaskStore } from "@/hooks/useTaskStore";


export default function SubtasksTab({ id }: { id: string }) {
  // Enable query for task page since user is viewing this specific project
  const [allSubtask, refetch, isAllallSubtaskLoading] = useGetAllSubTasks(id, true)
  const { taskData, fetchTaskData, isLoading } = useTaskStore()
  const lastFetchedData = useRef<string>("")

  // console.log(allSubtask, "allSubtask")

  useEffect(() => {
    if (allSubtask) {
      // This check helps prevent unnecessary re-fetches
      if (taskData.length === 0 || JSON.stringify(allSubtask) !== lastFetchedData.current) {
        fetchTaskData(id, allSubtask)
        lastFetchedData.current = JSON.stringify(allSubtask)
      }
    }
  }, [allSubtask, id]) // Remove fetchTaskData from dependencies

  if (isAllallSubtaskLoading || isLoading) {
    return (
      <div className="flex gap-4 px-4 pt-10">
        <div className="w-3/5 h-full animate-pulse bg-neutral-950 border border-gray-950 rounded-2xl">
          <div className="w-full h-60 animate-pulse p-3 bg-neutral-950 rounded-2xl"></div>
          <div className="w-full h-60 animate-pulse p-3 bg-[#141414] rounded-t-2xl border-t border-gray-800"></div>
          <div className="w-full h-60 animate-pulse p-3 bg-[#141414] rounded-t-2xl border-t border-gray-800"></div>
        </div>
        <div className="w-2/5 h-72 animate-pulse p-3 rounded-xl bg-[#141414]"></div>
      </div>
    )
  }

  return (
    <div className="bg-primaryBlack min-h-screen p-4">
      <TaskTracker projectId={id} taskData={taskData} 
      // @ts-ignore
      refetchData={refetch} />
    </div>
  )
}
