import { finalContractSentAction } from '@/actions/final-contract';
import { Button } from '@/components/ui/button';
import React, { useState } from 'react'

type Props = {
    projectId: string;
    onSubmit: () => void;
    onCancel: () => void;
    completionPercentage?:number
}

const FinalContractSent = ({projectId,onSubmit,onCancel,completionPercentage}: Props) => {

    const [isLoading, setIsLoading] = useState(false);
  
    const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      setIsLoading(true);
      await finalContractSentAction(projectId);
      onSubmit();
      onCancel(); // close the modal
      setIsLoading(false);
    };
  return (
    <div> <form onSubmit={handleSubmit} className="space-y-4 px-4">
    <h1>Send construction agreement.</h1>

    <div className="flex justify-end gap-2 mt-4">
      <Button type="button" variant="cancel" onClick={onCancel}>
        Cancel
      </Button>
      <Button
        type="submit"
        variant="base"
        disabled={isLoading}
        className={isLoading ? "cursor-not-allowed" : ""}
      >
        {isLoading ? "Loading..." : "Send"}
      </Button>
    </div>
  </form></div>
  )
}

export default FinalContractSent