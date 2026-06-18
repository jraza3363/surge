"use client";

import React, { SetStateAction, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { Icons } from "@/assets/icons";
import { Check, CheckCheck, Hash, ImageIcon, Lightbulb } from "lucide-react";
import { checkPipelineFormComplete } from "@/actions/products";
import { redirect, useRouter } from "next/navigation";
import { usePipelineStepsStore } from "@/hooks/usePipelineStepsStore";
import { Tooltip, TooltipContent, TooltipTrigger } from "./tooltip";
import { useProductCompletion } from "@/hooks/useProductCompletions";
import useGetAllSubTasks from "@/hooks/getAllSubtask";
import { useTaskStore } from "@/hooks/useTaskStore";
import TaskProgressBar from "../view/pipeline/progress-bar";

type CardProps = {
  id: string;
  title?: string;
  contactData?: {
    name?: string;
    contactEmail?: string;
    phone?: string;
  };
  address?: {
    address: string;
    state: string;
    city: string;
    zip: string;
  };
  price?: string;
  email?: string;
  mobile?: string;
  image?: string;
  annualUsage?: number;
  subtaskData: {
    id: { subTaskId: string; tiitle: string };
    userId: { email: string; firstName: string; photos: { imageUrl: string } };
  }[];
  navigationPermited?: boolean;
  setIsOpen?: React.Dispatch<SetStateAction<boolean>>;
  setAddProductPermited?: React.Dispatch<SetStateAction<boolean>>;
  setCurrentDraftProduct?: React.Dispatch<SetStateAction<string>>;
  userData: { email: string; phone: string; photos: any };
};

export const PipelineCard = ({
  id,
  title,
  address,
  contactData,
  price,
  image,
  annualUsage,
  userData,
  subtaskData,
}: CardProps): React.JSX.Element => {
  const router = useRouter();

  const { setIsProductFormLoading } = usePipelineStepsStore();
  const handlePhoneClick = (e: React.MouseEvent) => {
    e.preventDefault();
  };
  // console.log("address", address);

  const handleEmailClick = (e: React.MouseEvent) => {
    e.preventDefault();
  };

  const handleOpenPipelineCard = async () => {
    try {
      setIsProductFormLoading(true);
      const result = await checkPipelineFormComplete(id);
      console.log(result);
      if (!result?.success) {
        router.push(`/pipeline?productId=${id}`);
      } else {
        router.push(`/pipeline/${id}`);
        setIsProductFormLoading(false);
      }
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <div
      onClick={handleOpenPipelineCard}
      className="block cursor-pointer"
    >
      <div className="bg-neutral_400 2xl:w-[19rem] w-[15rem] border border-[#262626] rounded-xl overflow-hidden 2xl:p-2 p-2 hover:border-[#3A3A3B] transition-colors">
        <div className="space-y-1.5">
          {image && (
            <Image
              src={image}
              alt="card-img"
              width={800}
              height={800}
              className="w-full  rounded-xl object-cover aspect-video "
            />
          )}
          {!image && (
            <Image
              src={"/img/pipeline-details-demo.png"}
              alt="card-img"
              width={800}
              height={800}
              className="w-full  rounded-lg object-cover aspect-video"
            />
          )}
          <div className="flex flex-col gap-1">
            <h1 className="2xl:text-xl capitalize">
              {title ? title : `[name]`}
            </h1>

            <p className="2xl:text-sm text-xs text-neutral_50 capitalize truncate overflow-hidden text-ellipsis">
              {address ? (
                <>
                  {address?.address && `${address?.address},`}{" "}
                  {address?.state && `${address?.state},`}{" "}
                  {address?.city && `${address?.city}`}{" "}
                  {address?.zip && address?.zip}
                </>
              ) : (
                `[address]`
              )}
            </p>
          </div>

          <TaskProgressBar id={id} />

          <div className="flex flex-wrap flex-row gap-1">
            {annualUsage && (
              <div className="bg-neutral_500 border border-neutral_300 2xl:h-7 h-6 gap-0.5 rounded-3xl 2xl:px-1.5 px-1 flex items-center">
                <Lightbulb className="w-3" />
                <p className="text-[0.7rem]"> {annualUsage} kW</p>
              </div>
            )}
            <div className="bg-neutral_500 border border-neutral_300 2xl:h-7 h-6 rounded-3xl 2xl:px-2 px-1 flex items-center">
              <Hash className="w-3" />
              <p className="text-[0.7rem]">{id}</p>
            </div>
            {/* <div className="bg-neutral_500 border border-neutral_300 2xl:h-7 h-6 rounded-3xl 2xl:px-2 px-1 flex items-center">
              <p className="text-[0.7rem]">{subtaskData?.[0]?.userId?.firstName || 'Unassigned'}</p>
            </div> */}
          </div>
          <div className="flex justify-between items-center pt-2.5">
            <span>
              <p className="text-neutral_50 text-xs">Total Cost</p>
              <p className="text-md">
                {price ? `$${price}` : `TBD`}
              </p>
            </span>
            <div className="flex flex-row gap-2">
              {contactData?.contactEmail &&
              <Tooltip delayDuration={200}>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    onClick={handlePhoneClick}
                    className="hover:opacity-80 2xl:w-9 2xl:h-9 w-8 h-8"
                  >
                    <Image src={Icons.email} alt="phone-icon" />
                  </button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>{contactData?.contactEmail}</p>
                </TooltipContent>
              </Tooltip>
              }
              {contactData?.phone &&
              <Tooltip delayDuration={200}>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    onClick={handleEmailClick}
                    className="hover:opacity-80 2xl:w-9 2xl:h-9 w-8 h-8"
                    >
                    <Image src={Icons.EnvelopIcon} alt="envelop-icon" />
                  </button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>{contactData?.phone}</p>
                </TooltipContent>
              </Tooltip>
                  }
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
