"use client";

import { useState } from "react";
import { User, MapPin, Pencil, X, Save } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner"; // or your toast library
import { updateUserData } from "@/actions/user";
import { Label } from "recharts";
import { cn } from "@/lib/utils";

export default function DetailsTab({ userData }: { userData: any }) {
  console.log("userData", userData);

  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const [profilePhotoUrl, setProfilePhotoUrl] = useState(
    userData?.data?.photos?.imageUrl || ""
  );
  const [formData, setFormData] = useState({
    firstName: userData?.data?.firstName || "",
    lastName: userData?.data?.lastName || "",
    email: userData?.data?.email || "",
    phone: userData?.data?.phone || "",
    linkedinURL: userData?.data?.linkedinURL || "",
    companyName: userData?.data?.companyName || "",
    address: userData?.data?.companyAddress || "",
    city: userData?.data?.city || "",
    yearsExperience: userData?.data?.yearsExperience || "",
    userType: userData?.data?.userType || "",
    bookingLink: {
      calendlyLink: userData?.data?.bookingLink?.calendlyLink || "",
      // acuityLink: userData?.data?.bookingLink?.acuityLink || "",
      // calComLink: userData?.data?.bookingLink?.calComLink || "",
      // highLevelLink: userData?.data?.bookingLink?.highLevelLink || "",
      // roamLink: userData?.data?.bookingLink?.roamLink || "",
    },
    biography: userData?.data?.biography || "",
  });

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSelectChange = (value: string) => {
    setFormData((prev) => ({
      ...prev,
      userType: value,
    }));
  };

  const handleCancel = () => {
    // Reset form data to original userData
    setFormData({
      firstName: userData?.data?.firstName || "",
      lastName: userData?.data?.lastName || "",
      email: userData?.data?.email || "",
      phone: userData?.data?.phone || "",
      linkedinURL: userData?.data?.linkedinURL || "",
      companyName: userData?.data?.companyName || "",
      address: userData?.data?.companyAddress || "",
      city: userData?.data?.city || "",
      yearsExperience: userData?.data?.yearsExperience || "",
      userType: userData?.data?.userType || "",
      bookingLink: {
        calendlyLink: userData?.data?.bookingLink?.calendlyLink || "",
        // acuityLink: userData?.data?.bookingLink?.acuityLink || "",
        // calComLink: userData?.data?.bookingLink?.calComLink || "",
        // highLevelLink: userData?.data?.bookingLink?.highLevelLink || "",
        // roamLink: userData?.data?.bookingLink?.roamLink || "",
      },
      biography: userData?.data?.biography || "",
    });
    setIsEditing(false);
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const result = await updateUserData(formData);

      if (result.success) {
        setIsEditing(false);
      } else {
        console.error(result.message || "Failed to update profile");
      }
    } catch (error) {
      console.error("Error updating profile:", error);
    } finally {
      setIsSaving(false);
    }
  };

  console.log("formDatta", formData.bookingLink);

  return (
    <div className="space-y-8">
      {/* Personal Information Card */}
      <div className="bg-[#121212] rounded-2xl p-8">
        <div className="flex items-center mb-8">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-primaryColor rounded-full flex items-center justify-center">
              <User className="w-4 h-4 text-primaryBlack" />
            </div>
            <h2 className="text-[32px]">PERSONAL INFO</h2>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6">
          {/* First Name */}
          <div className="space-y-2">
            <label className="block text-xs text-zinc-400 font-medium">
              First Name
            </label>
            <Input
              type="text"
              name="firstName"
              value={formData.firstName}
              onChange={handleInputChange}
              readOnly={!isEditing}
              className={cn(
                "w-full bg-[#1A1A1A] border border-[#262626] rounded-full px-4 2xl:h-12 h-10 text-white focus:outline-none focus:border-[#E3FF00]",
                {
                  "cursor-not-allowed opacity-65": !isEditing,
                }
              )}
            />
          </div>

          {/* Last Name */}
          <div className="space-y-2">
            <label className="block text-xs text-zinc-400 font-medium">
              Last Name
            </label>
            <Input
              type="text"
              name="lastName"
              value={formData.lastName}
              onChange={handleInputChange}
              readOnly={!isEditing}
              className={cn(
                "w-full bg-[#1A1A1A] border border-[#262626] rounded-full px-4 2xl:h-12 h-10 text-white focus:outline-none focus:border-[#E3FF00]",
                {
                  "cursor-not-allowed opacity-65": !isEditing,
                }
              )}
            />
          </div>

          {/* Email */}
          <div className="space-y-2">
            <label className="block text-xs text-zinc-400 font-medium">
              Email
            </label>
            <Input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              readOnly={!isEditing}
              className={cn(
                "w-full bg-[#1A1A1A] border border-[#262626] rounded-full px-4 2xl:h-12 h-10 text-white focus:outline-none focus:border-[#E3FF00]",
                {
                  "cursor-not-allowed opacity-65": !isEditing,
                }
              )}
            />
          </div>

          {/* Phone */}
          <div className="space-y-2">
            <label className="block text-xs text-zinc-400 font-medium">
              Phone
            </label>
            <Input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleInputChange}
              placeholder="+1 (XXX) XXX-XXXX"
              readOnly={!isEditing}
              className={cn(
                "w-full bg-[#1A1A1A] border border-[#262626] rounded-full px-4 2xl:h-12 h-10 text-white focus:outline-none focus:border-[#E3FF00]",
                {
                  "cursor-not-allowed opacity-65": !isEditing,
                }
              )}
            />
          </div>

          {/* Website URL */}
          <div className="space-y-2">
            <label className="block text-xs text-zinc-400 font-medium">
              LinkedIn URL
            </label>
            <Input
              type="url"
              name="websiteUrl"
              value={formData.linkedinURL}
              onChange={handleInputChange}
              readOnly={!isEditing}
              className={cn(
                "w-full bg-[#1A1A1A] border border-[#262626] rounded-full px-4 2xl:h-12 h-10 text-white focus:outline-none focus:border-[#E3FF00]",
                {
                  "cursor-not-allowed opacity-65": !isEditing,
                }
              )}
            />
          </div>

          {/* Company Name */}
          <div className="space-y-2">
            <label className="block text-xs text-zinc-400 font-medium">
              Company Name
            </label>
            <Input
              type="text"
              name="companyName"
              value={formData.companyName}
              onChange={handleInputChange}
              readOnly={!isEditing}
              className={cn(
                "w-full bg-[#1A1A1A] border border-[#262626] rounded-full px-4 2xl:h-12 h-10 text-white focus:outline-none focus:border-[#E3FF00]",
                {
                  "cursor-not-allowed opacity-65": !isEditing,
                }
              )}
            />
          </div>

          {/* Address */}
          <div className="space-y-2">
            <label className="block text-xs text-zinc-400 font-medium">
              Address
            </label>
            <div className="relative">
              <MapPin className="absolute left-4 2xl:top-3.5 top-2.5 h-5 w-5 text-zinc-400" />
              <Input
                type="text"
                name="address"
                value={formData.address}
                onChange={handleInputChange}
                readOnly={!isEditing}
                className={cn(
                  "w-full bg-[#1A1A1A] border border-[#262626] rounded-full pl-10 pr-4 2xl:h-12 h-10 text-white focus:outline-none focus:border-[#E3FF00]",
                  {
                    "cursor-not-allowed opacity-65": !isEditing,
                  }
                )}
              />
            </div>
          </div>

          {/* City */}
          <div className="space-y-2">
            <label className="block text-xs text-zinc-400 font-medium">
              City
            </label>
            <Input
              type="text"
              name="city"
              value={formData.city}
              onChange={handleInputChange}
              readOnly={!isEditing}
              className={cn(
                "w-full bg-[#1A1A1A] border border-[#262626] rounded-full px-4 2xl:h-12 h-10 text-white focus:outline-none focus:border-[#E3FF00]",
                {
                  "cursor-not-allowed opacity-55": !isEditing,
                }
              )}
            />
          </div>

          {/* Years Experience */}
          <div className="space-y-2">
            <label className="block text-xs text-zinc-400 font-medium">
              Years Experience
            </label>
            <Select
              defaultValue={formData.yearsExperience}
              name="yearsExperience"
              onValueChange={(value) =>
                setFormData((prev) => ({ ...prev, yearsExperience: value }))
              }
              disabled={!isEditing}
            >
              <SelectTrigger className="bg-[#1A1A1A] rounded-full border border-[#2A2A2B] px-3 2xl:h-12 h-10 text-white ">
                <SelectValue placeholder="Select an option" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="0-1">0-1 years</SelectItem>
                <SelectItem value="1-3">1-3 years</SelectItem>
                <SelectItem value="3-5">3-5 years</SelectItem>
                <SelectItem value="5+">5+ years</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* User Type */}
          <div className="space-y-2">
            <label className="block text-xs text-zinc-400 font-medium">
              User Type
            </label>

            <Input
              type="text"
              name="userType"
              value={formData.userType}
              onChange={handleInputChange}
              placeholder="User Type"
              readOnly={true}
              className={cn(
                "w-full bg-[#1A1A1A] border border-[#262626] rounded-full px-4 2xl:h-12 h-10 text-white focus:outline-none focus:border-[#E3FF00] cursor-not-allowed opacity-55"
              )}
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs text-zinc-400 font-medium">
              Please paste your personal booking links:
            </label>

            {Object.entries(formData.bookingLink || {}).map(([key, value]) => (
              <div key={key} className="flex gap-2 pt-2">
                {/* <img
                  src={`/${key}.png`}
                  alt={key}
                  className="w-10 h-10 object-cover"
                /> */}
                <Input
                  type="text"
                  name={key}
                  value={value}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      bookingLink: {
                        ...prev.bookingLink,
                        [key]: e.target.value,
                      },
                    }))
                  }
                  placeholder={`paste your URL`}
                  readOnly={!isEditing}
                  className={cn(
                    "w-full bg-[#1A1A1A] border border-[#262626] rounded-full px-4 2xl:h-12 h-10 text-white focus:outline-none focus:border-[#E3FF00]",
                    {
                      "cursor-not-allowed opacity-55": !isEditing,
                    }
                  )}
                />
              </div>
            ))}
          </div>

          {/* Biography */}
          <div className="space-y-2 ">
            <label className="block text-xs text-zinc-400 font-medium">
              Biography
            </label>
            <textarea
              name="biography"
              value={formData.biography}
              onChange={handleInputChange}
              readOnly={!isEditing}
              rows={3}
              className={cn(
                "w-full bg-[#1A1A1A] border border-[#262626] rounded-full px-4 py-3 text-white focus:outline-none focus:border-[#E3FF00] resize-none",
                {
                  "cursor-not-allowed opacity-55": !isEditing,
                }
              )}
            />
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-8 flex justify-end gap-3">
          {isEditing ? (
            <>
              <Button
                size="sm"
                variant="transparent"
                className="rounded-[0.5rem]"
                onClick={handleCancel}
                disabled={isSaving}
              >
                <X className="w-4 h-4 mr-1" />
                Cancel
              </Button>
              <Button
                size="sm"
                className="rounded-[0.5rem] bg-primaryColor text-primaryBlack hover:bg-primaryColor/90"
                onClick={handleSave}
                disabled={isSaving}
              >
                {isSaving ? (
                  <>Saving...</>
                ) : (
                  <>
                    <Save className="w-4 h-4 mr-1" />
                    Save
                  </>
                )}
              </Button>
            </>
          ) : (
            <Button
              size="sm"
              variant="transparent"
              className="rounded-[0.5rem]"
              onClick={() => setIsEditing(true)}
            >
              <Pencil className="w-4 h-4 mr-1" />
              Edit
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
