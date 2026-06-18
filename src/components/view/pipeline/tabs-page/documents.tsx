"use client";

import { SetStateAction, useRef, useState } from "react";
import { Modal } from "@/components/ui/modal";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import UploadBox, { UploadBoxRef } from "@/components/common/upload-box";
import { FileData } from "@/interfaces/props";
import { Eye } from "lucide-react";
import {
  deleteDocumentPhoto,
  uploadDocumentsPhotos,
} from "@/actions/upload-doc";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

interface IDocumentsData {
  utilityBills: { url: string; size: number; type: string; name: string }[];
  financials: { url: string; size?: number; type?: string; name?: string }[];
  siteSurvey: { url: string; size?: number; type?: string; name?: string }[];
  contracts: { url: string; size?: number; type?: string; name?: string }[];
}
interface IDocumentSection {
  title: string;
  files: { url: string; size?: number; type?: string; name?: string }[];
  isOpen: boolean;
}

export default function Documents({
  utilityBills,
  intervalData,
  proposals,
  contracts,
  financials,
  siteSurvey,
  permitPackages,
  id,
}: {
  utilityBills: { url: string; size: number; type: string; name: string }[];
  intervalData: {
    url: string;
    size: number;
    type: string;
    name: string;
  }[];
  proposals: { url: string; size?: number; type?: string; name?: string }[];
  contracts: { url: string; size?: number; type?: string; name?: string }[];
  financials: { url: string; size?: number; type?: string; name?: string }[];
  siteSurvey: { url: string; size?: number; type?: string; name?: string }[];
  permitPackages: {
    url: string;
    size?: number;
    type?: string;
    name?: string;
  }[];
  id: string;
}) {
  const router = useRouter();
  const uploadBoxRef = useRef<UploadBoxRef>(null); // Create ref for UploadBox

  // Helper function to filter out incomplete documents (missing required fields)
  const filterValidDocuments = (docs: any[]) => {
    return docs?.filter(doc => doc?.url && doc?.name) ?? [];
  };

  const filteredUtilityBills = filterValidDocuments(utilityBills);
  const filteredIntervalData = filterValidDocuments(intervalData);
  const filteredProposals = filterValidDocuments(proposals);
  const filteredContracts = filterValidDocuments(contracts);
  const filteredFinancials = filterValidDocuments(financials);
  const filteredSiteSurvey = filterValidDocuments(siteSurvey);
  const filteredPermitPackages = filterValidDocuments(permitPackages);

  const [sections, setSections] = useState<IDocumentSection[]>([
    {
      title: "UTILITY BILLS",
      files: filteredUtilityBills,
      isOpen: filteredUtilityBills?.length > 0 ? true : false,
    },
    {
      title: "INTERVAL DATA",
      files: filteredIntervalData,
      isOpen: filteredIntervalData?.length > 0 ? true : false,
    },
    {
      title: "PROPOSALS",
      files: filteredProposals,
      isOpen: filteredProposals?.length > 0 ? true : false,
    },
    {
      title: "CONTRACTS",
      files: filteredContracts,
      isOpen: filteredContracts?.length > 0 ? true : false,
    },
    {
      title: "FINANCIALS",
      files: filteredFinancials,
      isOpen: filteredFinancials?.length > 0 ? true : false,
    },
    {
      title: "SITE SURVEY",
      files: filteredSiteSurvey,
      isOpen: filteredSiteSurvey?.length > 0 ? true : false,
    },
    {
      title: "PERMITS",
      files: filteredPermitPackages,
      isOpen: filteredPermitPackages?.length > 0 ? true : false,
    },
  ]);

  const [isDeleting, setIsDeleting] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<{
    url: string;
    size?: number;
    type?: string;
    name?: string;
  } | null>(null);
  const toggleSection = (index: number) => {
    setSections((prev) =>
      prev.map((section, i) =>
        i === index ? { ...section, isOpen: !section.isOpen } : section
      )
    );
  };
  const [fileData, setFileData] = useState<FileData[] | []>([]);
  const [isFormLoading, setIsFormLoading] = useState(false);
  const [docType, setDocType] = useState<string>("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsFormLoading(true);
    try {
      if (!docType) {
        setIsFormLoading(false);
        toast.error("Please select a document type before uploading");
        return;
      }
      if (id) {
        const mappedData = fileData.map((d) => ({ ...d, fileType: docType }));
        const result = await uploadDocumentsPhotos(mappedData, id);
        console.log(result);
        if (!result?.success) {
          toast.error("failed to upload photos & documents");
          setIsFormLoading(false);
        } else {
          window.location.reload();
          uploadBoxRef.current?.clearFiles();
          setIsFormLoading(false);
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

  const handleDelete = async (url: string) => {
    try {
      setIsDeleting(true);
      const result = await deleteDocumentPhoto(id, url);
      if (result.success) {
        setSections((prev) =>
          prev.map((section) => ({
            ...section,
            files: section.files.filter((f) => f.url !== url),
          }))
        );
        router.refresh();

        setIsDeleting(false);
      } else {
        setIsDeleting(false);
      }
    } catch (err) {
      console.error("Delete error:", err);
      toast.error("Something went wrong");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="flex md:flex-row flex-col-reverse gap-6">
      {/* Left Side - Document Sections */}
      <div className="flex-1 space-y-3">
        {sections.map((section, index) => (
          <div key={index} className="bg-[#1A1A1A] rounded-2xl overflow-hidden">
            {/* Section Header */}
            <div className="px-6 py-4">
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-medium text-white">
                  {section.title}
                </span>
                <button
                  onClick={() => toggleSection(index)}
                  className="w-8 h-8 rounded-full bg-[#262626] flex items-center justify-center hover:bg-neutral-700 relative group"
                >
                  <div className="absolute inset-0 rounded-full bg-primaryColor opacity-0 group-hover:opacity-10 transition-opacity"></div>
                  <svg
                    className={`w-5 h-5 text-primaryColor transition-transform ${
                      section.isOpen ? "rotate-180" : ""
                    }`}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </button>
              </div>
              <span className="text-xs text-neutral-500">
                {section.files.length} files
              </span>
            </div>

            {/* Section Content */}
            {section.isOpen && section.files.length > 0 && (
              <div className="border-t border-neutral-800 relative">
                {isDeleting && (
                  <div className="absolute inset-0 bg-red-800 flex items-center justify-center z-10 animate-pulse text-xl">
                    Deleting Document
                  </div>
                )}
                {section.files.map((file, fileIndex) => (
                  <div
                    key={fileIndex}
                    className="px-6 py-4 flex items-center justify-between hover:bg-neutral-800/50"
                  >
                    <div className="flex items-center gap-3">
                      {/* File Icon */}
                      <div className="w-8 h-8">
                        {file.type === "application/msword" ||
                        file.type === "application/docx" ? (
                          <div className="bg-gradient-to-br from-blue-500 to-blue-600 w-9 h-8 rounded flex items-center justify-center text-white text-[0.7rem] font-medium shadow-lg shadow-blue-500/20">
                            {file.type?.split("/")[1]}
                          </div>
                        ) : (
                          <>
                            {file.type === "application/excel" ||
                            file.type === "application/sheet" ? (
                              <>
                                <div className="bg-gradient-to-br from-green-500 to-green-600 w-9 h-8 px-1 rounded flex items-center justify-center text-white text-xs font-medium shadow-lg shadow-green-500/20">
                                  {file.type?.split("/")[1]}
                                </div>
                              </>
                            ) : (
                              <>
                                <div className="bg-gradient-to-br from-red-500 to-red-600 w-9 px-1 h-8 rounded flex items-center justify-center text-white text-xs font-medium shadow-lg shadow-red-500/20">
                                  {file.type?.split("/")[1]}
                                </div>
                              </>
                            )}
                          </>
                        )}
                      </div>
                      {/* File Details */}
                      <div>
                        <p className="text-sm text-white">{file.name}</p>
                        <p className="text-xs text-neutral-500">
                          Size: {file.size} kb
                        </p>
                      </div>
                    </div>
                    {/* Action Buttons */}
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          setSelectedFile(file);
                          setIsModalOpen(true);
                        }}
                        className="w-8 h-8 rounded-full bg-[#262626] flex items-center justify-center relative group"
                      >
                        <div className="absolute inset-0 rounded-full bg-primaryColor opacity-0 group-hover:opacity-10 transition-opacity"></div>
                        <Eye className="w-4 h-4 text-primaryColor" />
                      </button>
                      <button
                        className="w-8 h-8 rounded-full bg-[#262626] flex items-center justify-center relative group"
                        onClick={() => handleDelete(file.url)}
                      >
                        <div className="absolute inset-0 rounded-full bg-red-500 opacity-0 group-hover:opacity-10 transition-opacity"></div>
                        <svg
                          className="w-4 h-4 text-red-500"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                          />
                        </svg>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
      <div className="md:w-80 w-full space-y-3">
        <div className="relative w-80">
          {isFormLoading && (
            <div className="absolute top-0 z-10 left-0 h-full w-full animate-pulse rounded-xl bg-black/40 cursor-wait" />
          )}
          <UploadBox
            ref={uploadBoxRef}
            setFileData={setFileData}
            uploadType={`docs`}
            className="md:w-80 w-full"
            uploadContentClassName="md:w-72 w-full"
          />
        </div>

        <div>
          <label className="text-xs text-neutral-400">Document Type</label>
          <Select value={docType} onValueChange={setDocType}>
            <SelectTrigger className="h-10 mt-1">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="utilityBills">Utility Bill</SelectItem>
              <SelectItem value="intervalData">Interval Data CSV</SelectItem>
              <SelectItem value="proposals">Proposal</SelectItem>
              <SelectItem value="contracts">Contract</SelectItem>
              <SelectItem value="financials">Financial</SelectItem>
              <SelectItem value="siteSurvey">Site Survey</SelectItem>
              <SelectItem value="permits">Permit</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Button
          variant={"green"}
          onClick={handleSubmit}
          disabled={isFormLoading}
          className="w-full h-12"
        >
          {isFormLoading ? "Loading.." : "UPLOAD DOCUMENTS"}
        </Button>
      </div>
      {isModalOpen && selectedFile && (
        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title={selectedFile.name || "Document"}
          className="h-3/4 sm:max-w-lg lg:max-w-4xl rounded-lg"
        >
          {selectedFile.type?.startsWith("image/") ? (
            <div className="relative w-full h-full">
              <Image
                fill
                src={selectedFile.url}
                alt={selectedFile.name || "Document"}
              />
            </div>
          ) : (
            <iframe src={selectedFile.url} className="w-full h-full rounded-lg" />
          )}
        </Modal>
      )}
    </div>
  );
}
