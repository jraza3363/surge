import { getAllTask } from "@/actions/products";
import { useQuery } from "@tanstack/react-query";

interface TaskQueryResult {
  allTask: any[]; // Replace `any` with your actual task type
  lead: any | null;
  opportunity: any | null;
  quickQuoted: any | null;
  finalProposal: any | null;
}
const useGetAllSubTasks = (id: string, enabled: boolean = false) => {
  const {
    refetch,
    data: allSubtask = [],
    isLoading: isAllallSubtaskLoading,
    error,
  } = useQuery<TaskQueryResult>({
    queryKey: ["allSubtask", id], // ✅ Include `id` in query key
    queryFn: async (): Promise<TaskQueryResult> => {
      try {
        const res = await getAllTask(id);
        if (!res.success) {
          throw new Error(res.message || "Failed to fetch tasks");
        }
        return res.data as TaskQueryResult;
      } catch (error) {
        console.error(`Error fetching tasks for ${id}:`, error);
        throw error;
      }
    },
    enabled: !!id && enabled, // ✅ Only fetch when explicitly enabled (prevents mass requests)
    staleTime: 5 * 60 * 1000, // 5 minutes - data is fresh for 5 minutes (increased from 2)
    gcTime: 10 * 60 * 1000, // 10 minutes - cache for 10 minutes (increased from 5)
    refetchOnMount: false, // Don't refetch on every mount
    refetchOnWindowFocus: false, // Don't refetch on window focus
    retry: 2, // Retry failed requests up to 2 times
    retryDelay: 1000, // Wait 1 second between retries
  });

  // Log errors for debugging but don't break the app
  if (error) {
    console.warn(`Query error for task ${id}:`, error);
  }

  return [allSubtask, refetch, isAllallSubtaskLoading];
};

export default useGetAllSubTasks;
