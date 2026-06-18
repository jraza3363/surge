"use client";
import { Button } from "@/components/ui/button";
import MentorSelectionForm from "./task-forms/lead/mentor-selection-form";
import SurgeReviewForm from "./task-forms/lead/surge-review-form";
import AdditionalInfoForm from "./task-forms/lead/additional-info-form";
import PreliminaryDesignForm from "./task-forms/oppurtunity/preliminary-design-form";
import QuickQuoteForm from "./task-forms/oppurtunity/quick-quote-form";
import ClientReviewForm from "./task-forms/oppurtunity/client-review-form";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { usePathname } from "next/navigation";
import LeadRequestProposal from "./task-forms/lead/lead-request-proposal";
import useGetAllSubTasks from "@/hooks/getAllSubtask";
import { ScrollArea } from "@/components/ui/scroll-area";
import SellerReviewForm from "./task-forms/quick-quoted/seller-review";
import ClientReviewScheduled from "./task-forms/quick-quoted/client-review-schedule";
import AdjustmentCompleted from "./task-forms/quick-quoted/adjustment-completed";

import FinalProposalSigned from "./task-forms/final-proposal/final-proposal-signed";
import DepositPaid from "./task-forms/final-proposal/deposit-paid";
import BuildPartnerSigned from "./task-forms/allocating-partners/build-partner-signed";
import BuildPartnerSelected from "./task-forms/allocating-partners/build-partner-selected";
import FinancingAllocated from "./task-forms/allocating-partners/financing-allocated";
import SiteVisitScheduled from "./task-forms/site-assessment/site-visit-schedule";
import SiteVisitCompleted from "./task-forms/site-assessment/site-visit-completed";
import SiteAdjustmentCompleted from "./task-forms/site-assessment/SiteAdjustmentCompleted";
import FinalContractSent from "./task-forms/final-contract/final-contract-sent";
import FinalContractSigned from "./task-forms/final-contract/final-contract-signed";
import FinalPaid from "./task-forms/final-contract/final-paid";
import FinalProposalSent from "./task-forms/final-proposal/final-proposal-sent";
import ClientReviewCompleted from "./task-forms/quick-quoted/client-review-completed";
import UploadPackage from "./task-forms/engineering-permiting/upoad-package";
import PermitingApproved from "./task-forms/engineering-permiting/approved";
import PermitingPaid from "./task-forms/engineering-permiting/paid";
import PermitingCommission from "./task-forms/engineering-permiting/permiting-commission";
import InstallationEquipmentShipped from "./task-forms/installation/equipment-shipped";
import InstallationEquipmentLanded from "./task-forms/installation/equipment-landed";
import InstallationEquipmentStarted from "./task-forms/installation/equipment-started";
import InstallationEquipmentCompleted from "./task-forms/installation/equipment-completed";
import InstallationPaid from "./task-forms/installation/paid";
import CommissioningM2 from "./task-forms/installation/commissin-m2";
import InspectionCompleted from "./task-forms/pto/inspection-completed";
import InspectionScheduled from "./task-forms/pto/inspection-scheduled";
import PtoPaid from "./task-forms/pto/paid";
import SwitchedOn from "./task-forms/pto/switched-on";
import PartyCompleted from "./task-forms/pto/party-completed";
import InstallationEquipmentOrdered from "./task-forms/installation/equipment-ordered";
interface TaskModalManagerProps {
  projectId: string;
  isOpen: boolean;
  completionPercentage?: number;
  onClose: () => void;
  setIsOpen: any;
  currentTask: {
    subTaskId: string;
    taskType: string;
    taskLabel: string;
  } | null;
  isCompleted?: boolean;
}

