import { useEffect, useState } from 'react';
import { UserRole } from '@/model/interface';
import { getUserData } from '@/actions/user';
import { useQuery } from '@tanstack/react-query';

export function useCurrentUser() {
  const { data, isLoading } = useQuery({
    queryKey: ["currentUser"],
    queryFn: async () => {
      const res = await getUserData();
      return res;
    }
  });

   const user = data?.data;

  return {
      sponsorLink: user?.useSurgeReferralLink || "",
    userType: user?.userType || "user",
    role: user?.userType || "user",
    isAdmin: user?.userType === "admin",
    isLoading,
  };
} 