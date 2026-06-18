"use client";

import React, { useEffect, useState } from "react";
import { IProduct } from "@/model/product/interface";

import { LoaderCircle, Pencil, X } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { updatePipelineDetails } from "@/actions/products";
import { saveFinancialDetails } from "@/actions/financial-details";
import { saveNotes, getNotes } from "@/actions/notes";
import toast from "react-hot-toast";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getScoutList } from "@/actions/lead";
import { useScoutList } from "@/hooks/useScoutList";
import { Textarea } from "@/components/ui/textarea";
interface IDetails {
  contactDetails: {
    companyName: string;
    contact: { name: string; contactEmail: string; phone: string };
    leadSource: string;
    scout: string;
    selfGenerated: string;
  };
  productDetails: {
    solar: boolean;
    reRoof: boolean;
    storage: boolean;
    backup: boolean;
    evChargers: boolean;
    energyManagementSystem: boolean;
    roofAge: string;
    roofCondition: string;
    annualUsage: number;
  };
  organizationDetails: {
    address: string;
    city: string;
    state: string;
    zip: string;
    owns: boolean;
    financialExpectations: string;
  };
  financialDetails: {
    systemSizeKw: number;
    pricePerWatt: number;
    markupPerWatt: number;
    totalCost: number;
    totalIncentives: number;
    netCost: number;
    commissionSplit: string;
    loiStake: number;
    depositTenPercent: number;
    m1FiftyPercent: number;
    m2ThirtyFivePercent: number;
    ptoTotalFiftyPercent: number;
    commissionTotalAvailable: number;
  };
  notes: {
    projectNotes: string;
    // internalNotes: string;
    lastUpdated: Date;
  };
}
interface ProductObj {
  photoId?: { photos: string | any[] };
  detailId: IDetails;
  opportunityData?: {
    systemSize?: number;
    pricePerWatt?: number;
    surgeMarkup?: number;
    grossSystemCost?: number;
    incentiveAmount?: number;
    netSystemCost?: number;
    commissionSplit?: string;
    depositAmount?: number;
    sponsorPayout?: number;
    sellerCommission?: number;
    mentorCommission?: number;
  };
  notesData?: {
    projectNotes?: string;
    internalNotes?: string;
    lastUpdated?: Date;
  };
  userId: {
    email: string;
    userType: string;
    firstName: string;
    phone: string;
    photos: { imageUrl: string };
  };
}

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

const financialFieldsByUserType: Record<string, string[]> = {
  scout: ["systemSizeKw", "totalCost", "totalIncentives", "netCost"],
  seller: [
    "systemSizeKw",
    "pricePerWatt",
    "totalCost",
    "totalIncentives",
    "netCost",
    "commissionSplit",
  ],
  admin: [
    "systemSizeKw",
    "pricePerWatt",
    "totalCost",
    "totalIncentives",
    "netCost",
    "commissionSplit",
    "markupPerWatt",
    "commissionTotalAvailable",
    "depositTenPercent",
    "m1FiftyPercent",
    "m2ThirtyFivePercent",
    "ptoTotalFiftyPercent",
  ],
};

