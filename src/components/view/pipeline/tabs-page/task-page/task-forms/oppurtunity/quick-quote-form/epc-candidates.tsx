import { useEffect, useState } from "react";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { QuickQuoteFormProps } from ".";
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

type User = {
  id: string;
  companyName: string;
  installTypes: string[];
  userType: string;
};
interface EpcAndCandidatesFormProps extends QuickQuoteFormProps {
  epcCandidateDetails: {
    epcCandidateValue: string[];
    roofCandidate: string;
    otherRoofName: string;
    otherRoofEmail: string;
    otherRoofPhone: string;
  };
  stage?: string;
}

export default function EPCCandidateSelect({
  projectId,
  onSubmit,
  onCancel,
  isAdjustments,
  epcCandidateDetails,
  stage,
}: EpcAndCandidatesFormProps) {
  console.log(epcCandidateDetails);

  const {
    data,
    isLoading: isEpcCandidateCheck,
    isError,
    error,
  } = useQuery({
    queryKey: ["epcCandidateCheck", projectId],
    queryFn: () => epcCandidatesCheck(projectId),
    enabled: !!projectId, // only run if projectId exists
  });
  console.log("data", data);
  const [epcCandidateValue, setEpcCandidateValue] = useState<string[]>([]);
  const [roofCandidate, setRoofCandidate] = useState("");
  const [otherRoofName, setOtherRoofName] = useState("");
  const [otherRoofEmail, setOtherRoofEmail] = useState("");
  const [otherRoofPhone, setOtherRoofPhone] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    setEpcCandidateValue(epcCandidateDetails?.epcCandidateValue ?? []);
    setRoofCandidate(epcCandidateDetails?.roofCandidate ?? "");
    setOtherRoofName(epcCandidateDetails?.otherRoofName ?? "");
    setOtherRoofEmail(epcCandidateDetails?.otherRoofEmail ?? "");
    setOtherRoofPhone(epcCandidateDetails?.otherRoofPhone ?? "");
  }, [isAdjustments, epcCandidateDetails]);

  const showOtherFields = roofCandidate === "other";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    const selectedData = {
      epcCandidateValue,
      roofCandidate: "", // Empty since roofing section is hidden
      otherRoofName: "", // Empty since roofing section is hidden
      otherRoofEmail: "", // Empty since roofing section is hidden
      otherRoofPhone: "", // Empty since roofing section is hidden
    };

    await addRoofAndEpcDetails(projectId, selectedData, isAdjustments, stage);

    onSubmit();
    setIsLoading(false);
  };
  if (isEpcCandidateCheck)
    return (
      <div className="h-[60vh] w-full bg-neutral-950 animate-pulse space-y-5 p-3">
        <div className="h-14 w-full bg-neutral-800 rounded-full"></div>
        <div className="h-14 w-full bg-neutral-800 rounded-full"></div>
        <div className="h-14 w-full bg-neutral-800 rounded-full"></div>
        <div className="h-14 w-full bg-neutral-800 rounded-full"></div>
        <div className="h-14 w-full bg-neutral-800 rounded-full"></div>
        <div className="h-14 w-full bg-neutral-800 rounded-full"></div>
        <div className="h-14 w-full bg-neutral-800 rounded-full"></div>
      </div>
    );

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <h2 className="text-white text-lg px-4">Select the potential EPC partners for this project</h2>
      <div className="space-y-2 px-4 border-b pb-4">
        <MultiSelector
          values={epcCandidateValue}
          onValuesChange={setEpcCandidateValue}
        >
          <MultiSelectorTrigger className="w-full bg-transparent border border-gray-800 p-3 text-white rounded-full cursor-pointer">
            <MultiSelectorInput
              placeholder="Select items"
              className="cursor-pointer"
            />
          </MultiSelectorTrigger>
          <MultiSelectorContent>
            <MultiSelectorList className="bg-neutral-950 border border-gray-800 rounded-xl h-52 ">
              {epcCandidateValue?.length < 3 ? (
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
              ) : (
                <>
                  <p className="text-white p-4">
                    You already select 3 candidate
                  </p>
                </>
              )}
            </MultiSelectorList>
          </MultiSelectorContent>
        </MultiSelector>
      </div>

      {/* Hidden: Roofing candidate section */}
      {/* <h2 className="text-white text-lg px-4 mt-6">
        Select your Roofing candidate:
      </h2>

      <div className="space-y-2 px-4 border-b pb-4">
        <label className="text-sm text-white">Roofing Candidate</label>
        <Select value={roofCandidate} onValueChange={setRoofCandidate}>
          <SelectTrigger className="w-full bg-transparent border border-gray-800 text-white rounded-full">
            <SelectValue placeholder="Select roofing candidate" />
          </SelectTrigger>
          <SelectContent className="bg-neutral-950 border border-gray-800">
            {data?.data?.roof.map((item: { companyName: string }) => (
              <SelectItem key={item.companyName} value={item.companyName}>
                {item.companyName}
              </SelectItem>
            ))}
            <SelectItem value="other">Other, client choice</SelectItem>
          </SelectContent>
        </Select>

        {showOtherFields && (
          <div className="space-y-3 ">
            <Input
              value={otherRoofName}
              onChange={(e) => setOtherRoofName(e.target.value)}
              placeholder="Company name"
              className="bg-transparent border border-gray-800 text-white"
            />
            <Input
              value={otherRoofEmail}
              onChange={(e) => setOtherRoofEmail(e.target.value)}
              placeholder="Email"
              type="email"
              className="bg-transparent border border-gray-800 text-white"
            />
            <Input
              value={otherRoofPhone}
              onChange={(e) => setOtherRoofPhone(e.target.value)}
              placeholder="Phone"
              type="tel"
              className="bg-transparent border border-gray-800 text-white"
            />
          </div>
        )}
      </div> */}

      <div className="flex justify-end gap-2 mt-4 pr-4">
        <Button type="button" variant="cancel" onClick={onCancel}>
          Cancel
        </Button>

        <Button
          type="submit"
          variant="base"
          disabled={epcCandidateValue.length === 0 || isLoading}
        >
          {isLoading ? "Submitting..." : "Submit"}
        </Button>
      </div>
    </form>
  );
}
