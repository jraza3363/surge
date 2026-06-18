import React from "react";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";

const useGetAllProducts = () => {
  const {
    refetch,
    data: allProducts = [],
    isLoading: isAllProductsLoading,
  } = useQuery({
    queryKey: ["allProducts"],
    queryFn: async () => {
      const res = await axios(`/api/product/get`);
      return res.data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes - data is fresh for 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes - cache for 10 minutes
    refetchOnMount: false, // Don't refetch on every mount
    refetchOnWindowFocus: false, // Don't refetch on window focus
    refetchOnReconnect: true, // Only refetch on reconnect
  });

  return [allProducts, refetch, isAllProductsLoading];
};

export default useGetAllProducts;
