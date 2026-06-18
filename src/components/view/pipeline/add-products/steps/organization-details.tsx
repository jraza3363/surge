"use client";

import { MapPin } from "lucide-react";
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
import { StepProps } from "@/types/pipeline/step-props";
import { useState } from "react";
import {
  IOrganizationDetails,
  usePipelineStepsStore,
} from "@/hooks/usePipelineStepsStore";
import { addNewProductsPipelineStepsData } from "@/actions/products";

const cancelBtn = `text-theme-green/80 hover:text-theme-green border-2 border-theme-green rounded-full`;
const nextBtn = `bg-theme-green text-primaryBlack hover:bg-theme-green/90 rounded-full`;
const selectTrigger = `bg-theme-black border-theme-input-border rounded-full text-white`;
const selectContent = `bg-theme-black border-theme-input-border text-theme-white`;
const input = `bg-theme-black border-theme-input-border rounded-full text-white placeholder:text-zinc-600`;

export default function OrganizationDetails() {
  const {
    formData,
    updateFormData,
    prevStep,
    closeModal,
    currentProductId,
    nextStep,
    setLoading,
  } = usePipelineStepsStore();
  const [isFormLoading, setIsFormLoading] = useState(false);

  const [organizationDetailsForm, setOrganizationDetailsForm] =
    useState<IOrganizationDetails>({
      address: formData?.organizationDetails?.address || "",
      city: formData?.organizationDetails?.city || "",
      state: formData?.organizationDetails?.state || "",
      zip: formData?.organizationDetails?.zip || "",
      owns: formData?.organizationDetails?.owns || undefined,
      financialExpectations:
        formData?.organizationDetails?.financialExpectations || "",
      mapInfo: formData?.organizationDetails?.mapInfo || "",
    });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsFormLoading(true);
    try {
      if (currentProductId) {
        await addNewProductsPipelineStepsData(
          currentProductId,
          "organizationDetails",
          organizationDetailsForm
        );
      } else {
        console.error("Product ID is null");
      }
      updateFormData({ organizationDetails: organizationDetailsForm });
      setIsFormLoading(true);
      nextStep();
    } catch (error) {
      console.error("Error submitting organization details:", error);
    } finally {
      setIsFormLoading(false);
    }
  };

  const handleBackClick = (e: React.MouseEvent) => {
    e.preventDefault();
    prevStep();
  };

  const updateField = (
    field: keyof IOrganizationDetails,
    value: string | boolean
  ) => {
    // Auto-capitalize address and city; keep state as the raw value from Select
    let processedValue = value;
    if (typeof value === "string" && ["address", "city"].includes(field)) {
      processedValue = value
        .split(" ")
        .map(
          (word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
        )
        .join(" ");
    }

    setOrganizationDetailsForm((prev) => ({
      ...prev,
      [field]: processedValue,
    }));
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="space-y-6 py-4">
        <Title title="ORGANIZATION DETAILS" step="2/5" />

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-xs text-zinc-400">Address</label>
            <div className="relative">
              <MapPin className="absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
              <Input
                className={`pl-9`}
                required
                value={organizationDetailsForm?.address}
                onChange={(e) => updateField("address", e.target.value)}
              />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-xs text-zinc-400">City</label>
            <Input
              required
              value={organizationDetailsForm?.city}
              onChange={(e) => updateField("city", e.target.value)}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-xs text-zinc-400">State</label>
            <Select
              onValueChange={(v) => updateField("state", v)}
              value={organizationDetailsForm?.state || ""}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="alabama">Alabama</SelectItem>
                <SelectItem value="alaska">Alaska</SelectItem>
                <SelectItem value="arizona">Arizona</SelectItem>
                <SelectItem value="arkansas">Arkansas</SelectItem>
                <SelectItem value="california">California</SelectItem>
                <SelectItem value="colorado">Colorado</SelectItem>
                <SelectItem value="connecticut">Connecticut</SelectItem>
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
                <SelectItem value="massachusetts">Massachusetts</SelectItem>
                <SelectItem value="michigan">Michigan</SelectItem>
                <SelectItem value="minnesota">Minnesota</SelectItem>
                <SelectItem value="mississippi">Mississippi</SelectItem>
                <SelectItem value="missouri">Missouri</SelectItem>
                <SelectItem value="montana">Montana</SelectItem>
                <SelectItem value="nebraska">Nebraska</SelectItem>
                <SelectItem value="nevada">Nevada</SelectItem>
                <SelectItem value="new-hampshire">New Hampshire</SelectItem>
                <SelectItem value="new-jersey">New Jersey</SelectItem>
                <SelectItem value="new-mexico">New Mexico</SelectItem>
                <SelectItem value="new-york">New York</SelectItem>
                <SelectItem value="north-carolina">North Carolina</SelectItem>
                <SelectItem value="north-dakota">North Dakota</SelectItem>
                <SelectItem value="ohio">Ohio</SelectItem>
                <SelectItem value="oklahoma">Oklahoma</SelectItem>
                <SelectItem value="oregon">Oregon</SelectItem>
                <SelectItem value="pennsylvania">Pennsylvania</SelectItem>
                <SelectItem value="rhode-island">Rhode Island</SelectItem>
                <SelectItem value="south-carolina">South Carolina</SelectItem>
                <SelectItem value="south-dakota">South Dakota</SelectItem>
                <SelectItem value="tennessee">Tennessee</SelectItem>
                <SelectItem value="texas">Texas</SelectItem>
                <SelectItem value="utah">Utah</SelectItem>
                <SelectItem value="vermont">Vermont</SelectItem>
                <SelectItem value="virginia">Virginia</SelectItem>
                <SelectItem value="washington">Washington</SelectItem>
                <SelectItem value="west-virginia">West Virginia</SelectItem>
                <SelectItem value="wisconsin">Wisconsin</SelectItem>
                <SelectItem value="wyoming">Wyoming</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <label className="text-xs text-zinc-400">Zip Code</label>
            <Input
              value={organizationDetailsForm?.zip}
              onChange={(e) => updateField("zip", e.target.value)}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-xs text-zinc-400">
              Financial Expectations
            </label>
            <Select
              onValueChange={(v) => updateField("financialExpectations", v)}
              value={organizationDetailsForm?.financialExpectations}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="cash">Cash</SelectItem>
                <SelectItem value="self-financing">Self-Financing</SelectItem>
                <SelectItem value="surge-financing">Surge Financing</SelectItem>
                <SelectItem value="lease">Lease</SelectItem>
                <SelectItem value="ppa">PPA</SelectItem>
                <SelectItem value="unknown">Unknown</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <label className="text-xs text-zinc-400">Owns</label>
            <Select
              onValueChange={(v) => updateField("owns", v === "yes")}
              // @ts-ignore
              value={
                organizationDetailsForm?.owns === undefined
                  ? ""
                  : organizationDetailsForm?.owns
                  ? "yes"
                  : "no"
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="yes">Yes</SelectItem>
                <SelectItem value="no">No</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>
      <div className="flex justify-end gap-2">
        <Button
          type="button"
          disabled={isFormLoading}
          onClick={handleBackClick}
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
