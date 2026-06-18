"use client";

import React, { useEffect, useState } from "react";
import { PipelineCard } from "@/components/ui/pipeline-card";
import AddNewProjectDialog from "./add-products";
import { IProduct } from "@/model/product/interface";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import useGetAllProducts from "@/hooks/useGetAllProducts";
import { useSearchStore } from "@/store/useSearchStore";

type IProductType = {
  stateType: string;
  userEmail: string;
  isFormCompleted: boolean;
  productID: string;
  photoId: { photos: string | any[] };
  userId: { email: string; phone: string; photos: any };
  subTaskId: {
    id: { subTaskId: string; tiitle: string };
    userId: { email: string; firstName: string; photos: { imageUrl: string } };
  }[];
  detailId: {
    contactDetails?: {
      companyName?: string;
      contact?: {
        name?: string;
        contactEmail?: string;
        phone?: string;
      }
    };
    productDetails?: {
      annualUsage?: number;
    };
    organizationDetails?: {
      address?: string;
      city?: string;
      zip?: string;
    };
  };
  systemSize: number;
  grossSystemCost?: number;
  netSystemCost?: number;
};
interface PipelineProps {
  getData: { statusName: string; statusId: string }[];
}

function Pipeline({ getData }: PipelineProps) {
  const [allProducts, refetch, isAllProductsLoading] = useGetAllProducts();
  // console.log(allProducts);

  const searchQuery = useSearchStore((state) => state.query);

  const filteredData = React.useMemo(() => {
    if (!allProducts?.data) return [];

    const lowerQuery = searchQuery.toLowerCase();

    const filteredProducts = allProducts.data.filter((product: any) => {
      // Filter out projects without name (companyName) or address
      const companyName = product?.detailId?.contactDetails?.companyName;
      const address = product?.detailId?.organizationDetails?.address;
      
      // Exclude projects that don't have both name and address
      if (!companyName || !address || companyName.trim() === "" || address.trim() === "") {
        return false;
      }
      
      // Apply search filter if search query exists
      if (!searchQuery) return true;
      const company = companyName || "";
      return company.toLowerCase().includes(lowerQuery);
    });

    return getData.map((filter) => ({
      filterName: filter.statusName,
      filterData:
        filteredProducts.filter(
          (product: { statusData: { statusType: string } }) =>
            product?.statusData?.statusType === filter.statusId
        ) || [],
    }));
  }, [allProducts?.data, searchQuery, getData]);

  // console.log("filteredData", filteredData);
  return (
    <>
      <div className="p-0">
        <div className="flex justify-between pb-2 items-center">
          <h1 className="text-4xl uppercase">Pipeline </h1>
          <AddNewProjectDialog refetch={refetch} />
        </div>

        <ScrollArea className="h-[90vh] ">
          <div className="flex gap-5   py-10 h-[85vh] overflow-hidden">
            {!isAllProductsLoading ? (
              <>
                {filteredData &&
                  filteredData.map(({ filterName, filterData }, i) => (
                    <React.Fragment key={i}>
                      {filterName === "Lost" && (
                        <div className="w-1 bg-[#dffa01] h-full flex-shrink-0" />
                      )}
                      <div>
                        <div className="space-y-6 2xl:w-[19rem] w-60 flex-shrink-0 h-full">
                          <h1 className="2xl:text-xl uppercase text-left">
                            {filterName}
                          </h1>
                          <ScrollArea className="h-full w-full pt-0 !mt-1.5 overflow-visible">
                            <div className="h-full  pb-10 space-y-4">
                              {filterData.length > 0 ? (
                                filterData.map(
                                  (
                                    product: IProductType,
                                    i: React.Key | null | undefined
                                  ) => (
                                    <div key={i}>
                                      <PipelineCard
                                        id={product?.productID}
                                        subtaskData={product?.subTaskId}
                                        userData={product?.userId}
                                        contactData={product?.detailId?.contactDetails?.contact}
                                        title={
                                          product?.detailId?.contactDetails
                                            ?.companyName
                                        }
                                        // @ts-ignore
                                        address={
                                          product?.detailId?.organizationDetails
                                        }
                                        annualUsage={product?.systemSize}
                                        image={product?.photoId?.photos[0].url}
                                        navigationPermited={true}
                                        price={product?.grossSystemCost?.toLocaleString()}
                                      />
                                    </div>
                                  )
                                )
                              ) : (
                                <div className="bg-[#101010] w-full 2xl:h-[25rem] h-[21.5rem] border border-[#242425] text-xl p-2 rounded-xl grid place-content-center">
                                  <h1>Empty</h1>
                                </div>
                              )}
                            </div>
                          </ScrollArea>
                        </div>
                      </div>
                    </React.Fragment>
                  ))}
              </>
            ) : (
              <div className="flex w-full gap-4">
                <div className="flex-shrink-0 space-y-6">
                  <h1 className="2xl:text-xl uppercase text-left">New</h1>
                  <div className=" animate-pulse bg-[#101010] 2xl:w-[19rem] w-60 h-96 border border-[#242425] text-xl p-2 rounded-xl grid place-content-center"></div>
                </div>
                <div className="flex-shrink-0 space-y-6">
                  <h1 className="2xl:text-xl uppercase text-left">Lead</h1>
                  <div className="flex-shrink-0 animate-pulse bg-[#101010] 2xl:w-[19rem] w-60 h-96 border border-[#242425] text-xl p-2 rounded-xl grid place-content-center"></div>
                </div>
                <div className="flex-shrink-0 space-y-6">
                  <h1 className="2xl:text-xl uppercase text-left">Opportunity</h1>
                  <div className="flex-shrink-0 animate-pulse bg-[#101010] 2xl:w-[19rem] w-60 h-96 border border-[#242425] text-xl p-2 rounded-xl grid place-content-center"></div>
                </div>
                <div className="flex-shrink-0 space-y-6">
                  <h1 className="2xl:text-xl uppercase text-left">Quick Quoted</h1>
                  <div className="flex-shrink-0 animate-pulse bg-[#101010] 2xl:w-[19rem] w-60 h-96 border border-[#242425] text-xl p-2 rounded-xl grid place-content-center"></div>
                </div>
                <div className="flex-shrink-0 space-y-6">
                  <h1 className="2xl:text-xl uppercase text-left">
                    Final Proposal
                  </h1>
                  <div className="flex-shrink-0 animate-pulse bg-[#101010] 2xl:w-[19rem] w-60 h-96 border border-[#242425] text-xl p-2 rounded-xl grid place-content-center"></div>
                </div>
                <div className="flex-shrink-0 space-y-6">
                  <h1 className="2xl:text-xl uppercase text-left">
                    Allocating Partners
                  </h1>
                  <div className="flex-shrink-0 animate-pulse bg-[#101010] 2xl:w-[19rem] w-60 h-96 border border-[#242425] text-xl p-2 rounded-xl grid place-content-center"></div>
                </div>
                <div className="flex-shrink-0 space-y-6">
                  <h1 className="2xl:text-xl uppercase text-left">
                    Site Assessment
                  </h1>
                  <div className="flex-shrink-0 animate-pulse bg-[#101010] 2xl:w-[19rem] w-60 h-96 border border-[#242425] text-xl p-2 rounded-xl grid place-content-center"></div>
                </div>
                <div className="flex-shrink-0 space-y-6">
                  <h1 className="2xl:text-xl uppercase text-left">
                    Final Contract
                  </h1>
                  <div className="flex-shrink-0 animate-pulse bg-[#101010] 2xl:w-[19rem] w-60 border border-[#242425] text-xl p-2 rounded-xl grid place-content-center"></div>
                </div>
                <div className="flex-shrink-0 space-y-6">
                  <h1 className="2xl:text-xl uppercase text-left">
                    Engineering + Permitting
                  </h1>
                  <div className="flex-shrink-0 animate-pulse bg-[#101010] 2xl:w-[19rem] w-60 border border-[#242425] text-xl p-2 rounded-xl grid place-content-center"></div>
                </div>
                <div className="flex-shrink-0 space-y-6">
                  <h1 className="2xl:text-xl uppercase text-left">Installation</h1>
                  <div className="flex-shrink-0 animate-pulse bg-[#101010] 2xl:w-[19rem] w-60 border border-[#242425] text-xl p-2 rounded-xl grid place-content-center"></div>
                </div>
                <div className="flex-shrink-0 space-y-6">
                  <h1 className="2xl:text-xl uppercase text-left">PTO</h1>
                  <div className="flex-shrink-0 animate-pulse bg-[#101010] 2xl:w-[19rem] w-60 border border-[#242425] text-xl p-2 rounded-xl grid place-content-center"></div>
                </div>
                <div className="flex-shrink-0 space-y-6">
                  <h1 className="2xl:text-xl uppercase text-left">Lost</h1>
                  <div className="flex-shrink-0 animate-pulse bg-[#101010] 2xl:w-[19rem] w-60 border border-[#242425] text-xl p-2 rounded-xl grid place-content-center"></div>
                </div>
                <div className="flex-shrink-0 space-y-6">
                  <h1 className="2xl:text-xl uppercase text-left">Abandoned</h1>
                  <div className="flex-shrink-0 animate-pulse bg-[#101010] 2xl:w-[19rem] w-60 border border-[#242425] text-xl p-2 rounded-xl grid place-content-center"></div>
                </div>
              </div>
            )}
          </div>
          <ScrollBar orientation="horizontal" />
        </ScrollArea>
      </div>
    </>
  );
}

export default Pipeline;