import React from "react";
import QuickQuoteForm from "../oppurtunity/quick-quote-form";

type Props = {
  onSubmit: () => void;
  onCancel: () => void;
  projectId: string;
  completionPercentage?:number
};

const AdjustmentCompleted = ({ onSubmit, onCancel, projectId,completionPercentage }: Props) => {
  return (
    <>
      <QuickQuoteForm
        projectId={projectId}
        onSubmit={onSubmit}
        onCancel={onCancel}
        isAdjustments={true}
        stage="quick-quoted"
      />
    </>
  );
};

export default AdjustmentCompleted;
