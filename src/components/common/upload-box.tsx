"use client";

import { useEffect, useState, useImperativeHandle, forwardRef } from "react";
import {
  FileUploader,
  FileUploaderContent,
  FileUploaderItem,
  FileInput,
} from "@/components/ui/file-upload";
import { Paperclip } from "lucide-react";
import Image from "next/image";
import { FileData } from "@/interfaces/props";
import { cn } from "@/lib/utils";

type ChildProps = {
  setFileData: React.Dispatch<React.SetStateAction<FileData[]>>;
  uploadType: "docs" | "photos" | "intervalData";
  max?: number;
  className?: string;
  uploadContentClassName?: string;
};

// Define the ref methods
export interface UploadBoxRef {
  clearFiles: () => void;
}

const fileTypes = {
  docs: {
    "application/pdf": [],
    "application/msword": [],
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
      [], // DOCX
    "application/vnd.ms-excel": [],
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [], // XLSX
    "application/vnd.ms-powerpoint": [],
    "application/vnd.openxmlformats-officedocument.presentationml.presentation":
      [], // PPTX
    "text/plain": [],
    "application/rtf": [],
    "application/vnd.oasis.opendocument.text": [], // ODT
    "text/csv": [], // CSV files
    "application/csv": [],
  },
  photos: {
    "image/jpeg": [],
    "image/png": [],
    "image/gif": [],
    "image/svg+xml": [],
  },
  intervalData: {
    "text/csv": [],
    "application/csv": [],
    "application/vnd.ms-excel": [],
  },
};

const FileSvgDraw = ({
  uploadType,
}: {
  uploadType: "docs" | "photos" | "intervalData";
}) => {
  const fileTypeText =
    uploadType === "docs"
      ? "PDF, DOCX, XLSX, CSV, PPTX, TXT, RTF, ODT"
      : uploadType === "photos"
      ? "SVG, PNG, JPG, GIF"
      : "CSV files (15-minute interval data)";

  return (
    <>
      <Image
        width={200}
        height={200}
        src="/img/auth/upload-logo.png"
        alt="image"
        className="w-10"
      />
      <p className="mb-1 text-sm text-primary">
        <span className="font-semibold text-primaryColor">Click to upload</span>
        &nbsp; or drag and drop
      </p>
      <p className="text-xs text-primary">{fileTypeText}</p>
    </>
  );
};

const UploadBox = forwardRef<UploadBoxRef, ChildProps>(
  ({ setFileData, uploadType, max = 5, className, uploadContentClassName }, ref) => {
    const [files, setFiles] = useState<File[]>([]);

    const dropZoneConfig = {
      maxFiles: max || 5,
      maxSize: 1024 * 1024 * 4,
      multiple: true,
      accept: fileTypes[uploadType],
    };

    useImperativeHandle(ref, () => ({
      clearFiles: () => {
        setFiles([]);
      },
    }));

    useEffect(() => {
      if (files.length > 0) {
        setFileData((prev) => {
          const updatedData = prev.filter((data) => data.fileType !== uploadType);
          return [
            ...updatedData,
            {
              fileType: uploadType,
              files: files.map((file) => ({ file, name: file.name })),
            },
          ];
        });
      }
    }, [files, setFileData, uploadType]);

    const handleValueChange = (value: File[] | null) => {
      setFiles(value ?? []);
    };

    return (
      <FileUploader
        value={files}
        onValueChange={handleValueChange}
        dropzoneOptions={dropZoneConfig}
        className={cn("relative rounded-lg p-2 w-full mx-auto", className)}
      >
        <FileInput className="border-2 border-dashed border-[##414141] hover:border-primaryColor p-6 text-center rounded-2xl">
          <div className="flex items-center justify-center flex-col pt-3 pb-4 w-full">
            <FileSvgDraw uploadType={uploadType} />
          </div>
        </FileInput>
        <FileUploaderContent className={cn("", uploadContentClassName)}>
          {files.length > 0 &&
            files.map((file, i) => (
              <FileUploaderItem key={i} index={i} className="bg-background">
                <Paperclip className="h-4 w-4 flex-shrink-0 stroke-current" />
                <p className="text-ellipsis inline-block overflow-hidden text-xs w-full">
                  {file.name}
                </p>
              </FileUploaderItem>
            ))}
        </FileUploaderContent>
      </FileUploader>
    );
  }
);

UploadBox.displayName = "UploadBox";

export default UploadBox;