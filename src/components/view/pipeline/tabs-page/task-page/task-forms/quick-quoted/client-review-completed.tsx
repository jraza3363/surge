"use client";

import type React from "react";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { clientReviewCompleted } from "@/actions/quick-quoted/index";
import { toast } from "sonner";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface ClientReviewCompletedProps {
  onSubmit: () => void;
  onCancel: () => void;
  projectId: string;
  completionPercentage?:number
  // projectDetails: {
  //   clientEmail: string;
  //   clientName: string;
  //   clientCompanyName: string;
  //   projectAddress: string;
  //   systemSize: number;
  //   depositAmount: number;
  //   mentorEmail: string;
  //   mentorFullName: string;
  // };
}

export default function ClientReviewCompleted({
  onSubmit,
  onCancel,
  projectId,
  completionPercentage
}: ClientReviewCompletedProps) {
  const [outcome, setOutcome] = useState("");
  const [reason, setReason] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const needsReason = outcome === "lost" || outcome === "abandoned";
  const needsAdjustments = outcome === "adjustments";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // Map the UI outcome values to the schema status values
      const statusMap: Record<string, string> = {
        ready: "closed_loi",
        adjustments: "adjustments_needed",
        review: "needs_time",
        "not-ready": "not_ready",
        "no-show": "no_show",
        lost: "lost_declined",
        abandoned: "abandoned",
      };

      const result = await clientReviewCompleted({
        projectId,
        status: statusMap[outcome],
        reasonText: reason,
      });

      if (result.success) {
        // toast.success("Success: Client review status updated successfully");
        // console.log("Success: Client review status updated successfully");
        onSubmit();
      } else {
        toast.error(result.error || "Failed to update client review status");
        // console.log(result.error || "Failed to update client review status");
        
      }
    } catch (error) {
      console.log("Error submitting client review:", error);
      toast.error("An unexpected error occurred");
      console.log("An unexpected error occurred");
      
    } finally {
      setIsLoading(false);
    }
  };

  const outcomes = [
    { value: "ready", label: "Closed, ready to send LOI" },
    { value: "adjustments", label: "Wants LOI but adjustments needed" },
    { value: "review", label: "Likes results but needs time to review" },
    { value: "not-ready", label: "Likes results but not ready now" },
    { value: "no-show", label: "No show" },
    { value: "lost", label: "Lost, client declined" },
    { value: "abandoned", label: "Abandoned (Surge declined)" },
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-4 px-4">
      <Select value={outcome} onValueChange={setOutcome}>
        <SelectTrigger className="w-full h-10">
          <SelectValue placeholder="Select an outcome" />
        </SelectTrigger>
        <SelectContent className="">
          {outcomes.map((item) => (
            <SelectItem
              key={item.value}
              value={item.value}
              className="focus:bg-gray-800 focus:text-white"
            >
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {needsReason && (
        <div className="mt-4">
          <Label className="block text-sm font-medium  mb-1 p-2">
            {needsAdjustments ? "What adjustments are needed?" : "Why?"}
          </Label>
          <Textarea
            className="w-full p-2 rounded-xl "
            rows={4}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder={
              needsAdjustments ? "Describe needed adjustments" : "Why?"
            }
          />
        </div>
      )}

      <div className="flex justify-end gap-2 mt-4">
        <Button type="button" variant="cancel" onClick={onCancel}>
          Cancel
        </Button>
        <Button
          type="submit"
          variant="base" 
          disabled={
            !outcome ||
            (needsReason && !reason) ||
            isLoading
          }
        >
          {isLoading ? "Submitting..." : "Submit"}
        </Button>
      </div>
    </form>
  );
}
