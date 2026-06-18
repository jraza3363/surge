"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { getMentor } from "@/actions/lead"
import { useUser } from "@clerk/nextjs"
import { toast } from "sonner"
import { getDataWithDetails } from "@/actions/products"
import { LoaderCircle } from "lucide-react"
import { useQuery } from "@tanstack/react-query"

interface MentorSelectionFormProps {
  projectId: string
  onSubmit: () => void
  onCancel: () => void
  completionPercentage?: number
}

export default function MentorSelectionForm({projectId, onSubmit, onCancel, completionPercentage }: MentorSelectionFormProps) {
  const [selectedMentor, setSelectedMentor] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [projectData, setProjectData] = useState<any>(null)
  const { user } = useUser()

  const {
    data: mentorData = [],
    isLoading: mentorsLoading,
  } = useQuery({
    queryKey: ["mentor-list", projectId],
    queryFn: async () => {
      const result = await getMentor(projectId)
      if (!result.success) {
        throw new Error(result.message || "Failed to fetch mentors")
      }
      return result.data as unknown as { email: string; firstName: string; lastName: string }[]
    },
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
    // onError: (error: unknown) => {
    //   if (error instanceof Error) {
    //     toast.error(error.message)
    //   }
    // },
  })

  // Fetch project details
  useEffect(() => {
    const fetchProjectData = async () => {
      const result = await getDataWithDetails(projectId)
      if (result.success) {
        setProjectData(result.data)
      }
    }
    fetchProjectData()
  }, [projectId])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    const mentor = mentorData.find((mentor) => mentor.email === selectedMentor)
    
    if(mentor && projectData && user) {
      try {
        // Send mentor selection and invitation in one API call
        const response = await fetch(`/api/pipeline/${projectId}/mentor`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            mentorId: mentor.email,
            mentorEmail: mentor.email,
            mentorName: `${mentor.firstName} ${mentor.lastName}`,
            sellerEmail: user.primaryEmailAddress || user.emailAddresses?.[0]?.emailAddress || '',
            sellerName: `${user.firstName} ${user.lastName}`,
          })
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Failed to send mentor invitation');
        }
        onSubmit()
      } catch (error) {
        console.error('Error in mentor selection process:', error)
      }
    }
    setIsLoading(false)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 w-full px-4">
      <h1>Please select a mentor. An invitation will be sent to them.</h1>
      <Select value={selectedMentor} onValueChange={setSelectedMentor}>
        <SelectTrigger className="w-full h-14 rounded-full relative" disabled={mentorsLoading}>
          {mentorsLoading && (
            <LoaderCircle className="absolute right-10 h-4 w-4 animate-spin text-white" />
          )}
          <SelectValue placeholder={mentorsLoading ? "Loading mentors..." : "Select a mentor"} />
        </SelectTrigger>
        {!mentorsLoading && (
          <SelectContent className=" capitalize">
            {mentorData.map((mentor) => (
              <SelectItem key={mentor.email} value={mentor.email}>
                {mentor.firstName} {mentor.lastName}
              </SelectItem>
            ))}
          </SelectContent>
        )}
      </Select>

      <div className="flex justify-end gap-2 mt-4 pr-4">
        <Button type="button" variant="cancel" onClick={onCancel}>
          Cancel
        </Button>
        <Button 
          type="submit" 
          variant="base" 
          disabled={!selectedMentor || isLoading || !projectData}
        >
          {isLoading ? "Sending.." : "Send"}
        </Button>
      </div>
    </form>
  )
}

