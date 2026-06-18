"use client";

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
  IProjectDetails,
  usePipelineStepsStore,
} from "@/hooks/usePipelineStepsStore";
import { addNewProductsPipelineStepsData } from "@/actions/products";

const selectTrigger = `bg-theme-black border-theme-input-border rounded-full text-white`;
const selectContent = `bg-theme-black border-theme-input-border text-theme-white`;
const input = `bg-theme-black border-theme-input-border rounded-full text-white placeholder:text-zinc-600`;

export default function ProjectDetails() {
  const {
    formData,
    prevStep,
    updateFormData,
    currentProductId,
    closeModal,
    nextStep,
    setLoading,
  } = usePipelineStepsStore();
  const [isFormLoading, setIsFormLoading] = useState(false);

  const [projectDetailsForm, setProjectDetailsForm] = useState<IProjectDetails>(
    {
      solar: formData?.projectDetails?.solar || "",
      reRoof: formData?.projectDetails?.reRoof || "",
      storage: formData?.projectDetails?.storage || "",
      backup: formData?.projectDetails?.backup || "",
      evChargers: formData?.projectDetails?.evChargers || "",
      energyManagementSystem: formData?.projectDetails?.energyManagementSystem || "",
      utilityBillAudit: formData?.projectDetails?.utilityBillAudit || "",
      communitySolar: formData?.projectDetails?.communitySolar || "",
      roofAge: formData?.projectDetails?.roofAge || "",
      roofCondition: formData?.projectDetails?.roofCondition || "",
      annualUsage: formData?.projectDetails?.annualUsage || 0,
    }
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsFormLoading(true);
    try {
      if (currentProductId) {
        await addNewProductsPipelineStepsData(
          currentProductId,
          "productDetails",
          projectDetailsForm
        );
      } else {
        console.error("Product ID is null");
      }
      updateFormData({ projectDetails: projectDetailsForm });
      setIsFormLoading(false);
      nextStep();
    } catch (error) {
      console.error("Error submitting project details:", error);
    } finally {
      setIsFormLoading(false);
    }
  };

  const handleBackClick = (e: React.MouseEvent) => {
    e.preventDefault();
    prevStep();
  };

  const updateField = (
    field: keyof IProjectDetails,
    value: any
  ) => {
    setProjectDetailsForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="space-y-6 py-4">
        <Title title="PROJECT DETAILS" step="3/5" />

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-xs text-zinc-400">Solar</label>
            <Select
              onValueChange={(v) => updateField("solar", v as any)}
              value={projectDetailsForm.solar}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="yes">Yes</SelectItem>
                <SelectItem value="no">No</SelectItem>
                <SelectItem value="tbd">TBD</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label className="text-xs text-zinc-400">Re-Roof</label>
            <Select
              onValueChange={(v) => updateField("reRoof", v as any)}
              value={projectDetailsForm.reRoof}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="yes">Yes</SelectItem>
                <SelectItem value="no">No</SelectItem>
                <SelectItem value="tbd">TBD</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-xs text-zinc-400">Storage</label>
            <Select
              onValueChange={(v) => updateField("storage", v as any)}
              value={projectDetailsForm.storage}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="yes">Yes</SelectItem>
                <SelectItem value="no">No</SelectItem>
                <SelectItem value="tbd">TBD</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label className="text-xs text-zinc-400">Backup</label>
            <Select
              onValueChange={(v) => updateField("backup", v as any)}
              value={projectDetailsForm.backup}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="yes">Yes</SelectItem>
                <SelectItem value="no">No</SelectItem>
                <SelectItem value="tbd">TBD</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-xs text-zinc-400">EV Chargers</label>
            <Select
              onValueChange={(v) => updateField("evChargers", v as any)}
              value={projectDetailsForm.evChargers}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="yes">Yes</SelectItem>
                <SelectItem value="no">No</SelectItem>
                <SelectItem value="tbd">TBD</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label className="text-xs text-zinc-400">
              Energy Management System
            </label>
            <Select
              onValueChange={(v) =>
                updateField("energyManagementSystem", v as any)
              }
              value={projectDetailsForm.energyManagementSystem}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="yes">Yes</SelectItem>
                <SelectItem value="no">No</SelectItem>
                <SelectItem value="tbd">TBD</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-xs text-zinc-400">Utility Bill Audit</label>
            <Select
              onValueChange={(v) =>
                updateField("utilityBillAudit", v as any)
              }
              value={projectDetailsForm.utilityBillAudit}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="yes">Yes</SelectItem>
                <SelectItem value="no">No</SelectItem>
                <SelectItem value="tbd">TBD</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label className="text-xs text-zinc-400">Community Solar</label>
            <Select
              onValueChange={(v) =>
                updateField("communitySolar", v as any)
              }
              value={projectDetailsForm.communitySolar}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="yes">Yes</SelectItem>
                <SelectItem value="no">No</SelectItem>
                <SelectItem value="tbd">TBD</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-xs text-zinc-400">Roof Age</label>
            <Input
              required
              onChange={(e) => updateField("roofAge", e.target.value)}
              value={projectDetailsForm.roofAge}
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs text-zinc-400">Roof Type</label>
            <Select
              onValueChange={(v) => updateField("roofCondition", v)}
              defaultValue={projectDetailsForm.roofCondition}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="asphalt-shingle-pitched">Asphalt Shingle (Pitched)</SelectItem>
                <SelectItem value="metal-standing-seam-pitched">Metal – Standing Seam (Pitched)</SelectItem>
                <SelectItem value="metal-corrugated-pitched">Metal – Corrugated (Pitched)</SelectItem>
                <SelectItem value="tile">Tile (Clay/Concrete/Slate)</SelectItem>
                <SelectItem value="tpo-pvc-epdm">TPO / PVC / EPDM (Flat Membrane)</SelectItem>
                <SelectItem value="modified-bitumen-bur">Modified Bitumen / BUR (Flat)</SelectItem>
                <SelectItem value="flat-metal">Flat Metal</SelectItem>
                <SelectItem value="flat-gravel">Flat Gravel</SelectItem>
                <SelectItem value="unknown">Unknown</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs text-zinc-400">Annual Usage (kWh)</label>
          <Input
            type="number"
            required
            onChange={(e) => updateField("annualUsage", Number(e.target.value))}
            value={projectDetailsForm.annualUsage || ""}
          />
        </div>
      </div>

      <div className="flex justify-end gap-2">
        <Button
          disabled={isFormLoading}
          onClick={handleBackClick}
          type="button"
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