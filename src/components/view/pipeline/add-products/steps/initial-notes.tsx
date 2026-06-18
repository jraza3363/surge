"use client";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import Title from "./title";
import { useState } from "react";
import { usePipelineStepsStore } from "@/hooks/usePipelineStepsStore";
import useGetAllProducts from "@/hooks/useGetAllProducts";
import { useRouter } from "next/navigation";
import { saveNotes } from "@/actions/notes";

export default function InitialNotes() {
  const { updateFormData, closeModal, currentProductId, prevStep } =
    usePipelineStepsStore();
    const [isFormLoading, setIsFormLoading] = useState(false);
  const [notes, setNotes] = useState("");
  const [allProducts, refetch, isAllProductsLoading] = useGetAllProducts();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsFormLoading(true);
    if (currentProductId) {
      await saveNotes(
        currentProductId,
        {
          projectNotes: notes,
          internalNotes: ""
        }
      );
    } else {
      console.error("Product ID is null");
    }
    updateFormData({ initialNotes: notes });
    setIsFormLoading(false);
    closeModal();
    refetch();
    router.push("/pipeline");
  };
  const handleBackClick = (e: React.MouseEvent) => {
    e.preventDefault();
    prevStep();
  };
  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-6 py-4">
        <Title title="INITIAL NOTES" step="5/5" />
        <div className="space-y-2">
          <label className="text-xs text-zinc-400">Notes</label>
          <Textarea
            className="min-h-[140px] w-full px-4 py-3 rounded-xl bg-transparent border border-gray-600 text-white resize-none focus:outline-none focus:border-primaryColor placeholder:text-gray-500"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Enter your notes here..."
          />
        </div>
      </div>
      <div className="flex justify-end gap-2">
        {/* <Button
          onClick={handleBackClick}
          disabled={isFormLoading}
          type="button"
          variant={"transparent"}
        >
          BACK
        </Button> */}
        <Button type="submit" disabled={isFormLoading} variant={"base"}>
          {isFormLoading ? "Loading.." : "FINISH"}
        </Button>
      </div>
    </form>
  );
}
