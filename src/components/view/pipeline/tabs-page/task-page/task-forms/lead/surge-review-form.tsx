"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { reviewQualification } from "@/actions/lead"
import { toast } from "sonner"
import { BooleanBox } from "@/components/common/boolean-box"

interface SurgeReviewFormProps {
  projectId: string
  onSubmit: () => void
  onCancel: () => void
  completionPercentage?: number
}

export default function SurgeReviewForm({ projectId, onSubmit, onCancel, completionPercentage }: SurgeReviewFormProps) {
  const [reviews, setReviews] = useState<boolean | null>(null)
  const [additionalInfo, setAdditionalInfo] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    if (reviews !== null) {
      const response = await reviewQualification(projectId, reviews, additionalInfo)
      if (response?.success) {
        // toast.success("Email sent to seller!")
        console.log("Email sent to seller!");
        
      }
      onSubmit()
      setIsLoading(false)
    }
  }

  return (
    <BooleanBox
      title="Do we need any additional information to qualify?"
      onSubmit={handleSubmit}
      isComplete={reviews}
      isLoading={isLoading}
      setIsComplete={setReviews}
      onCancel={onCancel}
      showAdditionalInfo={reviews ?? false}
      additionalInfo={additionalInfo}
      setAdditionalInfo={setAdditionalInfo}
      additionalInfoLabel="Additional information needed:"
      additionalInfoPlaceholder="Describe what information is needed"
      additionalInfoRequired={true}
    />
  )
}

