import { siteVisitScheduledAction } from "@/actions/site-assessment";
import { BooleanBox } from "@/components/common/boolean-box";
import React, { useState } from "react";

type Props = {
  projectId: string;
  onSubmit: () => void;
  onCancel: () => void;
    completionPercentage?:number
};

const SiteVisitScheduled = ({ projectId, onSubmit, onCancel,completionPercentage }: Props) => {
  const [isComplete, setIsComplete] = useState<boolean | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // in SellerReviewForm
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    if (isComplete === false) {
      onCancel();
      setIsLoading(false);
    }else{
      
    try {
      const result = await siteVisitScheduledAction(projectId);
      console.log(result);
      if (result.success) {
        onSubmit();
        onCancel(); // close the modal
      } else {
        console.error(result.message);
      }
    } catch (err) {
      console.error("Unexpected error:", err);
    } finally {
      setIsLoading(false);
    }
    }

  };

  return (
    <>
      <BooleanBox
        onSubmit={handleSubmit}
        isComplete={isComplete}
        isLoading={isLoading}
        setIsComplete={setIsComplete}
        onCancel={onCancel}
      />
    </>
  );
};

export default SiteVisitScheduled;
