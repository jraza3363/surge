import { create } from "zustand"
import type { TaskData } from "@/types/task-types" // Assuming you have this type defined
import { mapMongoDBToTaskData } from "@/utils/task-mappers" // Assuming this is your mapping function

interface ProductCompletion {
    productId: string
    completionPercentage: number
    taskData: TaskData[]
}
  
  interface TaskState {
    taskData: TaskData[]
    isLoading: boolean
    productCompletions: Record<string, ProductCompletion>
    setTaskData: (data: TaskData[]) => void
    fetchTaskData: (id: string, allSubtask: any) => void
    setProductCompletion: (productId: string, completion: ProductCompletion) => void
    getProductCompletion: (productId: string) => number
  }
  
  export const useTaskStore = create<TaskState>((set, get) => {
    const fetchTaskData = (id: string, allSubtask: any) => {
      set({ isLoading: true })
  
      if (allSubtask) {
        const data = allSubtask as any
        const mappedData = mapMongoDBToTaskData(
          data.allTask,
          data.lead,
          data.opportunity,
          data.quickQuoted,
          data.finalProposal,
          data?.allocatingPartners,
          data?.siteAssessment,
          data?.finalContract,
          data?.EngineeringPermitting,
          data?.installation,
          data?.pto,
        )
  
        // Calculate completion percentage
        const totalTasks = mappedData.reduce((acc, section) => acc + section.tasks.length, 0)
        const completedTasks = mappedData.reduce(
          (acc, section) => acc + section.tasks.filter((task) => task.checked).length,
          0,
        )
        const completionPercentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0
  
        // Store product completion
        const productCompletion: ProductCompletion = {
          productId: id,
          completionPercentage,
          taskData: mappedData,
        }
  
        set((state) => ({
          taskData: mappedData,
          isLoading: false,
          productCompletions: {
            ...state.productCompletions,
            [id]: productCompletion,
          },
        }))
      } else {
        set({ isLoading: false })
      }
    }
  
    return {
      taskData: [],
      isLoading: false,
      productCompletions: {},
      setTaskData: (data) => set({ taskData: data }),
      fetchTaskData,
      setProductCompletion: (productId, completion) =>
        set((state) => ({
          productCompletions: {
            ...state.productCompletions,
            [productId]: completion,
          },
        })),
      getProductCompletion: (productId) => {
        const state = get()
        return state.productCompletions[productId]?.completionPercentage || 0
      },
    }
  })