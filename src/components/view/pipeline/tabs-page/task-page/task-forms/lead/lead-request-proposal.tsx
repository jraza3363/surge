"use client";

import type React from "react";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { preliminaryDesignTask } from "@/actions/opportunity";
import { requestProposal } from "@/actions/lead";
import { toast } from "sonner";
import { BooleanBox } from "@/components/common/boolean-box";

interface LeadRequestProposalProps {
  projectId: string;
  onSubmit: () => void;
  onCancel: () => void;
  completionPercentage?: number;
}

export default function LeadRequestProposal({
  projectId,
  onSubmit,
  onCancel,
  completionPercentage,
}: LeadRequestProposalProps) {
  const [isComplete, setIsComplete] = useState<boolean | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    if (isComplete !== null) {
      if (isComplete) {
        const response = await requestProposal(projectId, isComplete);
        if (response?.success) {
          // toast.success("Proposal request sent! Team and mentor notified.")
          console.log("Proposal request sent! Team and mentor notified.");
        }
        onSubmit();
        setIsComplete(null);
        setIsLoading(false);
      }
      onSubmit();
      setIsLoading(false);
    }
  };

  return (
    // <form onSubmit={handleSubmit} className="space-y-4 px-4">
    //   <div className="space-y-2">
    //     <div
    //       className={`p-3 border rounded-md cursor-pointer transition-colors ${isComplete === true ? "border-green-500 bg-green-500/10" : "border-gray-700 hover:border-gray-600"
    //         }`}
    //       onClick={() => setIsComplete(true)}
    //     >
    //       <div className="flex items-center gap-2">
    //         <div
    //           className={`w-4 h-4 rounded-full border ${isComplete === true ? "border-green-500 bg-green-500" : "border-gray-600"
    //             }`}
    //         />
    //         <span>Yes</span>
    //       </div>
    //     </div>

    //     <div
    //       className={`p-3 border rounded-md cursor-pointer transition-colors ${isComplete === false ? "border-green-500 bg-green-500/10" : "border-gray-700 hover:border-gray-600"
    //         }`}
    //       onClick={() => setIsComplete(false)}
    //     >
    //       <div className="flex items-center gap-2">
    //         <div
    //           className={`w-4 h-4 rounded-full border ${isComplete === false ? "border-green-500 bg-green-500" : "border-gray-600"
    //             }`}
    //         />
    //         <span>No</span>
    //       </div>
    //     </div>
    //   </div>

    //   <div className="flex justify-end gap-2 mt-4 pr-4">
    //     <Button type="button" variant="cancel" onClick={onCancel}>
    //       Cancel
    //     </Button>
    //     <Button type="submit" variant="base" disabled={isComplete === null || isLoading}>
    //       {isLoading ? "Loading...":"Submit"}
    //     </Button>
    //   </div>
    // </form>
    <BooleanBox
      onSubmit={handleSubmit}
      isComplete={isComplete}
      isLoading={isLoading}
      setIsComplete={setIsComplete}
      onCancel={onCancel}
    />
  );
}
