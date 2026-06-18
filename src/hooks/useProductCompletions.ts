"use client"

import { useEffect, useRef, useCallback } from "react"
import useGetAllSubTasks from "@/hooks/getAllSubtask"
import { useTaskStore } from "@/hooks/useTaskStore"

export function useProductCompletion(productId: string, enabled: boolean = false) {
  // Only fetch when explicitly enabled to prevent mass requests
  const [allSubtask, refetch, isAllallSubtaskLoading] = useGetAllSubTasks(productId, enabled)
  const { taskData, fetchTaskData, isLoading } = useTaskStore()
  const lastFetchedData = useRef<string>("")

  // console.log(allSubtask, "allSubtask")

  useEffect(() => {
    if (allSubtask) {
      // This check helps prevent unnecessary re-fetches
      if (taskData.length === 0 || JSON.stringify(allSubtask) !== lastFetchedData.current) {
        fetchTaskData(productId, allSubtask)
        lastFetchedData.current = JSON.stringify(allSubtask)
      }
    }
  }, [allSubtask, productId])

  const totalTasks = taskData.reduce((acc, section) => acc + section.tasks.length, 0)
  const completedTasks = taskData.reduce((acc, section) => acc + section.tasks.filter((task) => task.checked).length, 0)
  const completionPercentage = Math.round((completedTasks / totalTasks) * 100)

  return { completionPercentage, isLoading }
}
