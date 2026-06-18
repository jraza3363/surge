"use client";
import { useEffect, useState } from "react";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import {
  addRoofAndEpcDetails,
  epcCandidatesCheck,
} from "@/actions/opportunity";
import {
  MultiSelector,
  MultiSelectorContent,
  MultiSelectorInput,
  MultiSelectorItem,
  MultiSelectorList,
  MultiSelectorTrigger,
} from "@/components/ui/multi-selector";
import {
  buildPartnerSelected,
  financingAllocated,
  getAllBuildPartner,
  getSollarRoofBuildPartner,
} from "@/actions/allocatingPartner";

type Props = {
  projectId: string;
  onSubmit: () => void;
  onCancel: () => void;
  completionPercentage?: number;
};

function FinancingAllocated({
  projectId,
  onSubmit,
  onCancel,
  completionPercentage,
}: Props) {
  const [financingType, setFinancingType] = useState<string>("");
  const [financePartner, setFinancePartner] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);

  const {
    data,
    isLoading: isFinancingPartnerLoading,
    refetch,
  } = useQuery({
    queryKey: ["allBuildPartner", projectId],
    queryFn: () => getAllBuildPartner(projectId),
    enabled: !!projectId && financingType !== "cash",
  });

  useEffect(() => {
    if (financingType !== "cash" && projectId) {
      refetch();
    }
  }, [financingType, projectId, refetch]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    let selectedData:
      | { financingType: string; financePartner: string }
      | { financingType: string }
      | undefined;

    if (financingType.length > 0 && financePartner.length > 0) {
      selectedData = {
        financingType,
        financePartner,
      };
    } else if (financingType.length > 0) {
      selectedData = {
        financingType,
      };
    }

    if (selectedData) {
      await financingAllocated(projectId, selectedData);
    }

    onSubmit();
    setIsLoading(false);
  };

  if (isFinancingPartnerLoading)
    return (
      <div className="h-full w-full bg-neutral-950 animate-pulse space-y-5 p-3">
        <div className="h-14 w-full bg-neutral-800 rounded-full"></div>
        <div className="h-14 w-full bg-neutral-800 rounded-full"></div>
        <div className="h-14 w-full bg-neutral-800 rounded-full"></div>
        <div className="h-14 w-full bg-neutral-800 rounded-full"></div>
      </div>
    );

  console.log(data);

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <h2 className="text-white text-lg px-4">Please Select financing type:</h2>
      <div className="space-y-2 px-4 border-b pb-4">
        <Select value={financingType} onValueChange={setFinancingType}>
          <SelectTrigger className="w-full bg-transparent border border-gray-800 text-white rounded-full">
            <SelectValue placeholder="Select financing type" />
          </SelectTrigger>
          <SelectContent className="bg-neutral-950 border border-gray-800">
            <SelectItem key={"loan"} value={"loan"}>
              Loan
            </SelectItem>
            <SelectItem key={"lease"} value={"lease"}>
              Lease
            </SelectItem>
            <SelectItem key={"ppa"} value={"ppa"}>
              PPA
            </SelectItem>
            <SelectItem key={"cash"} value={"cash"}>
              Cash
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Only show when cash is selected and data is available */}
      {financingType !== "cash" && (
        <>
          <h2 className="text-white text-lg px-4 mt-6">
            Select Finance Partner:
          </h2>

          <div className="space-y-2 px-4 border-b pb-4">
            <Select value={financePartner} onValueChange={setFinancePartner}>
              <SelectTrigger className="w-full bg-transparent border border-gray-800 text-white rounded-full">
                <SelectValue placeholder="Select a partner" />
              </SelectTrigger>
              <SelectContent className="bg-neutral-950 border border-gray-800">
                {data?.data?.map((item: { companyName: string }) => (
                  <SelectItem key={item.companyName} value={item.companyName}>
                    {item.companyName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </>
      )}

      <div className="flex justify-end gap-2 mt-4 pr-4">
        <Button type="button" variant="cancel" onClick={onCancel}>
          Cancel
        </Button>

        <Button
          type="submit"
          variant="base"
          disabled={
            financingType.length === 0 ||
            (financingType === "cash" && !financePartner) ||
            isLoading
          }
        >
          {isLoading ? "Submitting..." : "Submit"}
        </Button>
      </div>
    </form>
  );
}

export default FinancingAllocated;
