"use-client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import Title from "./title";
import { useEffect, useState } from "react";
import {
  IContactDetails,
  usePipelineStepsStore,
} from "@/hooks/usePipelineStepsStore";
import { addNewProductsPipelineStepsData } from "@/actions/products";
import { useRouter } from "next/navigation";
import { getScoutList } from "@/actions/lead";
import { useQuery } from "@tanstack/react-query";
import { useScoutList } from "@/hooks/useScoutList";

export const selectTrigger = ` rounded-full text-white`;
export const selectContent = ` text-theme-white rounded-xl`;
export const input = `  `;

interface Scout {
  firstName: string;
  lastName: string;
  email: string;
}

interface ScoutError {
  success: boolean;
  message: string;
}

const selfGeneratedOptions = [
  { value: "personal-website", label: "Personal Website" },
  { value: "personal-referral", label: "Personal Referral" },
  { value: "cold-call", label: "Cold Call" },
  { value: "cold-text", label: "Cold Text" },
  { value: "walk-in", label: "Walk-in" },
  { value: "facebook-organic", label: "Facebook Organic" },
  { value: "facebook-ad", label: "Facebook Advertising" },
  { value: "instagram-organic", label: "Instagram Organic" },
  { value: "instagram-ad", label: "Instagram Advertising" },
  { value: "linkedin-organic", label: "LinkedIn Organic" },
  { value: "linkedin-ad", label: "LinkedIn Advertising" },
  { value: "google-organic", label: "Google Organic" },
  { value: "google-ad", label: "Google Advertising" },
];

export default function ContactDetails() {
  const router = useRouter();

  const {
    isSaveProject,
    formData,
    currentProductId,
    updateFormData,
    closeModal,
    openSaveProjectModal,
    nextStep,
    setLoading,
  } = usePipelineStepsStore();

 const { data, isLoading, isError, error } = useScoutList();
  // console.log(formData?.contactDetails);
  const scoutListItems = Array.isArray(data) ? data : [];

  const [isFormLoading, setIsFormLoading] = useState(false);
  const [formState, setFormState] = useState<IContactDetails>({
    companyName: formData?.contactDetails?.companyName || "",
    contact: {
      name: formData?.contactDetails?.contact?.name || "",
      contactEmail: formData?.contactDetails?.contact?.contactEmail || "",
      phone: formData?.contactDetails?.contact?.phone || "",
    },
    leadSource: formData?.contactDetails?.leadSource || "",
    members: formData?.contactDetails?.members || [],
    scout: formData?.contactDetails?.scout || "",
    selfGenerated: formData?.contactDetails?.selfGenerated || "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsFormLoading(true);
    try {
      // Make your API call here with formState
      // const response = await submitContactDetails(formState);
      // console.log(formState);
      if (currentProductId) {
        await addNewProductsPipelineStepsData(
          currentProductId,
          "contactDetails",
          formState
        );
      } else {
        console.error("Product ID is null");
      }
      updateFormData({ contactDetails: formState });
      setIsFormLoading(false);
      nextStep();
    } catch (error) {
      console.error("Error submitting contact details:", error);
    } finally {
      setIsFormLoading(false);
    }
  };
  // const handleCancel = (e: React.MouseEvent) => {
  //   e.preventDefault(); // Prevent form submission
  //   router.push("/pipeline");
  //   closeModal();
  // };

  const handleCancel = () => {
    openSaveProjectModal();
  };

  const updateField = (field: string, value: string) => {
    // Auto-capitalize company name and contact name
    let processedValue = value;
    if (field === "companyName" || field === "contact.name") {
      processedValue = value
        .split(" ")
        .map(
          (word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
        )
        .join(" ");
    }

    if (field.startsWith("contact.")) {
      const contactField = field.split(".")[1];
      setFormState((prev) => ({
        ...prev,
        contact: {
          ...prev.contact,
          [contactField]: processedValue,
        },
      }));
    } else {
      setFormState((prev) => ({
        ...prev,
        [field]: processedValue,
      }));
    }
  };

  // console.log("scoutListItems", data);

  return (
    <>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-6 py-4">
          <Title title="CONTACT DETAILS" step="1/5" />
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs text-zinc-400">Company</label>
              <Input
                className={input}
                value={formState.companyName}
                required
                onChange={(e) => updateField("companyName", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs text-zinc-400">Contact</label>
              <Input
                className={input}
                value={formState.contact.name}
                onChange={(e) => updateField("contact.name", e.target.value)}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs text-zinc-400">Email</label>
              <Input
                type="email"
                required
                className={input}
                value={formState.contact.contactEmail}
                onChange={(e) =>
                  updateField("contact.contactEmail", e.target.value)
                }
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs text-zinc-400">Phone</label>
              <Input
                type="tel"
                className={input}
                required
                value={formState.contact.phone}
                onChange={(e) => updateField("contact.phone", e.target.value)}
              />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-xs text-zinc-400">Lead Source</label>
            <Select
              value={formState.leadSource}
              onValueChange={(value) => updateField("leadSource", value)}
            >
              <SelectTrigger className="h-10">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="website">Website</SelectItem>
                <SelectItem value="scout">Scout</SelectItem>
                <SelectItem value="self-generated">Self-Generated</SelectItem>
                <SelectItem value="surge-provided">Surge Provided</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {formState.leadSource === "scout" && (
            <div className="space-y-2">
              <label className="text-xs text-zinc-400">Scout</label>
              <Select
                value={formState.scout}
                onValueChange={(value) => updateField("scout", value)}
              >
                <SelectTrigger className="h-10">
                  <SelectValue placeholder="Select a scout" />
                </SelectTrigger>
                <SelectContent>
                  {scoutListItems &&
                    scoutListItems?.map((scout, index) => (
                      <SelectItem key={index} value={scout.email} className="capitalize">
                        {scout.firstName} {scout.lastName}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {formState.leadSource === "self-generated" && (
            <div className="space-y-2">
              <label className="text-xs text-zinc-400">Self-Generated</label>
              <Select
                value={formState.selfGenerated}
                onValueChange={(value) => updateField("selfGenerated", value)}
              >
                <SelectTrigger className="h-10">
                  <SelectValue placeholder="Select source" />
                </SelectTrigger>
                <SelectContent>
                  {selfGeneratedOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </div>
        <div className="flex justify-end gap-2">
          <Button
            type="button" // Changed to type="button" to prevent form submission
            onClick={handleCancel}
            disabled={isFormLoading}
            variant="transparent"
          >
            CANCEL
          </Button>
          <Button disabled={isFormLoading} type="submit" variant="base">
            {isFormLoading ? "Loading.." : "NEXT"}
          </Button>
        </div>
      </form>
    </>
  );
}
