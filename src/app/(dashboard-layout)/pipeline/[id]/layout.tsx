import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { projectData } from "@/config/doc";
import Header from "@/components/common/header";
import { ArrowLeft, Hash, Lightbulb } from "lucide-react";
import Image from "next/image";
import Members from "@/components/view/pipeline/details/members";
import Link from "next/link";
import { getDataWithDetails } from "@/actions/products";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import TaskProgressBar from "@/components/view/pipeline/progress-bar";
import { cn, getProjectStatus } from "@/lib/utils";
import { Icons } from "@/assets/icons";

export default async function PipelineLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ id: string }>;
}) {
  const id = (await params).id;
  const productDetailsData = await getDataWithDetails(id);

  console.log("productDetailsDat ", productDetailsData);

  const org = productDetailsData?.data?.detailId?.organizationDetails || {};
  const { address, state, city, zip } = org;

  const parts = [address, state, city].filter(Boolean);
  return (
    <>
      <div className="p-8 pb-2  max-w-screen-2xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-2 mb-8">
          <Link href="/pipeline" className="hover:opacity-80">
            <ArrowLeft className="w-6 h-6" />
          </Link>
          <h1 className="text-2xl font-medium">Pipeline</h1>
        </div>

        {/* Content */}
        <article className="grid grid-cols-2  gap-12">
          <div className="space-y-4 h-full w-full justify-center flex flex-col relative">
            {productDetailsData?.data?.statusData?.statusType && (
              <div
                className={cn(
                  "w-fit px-3 py-1 rounded-full text-sm font-medium absolute right-2 top-2",
                  getProjectStatus(
                    productDetailsData.data.statusData.statusType
                  ).label === "Open"
                    ? "border border-[#E3FF00] bg-black text-white"
                    : getProjectStatus(
                        productDetailsData.data.statusData.statusType
                      ).label === "Won"
                    ? "bg-[#E3FF00] text-black"
                    : getProjectStatus(
                        productDetailsData.data.statusData.statusType
                      ).label === "Lost"
                    ? "bg-red-500 text-white"
                    : "bg-gray-400 text-white"
                )}
              >
                Status:{" "}
                {
                  getProjectStatus(
                    productDetailsData.data.statusData.statusType
                  ).label
                }
              </div>
            )}

            <h2 className="text-5xl font-semibold capitalize">
              {productDetailsData?.data?.detailId?.contactDetails
                ?.companyName || "Universal Studios"}
            </h2>

            <div className="text-sm text-gray-400">
              <p className="text-primaryLight capitalize">
                {parts.join(", ")}
                {zip ? ` ${zip}` : ""}
              </p>

              <div className="flex gap-4 text-white items-center mt-3">
                {productDetailsData?.data?.systemSize && (
                  <div className="bg-neutral_500 border border-neutral_300 h-7 rounded-3xl pr-2 flex items-center">
                    <p className="text-xs flex item-center justify-center items-center">
                      <Lightbulb className="scale-50" />
                      <span className="">
                        {productDetailsData?.data?.systemSize}kW
                      </span>
                    </p>
                  </div>
                )}

                <div className="bg-neutral_500 border border-neutral_300 h-7 rounded-3xl pr-2 flex items-center">
                  <p className="text-xs flex item-center justify-center items-center">
                    <Hash className="scale-50" />
                    <span className="">
                      {productDetailsData?.data?.productID || id}
                    </span>
                  </p>
                </div>
              </div>
            </div>
            <TaskProgressBar
              id={id}
              className="gap-3"
              progressbarClassName="h-4 w-fit"
            />
            {/* Price */}
            <div className="grid gap-8 w-fit  h-fit">
              <div className="flex gap-3 w-full justify-between items-end">
                <div>
                  <p className="text-sm text-white/50 pb-1">Total Cost</p>
                  <p className="text-xl">
                    {productDetailsData?.data?.grossSystemCost
                      ? `$${productDetailsData.data.grossSystemCost.toLocaleString()}`
                      : "TBD"}
                  </p>
                </div>

                <div className="flex gap-2">
                  <Tooltip delayDuration={200}>
                    <TooltipTrigger asChild>
                      <Image
                        src={Icons.email}
                        width={200}
                        height={200}
                        alt="message-icon"
                        className="size-10 opacity-80 hover:opacity-100 transition-opacity cursor-pointer"
                      />
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>{productDetailsData?.data?.userId?.email}</p>
                    </TooltipContent>
                  </Tooltip>
                  <Tooltip delayDuration={200}>
                    <TooltipTrigger asChild>
                      <Image
                        src={Icons.EnvelopIcon}
                        width={200}
                        height={200}
                        alt="phone-icon"
                        className="size-10 opacity-80 hover:opacity-100 transition-opacity cursor-pointer"
                      />
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>{productDetailsData?.data?.userId?.phone}</p>
                    </TooltipContent>
                  </Tooltip>
                </div>
              </div>

              {/* Team Members */}
              <Members
                sellerData={productDetailsData?.data?.userId}
                epcTeamMember={productDetailsData?.data?.epcTeamMember}
              />
            </div>
          </div>

          {/* Property Image */}
          <div className="relative rounded-lg overflow-hidden">
            <Image
              src={
                productDetailsData?.data?.photoId?.photos?.[0]?.url ||
                "/img/pipeline-details-demo.png"
              }
              alt="Modern white architectural property"
              width={800}
              height={800}
              className="w-full object-cover h-full rounded-xl aspect-video"
            />
          </div>
        </article>
      </div>
      {children}
    </>
  );
}
