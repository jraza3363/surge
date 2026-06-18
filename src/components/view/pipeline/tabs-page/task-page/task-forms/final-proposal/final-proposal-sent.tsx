import { finalProposalSentAction } from "@/actions/finalProposal";
import { BooleanBox } from "@/components/common/boolean-box";
import type React from "react";
import { useState } from "react";

type Props = {
  projectId: string;
  onSubmit: () => void;
  onCancel: () => void;
  completionPercentage?:number
};

const FinalProposalSent = ({ projectId, onSubmit, onCancel,completionPercentage }: Props) => {
  const [isComplete, setIsComplete] = useState<boolean | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // in SellerReviewForm
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isComplete === false) {
      onCancel();
      setIsLoading(false);
    }else{
    setIsLoading(true);

    try {
      const result = await finalProposalSentAction(
        projectId,
        isComplete!,
        "final-proposal"
      );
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
    <BooleanBox
      onSubmit={handleSubmit}
      isComplete={isComplete}
      isLoading={isLoading}
      setIsComplete={setIsComplete}
      onCancel={onCancel}
    />
  );
};

export default FinalProposalSent;
