"use client";

import type React from "react";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { preliminaryDesignTask } from "@/actions/opportunity";
import { BooleanBox } from "@/components/common/boolean-box";

interface PreliminaryDesignFormProps {
  projectId: string;
  onSubmit: () => void;
  onCancel: () => void;
  completionPercentage?: number;
}

export default function PreliminaryDesignForm({
  projectId,
  onSubmit,
  onCancel,
  completionPercentage,
}: PreliminaryDesignFormProps) {
  const [isComplete, setIsComplete] = useState<boolean | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    if (isComplete !== null) {
      if (isComplete) {
        await preliminaryDesignTask(projectId, isComplete);
      }
      onSubmit();
    }
    setIsLoading(false);
  };

  return (
    <BooleanBox
      title="Please confirm - is this design complete?"
      onSubmit={handleSubmit}
      isComplete={isComplete}
      isLoading={isLoading}
      setIsComplete={setIsComplete}
      onCancel={onCancel}
    />
  );
}