export default function TaskModalManager({
  projectId,
  isOpen,
  completionPercentage,
  setIsOpen,
  onClose,
  currentTask,
  isCompleted = false,
}: TaskModalManagerProps) {
  // Only fetch when modal is open
  const [allSubtask, refetch, isAllallSubtaskLoading] =
    useGetAllSubTasks(projectId, isOpen);

  if (!currentTask) return null;

  const { subTaskId, taskType, taskLabel } = currentTask;

  const handleSubmit = async () => {
    // @ts-ignore
    await refetch(); // no TS error now
    onClose();
  };

  const renderForm = () => {
    // Lead section forms
    if (subTaskId === "lead") {
      if (taskType === "mentor") {
        return (
          <MentorSelectionForm
            projectId={projectId}
            onSubmit={handleSubmit}
            onCancel={onClose}
            completionPercentage={completionPercentage}
          />
        );
      }
      if (taskType === "surgeReview") {
        return (
          <SurgeReviewForm
            projectId={projectId}
            onSubmit={handleSubmit}
            onCancel={onClose}
            completionPercentage={completionPercentage}
          />
        );
      }
      if (taskType === "additionalInfo") {
        return (
          <AdditionalInfoForm
            projectId={projectId}
            onSubmit={handleSubmit}
            onCancel={onClose}
            completionPercentage={completionPercentage}
          />
        );
      }
      if (taskType === "requestProposal") {
        return (
          <LeadRequestProposal
            projectId={projectId}
            onSubmit={handleSubmit}
            onCancel={onClose}
            completionPercentage={completionPercentage}
          />
        );
      }
    }

    // Opportunity section forms
    if (subTaskId === "opportunity") {
      if (taskType === "preliminaryDesign") {
        return (
          <PreliminaryDesignForm
            projectId={projectId}
            onSubmit={handleSubmit}
            onCancel={onClose}
            completionPercentage={completionPercentage}
            
          />
        );
      }
      if (taskType === "quickQuoteGenerated") {
        return (
          <QuickQuoteForm
            projectId={projectId}
            onSubmit={handleSubmit}
            onCancel={onClose}
            completionPercentage={completionPercentage}

          />
        );
      }
      // Utility Bill Analyzed doesn't need a form, but we shouldn't reach here
      // since it's handled directly in the task-section component
    }

    // Quick Quoted section forms
    if (subTaskId === "quick-quoted") {
      // if (taskType === "clientReviewCompleted") {
      //   return <ClientReviewForm onSubmit={handleSubmit} onCancel={onClose} />
      // }
      if (taskType === "sellerReview") {
        return (
          <SellerReviewForm
            projectId={projectId}
            onSubmit={handleSubmit}
            onCancel={onClose}
            completionPercentage={completionPercentage}

          />
        );
      }
      if (taskType === "clientReviewScheduled") {
        return (
          <ClientReviewScheduled
            projectId={projectId}
            onSubmit={handleSubmit}
            onCancel={onClose}
            completionPercentage={completionPercentage}

          />
        );
      }
      if (taskType === "clientReviewCompleted") {
        return (
          <ClientReviewCompleted
            projectId={projectId}
            onSubmit={handleSubmit}
            onCancel={onClose}
            completionPercentage={completionPercentage}

          />
        );
      }
      if (taskType === "adjustmentsCompleted") {
        return <AdjustmentCompleted projectId={projectId} onSubmit={handleSubmit} onCancel={onClose}
        completionPercentage={completionPercentage}
        
        />
      }
    }
    // find proposal
    if (subTaskId === "final-proposal") {
      if (taskType === "finalProposalSent") {
        return <FinalProposalSent projectId={projectId} onSubmit={handleSubmit} onCancel={onClose} 
            completionPercentage={completionPercentage}
        />;
      }
      if (taskType === "finalProposalSigned") {
        return <FinalProposalSigned projectId={projectId} onSubmit={handleSubmit} onCancel={onClose}
            completionPercentage={completionPercentage}
         />;
      }
      if (taskType === "depositPaid") {
        return <DepositPaid projectId={projectId} onSubmit={handleSubmit} onCancel={onClose} 
            completionPercentage={completionPercentage}
        />;
      }
    }
    // Allocating Partners

    if (subTaskId === "allocating-partners") {
      if (taskType === "build-partner-selected") {
        return <BuildPartnerSelected projectId={projectId} onSubmit={handleSubmit} onCancel={onClose}
            completionPercentage={completionPercentage}
        />;
      }
      if (taskType === "build-partner-signed") {
        return <BuildPartnerSigned projectId={projectId} onSubmit={handleSubmit} onCancel={onClose}
            completionPercentage={completionPercentage}
        />;
      }
      if (taskType === "financing-allocated") {
        return <FinancingAllocated projectId={projectId} onSubmit={handleSubmit} onCancel={onClose} 
        completionPercentage={completionPercentage}
        />;
      }
    }
    // Site Assessment
    if (subTaskId === "site-assessment") {
      if (taskType === "sitevisit-schedule") {
        return <SiteVisitScheduled projectId={projectId} onSubmit={handleSubmit} onCancel={onClose} 
            completionPercentage={completionPercentage}
        />;
      }
      if (taskType === "sitevisit-complete") {
        return <SiteVisitCompleted projectId={projectId} onSubmit={handleSubmit} onCancel={onClose}
            completionPercentage={completionPercentage}
         />;
      }
      if (taskType === "adjustment-check") {
        return <SiteAdjustmentCompleted projectId={projectId} onSubmit={handleSubmit} onCancel={onClose} 
            completionPercentage={completionPercentage}
        />;
      }
    }
    // Final Contract
    if (subTaskId === "final-contract") {
      if (taskType === "send") {
        return <FinalContractSent projectId={projectId} onSubmit={handleSubmit} onCancel={onClose} 
            completionPercentage={completionPercentage}
        />;
      }
      if (taskType === "sign") {
        return <FinalContractSigned projectId={projectId} onSubmit={handleSubmit} onCancel={onClose} 
            completionPercentage={completionPercentage}
            isCompleted={isCompleted}
        />;
      }
      if (taskType === "pay") {
        return <FinalPaid projectId={projectId} onSubmit={handleSubmit} onCancel={onClose} 
            completionPercentage={completionPercentage}
        />;
      }
    }

    // Engineering Permitting
    if (subTaskId === "engineering-permitting") {
      if (taskType === "upload-package") {
        return <UploadPackage projectId={projectId} onSubmit={handleSubmit} onCancel={onClose} 
            completionPercentage={completionPercentage}
        />;
      }
      if (taskType === "approve") {
        return <PermitingApproved projectId={projectId} onSubmit={handleSubmit} onCancel={onClose} 
            completionPercentage={completionPercentage}
        />;
      }
      if (taskType === "pay") {
        return <PermitingPaid projectId={projectId} onSubmit={handleSubmit} onCancel={onClose} 
            completionPercentage={completionPercentage}
        />;
      }
      if (taskType === "commission") {
        return <PermitingCommission projectId={projectId} onSubmit={handleSubmit} onCancel={onClose} 
            completionPercentage={completionPercentage}
            isCompleted={isCompleted}
        />;
      }
    }

    // Installation
    if (subTaskId === "installation") {
      if (taskType === "order") {
        return <InstallationEquipmentOrdered projectId={projectId} onSubmit={handleSubmit} onCancel={onClose} 
            completionPercentage={completionPercentage}
        />;
      }
      if (taskType === "ship") {
        return <InstallationEquipmentShipped projectId={projectId} onSubmit={handleSubmit} onCancel={onClose} 
            completionPercentage={completionPercentage}
        />;
      }
      if (taskType === "land") {
        return <InstallationEquipmentLanded projectId={projectId} onSubmit={handleSubmit} onCancel={onClose} 
            completionPercentage={completionPercentage}
        />;
      }
      if (taskType === "start") {
        return <InstallationEquipmentStarted projectId={projectId} onSubmit={handleSubmit} onCancel={onClose}
            completionPercentage={completionPercentage}
         />;
      }
      if (taskType === "complete") {
        return <InstallationEquipmentCompleted projectId={projectId} onSubmit={handleSubmit} onCancel={onClose}
            completionPercentage={completionPercentage}
         />;
      }
      if (taskType === "pay") {
        return <InstallationPaid projectId={projectId} onSubmit={handleSubmit} onCancel={onClose}
            completionPercentage={completionPercentage}
         />;
      }
      if (taskType === "commission") {
        return <CommissioningM2 projectId={projectId} onSubmit={handleSubmit} onCancel={onClose}
            completionPercentage={completionPercentage}
            isCompleted={isCompleted}
         />;
      }
    }

    // PTO
    if (subTaskId === "pto") {
      if (taskType === "scheduled") {
        return <InspectionScheduled projectId={projectId} onSubmit={handleSubmit} onCancel={onClose}
            completionPercentage={completionPercentage}
         />;
      }
      if (taskType === "completed") {
        return <InspectionCompleted projectId={projectId} onSubmit={handleSubmit} onCancel={onClose} 
            completionPercentage={completionPercentage}
        />;
      }
      if (taskType === "pay") {
        return <PtoPaid projectId={projectId} onSubmit={handleSubmit} onCancel={onClose} 
            completionPercentage={completionPercentage}
        />;
      }
      if (taskType === "switch-on") {
        return <SwitchedOn projectId={projectId} onSubmit={handleSubmit} onCancel={onClose} 
            completionPercentage={completionPercentage}
        />;
      }
      if (taskType === "party-complete") {
        return <PartyCompleted projectId={projectId} onSubmit={handleSubmit} onCancel={onClose}
            completionPercentage={completionPercentage}
         />;
      }
    }
    
    // Default case - generic message
    return (
      <div className="text-center py-8">
        <p className="text-gray-400">No form available for this task type.</p>
        <Button variant="base" onClick={onClose} className="mt-4">
          Close
        </Button>
      </div>
    );
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent
        closeIconClass={"border rounded-full border  border-neutral-200 p-1"}
        onInteractOutside={(e) => {
          e.preventDefault();
        }}
        className="2xl:max-w-xl xl:max-w-[40%] lg:max-w-[50%] max-w-[80%] px-5 p-0  !bg-primaryGray !border-zinc-800 !rounded-xl text-white  overflow-x-hidden"
      >
        <ScrollArea className="max-h-[85vh] ">
          <DialogHeader className="flex flex-row h-16  px-4 items-center justify-between space-y-0 border-b-[1px] border-neutral-800 ">
            <DialogTitle className="text-xl font-normal text-white tracking-wider">
              {isCompleted ? `View ${taskLabel}` : (taskLabel || "NEW PROJECT")}
            </DialogTitle>
          </DialogHeader>
          <div className="py-4 ">{renderForm()}</div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}