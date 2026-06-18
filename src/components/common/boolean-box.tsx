import { Button } from "@/components/ui/button";
import type React from "react";

import { Textarea } from "@/components/ui/textarea";

type Props = {
  title?: string;
  isComplete: boolean | null;
  isLoading?: boolean;
  setIsComplete: React.Dispatch<React.SetStateAction<boolean | null>>;
  onCancel: () => void;
  showAdditionalInfo?: boolean;
  additionalInfo?: string;
  setAdditionalInfo?: React.Dispatch<React.SetStateAction<string>>;
  additionalInfoLabel?: string;
  additionalInfoPlaceholder?: string;
  additionalInfoRequired?: boolean;
} & React.ComponentProps<"form">;

export const BooleanBox = ({
  title,
  isComplete = false,
  isLoading = false,
  setIsComplete = () => {},
  onCancel = () => {},
  showAdditionalInfo = false,
  additionalInfo = "",
  setAdditionalInfo = () => {},
  additionalInfoLabel = "",
  additionalInfoPlaceholder = "",
  additionalInfoRequired = false,
  ...props
}: Props) => {
  return (
    <form className="space-y-4 px-4" {...props}>
      {title && (
        <label className="block text-sm text-primaryLight">{title}</label>
      )}

      <div className="gap-5 flex p-2">
        <div
          className={`rounded-md cursor-pointer transition-colors`}
          onClick={() => setIsComplete(true)}
        >
          <div className="flex items-center gap-2">
            <div
              className={`w-4 h-4 rounded-full border ${
                isComplete === true
                  ? "border-primaryColor bg-primaryColor"
                  : "border-gray-600"
              }`}
            />
            <span className="uppercase">Yes</span>
          </div>
        </div>
        <div
          className={`rounded-md cursor-pointer transition-colors`}
          onClick={() => setIsComplete(false)}
        >
          <div className="flex items-center gap-2">
            <div
              className={`w-4 h-4 rounded-full border ${
                isComplete === false
                  ? "border-primaryColor bg-primaryColor"
                  : "border-gray-600"
              }`}
            />
            <span className="uppercase">No</span>
          </div>
        </div>
      </div>

      {showAdditionalInfo && (
        <div className="mt-4">
          <label className="block text-sm font-medium text-gray-400 mb-1">
            {additionalInfoLabel}
          </label>
          <Textarea
            className="w-full p-2 bg-neutral-950 rounded-md text-white"
            rows={4}
            value={additionalInfo}
            onChange={(e) => setAdditionalInfo(e.target.value)}
            placeholder={additionalInfoPlaceholder}
            required={additionalInfoRequired}
          />
        </div>
      )}

      <div className="flex justify-end gap-2 mt-4">
        <Button type="button" variant="cancel" onClick={onCancel}>
          Cancel
        </Button>
        <Button
          type="submit"
          variant="base"
          disabled={
            isComplete === null ||
            (isComplete && additionalInfoRequired && !additionalInfo) ||
            isLoading
          }
        >
          {isLoading ? "Submitting..." : "Submit"}
        </Button>
      </div>
    </form>
  );
};
