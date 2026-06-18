"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "sonner"
import { Input } from "@/components/ui/input"

// --- Client Review Form ---
interface Seller {
  name: string;
  email: string;
}

interface ClientReviewFormProps {
  projectId: string;
  onSubmit: () => void;
  onCancel: () => void;
  sellerName: string;
  clientName: string;
  projectName: string;
  teamEmail: string;
  sellers: Seller[];
}

const clientReviewCompleteOptions = [
  { value: "Closed, ready to send LOI", label: "Closed, ready to send LOI" },
  { value: "Wants LOI but adjustments needed", label: "Wants LOI but adjustments needed" },
  { value: "Likes results but needs time to review", label: "Likes results but needs time to review" },
  { value: "Likes results but not ready now", label: "Likes results but not ready now" },
  { value: "No show", label: "No show" },
  { value: "Lost, client declined", label: "Lost, client declined" },
  { value: "Abandoned (Surge declined)", label: "Abandoned (Surge declined)" },
];

export default function ClientReviewForm({
  projectId,
  onSubmit,
  onCancel,
  sellerName,
  clientName,
  projectName,
  teamEmail,
}: ClientReviewFormProps) {
  const [outcome, setOutcome] = useState("");
  const [reason, setReason] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [clientEmail, setClientEmail] = useState("");

  const needsReason = outcome === "Lost, client declined" || outcome === "Abandoned (Surge declined)";
  const needsAdjustments = outcome === "Wants LOI but adjustments needed";

  useEffect(() => {
    console.log("\n🔵 ===== CLIENT REVIEW FORM INITIALIZATION =====");
    console.log("📝 Initial data:", {
      projectId,
      clientEmail,
      clientName,
      sellerName,
      projectName,
    });
  }, [projectId, clientEmail, clientName, sellerName, projectName]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await fetch(`/api/pipeline/${projectId}/client-review`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: outcome,
          reasonText: reason,
          sellerName,
          clientName,
          projectName,
          teamEmail,
        }),
      });

      if (response.ok) {
        if (outcome === "Wants LOI but adjustments needed") {
          toast.success("Email sent to projects@usesurge.com with adjustment details");
        } else if (outcome === "Closed, ready to send LOI") {
          toast.success("Ready to generate LOI");
        }
        toast.success("Client review outcome saved successfully");
        onSubmit();
      } else {
        const error = await response.json();
        toast.error(error.error || "Failed to save client review outcome");
      }
    } catch (error) {
      toast.error("An error occurred while processing your request");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 px-4">
      <div className="space-y-2">
        <Label className="text-white">Status:</Label>
        <select
          className="w-full p-2 border rounded text-primaryBlack"
          value={outcome}
          onChange={e => setOutcome(e.target.value)}
        >
          <option value="">Make a selection</option>
          {clientReviewCompleteOptions.map(opt => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      </div>
      {(needsReason || needsAdjustments) && (
        <div className="mt-4">
          <Label className="block text-sm font-medium text-white mb-1">
            {needsAdjustments ? "What adjustments are needed?" : "Why?"}
          </Label>
          <textarea
            className="w-full p-2 bg-gray-900 border border-gray-700 rounded-md text-white"
            rows={4}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder={needsAdjustments ? "Describe needed adjustments" : "Why?"}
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
          disabled={!outcome || ((needsReason || needsAdjustments) && !reason) || isLoading}
        >
          {isLoading ? "Submitting..." : "Submit"}
        </Button>
      </div>
    </form>
  );
}

// --- Client Review Scheduled Form ---
interface ClientReviewScheduledFormProps {
  projectId: string;
  onSubmit: () => void;
  onCancel: () => void;
  clientEmail: string;
  clientName: string;
  sellerName: string;
  projectName: string;
}

export function ClientReviewScheduledForm({
  projectId,
  onSubmit,
  onCancel,
  clientEmail,
  clientName,
  sellerName,
  projectName,
}: ClientReviewScheduledFormProps) {
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    console.log("\n🔵 ===== CLIENT REVIEW FORM INITIALIZATION =====");
    console.log("📝 Initial data:", {
      projectId,
      clientEmail,
      clientName,
      sellerName,
      projectName
    });
  }, [projectId, clientEmail, clientName, sellerName, projectName]);

  const handleSendEmail = async () => {
    setIsLoading(true);
    console.log("\n🔵 ===== CLIENT REVIEW FORM SUBMISSION =====");
    console.log("📝 Form data:", {
      projectId,
      clientEmail,
      clientName,
      sellerName,
      projectName
    });
    
    try {
      const requestBody = {
        scheduled: true,
        clientEmail,
        clientName,
        sellerName,
        projectName,
      };
      
      console.log("📦 Request body being sent:", requestBody);
      
      const response = await fetch(`/api/pipeline/${projectId}/tasks/client-review-scheduled`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody),
      });
      
      console.log("📡 API Response status:", response.status);
      const responseData = await response.json();
      console.log("📡 API Response data:", responseData);
      
      if (response.ok) {
        console.log("✅ Email sent successfully!");
        toast.success("Email sent to client!");
        onSubmit();
      } else {
        console.error("❌ API Error:", responseData);
        toast.error(responseData.error || "Failed to send email.");
      }
    } catch (e) {
      console.error("❌ Network Error:", e);
      toast.error("Error sending email.");
    } finally {
      setIsLoading(false);
      console.log("🔵 ===== CLIENT REVIEW FORM SUBMISSION COMPLETED =====\n");
    }
  };

  return (
    <div className="space-y-4 px-6">
      <div className="space-y-2">
        <Label>Client Email</Label>
        <Input
          type="email"
          value={clientEmail}
          readOnly
          className="w-full px-2 py-1.5 border rounded bg-gray-100 text-primaryBlack"
          placeholder="Client email"
        />
      </div>
      <div className="space-y-2">
        <Label>Client Name</Label>
        <Input
          type="text"
          value={clientName}
          readOnly
          className="w-full px-2 py-1.5 border rounded bg-gray-100 text-primaryBlack"
          placeholder="Client name"
        />
      </div>
      <div className="space-y-2">
        <Label>Seller Name</Label>
        <Input
          type="text"
          value={sellerName}
          readOnly
          className="w-full px-2 py-1.5 border rounded bg-gray-100 text-primaryBlack"
          placeholder="Seller name"
        />
      </div>
      <div className="space-y-2">
        <Label>Project Name</Label>
        <Input
          type="text"
          value={projectName}
          readOnly
          className="w-full px-2 py-1.5 border rounded bg-gray-100 text-primaryBlack"
          placeholder="Project name"
        />
      </div>
      <div className="flex justify-end gap-2 mt-4">
        <Button type="button" variant="cancel" onClick={onCancel}>
          Cancel
        </Button>
        <Button
          onClick={handleSendEmail}
          disabled={isLoading}
          variant="base"
        >
          {isLoading ? "Sending..." : "Send Email"}
        </Button>
      </div>
    </div>
  );
}

