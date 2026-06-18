"use client";

import type React from "react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { sellerReview } from "@/actions/quick-quoted";
import { BooleanBox } from "@/components/common/boolean-box";

interface SellerReviewFormProps {
  projectId: string;
  onSubmit: () => void;
  onCancel: () => void;
  completionPercentage?:number
}

export default function SellerReviewForm({
  projectId,
  onSubmit,
  onCancel,
  completionPercentage
}: SellerReviewFormProps) {
  const [isComplete, setIsComplete] = useState<boolean | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // in SellerReviewForm
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    if (isComplete === false){
      onCancel(); 
      return;
    };

    try {
      const result = await sellerReview(projectId);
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
  };

  return (
        <BooleanBox
          title="Have you reviewed and accepted the Quick Quote?"
          onSubmit={handleSubmit}
          isComplete={isComplete}
          isLoading={isLoading}
          setIsComplete={setIsComplete}
          onCancel={onCancel}
        />
  );
}
