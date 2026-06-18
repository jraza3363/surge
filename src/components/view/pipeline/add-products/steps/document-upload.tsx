"use client";

import UploadBox from "@/components/common/upload-box";
import { Button } from "@/components/ui/button";
import Title from "./title";
import { StepProps } from "@/types/pipeline/step-props";
import { useState } from "react";
import { LoaderCircle } from "lucide-react";
import { FileData } from "@/interfaces/props";
import { usePipelineStepsStore } from "@/hooks/usePipelineStepsStore";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import { uploadDocumentsPhotos } from "@/actions/upload-doc";
import useGetAllProducts from "@/hooks/useGetAllProducts";

export default function DocumentUpload() {
  const {
    formData,
    prevStep,
    updateFormData,
    closeModal,
    currentProductId,
    nextStep,
    setLoading,
  } = usePipelineStepsStore();
  const [fileData, setFileData] = useState<FileData[] | []>([]);
  const [isFormLoading, setIsFormLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsFormLoading(true);
    try {
      if (currentProductId) {
        // transform docs → utilityBills
        const updatedFileData = fileData.map((item) => {
          if (item.fileType === "docs") {
            return { ...item, fileType: "utilityBills" };
          }
          return item;
        });

        // console.log("updatedFileData", updatedFileData);
        const result = await uploadDocumentsPhotos(
          updatedFileData,
          currentProductId
        );
        console.log(result);
        if (!result?.success) {
          setIsFormLoading(false);
          toast.error("failed to upload photos & documents");
        } else {
          setIsFormLoading(false);
          nextStep();
        }
      } else {
        console.error("Error: currentProductId is null");
      }
    } catch (error) {
      console.error("Error submitting project details:", error);
    } finally {
      setIsFormLoading(false);
    }
  };

  const handleBackClick = (e: React.MouseEvent) => {
    e.preventDefault();
    prevStep();
  };

  console.log("fileData", fileData);

  return (
    <form onSubmit={handleSubmit}>
      <div className="space-y-6 py-4">
        <Title title="DOCUMENT UPLOAD" step="4/5" />

        <div className="space-y-2">
          <p>Utility Bills</p>
          <p className="text-gray-500">
            Ensure 12 months worth of usage is visible in your file prior to
            uploading
          </p>
          <UploadBox setFileData={setFileData} uploadType={`docs`} />
        </div>
        <div className="space-y-2">
          <p>Interval Data (CSV)</p>
          <p className="text-gray-500">
            Upload your interval data export (CSV format). Typically this is the
            15-minute usage report from the utility.
          </p>
          <UploadBox
            setFileData={setFileData}
            uploadType={`intervalData`}
            max={3}
          />
        </div>
        <div className="space-y-2">
          <p>Photos</p>
          <p className="text-gray-500">
            Please upload site photos, including a photo of the main panel
          </p>
          <UploadBox setFileData={setFileData} uploadType={`photos`} />
        </div>
      </div>
      <div className="flex justify-end gap-2">
        <Button
          onClick={handleBackClick}
          disabled={isFormLoading}
          type="button"
          variant={"transparent"}
        >
          BACK
        </Button>
        <Button type="submit" disabled={isFormLoading} variant={"base"}>
          {isFormLoading ? "Loading.." : "NEXT"}
        </Button>
      </div>
    </form>
  );
}