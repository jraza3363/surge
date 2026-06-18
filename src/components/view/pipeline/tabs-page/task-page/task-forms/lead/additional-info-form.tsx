"use client";

import type React from "react";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { submitAdditionalInfo } from "@/actions/lead";
import { BooleanBox } from "@/components/common/boolean-box";

interface AdditionalInfoFormProps {
  projectId: string;
  onSubmit: () => void;
  onCancel: () => void;
  completionPercentage?: number;
}

export default function AdditionalInfoForm({
  projectId,
  onSubmit,
  onCancel,
  completionPercentage,
}: AdditionalInfoFormProps) {
  const [additionalInfo, setAdditionalInfo] = useState<boolean | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    if (additionalInfo !== null) {
      if (additionalInfo) {
        await submitAdditionalInfo(projectId, additionalInfo);
        setIsLoading(false);
        onSubmit();
      }
      onSubmit();
      setIsLoading(false);
    }
  };

  return (
    // <form onSubmit={handleSubmit} className="space-y-4 px-4">

    //   <div className="space-y-2">
    //     <div
    //       className={`p-3 border rounded-md cursor-pointer transition-colors ${ additionalInfo === true ? "border-green-500 bg-green-500/10" : "border-gray-700 hover:border-gray-600"
    //         }`}
    //       onClick={() => setAdditionalInfo(true)}
    //     >
    //       <div className="flex items-center gap-2">
    //         <div
    //           className={`w-4 h-4 rounded-full border ${additionalInfo === true ? "border-green-500 bg-green-500" : "border-gray-600"
    //             }`}
    //         />
    //         <span>Yes</span>
    //       </div>
    //     </div>

    //     <div
    //       className={`p-3 border rounded-md cursor-pointer transition-colors ${additionalInfo === false ? "border-green-500 bg-green-500/10" : "border-gray-700 hover:border-gray-600"
    //         }`}
    //       onClick={() => setAdditionalInfo(false)}
    //     >
    //       <div className="flex items-center gap-2">
    //         <div
    //           className={`w-4 h-4 rounded-full border ${additionalInfo === false ? "border-green-500 bg-green-500" : "border-gray-600"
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
    //     <Button type="submit"  variant="base" disabled={additionalInfo === null || isLoading}>
    //       {isLoading ? "Loading...":"Submit"}
    //     </Button>
    //   </div>

    // </form>

    <BooleanBox
      title="Have you uploaded all requested info?"
      onSubmit={handleSubmit}
      isComplete={additionalInfo}
      isLoading={isLoading}
      setIsComplete={setAdditionalInfo}
      onCancel={onCancel}
    />
  );
}
