export const dynamic = "force-dynamic";

import { Suspense } from "react";
import { getPipelineData } from "@/actions/products";
import Pipeline from "@/components/view/pipeline";
export const metadata = {
  title: "Pipeline | Surge",
  description: "Create project from pipeline page",
};

function loading() {
  return (
    <>
      <div className="flex w-full gap-4 pt-10">
        <div className="flex-shrink-0 space-y-6">
          <h1 className="text-2xl uppercase text-left">New</h1>
          <div className=" animate-pulse bg-[#101010] 2xl:w-[19rem] w-60 h-96 border border-[#242425] text-xl p-2 rounded-xl grid place-content-center"></div>
        </div>
        <div className="flex-shrink-0 space-y-6">
          <h1 className="text-2xl uppercase text-left">Lead</h1>
          <div className="flex-shrink-0 animate-pulse bg-[#101010] 2xl:w-[19rem] w-60 h-96 border border-[#242425] text-xl p-2 rounded-xl grid place-content-center"></div>
        </div>
        <div className="flex-shrink-0 space-y-6">
          <h1 className="text-2xl uppercase text-left">Oppurtunity</h1>
          <div className="flex-shrink-0 animate-pulse bg-[#101010] 2xl:w-[19rem] w-60 h-96 border border-[#242425] text-xl p-2 rounded-xl grid place-content-center"></div>
        </div>
        <div className="flex-shrink-0 space-y-6">
          <h1 className="text-2xl uppercase text-left">Quick Quoted</h1>
          <div className="flex-shrink-0 animate-pulse bg-[#101010] 2xl:w-[19rem] w-60 h-96 border border-[#242425] text-xl p-2 rounded-xl grid place-content-center"></div>
        </div>
        <div className="flex-shrink-0 space-y-6">
          <h1 className="text-2xl uppercase text-left">Final Proposal</h1>
          <div className="flex-shrink-0 animate-pulse bg-[#101010] 2xl:w-[19rem] w-60 h-96 border border-[#242425] text-xl p-2 rounded-xl grid place-content-center"></div>
        </div>
        <div className="flex-shrink-0 space-y-6">
          <h1 className="text-2xl uppercase text-left">Allocating Partners</h1>
          <div className="flex-shrink-0 animate-pulse bg-[#101010] 2xl:w-[19rem] w-60 h-96 border border-[#242425] text-xl p-2 rounded-xl grid place-content-center"></div>
        </div>
        <div className="flex-shrink-0 space-y-6">
          <h1 className="text-2xl uppercase text-left">Site Assessment</h1>
          <div className="flex-shrink-0 animate-pulse bg-[#101010] 2xl:w-[19rem] w-60 h-96 border border-[#242425] text-xl p-2 rounded-xl grid place-content-center"></div>
        </div>
        <div className="flex-shrink-0 space-y-6">
          <h1 className="text-2xl uppercase text-left">Final Contract</h1>
          <div className="flex-shrink-0 animate-pulse bg-[#101010] 2xl:w-[19rem] w-60 border border-[#242425] text-xl p-2 rounded-xl grid place-content-center"></div>
        </div>
        <div className="flex-shrink-0 space-y-6">
          <h1 className="text-2xl uppercase text-left">
            Engineering + Permitting
          </h1>
          <div className="flex-shrink-0 animate-pulse bg-[#101010] 2xl:w-[19rem] w-60 border border-[#242425] text-xl p-2 rounded-xl grid place-content-center"></div>
        </div>
        <div className="flex-shrink-0 space-y-6">
          <h1 className="text-2xl uppercase text-left">Installation</h1>
          <div className="flex-shrink-0 animate-pulse bg-[#101010] 2xl:w-[19rem] w-60 border border-[#242425] text-xl p-2 rounded-xl grid place-content-center"></div>
        </div>
        <div className="flex-shrink-0 space-y-6">
          <h1 className="text-2xl uppercase text-left">PTO</h1>
          <div className="flex-shrink-0 animate-pulse bg-[#101010] 2xl:w-[19rem] w-60 border border-[#242425] text-xl p-2 rounded-xl grid place-content-center"></div>
        </div>
        <div className="flex-shrink-0 space-y-6">
          <h1 className="text-2xl uppercase text-left">Lost</h1>
          <div className="flex-shrink-0 animate-pulse bg-[#101010] 2xl:w-[19rem] w-60 border border-[#242425] text-xl p-2 rounded-xl grid place-content-center"></div>
        </div>
        <div className="flex-shrink-0 space-y-6">
          <h1 className="text-2xl uppercase text-left">Abandoned</h1>
          <div className="flex-shrink-0 animate-pulse bg-[#101010] 2xl:w-[19rem] w-60 border border-[#242425] text-xl p-2 rounded-xl grid place-content-center"></div>
        </div>
      </div>
    </>
  );
}

async function PipelineContent() {
  const getPipeLineData = await getPipelineData();
  return <Pipeline getData={getPipeLineData?.data} />;
}
export default function PipelinePage() {
  return (
    <Suspense fallback={loading()}>
      <PipelineContent />
    </Suspense>
  );
}
