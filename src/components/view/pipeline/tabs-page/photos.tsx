"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { FileData } from "@/interfaces/props";
import { uploadDocumentsPhotos } from "@/actions/upload-doc";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import UploadBox, { UploadBoxRef } from "@/components/common/upload-box";
import { Button } from "@/components/ui/button";

interface Iphotos {
  url: string;
  size?: number;
  type?: string;
  name?: string;
}

export default function Photos({
  photosData,
  id,
}: {
  photosData: Iphotos[];
  id: string;
}) {
  const uploadBoxRef = useRef<UploadBoxRef>(null); 
  const [selectedImage, setSelectedImage] = useState(0);

  const [fileData, setFileData] = useState<FileData[] | []>([]);
  const [isFormLoading, setIsFormLoading] = useState(false);

  const images = photosData
    ? photosData
    : [
        // First set
        {
          url: "https://images.unsplash.com/photo-1605146769289-440113cc3d00?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
          name: "Modern House 1",
        },
        {
          url: "https://images.unsplash.com/photo-1448630360428-65456885c650?q=80&w=2067&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
          name: "Modern House 2",
        },
        {
          url: "https://images.unsplash.com/photo-1505843513577-22bb7d21e455?q=80&w=1932&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
          name: "Modern House 3",
        },
        // Second set
        {
          url: "https://images.unsplash.com/photo-1605146769289-440113cc3d00?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
          name: "Modern House 1",
        },
        {
          url: "https://images.unsplash.com/photo-1448630360428-65456885c650?q=80&w=2067&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
          name: "Modern House 2",
        },
        {
          url: "https://images.unsplash.com/photo-1505843513577-22bb7d21e455?q=80&w=1932&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
          name: "Modern House 3",
        },
        // Third set
        {
          url: "https://images.unsplash.com/photo-1605146769289-440113cc3d00?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
          name: "Modern House 1",
        },
        {
          url: "https://images.unsplash.com/photo-1448630360428-65456885c650?q=80&w=2067&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
          name: "Modern House 2",
        },
        {
          url: "https://images.unsplash.com/photo-1505843513577-22bb7d21e455?q=80&w=1932&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
          name: "Modern House 3",
        },
      ];

  const handlePrevious = () => {
    setSelectedImage((prev) => (prev > 0 ? prev - 1 : images.length - 1));
  };

  const handleNext = () => {
    setSelectedImage((prev) => (prev < images.length - 1 ? prev + 1 : 0));
  };

  const handleThumbnailClick = (index: number) => {
    setSelectedImage(index);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsFormLoading(true);
    try {
      if (id) {
        const result = await uploadDocumentsPhotos(fileData, id);
        if (!result?.success) {
          setIsFormLoading(false);
          toast.error("failed to upload photos & documents");
          uploadBoxRef.current?.clearFiles();
        } else {
          window.location.reload();
          setIsFormLoading(false);
          uploadBoxRef.current?.clearFiles();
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

  return (
    <section className="flex md:flex-row flex-col-reverse gap-4 w-full shadow-xl">
      <div className="flex-1 w-full bg-[#101010] border rounded-2xl p-6">
        {/* Thumbnails at top */}
        <div className="grid grid-cols-9 gap-3 p-3  rounded-2xl bg-neutral-900 border">
          {images.map((image, index) => (
            <button
              key={index}
              onClick={() => handleThumbnailClick(index)}
              className={`relative aspect-[4/3] w-full rounded-xl overflow-hidden transition-all duration-200 ${
                index === selectedImage
                  ? "ring-2 ring-[#E3FF00] scale-105"
                  : "hover:opacity-80 hover:scale-105"
              }`}
            >
              <Image
                src={image.url}
                alt={image?.name || "img"}
                fill
                className="object-cover"
              />
            </button>
          ))}
        </div>

        {/* Main Image Container */}
        <div className="space-y-6 pt-4">
          {/* Main Image */}
          <div className="relative aspect-[16/9] w-full rounded-xl overflow-hidden bg-neutral-800">
            <div className="absolute inset-0">
              <Image
                src={images[selectedImage].url}
                alt={images[selectedImage]?.name || "img"}
                fill
                className="object-contain"
                priority
              />
            </div>
          </div>

          {/* Navigation Buttons Below */}
          <div className="flex justify-center items-center gap-6">
            <button
              onClick={handlePrevious}
              className="w-14 h-14 rounded-full bg-neutral-800 hover:bg-neutral-700 flex items-center justify-center text-white border border-neutral-700 transition-all duration-200 hover:scale-105"
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path
                  d="M15 19L8 12L15 5"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>

            {/* Image Counter */}
            <div className="flex gap-2">
              {images.map((_, index) => (
                <button
                  key={index}
                  onClick={() => handleThumbnailClick(index)}
                  className={`w-2.5 h-2.5 rounded-full transition-all duration-200 ${
                    index === selectedImage
                      ? "bg-primaryColor scale-125"
                      : "bg-neutral-700 hover:bg-neutral-600"
                  }`}
                />
              ))}
            </div>

            <button
              onClick={handleNext}
              className="w-14 h-14 rounded-full bg-neutral-800 hover:bg-neutral-700 flex items-center justify-center text-white border border-neutral-700 transition-all duration-200 hover:scale-105"
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path
                  d="M9 5L16 12L9 19"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>
      <div className="md:w-80 w-full space-y-3">
        <div className="relative">
          {isFormLoading && (
            <div className="absolute top-0 z-10 left-0 h-full w-full animate-pulse rounded-xl bg-black/40 cursor-wait" />
          )}
          <UploadBox ref={uploadBoxRef} setFileData={setFileData} uploadType={`photos`} />
        </div>

        <Button
          variant={"green"}
          onClick={handleSubmit}
          disabled={isFormLoading}
          className="w-full h-12"
        >
          {isFormLoading ? "Loading.." : "UPLOAD PHOTOS"}
        </Button>
      </div>
    </section>
  );
}
