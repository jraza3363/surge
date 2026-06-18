"use client"

import type React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"

interface SellerReviewFormProps {
  projectId: string
  onSubmit: () => void
  onCancel: () => void
}

export default function SellerReviewForm({ projectId, onSubmit, onCancel }: SellerReviewFormProps) {
  const [reviewed, setReviewed] = useState<string>("")
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    try {
      const response = await fetch(`/api/pipeline/${projectId}/tasks/seller-review`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reviewed: reviewed === "yes" })
      })
      if (response.ok) {
        toast.success("Seller review completed!")
        onSubmit()
      } else {
        const error = await response.json()
        toast.error(error.error || "Failed to save seller review")
      }
    } catch (error) {
      toast.error("An error occurred while processing your request")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 px-4">
      <Label className="text-white">Have you reviewed and accepted the Quick Quote?</Label>
      <RadioGroup value={reviewed} onValueChange={setReviewed} className="space-y-2">
        <div className="flex items-center space-x-2">
          <RadioGroupItem value="yes" id="yes" />
          <Label htmlFor="yes" className="text-white">Yes</Label>
        </div>
        <div className="flex items-center space-x-2">
          <RadioGroupItem value="no" id="no" />
          <Label htmlFor="no" className="text-white">No</Label>
        </div>
      </RadioGroup>
      <div className="flex justify-end gap-2 mt-4">
        <Button type="button" variant="cancel" onClick={onCancel}>
          Cancel
        </Button>
        <Button 
          type="submit" 
          variant="base" 
          disabled={!reviewed || isLoading}
        >
          {isLoading ? "Submitting..." : "Submit"}
        </Button>
      </div>
    </form>
  )
} 