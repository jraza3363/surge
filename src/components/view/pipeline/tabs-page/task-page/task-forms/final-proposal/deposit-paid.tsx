import React from 'react'

type Props = {
    projectId: string;
    onSubmit: () => void;
    onCancel: () => void;
    completionPercentage?:number
}

const DepositPaid = ({projectId,onSubmit,onCancel,completionPercentage}: Props) => {
  return (
    <div>DepositPaid</div>
  )
}

export default DepositPaid