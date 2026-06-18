"use client";

import { useState } from "react";
import Image from "next/image";
import { toast } from "sonner";
import { uploadProfilePhoto } from "@/actions/user";

interface ProfileHeaderProps {
  userData: {
    firstName?: string;
    lastName?: string;
    email?: string;
    photos?: {
      imageUrl?: string;
    };
  };
  cameraIcon?: any;
  editable?: boolean;
}

export default function ProfileHeader({
  userData,
  cameraIcon,
  editable = true,
}: ProfileHeaderProps) {
  const [profilePhotoUrl, setProfilePhotoUrl] = useState(
    userData?.photos?.imageUrl || "/demo-user.png"
  );
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith("image/")) {
      console.error("Please upload an image file");
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      console.error("Image size should be less than 5MB");
      return;
    }

    setIsUploadingPhoto(true);
    try {
      const result = await uploadProfilePhoto(file);

      if (result.success) {
        setProfilePhotoUrl(result.imageUrl!);
        console.log("Profile photo updated successfully!");
      } else {
        console.error(result.message || "Failed to upload photo");
      }
    } catch (error) {
      console.error("Error uploading photo:", error);
      toast.error("An error occurred while uploading photo");
    } finally {
      setIsUploadingPhoto(false);
    }
  };

  return (
    <div className="flex items-center gap-4 mb-12">
      <div className="relative">
        <div className="w-[220px] h-[220px] rounded-full overflow-hidden">
          <Image
            src={profilePhotoUrl}
            alt="Profile"
            width={220}
            height={220}
            className="object-cover"
          />
        </div>
        {editable && (
          <label
            htmlFor="profile-photo-upload"
            className={`absolute bottom-4 right-4 backdrop-blur-md w-9 h-9 rounded-full flex items-center justify-center transition-colors ${
              isUploadingPhoto ? "opacity-50 cursor-not-allowed" : "cursor-pointer"
            }`}
          >
            {cameraIcon ? (
              <Image src={cameraIcon} alt="Camera" width={70} height={70} />
            ) : (
              <div className="w-full h-full bg-primaryColor rounded-full flex items-center justify-center">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-5 h-5 text-primaryBlack"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                </svg>
              </div>
            )}
            <input
              id="profile-photo-upload"
              type="file"
              accept="image/*"
              onChange={handlePhotoUpload}
              disabled={isUploadingPhoto}
              className="hidden"
            />
          </label>
        )}
        {isUploadingPhoto && (
          <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center">
            <div className="w-8 h-8 border-4 border-primaryColor border-t-transparent rounded-full animate-spin"></div>
          </div>
        )}
      </div>
      <div>
        <h2 className="text-primaryColor text-xl font-medium">
          {userData?.firstName} {userData?.lastName}
        </h2>
        <p className="text-gray-400">{userData?.email}</p>
      </div>
    </div>
  );
}