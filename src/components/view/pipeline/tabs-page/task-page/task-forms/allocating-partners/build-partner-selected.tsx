"use client";
import { useState } from "react";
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
import { buildPartnerSelected, getSollarRoofBuildPartner } from "@/actions/allocatingPartner";

type User = {
  id: string;
  companyName: string;
  installTypes: string[];
  userType: string;
};
type Props = {
  projectId: string;
  onSubmit: () => void;
  onCancel: () => void;
    completionPercentage?:number
};

function BuildPartnerSelected({ projectId, onSubmit, onCancel,completionPercentage }: Props) {
  const {
    data,
    isLoading: isEpcCandidateCheck,
    isError,
    error,
  } = useQuery({
    queryKey: ["sollarRoofBuildPartner", projectId],
    queryFn: () => getSollarRoofBuildPartner(projectId),
    enabled: !!projectId, // only run if projectId exists
  });

  const [epcCandidateValue, setEpcCandidateValue] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    let selectedData:
    | { epcCandidateValue: string[] }
    | undefined;

  if (epcCandidateValue.length > 0) {
    selectedData = {
      epcCandidateValue,
    };
  }

  if (selectedData) {
    await buildPartnerSelected(projectId, selectedData);
  }

    onSubmit();
    setIsLoading(false);
  };
  if (isEpcCandidateCheck)
    return (
      <div className="h-full w-full bg-neutral-950 animate-pulse space-y-5 p-3">
        <div className="h-14 w-full bg-neutral-800 rounded-full"></div>
        <div className="h-14 w-full bg-neutral-800 rounded-full"></div>
        <div className="h-14 w-full bg-neutral-800 rounded-full"></div>
        <div className="h-14 w-full bg-neutral-800 rounded-full"></div>
      </div>
    );

  return (
    <form onSubmit={handleSubmit} className="space-y-4 ">
      <h2 className="text-primaryLight text-lg  px-4">
        Select the EPC partners for this project
      </h2>
      <div className="space-y-2 px-4 border-b pb-4 min-h-32">
        <MultiSelector
          values={epcCandidateValue}
          onValuesChange={setEpcCandidateValue}
        >
          <MultiSelectorTrigger className="w-full bg-transparent border border-gray-800 p-3 text-primaryLight rounded-full cursor-pointer">
            <MultiSelectorInput
              placeholder="Select items"
              className="cursor-pointer"
            />
          </MultiSelectorTrigger>
          <MultiSelectorContent>
            <MultiSelectorList className="bg-neutral-950 border border-gray-800 rounded-xl h-52 ">
              {/* {epcCandidateValue?.length < 3 ? ( */}
                <>
                  {data?.data?.solar?.map((item: { companyName: string }) => (
                    <MultiSelectorItem
                      key={item.companyName}
                      value={item.companyName}
                    >
                      {item.companyName}
                    </MultiSelectorItem>
                  ))}
                </>
              {/* ) : (
                <>
                  <p className="text-white p-4">
                    You already select 3 candidate
                  </p>
                </>
              )} */}
            </MultiSelectorList>
          </MultiSelectorContent>
        </MultiSelector>
      </div>

      <div className="flex justify-end gap-2 mt-4 pr-4">
        <Button type="button" variant="cancel" onClick={onCancel}>
          Cancel
        </Button>

        <Button
          type="submit"
          variant="base"
          disabled={
            epcCandidateValue.length === 0 ||
            isLoading
          }
        >
          {isLoading ? "Submitting..." : "Submit"}
        </Button>
      </div>
    </form>
  );
}

export default BuildPartnerSelected;
