"use client";

import type React from "react";

import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { QuickQuoteFormProps } from ".";
import { addProductDetails, storageEvEMSCheck } from "@/actions/opportunity";
import { useQuery } from "@tanstack/react-query";
interface ProductDetailFormProps extends QuickQuoteFormProps {
  ProductDetails: {
    panel: string;
    inverter: string;
    storage: string;
    racking: string;
    evCharger: string;
    ems: string;
  };
}
export default function ProductDetails({
  projectId,
  onSubmit,
  onCancel,
  isAdjustments,
  ProductDetails,
}: ProductDetailFormProps) {
  const {
    data,
    isLoading: isProductCheck,
    isError,
    error,
  } = useQuery({
    queryKey: ["productCheck", projectId],
    queryFn: () => storageEvEMSCheck(projectId),
    enabled: !!projectId, // only run if projectId exists
  });

  const [panel, setPanel] = useState("");
  const [inverter, setInverter] = useState("");
  const [storage, setStorage] = useState("");
  const [racking, setRacking] = useState("");
  const [evCharger, setEvCharger] = useState("");
  const [ems, setEms] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  console.log(ProductDetails);

  const stableProductDetails = useMemo(() => {
    return ProductDetails;
  }, [JSON.stringify(ProductDetails)]);

  useEffect(() => {
    if (isAdjustments && stableProductDetails) {
      setPanel(stableProductDetails.panel);
      setInverter(stableProductDetails.inverter);
      setStorage(stableProductDetails.storage);
      setRacking(stableProductDetails.racking);
      setEvCharger(stableProductDetails.evCharger);
      setEms(stableProductDetails.ems);
    }
  }, [isAdjustments, stableProductDetails]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    const selectedData = {
      panel,
      inverter,
      storage,
      racking,
      evCharger,
      ems,
    };
    await addProductDetails(projectId, selectedData);
    onSubmit();
    setIsLoading(false);
  };
  if (isProductCheck)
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
    <form onSubmit={handleSubmit} className="space-y-4  ">
      <h1 className="text-xl text-white px-4">Project Details</h1>

      <div className="space-y-2 px-4 border-b pb-4">
        <label className="text-sm text-white">Panels</label>
        <Select value={panel} onValueChange={setPanel}>
          <SelectTrigger className="w-full bg-transparent border border-gray-800 text-white rounded-full">
            <SelectValue placeholder="Select panel type" />
          </SelectTrigger>
          <SelectContent className="bg-neutral-950 border border-gray-800">
            <SelectItem value="450W">GreenWatts 450W</SelectItem>
            <SelectItem value="550W">GreenWatts 550W</SelectItem>
            <SelectItem value="665W">GreenWatts 665W</SelectItem>
            <SelectItem value="710W">GreenWatts 710W</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2 px-4 border-b pb-4">
        <label className="text-sm text-white">Inverters</label>
        <Select value={inverter} onValueChange={setInverter}>
          <SelectTrigger className="w-full bg-transparent border border-gray-800 text-white rounded-full">
            <SelectValue placeholder="Select inverter" />
          </SelectTrigger>
          <SelectContent className="bg-neutral-950 border border-gray-800">
            <SelectItem value="Enphase">Enphase</SelectItem>
            <SelectItem value="SMA">SMA</SelectItem>
            <SelectItem value="Sol-Ark">Sol-Ark</SelectItem>
            <SelectItem value="SolarEdge">SolarEdge</SelectItem>
            <SelectItem value="Tesla">Tesla</SelectItem>
          </SelectContent>
        </Select>
      </div>
      {data?.data?.isStorage && (
        <div className="space-y-2 px-4 border-b pb-4">
          <label className="text-sm text-white">Storage</label>
          <Select value={storage} onValueChange={setStorage}>
            <SelectTrigger className="w-full bg-transparent border border-gray-800 text-white rounded-full">
              <SelectValue placeholder="Select storage" />
            </SelectTrigger>
            <SelectContent className="bg-neutral-950 border border-gray-800">
              <SelectItem value="Alpha ESS">Alpha ESS</SelectItem>
              <SelectItem value="Enphase">Enphase</SelectItem>
              <SelectItem value="Generac">Generac</SelectItem>
              <SelectItem value="SMA">SMA</SelectItem>
              <SelectItem value="Sol-Ark">Sol-Ark</SelectItem>
              <SelectItem value="SolarEdge">SolarEdge</SelectItem>
              <SelectItem value="Storz">Storz</SelectItem>
            </SelectContent>
          </Select>
        </div>
      )}

      <div className="space-y-2 px-4 border-b pb-4">
        <label className="text-sm text-white">Racking</label>
        <Select value={racking} onValueChange={setRacking}>
          <SelectTrigger className="w-full bg-transparent border border-gray-800 text-white rounded-full">
            <SelectValue placeholder="Select racking" />
          </SelectTrigger>
          <SelectContent className="bg-neutral-950 border border-gray-800">
            <SelectItem value="Unirac">Unirac</SelectItem>
            <SelectItem value="Iron-Ridge">Iron Ridge</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {data?.data?.isEvChargers && (
        <div className="space-y-2 px-4 border-b pb-4">
          <label className="text-sm text-white">EV Chargers</label>
          <Select value={evCharger} onValueChange={setEvCharger}>
            <SelectTrigger className="w-full bg-transparent border border-gray-800 text-white rounded-full">
              <SelectValue placeholder="Select EV charger" />
            </SelectTrigger>
            <SelectContent className="bg-neutral-950 border border-gray-800">
              <SelectItem value="Tesla">Tesla</SelectItem>
            </SelectContent>
          </Select>
        </div>
      )}

      {data?.data?.isEMS && (
        <div className="space-y-2 px-4 border-b pb-4">
          <label className="text-sm text-white">EMS</label>
          <Select value={ems} onValueChange={setEms}>
            <SelectTrigger className="w-full bg-transparent border border-gray-800 text-white rounded-full">
              <SelectValue placeholder="Select EMS" />
            </SelectTrigger>
            <SelectContent className="bg-neutral-950 border border-gray-800">
              <SelectItem value="Smappee">Smappee</SelectItem>
              <SelectItem value="Madison">Madison</SelectItem>
            </SelectContent>
          </Select>
        </div>
      )}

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
              (!panel ||
                !inverter ||
                (data?.data?.isEMS && !storage) || // only check storage if it's required
                !racking ||
                (data?.data?.isEvChargers && !evCharger) || // only check evCharger if it's required
                (data?.data?.isEMS && !ems))) // only check ems if it's required
          }
        >
          {isLoading ? "Loading..." : "Next"}
        </Button>
      </div>
    </form>
  );
}
