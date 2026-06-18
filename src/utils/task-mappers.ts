import type { TaskData } from "@/types/task-types";

/**
 * Maps MongoDB data to the TaskData structure used by the front-end components
 */
export function mapMongoDBToTaskData(
  allSubtasks: any[] = [],

  leadDoc: any | null,
  opportunityDoc: any | null,
  // allSubtasks: any[] = [],
  quickQuotedDoc: any | null,
  finalProposalDoc: any | null,
  allocatingPartnersDoc: any | null,
  siteAssessmentDoc: any | null,
  finalContractDoc:any,
  EngineeringPermittingDoc:any,
  installationDoc:any,
  ptoDoc:any
): TaskData[] {
  console.log("allSubtasks", allSubtasks);
  // Create a map of all subtasks by subTaskId for easy lookup
  // const subtasksMap = new Map()
  // if (Array.isArray(allSubtasks)) {
  //   allSubtasks.forEach((subtask) => {
  //     if (subtask && subtask.subTaskId) {
  //       subtasksMap.set(subtask.subTaskId, subtask)
  //     }
  //   })
  // }

  // Define all sections with their tasks
  const sections = [
    {
      subTaskId: "lead",
      title: "Lead",
      tasks: [
        { type: "mentor", label: "Select Mentor", checked: false },
        {
          type: "surgeReview",
          label: "Surge Review & Qualification",
          checked: false,
        },
        {
          type: "additionalInfo",
          label: "Submit Additional Info",
          checked: false,
        },
        { type: "requestProposal", label: "Request Proposal", checked: false },
      ],
    },
    {
      subTaskId: "opportunity",
      title: "Opportunity",
      tasks: [
        // { type: "utilityBill", label: "Utility Bill Analyzed", checked: false },
        {
          type: "preliminaryDesign",
          label: "Preliminary Design Completed",
          checked: false,
        },
        {
          type: "quickQuoteGenerated",
          label: "Quick Quote Generated",
          checked: false,
        },
      ],
    },
    {
      subTaskId: "quick-quoted",
      title: "Quick Quoted",
      tasks: [
        { type: "sellerReview", label: "Seller Review", checked: false },
        {
          type: "clientReviewScheduled",
          label: "Client Review Scheduled",
          checked: false,
        },
        {
          type: "clientReviewCompleted",
          label: "Client Review Completed",
          checked: false,
        },
        ...(quickQuotedDoc?.clientReviewCompleted?.adjustmentsNeeded
          ? [
              {
                type: "adjustmentsCompleted",
                label: "Adjustments Completed",
                checked: false,
              },
            ]
          : []),
      ],
    },
    {
      subTaskId: "final-proposal",
      title: "Final Proposal",
      tasks: [
        {
          type: "finalProposalSent",
          label: "Final Proposal Sent",
          checked: false,
        },
        {
          type: "finalProposalSigned",
          label: "Final Proposal Signed",
          checked: false,
        },
        { type: "depositPaid", label: "Deposit Paid", checked: false },
      ],
    },
    {
      subTaskId: "allocating-partners",
      title: "Allocating Partners",
      tasks: [
        {
          type: "build-partner-selected",
          label: "Build Partner Selected",
          checked: false,
        },
        { type: "build-partner-signed", label: "Build Partner Signed", checked: false },
        {
          type: "financing-allocated",
          label: "Financing Allocated",
          checked: false,
        },
      ],
    },
    {
      subTaskId: "site-assessment",
      title: "Site Assessment",
      tasks: [
        { type: "sitevisit-schedule", label: "Site Visit Scheduled", checked: false },
        { type: "sitevisit-complete", label: "Site Visit Completed", checked: false },
        { type: "adjustment-check", label: "Adjustments Completed", checked: false },
      ],
    },
    {
      subTaskId: "final-contract",
      title: "Final Contract",
      tasks: [
        {
          type: "send",
          label: "Final Contract Sent for Signature",
          checked: false,
        },
        { type: "sign", label: "Final Contract Signed", checked: false },
        { type: "pay", label: "10% Paid", checked: false },
      ],
    },
    {
      subTaskId: "engineering-permitting",
      title: "Engineering + Permitting",
      tasks: [
        {
          type: "upload-package",
          label: "Upload and send permit package ",
          checked: false,
        },
        { type: "approve", label: "Permit Approved", checked: false },
        { type: "pay", label: "50% Paid", checked: false },
        { type: "commission", label: "Commission M1", checked: false },
      ],
    },
    {
      subTaskId: "installation",
      title: "Installation",
      tasks: [
        { type: "order", label: "Equipment Ordered", checked: false },
        { type: "ship", label: "Equipment Shipped", checked: false },
        { type: "land", label: "Equipment Landed", checked: false },
        { type: "start", label: "Installation Started", checked: false },
        { type: "complete", label: "Installation Completed", checked: false },
        { type: "pay", label: "35% Paid", checked: false },
        { type: "commission", label: "Commission M2", checked: false },
      ],
    },
    {
      subTaskId: "pto",
      title: "PTO",
      tasks: [
        { type: "scheduled", label: "Inspection Scheduled", checked: false },
        { type: "completed", label: "Inspection Completed", checked: false },
        { type: "pay", label: "5% Paid", checked: false },
        { type: "switch-on", label: "System Switched On", checked: false },
        { type: "party-complete", label: "PTO Party Complete", checked: false },
      ],
    },
  ];

  // Update task status based on MongoDB data
  const result = sections.map((section) => {
    // Get the corresponding subtask from the map
    // const subtask = subtasksMap.get(section.subTaskId)

    // If we have data for this subtask, update the checked status
    // if (subtask && Array.isArray(subtask.tasks)) {
    //   return {
    //     ...section,
    //     tasks: section.tasks.map((task) => {
    //       // Find the corresponding task in the subtask data
    //       const subtaskTask = subtask.tasks.find((t: any) => t.type === task.type)

    //       // Update the checked status if we found the task
    //       return {
    //         ...task,
    //         checked: subtaskTask ? subtaskTask.checked : false,
    //       }
    //     }),
    //   }
    // }

    // Special handling for Lead section if we have leadDoc
    if (section.subTaskId === "lead" && leadDoc) {
      return {
        ...section,
        tasks: section.tasks.map((task) => {
          if (task.type === "mentor") {
            return { ...task, checked: leadDoc.mentor?.completed || false };
          }
          if (task.type === "surgeReview") {
            return {
              ...task,
              checked:
                leadDoc?.surgeReview?.reviewQualification === true
                  ? true
                  : leadDoc.surgeReview?.completed || false,
            };
          }
          if (task.type === "additionalInfo") {
            return {
              ...task,
              checked:
                leadDoc?.surgeReview?.reviewQualification === false
                  ? true
                  : !!leadDoc.additionalInfo,
            };
          }
          if (task.type === "requestProposal") {
            return {
              ...task,
              checked:
                leadDoc?.surgeReview?.reviewQualification === false
                  ? true
                  : !!leadDoc.requestProposal?.completed,
            };
          }
          return task;
        }),
      };
    }

    // Special handling for Opportunity section if we have opportunityDoc
    if (section.subTaskId === "opportunity" && opportunityDoc) {
      return {
        ...section,
        tasks: section.tasks.map((task) => {
          // if (task.type === "utilityBill") {
          //   return { ...task, checked: opportunityDoc.utilityBill || false };
          // }
          if (task.type === "preliminaryDesign") {
            return {
              ...task,
              checked: opportunityDoc.preliminaryDesign || false,
            };
          }
          if (task.type === "quickQuoteGenerated") {
            return {
              ...task,
              checked: opportunityDoc.quickQuoteGenerated?.completed || false,
            };
          }
          return task;
        }),
      };
    }
    // Special handling for Quick Quoted section if we have opportunityDoc
    if (section.subTaskId === "quick-quoted" && quickQuotedDoc) {
      return {
        ...section,
        tasks: section.tasks.map((task) => {
          if (task.type === "sellerReview") {
            return {
              ...task,
              checked:
                quickQuotedDoc.sellerReview?.completed ||
                false,
            };
          }
          if (task.type === "clientReviewScheduled") {
            return {
              ...task,
              checked:
                quickQuotedDoc.clientReviewScheduled
                   || false,
            };
          }
          if (task.type === "clientReviewCompleted") {
            return {
              ...task,
              checked:
                quickQuotedDoc?.clientReviewCompleted
                  ?.completed || false,
            };
          }
          if (task.type === "adjustmentsCompleted") {
            return {
              ...task,
              checked:
                quickQuotedDoc?.adjustmentCompleted|| false,
            };
          }
          return task;
        }),
      };
    }
    // Special handling for Final Proposal section if we have opportunityDoc
    if (section.subTaskId === "final-proposal" && finalProposalDoc) {
      return {
        ...section,
        tasks: section.tasks.map((task) => {
          if (task.type === "finalProposalSent") {
            return {
              ...task,
              checked:
                finalProposalDoc.finalProposal?.completed ||
                false,
            };
          }
          if (task.type === "finalProposalSigned") {
            return {
              ...task,
              checked:
                finalProposalDoc?.finalProposalSigned?.completed ||
                finalProposalDoc?.finalproposalLoi ||
                false,
            };
          }
          if (task.type === "depositPaid") {
            return {
              ...task,
              checked:
              finalProposalDoc.depositPaid || false,
            };
          }
          return task;
        }),
      };
    }
    if (section.subTaskId === "allocating-partners" && allocatingPartnersDoc) {
      return {
        ...section,
        tasks: section.tasks.map((task) => {
          if (task.type === "build-partner-selected") {
            // console.log("opportunityDoc from mapper", finalProposal);
            return {
              ...task,
              checked:
                allocatingPartnersDoc?.buildPartnerSelected?.completed ||
                false,
            };
          }
          if (task.type === "build-partner-signed") {
            return {
              ...task,
              checked:
                allocatingPartnersDoc?.buildPartnerSigned ||
                false,
            };
          }
          if (task.type === "financing-allocated") {
            return {
              ...task,
              checked:
                allocatingPartnersDoc?.financingAllocated?.completed || false,
            };
          }
          return task;
        }),
      };
    }
    // Special handling for Site Assessment section if we have opportunityDoc
    if (section.subTaskId === "site-assessment" && siteAssessmentDoc) {
      return {
        ...section,
        tasks: section.tasks.map((task) => {
          if (task.type === "sitevisit-schedule") {
            return {
              ...task,
              checked:
                siteAssessmentDoc.sitevisitScheduled ||
                false,
            };
          }
          if (task.type === "sitevisit-complete") {
            return {
              ...task,
              checked:
                siteAssessmentDoc.sitevisitCompleted?.completed ||
                false,
            };
          }
          if (task.type === "adjustment-check") {
            return {
              ...task,
              checked:
                siteAssessmentDoc.adjustmentCompleted ||
                false,
            };
          }
          return task;
        }),
      };
    }
    if (section.subTaskId === "final-contract" && finalContractDoc) {
      return {
        ...section,
        tasks: section.tasks.map((task) => {
          if (task.type === "send") {
            return {
              ...task,
              checked:
                finalContractDoc.createSendConsAgreement?.isSent ||
                false,
            };
          }
          if (task.type === "sign") {
            return {
              ...task,
              checked:
                finalContractDoc.contractAgreementSigned ||
                finalContractDoc.createSendConsAgreement?.contractAgreementSigned ||
                false,
            };
          }
          if (task.type === "pay") {
            return {  
              ...task,
              checked:
                finalContractDoc.tenPercentPaid ||
                false,
            };
          }
          return task;
        }),
      };
    }
    if (section.subTaskId === "engineering-permitting" && EngineeringPermittingDoc) {
      return {
        ...section,
        tasks: section.tasks.map((task) => {
          if (task.type === "upload-package") {
            return {
              ...task,
              checked:
                EngineeringPermittingDoc.permitPackages.isSubmit ||
                false,
            };
          }
          if (task.type === "approve") {
            return {
              ...task,
              checked:
                EngineeringPermittingDoc.permitApproved ||
                false,
            };
          }
          if (task.type === "pay") {
            return {  
              ...task,
              checked:
                EngineeringPermittingDoc.isFiftyPerPaid ||
                false,
            };
          }
          if (task.type === "commission") {
            return {  
              ...task,
              checked:
                EngineeringPermittingDoc.commissionMOne ||
                false,
            };
          }
          return task;
        }),
      };
    }
    if (section.subTaskId === "installation" && installationDoc) {
      return {
        ...section,
        tasks: section.tasks.map((task) => {
          if (task.type === "order") {
            return {
              ...task,
              checked:
                installationDoc.equipmentOrdered ||
                false,
            };
          }
          if (task.type === "ship") {
            return {
              ...task,
              checked:
                installationDoc.equipmentShipped ||
                false,
            };
          }
       
          if (task.type === "land") {
            return {
              ...task,
              checked:
                installationDoc.equipmentLanded ||
                false,
            };
          }
          if (task.type === "start") {
            return {  
              ...task,
              checked:
                installationDoc.installationStarted ||
                false,
            };
          }
          if (task.type === "complete") {
            return {  
              ...task,
              checked:
                installationDoc.installationCompleted ||
                false,
            };
          }
          if (task.type === "pay") {
            return {  
              ...task,
              checked:
                installationDoc.thirtyFivePercentPaid ||
                false,
            };
          }
          if (task.type === "commission") {
            return {  
              ...task,
              checked:
                installationDoc.commissionMTwo ||
                false,
            };
          }
          return task;
        }),
      };
    }
    
    if (section.subTaskId === "pto" && ptoDoc) {
      return {
        ...section,
        tasks: section.tasks.map((task) => {
          if (task.type === "scheduled") {
            return {
              ...task,
              checked:
                ptoDoc.ptoInspectionScheduled ||
                false,
            };
          }
          if (task.type === "completed") {
            return {
              ...task,
              checked:
                ptoDoc.inspectionCompleted ||
                false,
            };
          }
          if (task.type === "pay") {
            return {  
              ...task,
              checked:
                ptoDoc.fivePercentPaid ||
                false,
            };
          }
          if (task.type === "switch-on") {
            return {  
              ...task,
              checked:
                ptoDoc.systemSwitchedOn ||
                false,
            };
          }
          if (task.type === "party-complete") {
            return {  
              ...task,
              checked:
              ptoDoc.ptoPartyCompleted ||
                false,
            };
          }
          return task;
        }),
      };
    }
    // Return the section with default values if no data is available
    return section;
  });

  return result;
}