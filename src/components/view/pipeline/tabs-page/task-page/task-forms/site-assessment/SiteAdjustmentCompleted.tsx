import React from "react";
import QuickQuoteForm from "../oppurtunity/quick-quote-form";

type Props = {
  projectId: string;
  onSubmit: () => void;
  onCancel: () => void;
    completionPercentage?:number
};

const SiteAdjustmentCompleted = ({ projectId, onSubmit, onCancel,completionPercentage }: Props) => {
  return (
    <div>
      <QuickQuoteForm
        projectId={projectId}
        onSubmit={onSubmit}
        onCancel={onCancel}
        isAdjustments={true}
        stage={"site-assessment"}
      />
    </div>
  );
};

export default SiteAdjustmentCompleted;
