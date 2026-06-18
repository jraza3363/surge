import { useQuery } from "@tanstack/react-query";
import { getScoutList } from "@/actions/lead"; // adjust the import path as needed

interface Scout {
  firstName: string;
  lastName: string;
  email: string;
}

interface ScoutError {
  success: boolean;
  message: string;
}

export function useScoutList() {
  return useQuery<Scout[] | ScoutError>({
    queryKey: ["getScoutList"],
    queryFn: () => getScoutList(),
  });
}
