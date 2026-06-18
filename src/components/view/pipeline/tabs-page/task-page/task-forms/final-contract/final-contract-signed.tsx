import React, { useState } from 'react'
import UploadBox from '@/components/common/upload-box';
import { FileData } from '@/interfaces/props';
import { Button } from '@/components/ui/button';
import { uploadContractDocument } from '@/actions/upload-doc';
import toast from 'react-hot-toast';

type Props = {
    projectId: string;
    onSubmit: () => void;
    onCancel: () => void;
    completionPercentage?:number;
    isCompleted?: boolean;
}

const FinalContractSigned = ({projectId,onSubmit,onCancel,completionPercentage,isCompleted = false}: Props) => {
  const [isComplete, setIsComplete] = useState<boolean | null>(null);
  const [fileData, setFileData] = useState<FileData[] | []>([]);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isComplete === false) {
      onCancel(); // If 'No' is selected, just close the modal
      return;
    }

    setIsLoading(true);
    try {
      // Upload document if provided
      if (fileData.length > 0) {
        const result = await uploadContractDocument(fileData, projectId);
        if (!result?.success) {
          toast.error('Failed to upload document(s)');
          setIsLoading(false);
          return;
        }
      }

      // Mark final contract as signed
      const res = await fetch(`/api/pipeline/${projectId}/tasks/final-contract-signed`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed: isComplete })
      });

      if (!res.ok) {
        throw new Error('Failed to mark final contract as signed');
      }
      
      toast.success('Final Contract marked as signed');
      onSubmit(); // Trigger refetch and close modal
    } catch (error) {
      console.error("Error marking final contract signed:", error);
      toast.error('Failed to mark final contract as signed');
    } finally {
      setIsLoading(false);
    }
  };

  // View-only mode for completed tasks
  if (isCompleted) {
    return (
      <div className="space-y-4 px-4">
        <div className="bg-green-900/20 border border-green-500/30 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-4 h-4 rounded-full bg-green-500 flex items-center justify-center">
              <div className="w-2 h-2 bg-white rounded-full"></div>
            </div>
            <span className="text-green-400 font-medium">Task Completed</span>
          </div>
          <p className="text-sm text-gray-300">
            The final contract has been signed by all partners and the 10% payment invoice has been sent.
          </p>
        </div>
        
        <div className="space-y-2">
          <label className="block text-sm font-medium text-white">Status</label>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full border border-green-500 bg-green-500 flex items-center justify-center">
              <div className="w-2 h-2 bg-white rounded-full"></div>
            </div>
            <span className="text-green-400 uppercase">Yes - Contract Signed</span>
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-white">Document Status</label>
          <p className="text-sm text-gray-300">Signed contract document has been uploaded and stored.</p>
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-white">Payment Status</label>
          <p className="text-sm text-gray-300">10% payment invoice has been generated and sent to client.</p>
        </div>

        <div className="flex justify-end gap-2 mt-6">
          <Button type="button" variant="cancel" onClick={onCancel}>
            Close
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 px-4">
      {/* Question */}
      <label className="block text-sm text-primaryLight">
        Is the final contract signed by all partners?
      </label>

      {/* Yes/No Options */}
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
      
      {/* Document Upload - only show if Yes is selected */}
      {isComplete === true && (
        <div className="space-y-1 border-t pt-4">
          <label className="block text-sm font-medium text-white">Signed Final Contract Document</label>
          <UploadBox setFileData={setFileData} uploadType={`docs`} />
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex justify-end gap-2 mt-4">
        <Button type="button" variant="cancel" onClick={onCancel}>
          Cancel
        </Button>
        <Button 
          type="submit" 
          variant="base" 
          onClick={handleSubmit} 
          disabled={isComplete === null || (isComplete === true && fileData.length === 0) || isLoading}
        >
          {isLoading ? "Submitting..." : "Submit"}
        </Button>
      </div>
    </div>
  )
}

export default FinalContractSigned