"use client";
import type React from "react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { clientReviewScheduled } from "@/actions/quick-quoted/index";

interface ClientReviewScheduledProps {
  projectId: string;
  onSubmit: () => void;
  onCancel: () => void;
  completionPercentage?:number
}

export default function ClientReviewScheduled({
  projectId,
  onSubmit,
  onCancel,
  completionPercentage
}: ClientReviewScheduledProps) {
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      // Fetch client and seller info from the backend
      const detailsRes = await fetch(`/api/pipeline/${projectId}/details`);
      const details = await detailsRes.json();
      const productRes = await fetch(`/api/pipeline/${projectId}/product`);
      const product = await productRes.json();
      let sellerName = "";
      if (product?.user) {
        sellerName = `${product.user.firstName || ''} ${product.user.lastName || ''}`.trim();
      }
      const clientEmail = details?.contactDetails?.contact?.contactEmail || "";
      const clientName = details?.contactDetails?.contact?.name || "";
      const projectName = details?.contactDetails?.companyName || "";
      // Call the API route to send the email
      console.log('[ClientReviewScheduled] Sending email to:', clientEmail, 'for project:', projectId);
      const response = await fetch(`/api/pipeline/${projectId}/tasks/client-review-scheduled`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scheduled: true,
          clientEmail,
          clientName,
          sellerName,
          projectName
        })
      });
      if (response.ok) {
        console.log('[ClientReviewScheduled] Email sent successfully to:', clientEmail);
        // Now update the DB to mark the task as complete
        await clientReviewScheduled(projectId);
        onSubmit();
        onCancel();
      } else {
        console.log('[ClientReviewScheduled] Failed to send email to:', clientEmail);
      }
    } catch (err) {
      console.log('[ClientReviewScheduled] Error sending email:', err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 px-4">
      <h1>I'm doing this offline personally</h1>

      <div className="flex justify-end gap-2 mt-4">
        <Button type="button" variant="cancel" onClick={onCancel}>
          Cancel
        </Button>
        <Button
          type="submit"
          variant="base"
          disabled={isLoading}
          className={isLoading ? "cursor-not-allowed" : ""}
        >
          {isLoading ? "Loading..." : "Send Email"}
        </Button>
      </div>
    </form>
  );
}
