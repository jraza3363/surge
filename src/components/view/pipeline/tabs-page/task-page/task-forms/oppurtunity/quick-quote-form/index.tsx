"use client";
import type React from "react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Upload } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import UploadBox from "@/components/common/upload-box";
import { FileData } from "@/interfaces/props";
import { quickQuoteGenerated } from "@/actions/opportunity";
import QuoteDetails from "./quote-details";
import ProductDetails from "./product-details";
import EPCCandidateSelect from "./epc-candidates";
import { getOpportunityDetails } from "@/actions/quick-quoted/index";
import { IOpportunity } from "@/model/task/oppurtunity";
import { useQuery } from "@tanstack/react-query";

export interface QuickQuoteFormProps {
  projectId: string;
  onSubmit: () => void;
  onCancel: () => void;
  isAdjustments?: boolean;
stage?:string
completionPercentage?: number
}
export const useOpportunityDetails = (projectId?: string, isAdjustments?: boolean) => {
  return useQuery({
    queryKey: ['opportunityDetails', projectId],
    queryFn: () => getOpportunityDetails(projectId!),
    enabled: !!projectId && !!isAdjustments,
    staleTime: 5 * 60 * 1000, // Optional
  });
};
export default function QuickQuoteForm({
  projectId,
  onSubmit,
  onCancel,
  isAdjustments,
  stage,
  completionPercentage
}: QuickQuoteFormProps) {
  const [step, setStep] = useState(0);
  const nextStep = () => setStep((prev) => prev + 1);
  const prevStep = () => setStep((prev) => prev - 1);
  const { data: opportunityDetails } = useOpportunityDetails(projectId, isAdjustments);


  
  // Check if data is still loading for adjusted quotes
  if (isAdjustments && !opportunityDetails) {
    return <div className="animate-pulse space-y-2 p-4 ">
      <div className="h-32 w-full animate-pulse bg-neutral-800 rounded-xl"></div>
      <div className="h-16 w-full animate-pulse bg-neutral-800 rounded-xl"></div>
      <div className="h-16 w-full animate-pulse bg-neutral-800 rounded-xl"></div>
      <div className="h-16 w-full animate-pulse bg-neutral-800 rounded-xl"></div>
      <div className="h-16 w-full animate-pulse bg-neutral-800 rounded-xl"></div>
      <div className="h-16 w-full animate-pulse bg-neutral-800 rounded-xl"></div>
      <div className="h-16 w-full animate-pulse bg-neutral-800 rounded-xl"></div>
    </div>;
  }
  
  return (
    <>
      {step === 0 && (
        <QuoteDetails
          projectId={projectId}
          onSubmit={nextStep}
          onCancel={onCancel}
          quoteDetails={opportunityDetails?.quickQuoteGenerated}
          isAdjustments={isAdjustments}
        />
      )}
      {step === 1 && (
        <ProductDetails
          projectId={projectId}
          onSubmit={nextStep}
          isAdjustments={isAdjustments}
          ProductDetails={
            opportunityDetails?.productDetails
          }
          onCancel={prevStep} // Go back to QuoteDetails
        />
      )}
      {step === 2 && (
        <EPCCandidateSelect
          projectId={projectId}
          onSubmit={onSubmit}
          isAdjustments={isAdjustments}
          epcCandidateDetails={
            opportunityDetails?.roofAndEpcDetails
          }
          onCancel={prevStep} // Go back to ProductDetails
          stage={stage}
        />
      )}
    </>
  );
}