export default function PipelineDetails({
  data,
  projectId,
}: {
  data: ProductObj;
  projectId: string;
}) {
  const userData = data?.userId;

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const { data: scoutList, isLoading, isError, error } = useScoutList();

  const [sections, setSections] = useState<
    { id: keyof IDetails; isEditing: boolean }[]
  >([
    { id: "contactDetails", isEditing: false },
    { id: "productDetails", isEditing: false },
    { id: "organizationDetails", isEditing: false },
    { id: "financialDetails", isEditing: false },
    { id: "notes", isEditing: false },
  ]);

  const [formData, setFormData] = useState<IDetails>({
    contactDetails: {
      companyName:
        data?.detailId?.contactDetails?.companyName || "Fictional company here",
      contact: {
        name:
          data?.detailId?.contactDetails?.contact?.name || "Alec M. Thompson",
        contactEmail:
          data?.detailId?.contactDetails?.contact?.contactEmail ||
          "alecthompson@mail.com",
        phone:
          data?.detailId?.contactDetails?.contact?.phone || "(44) 123 1234 123",
      },
      leadSource: data?.detailId?.contactDetails?.leadSource || "scout",
      scout: data?.detailId?.contactDetails?.scout || "",
      selfGenerated: data?.detailId?.contactDetails?.selfGenerated || "",
    },
    productDetails: {
      solar: data?.detailId?.productDetails?.solar ?? true,
      reRoof: data?.detailId?.productDetails?.reRoof ?? false,
      storage: data?.detailId?.productDetails?.storage ?? false,
      backup: data?.detailId?.productDetails?.backup ?? false,
      evChargers: data?.detailId?.productDetails?.evChargers ?? false,
      energyManagementSystem:
        data?.detailId?.productDetails?.energyManagementSystem ?? "hello",
      roofAge: data?.detailId?.productDetails?.roofAge || "20 years",
      roofCondition:
        data?.detailId?.productDetails?.roofCondition || "asphalt-shingle",
      annualUsage: data?.detailId?.productDetails?.annualUsage || 10000,
    },
    organizationDetails: {
      address: data?.detailId?.organizationDetails?.address || "",
      city: data?.detailId?.organizationDetails?.address || "",
      state: data?.detailId?.organizationDetails?.state || "",
      zip: data?.detailId?.organizationDetails?.zip || "",
      owns: data?.detailId?.organizationDetails?.owns || true,
      financialExpectations:
        data?.detailId?.organizationDetails?.financialExpectations || "Cash",
    },
    financialDetails: {
      systemSizeKw:
        data?.opportunityData?.systemSize ||
        data?.detailId?.financialDetails?.systemSizeKw ||
        0,
      pricePerWatt:
        data?.opportunityData?.pricePerWatt ||
        data?.detailId?.financialDetails?.pricePerWatt ||
        0,
      markupPerWatt:
        data?.opportunityData?.surgeMarkup ||
        data?.detailId?.financialDetails?.markupPerWatt ||
        0,
      totalCost:
        data?.opportunityData?.grossSystemCost ||
        data?.detailId?.financialDetails?.totalCost ||
        0,
      totalIncentives:
        data?.opportunityData?.incentiveAmount ||
        data?.detailId?.financialDetails?.totalIncentives ||
        0,
      netCost:
        data?.opportunityData?.netSystemCost ||
        data?.detailId?.financialDetails?.netCost ||
        0,
      commissionSplit:
        data?.opportunityData?.commissionSplit ||
        data?.detailId?.financialDetails?.commissionSplit ||
        "50/50 ES/MS",
      loiStake:
        data?.opportunityData?.sponsorPayout ||
        data?.detailId?.financialDetails?.loiStake ||
        0,
      depositTenPercent:
        data?.opportunityData?.depositAmount ||
        data?.detailId?.financialDetails?.depositTenPercent ||
        0,
      m1FiftyPercent:
        data?.opportunityData?.sellerCommission ||
        data?.detailId?.financialDetails?.m1FiftyPercent ||
        0,
      m2ThirtyFivePercent:
        data?.detailId?.financialDetails?.m2ThirtyFivePercent || 0,
      ptoTotalFiftyPercent:
        data?.detailId?.financialDetails?.ptoTotalFiftyPercent || 0,
      commissionTotalAvailable:
        data?.detailId?.financialDetails?.commissionTotalAvailable || 0,
    },
    notes: {
      projectNotes: data?.notesData?.projectNotes || "",
      // internalNotes: data?.notesData?.internalNotes || "",
      lastUpdated: data?.notesData?.lastUpdated || new Date(),
    },
  });

  const toggleEdit = (sectionId: keyof IDetails) => {
    setSections(
      sections.map((section) =>
        section.id === sectionId
          ? { ...section, isEditing: !section.isEditing }
          : section
      )
    );
  };

  const handleInputChange = (
    section: keyof IDetails,
    field: string,
    value: string | number | boolean
  ) => {
    console.log("section", section, "field", field, "value", value);

    // Auto-capitalize organization details fields and company name
    let processedValue = value;
    if (typeof value === "string") {
      // Capitalize organization details fields
      if (section === "organizationDetails") {
        if (field === "address" || field === "city") {
          processedValue = value
            .split(" ")
            .map(
              (word) =>
                word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
            )
            .join(" ");
        }
        if (field === "state") {
          processedValue = value.toLowerCase();
        }
      }
      // Capitalize company name and contact name
      if (
        section === "contactDetails" &&
        (field === "companyName" || field === "name")
      ) {
        processedValue = value
          .split(" ")
          .map(
            (word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
          )
          .join(" ");
      }
    }

    setFormData((prev) => {
      if (section === "contactDetails") {
        if (field in prev.contactDetails.contact) {
          return {
            ...prev,
            contactDetails: {
              ...prev.contactDetails,
              contact: {
                ...prev.contactDetails.contact,
                [field]: processedValue,
              },
            },
          };
        } else {
          return {
            ...prev,
            contactDetails: {
              ...prev.contactDetails,
              [field]: processedValue,
            },
          };
        }
      }
      return {
        ...prev,
        [section]: {
          ...prev[section],
          [field]: processedValue,
        },
      };
    });
  };

  const handleSubmit = async (sectionId: keyof IDetails) => {
    try {
      setIsSubmitting(true);

      // Handle financial details separately
      if (sectionId === "financialDetails") {
        const result = await saveFinancialDetails(
          projectId,
          formData.financialDetails
        );
        console.log(result);
        if (result?.success) {
          toast.success("Financial details updated successfully");
          setIsSubmitting(false);
          setSections([
            { id: "contactDetails", isEditing: false },
            { id: "productDetails", isEditing: false },
            { id: "organizationDetails", isEditing: false },
            { id: "financialDetails", isEditing: false },
            { id: "notes", isEditing: false },
          ]);
        } else {
          toast.error("Failed to update financial details");
          setIsSubmitting(false);
        }
      } else if (sectionId === "notes") {
        // Handle notes separately
        const result = await saveNotes(projectId, formData.notes);
        console.log(result);
        if (result?.success) {
          toast.success("Notes saved successfully");
          setIsSubmitting(false);
          setSections([
            { id: "contactDetails", isEditing: false },
            { id: "productDetails", isEditing: false },
            { id: "organizationDetails", isEditing: false },
            { id: "financialDetails", isEditing: false },
            { id: "notes", isEditing: false },
          ]);
        } else {
          toast.error("Failed to save notes");
          setIsSubmitting(false);
        }
      } else {
        // Handle other sections (contactDetails, productDetails, organizationDetails)
        const result = await updatePipelineDetails(projectId, formData);
        if (result?.success) {
          toast.success(`${sectionId} updated successfully`);
          setIsSubmitting(false);
          setSections([
            { id: "contactDetails", isEditing: false },
            { id: "productDetails", isEditing: false },
            { id: "organizationDetails", isEditing: false },
            { id: "financialDetails", isEditing: false },
            { id: "notes", isEditing: false },
          ]);
        } else {
          toast.error(`${sectionId} update failed`);
          setIsSubmitting(false);
        }
      }
    } catch (error) {
      console.error("Error updating details:", error);
      setIsSubmitting(false);
    }
  };

  const renderNotesFields = (isEditing: boolean) => {
    const fields = [
      {
        key: "projectNotes",
        value: formData.notes.projectNotes,
        label: "Project Notes",
      },
      // {
      //   key: "internalNotes",
      //   value: formData.notes.internalNotes,
      //   label: "Internal Notes",
      // },
    ];

    return fields.map(({ key, value, label }) => (
      <div key={key} className="space-y-2 md:col-span-2">
        {/* <Label className="text-sm text-gray-400">{label}</Label> */}
        {isEditing ? (
          <Textarea
            value={value}
            onChange={(e) => handleInputChange("notes", key, e.target.value)}
            className="w-full h-32 px-4 py-3 rounded-xl bg-transparent border border-gray-600 text-white resize-none focus:outline-none focus:border-primaryColor"
            placeholder={`Enter ${label.toLowerCase()}...`}
          />
        ) : (
          <div className="px-4 py-3 bg-[#1a1a1a] text-sm text-white rounded-xl min-h-32 whitespace-pre-wrap">
            {value || "No notes added yet"}
          </div>
        )}
      </div>
    ));
  };

  const renderContactFields = (isEditing: boolean) => {
    const leadSource = formData.contactDetails.leadSource;

    const fields = [
      { key: "companyName", value: formData.contactDetails.companyName },
      { key: "name", value: formData.contactDetails.contact.name },
      {
        key: "contactEmail",
        value: formData.contactDetails.contact.contactEmail,
      },
      { key: "phone", value: formData.contactDetails.contact.phone },
      { key: "leadSource", value: leadSource },
    ];

    // Conditionally add scout/selfGenerated fields
    if (leadSource === "scout") {
      fields.push({
        key: "scout",
        value: formData.contactDetails.scout,
      });
    }

    if (leadSource === "self-generated") {
      fields.push({
        key: "selfGenerated",
        value: formData.contactDetails.selfGenerated,
      });
    }

    return fields.map(({ key, value }) => (
      <div key={key} className="space-y-2">
        <Label className="text-sm text-gray-400">
          {key.charAt(0).toUpperCase() +
            key.slice(1).replace(/([A-Z])/g, " $1")}
        </Label>

        {isEditing ? (
          key === "leadSource" ? (
            <Select
              onValueChange={(v) =>
                handleInputChange("contactDetails", "leadSource", v)
              }
              value={value as string}
            >
              <SelectTrigger className="h-11">
                <SelectValue placeholder="Select Source" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="website">Website</SelectItem>
                <SelectItem value="scout">Scout</SelectItem>
                <SelectItem value="self-generated">Self-Generated</SelectItem>
                <SelectItem value="surge-provided">Surge Provided</SelectItem>
              </SelectContent>
            </Select>
          ) : key === "scout" ? (
            <Select
              onValueChange={(v) =>
                handleInputChange("contactDetails", "scout", v)
              }
              value={value as string}
            >
              <SelectTrigger className="h-11">
                <SelectValue placeholder="Select Scout" />
              </SelectTrigger>
              <SelectContent>
                {Array.isArray(scoutList) &&
                  scoutList?.map((scout) => (
                    <SelectItem key={scout.email} value={scout.email}>
                      {scout.firstName} {scout.lastName}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          ) : key === "selfGenerated" ? (
            <Select
              onValueChange={(v) =>
                handleInputChange("contactDetails", "selfGenerated", v)
              }
              value={value as string}
            >
              <SelectTrigger className="h-11">
                <SelectValue placeholder="Select Self-Generated" />
              </SelectTrigger>
              <SelectContent>
                {selfGeneratedOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          ) : (
            <Input
              value={value}
              onChange={(e) =>
                handleInputChange("contactDetails", key, e.target.value)
              }
              className="h-11 rounded-full text-white px-4"
            />
          )
        ) : (
          <div className="px-4 h-11 py-3 bg-[#1a1a1a] text-sm text-white rounded-full">
            {value || "-"}
          </div>
        )}
      </div>
    ));
  };

  const renderFinancialFields = (isEditing: boolean) => {
    const allowedFields = financialFieldsByUserType[userData?.userType] || [];

    const fields = Object.entries(formData.financialDetails)
      .filter(([key]) => allowedFields.includes(key))
      .map(([key, value]) => ({ key, value }));

    return fields.map(({ key, value }) => (
      <div key={key} className="space-y-2">
        <Label className="text-sm text-gray-400">
          {key === "systemSizeKw"
            ? "System Size (kW)"
            : key === "totalCost"
            ? "Total Cost ($)"
            : key === "pricePerWatt"
            ? "Price Per Watt ($)"
            : key === "markupPerWatt"
            ? "Markup Per Watt ($)"
            : key === "totalIncentives"
            ? "Total Incentives ($)"
            : key === "netCost"
            ? "Net Cost ($)"
            : key === "commissionSplit"
            ? "Commission Split"
            : key === "commissionTotalAvailable"
            ? "Commission Total Available ($)"
            : key === "depositTenPercent"
            ? "10% Deposit Total ($)"
            : key === "m1FiftyPercent"
            ? "50% M1 Total ($)"
            : key === "m2ThirtyFivePercent"
            ? "35% M2 Total ($)"
            : key === "ptoTotalFiftyPercent"
            ? "50% PTO Total ($)"
            : key.charAt(0).toUpperCase() +
              key.slice(1).replace(/([A-Z])/g, " $1")}
        </Label>

        {isEditing ? (
          key === "commissionSplit" ? (
            <Select
              onValueChange={(v) =>
                handleInputChange("financialDetails", "commissionSplit", v)
              }
              value={value as string}
            >
              <SelectTrigger className="h-11">
                <SelectValue placeholder="Select Split" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="25/75 ES/MS">25/75 ES/MS</SelectItem>
                <SelectItem value="50/50 ES/MS">50/50 ES/MS</SelectItem>
                <SelectItem value="75/25 ES/MS">75/25 ES/MS</SelectItem>
              </SelectContent>
            </Select>
          ) : (
            <Input
              value={value as string | number}
              onChange={(e) =>
                handleInputChange("financialDetails", key, e.target.value)
              }
              className="h-11 px-4 text-white rounded-full"
            />
          )
        ) : (
          <div className="px-4 py-3 h-11 bg-[#1a1a1a] text-sm text-white rounded-full">
            {formatValue(value)}
          </div>
        )}
      </div>
    ));
  };

  // Helper function to convert boolean to "Yes"/"No"
  const formatValue = (value: any): string => {
    if (typeof value === "boolean") {
      return value ? "Yes" : "No";
    }
    return value.toString();
  };

  useEffect(() => {
    console.log("🔍 Raw data:", data);
    console.log("🔍 Notes data from props:", data?.notesData);
    console.log(
      "🔍 Project details from data:",
      data?.detailId?.productDetails
    );
    console.log("🔍 Form data state:", formData);
    console.log("🔍 Notes in form data:", formData.notes);

    // Update formData when data changes
    if (data) {
      const newFormData = {
        ...formData,
        notes: {
          projectNotes: data?.notesData?.projectNotes || "",
          internalNotes: data?.notesData?.internalNotes || "",
          lastUpdated: data?.notesData?.lastUpdated || new Date(),
        },
      };

      console.log(
        "🔍 [useEffect] Updating notes in formData:",
        newFormData.notes
      );
      setFormData(newFormData);
    }
    // Debug individual boolean values
    if (data?.detailId?.productDetails) {
      console.log("🔍 Individual boolean values:");
      console.log(
        "solar:",
        data.detailId.productDetails.solar,
        typeof data.detailId.productDetails.solar
      );
      console.log(
        "reRoof:",
        data.detailId.productDetails.reRoof,
        typeof data.detailId.productDetails.reRoof
      );
      console.log(
        "storage:",
        data.detailId.productDetails.storage,
        typeof data.detailId.productDetails.storage
      );
      console.log(
        "backup:",
        data.detailId.productDetails.backup,
        typeof data.detailId.productDetails.backup
      );
      console.log(
        "evChargers:",
        data.detailId.productDetails.evChargers,
        typeof data.detailId.productDetails.evChargers
      );
      console.log(
        "energyManagementSystem:",
        data.detailId.productDetails.energyManagementSystem,
        typeof data.detailId.productDetails.energyManagementSystem
      );
    }

    // Update formData when data changes
    if (data?.detailId) {
      console.log(
        "🔍 [Details Component] Loading data from DB:",
        JSON.stringify(data.detailId, null, 2)
      );
      console.log("🔍 [Details Component] Notes from DB:", data?.notesData);

      const newFormData: IDetails = {
        contactDetails: {
          companyName:
            data?.detailId?.contactDetails?.companyName ||
            "Fictional company here",
          contact: {
            name:
              data?.detailId?.contactDetails?.contact?.name ||
              "Alec M. Thompson",
            contactEmail:
              data?.detailId?.contactDetails?.contact?.contactEmail ||
              "alecthompson@mail.com",
            phone:
              data?.detailId?.contactDetails?.contact?.phone ||
              "(44) 123 1234 123",
          },
          leadSource: data?.detailId?.contactDetails?.leadSource || "scout",
          scout: data?.detailId?.contactDetails?.scout || "",
          selfGenerated: data?.detailId?.contactDetails?.selfGenerated || "",
        },
        productDetails: {
          solar: data?.detailId?.productDetails?.solar ?? false,
          reRoof: data?.detailId?.productDetails?.reRoof ?? false,
          storage: data?.detailId?.productDetails?.storage ?? false,
          backup: data?.detailId?.productDetails?.backup ?? false,
          evChargers: data?.detailId?.productDetails?.evChargers ?? false,
          energyManagementSystem:
            data?.detailId?.productDetails?.energyManagementSystem ?? false,
          roofAge: data?.detailId?.productDetails?.roofAge || "10 years",
          roofCondition:
            data?.detailId?.productDetails?.roofCondition || "asphalt-shingle",
          annualUsage: data?.detailId?.productDetails?.annualUsage || 10000,
        },
        organizationDetails: {
          address:
            data?.detailId?.organizationDetails?.address ||
            "Seaside Serenity Villa 129",
          city: data?.detailId?.organizationDetails?.city || "Malibu",
          state: data?.detailId?.organizationDetails?.state || "California",
          zip: data?.detailId?.organizationDetails?.zip || "90210",
          owns: data?.detailId?.organizationDetails?.owns ?? false,
          financialExpectations:
            data?.detailId?.organizationDetails?.financialExpectations ||
            "Cash",
        },
        financialDetails: {
          systemSizeKw:
            data?.opportunityData?.systemSize ||
            data?.detailId?.financialDetails?.systemSizeKw ||
            0,
          pricePerWatt:
            data?.opportunityData?.pricePerWatt ||
            data?.detailId?.financialDetails?.pricePerWatt ||
            0,
          markupPerWatt:
            data?.opportunityData?.surgeMarkup ||
            data?.detailId?.financialDetails?.markupPerWatt ||
            0,
          totalCost:
            data?.opportunityData?.grossSystemCost ||
            data?.detailId?.financialDetails?.totalCost ||
            0,
          totalIncentives:
            data?.opportunityData?.incentiveAmount ||
            data?.detailId?.financialDetails?.totalIncentives ||
            0,
          netCost:
            data?.opportunityData?.netSystemCost ||
            data?.detailId?.financialDetails?.netCost ||
            0,
          commissionSplit:
            data?.opportunityData?.commissionSplit ||
            data?.detailId?.financialDetails?.commissionSplit ||
            "50/50 ES/MS",
          loiStake:
            data?.opportunityData?.sponsorPayout ||
            data?.detailId?.financialDetails?.loiStake ||
            0,
          depositTenPercent:
            data?.opportunityData?.depositAmount ||
            data?.detailId?.financialDetails?.depositTenPercent ||
            0,
          m1FiftyPercent:
            data?.opportunityData?.sellerCommission ||
            data?.detailId?.financialDetails?.m1FiftyPercent ||
            0,
          m2ThirtyFivePercent:
            data?.detailId?.financialDetails?.m2ThirtyFivePercent || 0,
          ptoTotalFiftyPercent:
            data?.detailId?.financialDetails?.ptoTotalFiftyPercent || 0,
          commissionTotalAvailable:
            data?.detailId?.financialDetails?.commissionTotalAvailable || 0,
        },
        notes: {
          projectNotes: data?.notesData?.projectNotes || "",
          // internalNotes: data?.notesData?.internalNotes || "",
          lastUpdated: data?.notesData?.lastUpdated || new Date(),
        },
      };

      console.log("🔍 New form data being set:", newFormData);
      setFormData(newFormData);
    }
  }, [data]);

  console.log("formData", formData);
  console.log("getData", data);

  return (
    <div className="space-y-4">
      {sections.map(({ id, isEditing }) => (
        <Card key={id} className="bg-primaryGray border  rounded-xl p-6">
          <h2 className="text-white text-3xl capitalize">
            {id === "productDetails"
              ? "Project Details"
              : id === "financialDetails"
              ? "Financial Details"
              : id === "notes"
              ? "Notes"
              : id.replace("Details", " Details")}
          </h2>
          <div className="grid md:grid-cols-2 gap-6 pt-5">
            {id === "contactDetails"
              ? renderContactFields(isEditing)
              : id === "financialDetails"
              ? renderFinancialFields(isEditing)
              : id === "notes"
              ? renderNotesFields(isEditing)
              : Object.entries(formData[id]).map(([field, value]) => (
                  <div key={field} className="space-y-2">
                    <Label className="text-sm text-gray-400">
                      {field === "roofCondition"
                        ? "Roof Type"
                        : field.charAt(0).toUpperCase() +
                          field.slice(1).replace(/([A-Z])/g, " $1")}
                    </Label>
                    {isEditing ? (
                      typeof value === "boolean" ? (
                        <Select
                          onValueChange={(e) =>
                            handleInputChange(
                              "contactDetails",
                              field,
                              e === "true"
                            )
                          }
                          value={value?.toString()}
                        >
                          <SelectTrigger className="h-11">
                            <SelectValue placeholder="Select type" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="true">Yes</SelectItem>
                            <SelectItem value="false">No</SelectItem>
                          </SelectContent>
                        </Select>
                      ) : field === "roofCondition" ? (
                        <Select
                          onValueChange={(v) =>
                            handleInputChange(
                              "productDetails",
                              "roofCondition",
                              v
                            )
                          }
                          value={value as string}
                        >
                          <SelectTrigger className="h-11">
                            <SelectValue placeholder="Select Type" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="asphalt-shingle-pitched">
                              Asphalt Shingle (Pitched)
                            </SelectItem>
                            <SelectItem value="metal-standing-seam-pitched">
                              Metal – Standing Seam (Pitched)
                            </SelectItem>
                            <SelectItem value="metal-corrugated-pitched">
                              Metal – Corrugated (Pitched)
                            </SelectItem>
                            <SelectItem value="tile">
                              Tile (Clay/Concrete/Slate)
                            </SelectItem>
                            <SelectItem value="tpo-pvc-epdm">
                              TPO / PVC / EPDM (Flat Membrane)
                            </SelectItem>
                            <SelectItem value="modified-bitumen-bur">
                              Modified Bitumen / BUR (Flat)
                            </SelectItem>
                            <SelectItem value="flat-metal">
                              Flat Metal
                            </SelectItem>
                            <SelectItem value="flat-gravel">
                              Flat Gravel
                            </SelectItem>
                            <SelectItem value="unknown">Unknown</SelectItem>
                          </SelectContent>
                        </Select>
                      ) : id === "productDetails" &&
                        field === "energyManagementSystem" ? (
                        <Select
                          onValueChange={(v) =>
                            handleInputChange(
                              "productDetails",
                              "energyManagementSystem",
                              v
                            )
                          }
                          value={value as string}
                        >
                          <SelectTrigger className="h-11">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="yes">Yes</SelectItem>
                            <SelectItem value="no">No</SelectItem>
                            <SelectItem value="tbd">TBD</SelectItem>
                          </SelectContent>
                        </Select>
                      ) : id === "organizationDetails" && field === "state" ? (
                        <Select
                          onValueChange={(v) =>
                            handleInputChange("organizationDetails", "state", v)
                          }
                          value={value as string}
                        >
                          <SelectTrigger className="h-11">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="alabama">Alabama</SelectItem>
                            <SelectItem value="alaska">Alaska</SelectItem>
                            <SelectItem value="arizona">Arizona</SelectItem>
                            <SelectItem value="arkansas">Arkansas</SelectItem>
                            <SelectItem value="california">
                              California
                            </SelectItem>
                            <SelectItem value="colorado">Colorado</SelectItem>
                            <SelectItem value="connecticut">
                              Connecticut
                            </SelectItem>
                            <SelectItem value="delaware">Delaware</SelectItem>
                            <SelectItem value="florida">Florida</SelectItem>
                            <SelectItem value="georgia">Georgia</SelectItem>
                            <SelectItem value="hawaii">Hawaii</SelectItem>
                            <SelectItem value="idaho">Idaho</SelectItem>
                            <SelectItem value="illinois">Illinois</SelectItem>
                            <SelectItem value="indiana">Indiana</SelectItem>
                            <SelectItem value="iowa">Iowa</SelectItem>
                            <SelectItem value="kansas">Kansas</SelectItem>
                            <SelectItem value="kentucky">Kentucky</SelectItem>
                            <SelectItem value="louisiana">Louisiana</SelectItem>
                            <SelectItem value="maine">Maine</SelectItem>
                            <SelectItem value="maryland">Maryland</SelectItem>
                            <SelectItem value="massachusetts">
                              Massachusetts
                            </SelectItem>
                            <SelectItem value="michigan">Michigan</SelectItem>
                            <SelectItem value="minnesota">Minnesota</SelectItem>
                            <SelectItem value="mississippi">
                              Mississippi
                            </SelectItem>
                            <SelectItem value="missouri">Missouri</SelectItem>
                            <SelectItem value="montana">Montana</SelectItem>
                            <SelectItem value="nebraska">Nebraska</SelectItem>
                            <SelectItem value="nevada">Nevada</SelectItem>
                            <SelectItem value="new-hampshire">
                              New Hampshire
                            </SelectItem>
                            <SelectItem value="new-jersey">
                              New Jersey
                            </SelectItem>
                            <SelectItem value="new-mexico">
                              New Mexico
                            </SelectItem>
                            <SelectItem value="new-york">New York</SelectItem>
                            <SelectItem value="north-carolina">
                              North Carolina
                            </SelectItem>
                            <SelectItem value="north-dakota">
                              North Dakota
                            </SelectItem>
                            <SelectItem value="ohio">Ohio</SelectItem>
                            <SelectItem value="oklahoma">Oklahoma</SelectItem>
                            <SelectItem value="oregon">Oregon</SelectItem>
                            <SelectItem value="pennsylvania">
                              Pennsylvania
                            </SelectItem>
                            <SelectItem value="rhode-island">
                              Rhode Island
                            </SelectItem>
                            <SelectItem value="south-carolina">
                              South Carolina
                            </SelectItem>
                            <SelectItem value="south-dakota">
                              South Dakota
                            </SelectItem>
                            <SelectItem value="tennessee">Tennessee</SelectItem>
                            <SelectItem value="texas">Texas</SelectItem>
                            <SelectItem value="utah">Utah</SelectItem>
                            <SelectItem value="vermont">Vermont</SelectItem>
                            <SelectItem value="virginia">Virginia</SelectItem>
                            <SelectItem value="washington">
                              Washington
                            </SelectItem>
                            <SelectItem value="west-virginia">
                              West Virginia
                            </SelectItem>
                            <SelectItem value="wisconsin">Wisconsin</SelectItem>
                            <SelectItem value="wyoming">Wyoming</SelectItem>
                          </SelectContent>
                        </Select>
                      ) : id === "organizationDetails" &&
                        field === "financialExpectations" ? (
                        <Select
                          onValueChange={(v) =>
                            handleInputChange(
                              "organizationDetails",
                              "financialExpectations",
                              v
                            )
                          }
                          value={value as string}
                        >
                          <SelectTrigger className="h-11">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="cash">Cash</SelectItem>
                            <SelectItem value="self-financing">
                              Self-Financing
                            </SelectItem>
                            <SelectItem value="surge-financing">
                              Surge Financing
                            </SelectItem>
                            <SelectItem value="lease">Lease</SelectItem>
                            <SelectItem value="ppa">PPA</SelectItem>
                            <SelectItem value="unknown">Unknown</SelectItem>
                          </SelectContent>
                        </Select>
                      ) : (
                        <Input
                          value={value as string | number}
                          onChange={(e) =>
                            handleInputChange(id, field, e.target.value)
                          }
                          onBlur={(e) => {
                            if (
                              typeof value === "string" &&
                              id === "organizationDetails" &&
                              ["address", "city", "state"].includes(field)
                            ) {
                              const capitalized = e.target.value
                                .split(" ")
                                .map(
                                  (word) =>
                                    word.charAt(0).toUpperCase() +
                                    word.slice(1).toLowerCase()
                                )
                                .join(" ");
                              handleInputChange(id, field, capitalized);
                            }
                          }}
                          className="h-11 px-4 text-white "
                        />
                      )
                    ) : (
                      <div className="px-4 py-3 h-11 capitalize bg-[#1a1a1a] text-sm text-white rounded-full">
                        {formatValue(value)}
                      </div>
                    )}
                  </div>
                ))}
          </div>
          <div className="flex justify-end mt-6 gap-4">
            {isEditing && (
              <Button
                size="sm"
                disabled={isSubmitting}
                className="bg-green-600 rounded-[0.5rem]"
                onClick={() => handleSubmit(id)}
              >
                {isSubmitting && <LoaderCircle className="animate-spin mr-1" />}
                Submit
              </Button>
            )}

            {userData?.userType !== "seller" && (
              <Button
                size="sm"
                disabled={isSubmitting}
                variant="transparent"
                className="rounded-[0.5rem]"
                onClick={() => toggleEdit(id)}
              >
                {isEditing ? (
                  <>
                    <X className="w-4 h-4 " />
                    Cancel
                  </>
                ) : (
                  <>
                    <Pencil className="w-4 h-4 mr-1" />
                    Edit
                  </>
                )}
              </Button>
            )}
          </div>
        </Card>
      ))}
    </div>
  );
}
