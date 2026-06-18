import { siteVisitCompletedAction } from "@/actions/site-assessment";
import { BooleanBox } from "@/components/common/boolean-box";
import { Button } from "@/components/ui/button";
import React, { useState } from "react";

type Props = {
  projectId: string;
  onSubmit: () => void;
  onCancel: () => void;
  completionPercentage?: number;
};

const SiteVisitCompleted = ({
  projectId,
  onSubmit,
  onCancel,
  completionPercentage,
}: Props) => {
  const [isAgree, setIsAgree] = useState<boolean | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [additionalInfo, setAdditionalInfo] = useState("");

  // in SellerReviewForm
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const result = await siteVisitCompletedAction(
        projectId,
        additionalInfo
      );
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
    <div>
      <form className="space-y-4 px-4" onSubmit={handleSubmit}>
    <label className="block text-sm font-medium text-white">Do we need any additional information to qualify?</label>

    <div className="flex gap-3 p-2">
      <div
        className={`rounded-md cursor-pointer transition-colors`}
        onClick={() => setIsAgree(true)}
      >
        <div className="flex items-center gap-2">
          <div
            className={`w-4 h-4 rounded-full border ${
              isAgree === true
                ? "border-primaryColor bg-primaryColor"
                : "border-gray-600"
            }`}
          />
          <span>Yes</span>
        </div>
      </div>
      <div
        className={`cursor-pointer transition-colors`}
        onClick={() => setIsAgree(false)}
      >
        <div className="flex items-center gap-2">
          <div
            className={`w-4 h-4 rounded-full border ${
              isAgree === false
                ? "border-primaryColor bg-primaryColor"
                : "border-gray-600"
            }`}
          />
          <span>No</span>
        </div>
      </div>
    </div>
    {isAgree && (
        <div className="mt-4">
          <label className="block text-sm font-medium text-gray-400 mb-1">Additional information needed:</label>
          <textarea
            className="w-full p-2 bg-neutral-950 rounded-md text-white"
            rows={4}
            value={additionalInfo}
            onChange={(e) => setAdditionalInfo(e.target.value)}
            placeholder="Describe what information is needed"
          />
        </div>
      )}
    <div className="flex justify-end gap-2 mt-4">
      <Button type="submit" variant="cancel">
        Cancel
      </Button>
      <Button
        type="submit"
        variant="base"
        disabled={isAgree === null || isLoading}
      >
        {isLoading ? "Submitting..." : "Submit"}
      </Button>
    </div>
  </form>
     {/* <BooleanBox
        title="Do we need any additional information to qualify?"
        onSubmit={handleSubmit}
        isComplete={isAgree}
        isLoading={isLoading}
        setIsComplete={setIsAgree}
        onCancel={onCancel}
      /> */}
    </div>
  );
};

export default SiteVisitCompleted;
