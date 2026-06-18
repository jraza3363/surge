"use client";

import { useState } from "react";
import {
  FileUploader,
  FileUploaderContent,
  FileUploaderItem,
  FileInput,
} from "@/components/ui/file-upload";
import { Paperclip } from "lucide-react";
import Image from "next/image";

const FileSvgDraw = () => {
  return (
    <>
      <Image
        width={200}
        height={200}
        src="/img/auth/upload-logo.png"
        alt="image"
        className="w-10"
      />
      <p className="mb-1 text-sm  text-primary">
        <span className="font-semibold">Click to upload</span>
        &nbsp; or drag and drop
      </p>
      <p className="text-xs  text-primary">SVG, PNG, JPG or GIF</p>
    </>
  );
};

const FileUploaderTest = () => {
  const [files, setFiles] = useState<File[] | null>(null);

  const dropZoneConfig = {
    maxFiles: 5,
    maxSize: 1024 * 1024 * 4,
    multiple: true,
  };

  return (
    <FileUploader
      value={files}
      onValueChange={setFiles}
      dropzoneOptions={dropZoneConfig}
      className="relative  rounded-lg p-2 w-full mx-auto"
    >
      <FileInput className="border-2 border-dashed border-gray-800  p-6 text-center rounded-2xl">
        <div className="flex items-center justify-center flex-col pt-3 pb-4 w-full ">
          <FileSvgDraw />
        </div>
      </FileInput>
      <FileUploaderContent>
        {files &&
          files.length > 0 &&
          files.map((file, i) => (
            <FileUploaderItem key={i} index={i} className="bg-background">
              <Paperclip className="h-4 w-4 flex-shrink-0 stroke-current" />
              <p className="text-ellipsis inline-block  overflow-hidden text-xs w-full">
                {file.name}
              </p>
            </FileUploaderItem>
          ))}
      </FileUploaderContent>
    </FileUploader>
  );
};

export default FileUploaderTest;
