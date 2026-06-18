"use client";
import type React from "react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

import UploadBox from "@/components/common/upload-box";
import { FileData } from "@/interfaces/props";
import { UploadAndSendPermitPackageAction } from "@/actions/engeneering-permitting";
import { Input } from "@/components/ui/input";
type TProposalData = {
  name: string;
  size: number;
  type: string;
  url: string;
};

type Props = {
  projectId: string;
  onSubmit: () => void;
  onCancel: () => void;
    completionPercentage?:number
}
function UploadPackage({
  projectId,onSubmit,onCancel,completionPercentage
}: Props) {
  const [fileData, setFileData] = useState<FileData[] | []>([]);
  const [utilityCompanyEmail, setUtilityCompanyEmail] = useState("");
  const [ahjEmail, setAhjEmail] = useState("");
  const [isSubmitted, setIsSubmitted] = useState<boolean | null>(null);
  const [isLoading, setIsLoading] = useState(false);


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); 
    setIsLoading(true);
    if(isSubmitted === false){
      onCancel();
      setIsLoading(false);
      return;
    }else{

    // console.log(fileData);
    const data = {
      utilityCompanyEmail,
      ahjEmail,
      isSubmitted,
    };
    await UploadAndSendPermitPackageAction(projectId, fileData, data);
    onSubmit();
    onCancel();
    setIsLoading(false);
  }

  };


  return (
    <form onSubmit={handleSubmit} className="space-y-4 ">
      <h1 className="text-xl text-white px-4 ">Send Permit package</h1>
      {/* File Upload */}
      <div className="space-y-1 border-b px-4">
        <label className="block text-sm font-medium text-white">Permit package file:</label>
          <UploadBox setFileData={setFileData} uploadType={`docs`} />
      </div>

      {/* System Size */}
      <div className="space-y-2 px-4 border-b pb-4">
        <label className="block text-sm font-medium text-white">
        Please enter the email address for the utility company 
        </label>
        <Input
          type="email"
          className="w-full py-1.5 text-sm px-4 bg-transparent border border-gray-800  text-white rounded-full"
          placeholder="Utility Company Email"
          value={utilityCompanyEmail}
          onChange={(e) => setUtilityCompanyEmail(e.target.value)}
        />
      </div>

      {/* Price per watt */}
      <div className="space-y-2 px-4 border-b pb-4">
        <label className="block text-sm font-medium text-white">
        Please enter the email address for the AHJ 
        </label>
        <div className="relative">
    
          <Input
            type="email"
            className="w-full py-1.5 px-4 text-sm bg-transparent border border-gray-800  text-white rounded-full"
            placeholder="AHJ Email"
            value={ahjEmail}
            onChange={(e) => setAhjEmail(e.target.value)}
          />
        </div>
      </div>

      {/* Surge markup */}
      <div className="space-y-2 px-4 border-b pb-4">
        <label className="block text-sm font-medium text-white">
        Are you sure you’re ready to submit?
        </label>
        <div className=" flex gap-5 p-2">
        <div
          className={` cursor-pointer transition-color`}
          onClick={() => setIsSubmitted(true)}
        >
          <div className="flex items-center gap-2">
            <div
              className={`w-4 h-4 rounded-full border ${
                isSubmitted === true
                  ? "border-primaryColor bg-[radial-gradient(circle_at_center,_#E3FF00,_#e1ff0084)]"
                  : "border-gray-600"
              }`}
            />
            <span>Yes</span>
          </div>
        </div>
        <div
          className={` cursor-pointer transition-colors`}
          onClick={() => setIsSubmitted(false)}
        >
          <div className="flex items-center gap-2">
            <div
              className={`w-4 h-4 rounded-full border ${
                isSubmitted === false
                  ? "border-primaryColor bg-[radial-gradient(circle_at_center,_#E3FF00,_#E3FF00)]"
                  : "border-gray-600"
              }`}
            />
            <span>No</span>
          </div>
        </div>
      </div>
      </div>



      <div className="flex justify-end gap-2 mt-4 pr-4">
        <Button type="button" variant="cancel" onClick={onCancel}>
          Cancel
        </Button>
        <Button
          type="submit"
          variant="base"
          disabled={
            isLoading ||!fileData.length || isSubmitted === null || !utilityCompanyEmail || !ahjEmail
          }
        >
          {isLoading ? "Submitting..." : "Next"}
        </Button>
      </div>
    </form>
  );
}


export default UploadPackage