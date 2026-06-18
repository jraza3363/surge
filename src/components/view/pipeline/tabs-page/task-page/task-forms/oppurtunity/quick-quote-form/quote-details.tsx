"use client";

import type React from "react";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Paperclip, Upload } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import UploadBox from "@/components/common/upload-box";
import { FileData } from "@/interfaces/props";
import { quickQuoteGenerated } from "@/actions/opportunity";
import { QuickQuoteFormProps } from ".";
import { Input } from "@/components/ui/input";

const handleFormattedInput = (
  e: React.ChangeEvent<HTMLInputElement>,
  type: "numeric" | "monetary",
  setter: (v: string) => void
) => {
  let val = e.target.value.replace(/[^0-9.]/g, "");

  // normalize numbers like 05 → 0.5 or 045 → 0.45
  if (/^0\d+$/.test(val)) {
    val = `0.${val.slice(1)}`;
  }

  if (type === "numeric") {
    setter(val);
    return;
  }

  // format for monetary (with commas, no $)
  const [intPart, decPart] = val.split(".");
  const formattedInt = intPart
    ? intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ",")
    : "0";
  const formattedVal = decPart
    ? `${formattedInt}.${decPart.slice(0, 2)}`
    : formattedInt;
  setter(formattedVal);
};

type TProposalData = {
  name: string;
  size: number;
  type: string;
  url: string;
};
interface QuickDetailFormProps extends QuickQuoteFormProps {
  quoteDetails: {
    proposalData: TProposalData[];
    systemSize: string;
    pricePerWatt: string;
    surgeMarkup: string;
    incentiveAmount: string;
    commissionSplit: string;
  };
}
export default function QuoteDetails({
  projectId,
  onSubmit,
  onCancel,
  isAdjustments,
  quoteDetails,
}: QuickDetailFormProps) {
  console.log(quoteDetails);
  const [fileData, setFileData] = useState<FileData[] | []>([]);
  const [systemSize, setSystemSize] = useState(isAdjustments ? "" : "");
  const [pricePerWatt, setPricePerWatt] = useState("");
  const [surgeMarkup, setSurgeMarkup] = useState("");
  const [incentiveAmount, setIncentiveAmount] = useState("");
  const [commissionSplit, setCommissionSplit] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const formatNumberWithCommas = (value: string) => {
    if (!value) return "";
    // Allow only digits and a single decimal point
    const cleaned = value.replace(/[^0-9.]/g, "");
    const parts = cleaned.split(".");
    const integerPart = parts[0].replace(/^0+(?=\d)/, "");
    const withCommas = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    if (parts.length > 1) {
      // Keep only first decimal point and up to two decimal digits if user typed more
      const decimalPart = parts.slice(1).join("").slice(0, 10); // allow up to 10 decimals
      return `${withCommas}.${decimalPart}`;
    }
    return withCommas;
  };

  useEffect(() => {
    if (isAdjustments && quoteDetails) {
      setSystemSize(quoteDetails.systemSize?.toString() || "");
      setPricePerWatt(quoteDetails.pricePerWatt?.toString() || "");
      setSurgeMarkup(quoteDetails.surgeMarkup?.toString() || "");
      setIncentiveAmount(
        formatNumberWithCommas(quoteDetails.incentiveAmount?.toString() || "")
      );
      setCommissionSplit(
        quoteDetails.commissionSplit?.replace(/\s/g, "") || ""
      );
    }
  }, [quoteDetails, isAdjustments]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    // console.log(fileData);

    const cleanMoney = (v: string) => v.replace(/[$,]/g, "");
    const data = {
      systemSize,
      pricePerWatt: cleanMoney(pricePerWatt),
      surgeMarkup: cleanMoney(surgeMarkup),
      incentiveAmount: cleanMoney(incentiveAmount),
      commissionSplit,
    };
    console.log("[QuickQuote][Frontend] Submitting quick quote form:", {
      projectId,
      fileData,
      data,
    });
    await quickQuoteGenerated(projectId, fileData, data);
    onSubmit();
    setIsLoading(false);
  };

  console.log(commissionSplit);

  return (
    <form onSubmit={handleSubmit} className="space-y-4 ">
      <h1 className="text-xl text-white px-4 ">Quote Details</h1>
      {/* File Upload */}
      <div className="space-y-1 border-b px-4">
        <label className="block text-sm font-medium text-white">Proposal</label>
        {isAdjustments ? (
          <div className="pb-4 space-y-2">
            {quoteDetails.proposalData.length > 0 &&
              quoteDetails.proposalData.map((file, i) => (
                <div
                  key={i}
                  className="bg-neutral-900 items-center justify-between p-3 gap-2 rounded-full border flex"
                >
                  <div className="flex gap-2 ">
                    <Paperclip className="h-4 w-4 flex-shrink-0 stroke-current" />
                    <p className="text-ellipsis inline-block overflow-hidden text-xs w-full">
                      {file.name}
                    </p>
                  </div>
                  <span className="text-sm">{file.size / 1000} KB</span>
                </div>
              ))}
          </div>
        ) : (
          <UploadBox setFileData={setFileData} uploadType={`docs`} />
        )}
      </div>

      {/* System Size */}
      <div className="space-y-2 px-4 border-b pb-4">
        <label className="block text-sm font-medium text-white">
          System size (kW)
        </label>
        <Input
          type="text"
          value={systemSize}
          placeholder=""
          onChange={(e) => handleFormattedInput(e, "numeric", setSystemSize)}
        />
      </div>

      {/* Price per watt */}
      <div className="space-y-2 px-4 border-b pb-4">
        <label className="block text-sm font-medium text-white">
          Price per watt (Gross)
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 flex items-center pl-3 text-xl pointer-events-none">
            <span className="text-gray-500 text-base">$</span>
          </div>
          <Input
            type="text"
            value={pricePerWatt}
            placeholder=""
            className="pl-6"
            onChange={(e) =>
              handleFormattedInput(e, "monetary", setPricePerWatt)
            }
          />
        </div>
      </div>

      {/* Surge markup */}
      <div className="space-y-2 px-4 border-b pb-4">
        <label className="block text-sm font-medium text-white">
          Surge markup per watt
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 flex items-center pl-3 text-xl pointer-events-none">
            <span className="text-gray-500 text-base">$</span>
          </div>
          <Input
            type="text"
            value={surgeMarkup}
            className="pl-7"
            placeholder=""
            onChange={(e) =>
              handleFormattedInput(e, "monetary", setSurgeMarkup)
            }
          />
        </div>
      </div>

      {/* Total incentive amount */}
      <div className="space-y-2 px-4 border-b pb-4">
        <label className="block text-sm font-medium text-white">
          Total incentive amount
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 flex items-center  pl-3 pointer-events-none">
            <span className="text-gray-500 text-base">$</span>
          </div>
          <Input
            type="text"
            className="pl-7"
            value={incentiveAmount}
            placeholder=""
            onChange={(e) =>
              handleFormattedInput(e, "monetary", setIncentiveAmount)
            }
          />
        </div>
      </div>

      {/* Commission Split */}
      <div className="space-y-2 px-4 pb-4">
        <label className="block text-sm font-medium text-white">
          Commission Split
        </label>
        <Select value={commissionSplit} onValueChange={setCommissionSplit}>
          <SelectTrigger className="w-full bg-transparent border h-10 bg-neutral-950 border-gray-800  text-white rounded-full">
            <SelectValue placeholder="Select a commission split" />
          </SelectTrigger>
          <SelectContent className="bg-neutral-950 border border-gray-800">
            <SelectItem
              value="25/75"
              className="focus:bg-gray-800 focus:text-white"
            >
              25/75 (ES/MS)
            </SelectItem>
            <SelectItem
              value="50/50"
              className="focus:bg-gray-800 focus:text-white"
            >
              50/50 (ES/MS)
            </SelectItem>
            <SelectItem
              value="75/25"
              className="focus:bg-gray-800 focus:text-white"
            >
              75/25 (ES/MS)
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex justify-end gap-2 mt-4 pr-4">
        <Button type="button" variant="cancel" onClick={onCancel}>
          Cancel
        </Button>
        <Button
          type="submit"
          variant="base"
          disabled={
            isLoading ||
            (!isAdjustments &&
              (!fileData.length ||
                !systemSize ||
                !pricePerWatt ||
                !surgeMarkup ||
                !incentiveAmount ||
                !commissionSplit))
          }
        >
          {isLoading ? "Loading..." : "Next"}
        </Button>
      </div>
    </form>
  );
}
