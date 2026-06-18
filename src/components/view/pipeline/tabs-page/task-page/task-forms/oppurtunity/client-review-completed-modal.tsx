import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

const clientReviewCompleteOptions = [
  "Closed, ready to send LOI",
  "Wants LOI but adjustments needed",
  "Likes results but needs time to review",
  "Likes results but not ready now",
  "No show",
  "Lost, client declined",
  "Abandoned (Surge declined)",
];

export default function ClientReviewCompletedModal({
  sellers = [],
  onComplete,
  onCancel,
  loading = false,
}: {
  sellers: { name: string; email: string }[];
  onComplete: (data: {
    seller: string;
    outcome: string;
    notes?: string;
  }) => void;
  onCancel: () => void;
  loading?: boolean;
}) {
  const [seller, setSeller] = useState("");
  const [outcome, setOutcome] = useState("");
  const [notes, setNotes] = useState("");

  const needsNotes =
    outcome === "Wants LOI but adjustments needed" ||
    outcome === "Lost, client declined" ||
    outcome === "Abandoned (Surge declined)";

  const notesPlaceholder =
    outcome === "Wants LOI but adjustments needed"
      ? "What adjustments are needed?"
      : "Why?";

  const canSubmit = seller && outcome && (!needsNotes || notes.trim());

  return (
    <div className="space-y-6 px-6 py-4">
      <h2 className="text-2xl font-semibold text-white mb-2">Client Review Completed</h2>
      <div className="space-y-2">
        <Label>Seller</Label>
        <select
          className="w-full p-2 border rounded text-primaryBlack"
          value={seller}
          onChange={e => setSeller(e.target.value)}
        >
          <option value="">Select seller</option>
          {sellers.map(s => (
            <option key={s.email} value={s.email}>{s.name} ({s.email})</option>
          ))}
        </select>
      </div>
      <div className="space-y-2">
        <Label>Outcome of the client review meeting:</Label>
        <div className="flex flex-col gap-2">
          {clientReviewCompleteOptions.map(opt => (
            <label key={opt} className="flex items-center gap-2 text-white">
              <Input
                type="radio"
                name="outcome"
                value={opt}
                checked={outcome === opt}
                onChange={() => setOutcome(opt)}
              />
              {opt}
            </label>
          ))}
        </div>
      </div>
      {needsNotes && (
        <div className="space-y-2">
          <Label>{notesPlaceholder}</Label>
          <textarea
            className="w-full p-2 border rounded text-primaryBlack"
            rows={4}
            value={notes}
            onChange={e => setNotes(e.target.value)}
            placeholder={notesPlaceholder}
          />
        </div>
      )}
      <div className="flex justify-end gap-2 mt-4">
        <Button type="button" variant="cancel" onClick={onCancel}>
          Cancel
        </Button>
        <Button
          type="button"
          variant="base"
          disabled={!canSubmit || loading}
          onClick={() => onComplete({ seller, outcome, notes })}
        >
          {loading ? "Processing..." : "Complete"}
        </Button>
      </div>
    </div>
  );
} 