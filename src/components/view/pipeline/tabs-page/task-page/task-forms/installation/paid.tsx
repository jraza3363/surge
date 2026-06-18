import React from 'react'

type Props = {
    projectId: string;
    onSubmit: () => void;
    onCancel: () => void;
    completionPercentage?:number
}

const InstallationPaid = ({projectId,onSubmit,onCancel,completionPercentage}: Props) => {
  return (
    <div>Paid</div>
  )
}

export default InstallationPaid