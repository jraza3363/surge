import UploadBox from '@/components/common/upload-box';
import { FileData } from '@/interfaces/props';
import React, { useState } from 'react'
import { Button } from '@/components/ui/button';
import { uploadDocumentsPhotos, uploadProposalDocument } from '@/actions/upload-doc';
import toast from 'react-hot-toast';

type Props = {
    projectId: string;
    onSubmit: () => void;
    onCancel: () => void;
    completionPercentage?:number
}

const FinalProposalSigned = ({projectId,onSubmit,onCancel,completionPercentage}: Props) => {
    const [fileData, setFileData] = useState<FileData[] | []>([]);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async () => {
      try {
        setIsSubmitting(true);
        // 1) Upload selected proposal document(s) to DB under proposals
        if (fileData.length > 0) {
          const result = await uploadProposalDocument(fileData, projectId);
          if (!result?.success) {
            toast.error('Failed to upload document(s)');
            setIsSubmitting(false);
            return;
          }
        }

        // 2) Mark the task as completed (no webhook, direct server call)
        const res = await fetch(`/api/pipeline/${projectId}/tasks/final-proposal-signed`, { method: 'POST' });
        if (!res.ok) {
          toast.error('Failed to mark as signed');
          setIsSubmitting(false);
          return;
        }

        toast.success('Final Proposal marked as signed');
        onSubmit();
      } catch (error) {
        toast.error('Something went wrong');
      } finally {
        setIsSubmitting(false);
      }
    }

  return (
    <div>
      {" "}
      {/* File Upload */}
      <div className="space-y-1 border-b px-4">
        <label className="block text-sm font-medium text-white">Proposal</label>

        <UploadBox setFileData={setFileData} uploadType={`docs`} />
      </div>

      <div className="flex justify-end gap-2 mt-4 pr-4">
        <Button type="button" variant="cancel" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" variant="base" onClick={handleSubmit} disabled={fileData.length === 0 || isSubmitting}>
          Submit
        </Button>
      </div>
    </div>
  );
}

export default FinalProposalSigned 