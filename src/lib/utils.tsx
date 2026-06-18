import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const getProjectStatus = (statusType: string) => {
  const openStatuses = ["lead", "opportunity", "quick-quoted"];
  const wonStatuses = ["final-proposal", "allocating-partners", "site-assessment", "final-contract", "engineering-permitting", "installation", "pto"];
  const lostStatuses = ["lost", "abandoned"];

  const normalized = statusType?.toLowerCase();

  if (openStatuses.includes(normalized)) return { label: "Open", };
  if (wonStatuses.includes(normalized)) return { label: "Won",};
  if (lostStatuses.includes(normalized)) return { label: "Lost", };
  return { label: "Unknown", };
};
