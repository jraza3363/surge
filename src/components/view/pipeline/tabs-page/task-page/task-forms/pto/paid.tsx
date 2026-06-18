import React from 'react'

type Props = {
    projectId: string;
    onSubmit: () => void;
    onCancel: () => void;
    completionPercentage?:number
}

const PtoPaid = ({projectId,onSubmit,onCancel,completionPercentage}: Props) => {
  return (
    <div>Paid</div>
  )
}

export default PtoPaid