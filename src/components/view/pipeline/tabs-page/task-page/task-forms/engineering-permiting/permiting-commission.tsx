import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import toast from 'react-hot-toast'

type Props = {
    projectId: string;
    onSubmit: () => void;
    onCancel: () => void;
    completionPercentage?:number;
    isCompleted?: boolean;
}

const PermitingCommission = ({projectId,onSubmit,onCancel,completionPercentage,isCompleted = false}: Props) => {
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleConfirmCommission = async () => {
    try {
      setIsSubmitting(true)
      
      const res = await fetch(`/api/pipeline/${projectId}/tasks/commission-m1`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      })

      if (!res.ok) {
        throw new Error('Failed to mark commission as sent')
      }

      toast.success('Commission M1 has been marked as sent')
      onSubmit()
    } catch (error) {
      console.error('Error marking commission M1:', error)
      toast.error('Failed to mark commission as sent')
    } finally {
      setIsSubmitting(false)
    }
  }

  // View-only mode for completed tasks
  if (isCompleted) {
    return (
      <div className="space-y-4 px-4">
        <div className="bg-green-900/20 border border-green-500/30 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-4 h-4 rounded-full bg-green-500 flex items-center justify-center">
              <div className="w-2 h-2 bg-white rounded-full"></div>
            </div>
            <span className="text-green-400 font-medium">Commission M1 Sent</span>
          </div>
          <p className="text-sm text-gray-300">
            The M1 commission (20% of total commission) has been sent to seller and mentor.
          </p>
        </div>
        
        <div className="space-y-2">
          <label className="block text-sm font-medium text-white">Commission Status</label>
          <p className="text-sm text-gray-300">M1 Commission: 20% of total commission sent</p>
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-white">Recipients</label>
          <p className="text-sm text-gray-300">Seller and Mentor have been notified</p>
        </div>

        <div className="flex justify-end gap-2 mt-6">
          <Button type="button" variant="cancel" onClick={onCancel}>
            Close
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4 px-4">
      <div className="text-left">
        <p className="text-lg text-white mb-6">
          Commission has been sent ?
        </p>
      </div>

      <div className="flex justify-center gap-4">
        <Button 
          type="button" 
          variant="cancel" 
          onClick={onCancel}
        >
          No
        </Button>
        <Button 
          type="button" 
          variant="base" 
          onClick={handleConfirmCommission}
          disabled={isSubmitting}
        >
          {isSubmitting ? "Processing..." : "Yes"}
        </Button>
      </div>
    </div>
  )
}

export default PermitingCommission