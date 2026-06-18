import { useState } from "react";
import { Button } from "@/components/ui/button";

interface FinalProposalSentFormProps {
  projectId: string;
  onSubmit: () => void;
  onCancel: () => void;
}

export default function FinalProposalSentForm({ projectId, onSubmit, onCancel }: FinalProposalSentFormProps) {
  const [isLoading, setIsLoading] = useState(false);

  const handleConfirm = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`/api/pipeline/${projectId}/tasks/final-proposal-sent`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed: true })
      });
      if (!response.ok) throw new Error("Failed to mark final proposal as sent");
      onSubmit();
    } catch (error) {
      // Optionally show a toast
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="text-center py-8">
      <p className="text-gray-200 mb-4">
        Are you sure you want to mark the Final Proposal as sent?
      </p>
      <Button
        variant="base"
        onClick={handleConfirm}
        disabled={isLoading}
        className="mt-4"
      >
        {isLoading ? "Submitting..." : "Yes"}
      </Button>
      <Button variant="cancel" onClick={onCancel} className="mt-2 ml-2" disabled={isLoading}>
        No
      </Button>
    </div>
  );
} 