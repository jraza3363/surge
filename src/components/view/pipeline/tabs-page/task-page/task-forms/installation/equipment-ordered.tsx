"use client"
import { installationEquipmentOrderedAction } from '@/actions/installation';
import { Button } from '@/components/ui/button';
import React, { useState } from 'react'

type Props = {
    projectId: string;
    onSubmit: () => void;
    onCancel: () => void;
    completionPercentage?:number
}

const InstallationEquipmentOrdered = ({projectId,onSubmit,onCancel,completionPercentage}: Props) => {
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    await installationEquipmentOrderedAction(projectId);
    onSubmit();
    onCancel(); 
    setIsLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 px-4">
      <h1 className='text-primaryLight'>By clicking the button below, you’ll send a draft of a product order email to projects@usesurge.com so they can work with the vendor directly</h1>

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


export default InstallationEquipmentOrdered