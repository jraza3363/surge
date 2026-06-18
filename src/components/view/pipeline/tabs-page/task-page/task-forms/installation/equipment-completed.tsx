import { PermitApproved } from "@/actions/engeneering-permitting";
import { installationEquipmentCompletedAction } from "@/actions/installation";
import { siteVisitScheduledAction } from "@/actions/site-assessment";
import { BooleanBox } from "@/components/common/boolean-box";
import React, { useState } from "react";

type Props = {
  projectId: string;
  onSubmit: () => void;
  onCancel: () => void;
    completionPercentage?:number
};

const InstallationEquipmentCompleted = ({ projectId, onSubmit, onCancel,completionPercentage }: Props) => {
  const [isComplete, setIsComplete] = useState<boolean | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // in SellerReviewForm
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    if (isComplete === false) {
      onCancel();
      setIsLoading(false);
      return;
    }else{
      
    try {
      const result = await installationEquipmentCompletedAction(projectId);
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
    <div>
      <BooleanBox
        onSubmit={handleSubmit}
        isComplete={isComplete}
        isLoading={isLoading}
        setIsComplete={setIsComplete}
        onCancel={onCancel}
      />
    </div>
  );
};

export default InstallationEquipmentCompleted;
