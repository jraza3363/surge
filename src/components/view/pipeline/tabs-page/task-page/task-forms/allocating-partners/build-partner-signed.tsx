import React, { useState } from 'react'
import { BooleanBox } from '@/components/common/boolean-box'
import toast from 'react-hot-toast'

type Props = {
    projectId: string;
    onSubmit: () => void;
    onCancel: () => void;
    completionPercentage?:number
}

const BuildPartnerSigned = ({projectId,onSubmit,onCancel,completionPercentage}: Props) => {
  const [isComplete, setIsComplete] = useState<boolean | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (isComplete === false) {
      onCancel()
      return
    }
    try {
      setIsLoading(true)
      const res = await fetch(`/api/pipeline/${projectId}/tasks/allocating-partners/build-partner-signed`, { method: 'POST' })
      if (!res.ok) throw new Error('Failed to mark build partner signed')
      toast.success('Build Partner Signed saved')
      onSubmit()
      onCancel()
    } catch (err:any) {
      toast.error(err.message || 'Something went wrong')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <BooleanBox
      title="Have all partners signed?"
      isComplete={isComplete}
      isLoading={isLoading}
      setIsComplete={setIsComplete}
      onCancel={onCancel}
      onSubmit={handleSubmit}
    />
  )
}

export default BuildPartnerSigned