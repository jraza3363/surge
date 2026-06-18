"use client";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import ContactDetails from "./steps/contact-details";
import OrganizationDetails from "./steps/organization-details";
import ProjectDetails from "./steps/project-details";
import DocumentUpload from "./steps/document-upload";
import Image from "next/image";
import React, { useEffect, useState } from "react";

import { usePipelineStepsStore } from "@/hooks/usePipelineStepsStore";
import { useRouter, useSearchParams } from "next/navigation";
import { getSepecificPipleinFormData } from "@/actions/products";
import toast from "react-hot-toast";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import InitialNotes from "./steps/initial-notes";
const STEPS = [
  { component: ContactDetails, title: "Contact Details", stepId: 1 },
  { component: OrganizationDetails, title: "Organization Details", stepId: 2 },
  { component: ProjectDetails, title: "Project Details", stepId: 3 },
  { component: DocumentUpload, title: "Document Upload", stepId: 4 },
  { component: InitialNotes, title: "Initial Notes", stepId: 5 },
];
interface AddNewProjectDialogProps {
  refetch: () => void;
}

export default function AddNewProjectDialog({
  refetch,
}: AddNewProjectDialogProps) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const searchProductId = searchParams?.get("productId") || null;
  const shouldOpenNewProject = searchParams?.get("openNewProject") || null;
  const { isAdmin, isLoading: userLoading, userType } = useCurrentUser();
  const {
    isSaveProject,
    openPipelineModal,
    clsoeSaveProjectModal,
    openSaveProjectModal,
    isOpen,
    currentStepPos,
    openModal,
    closeModal,
    isProductFormLoading,
    setIsProductFormLoading,
    currentProductId,
    setLoading,
    isLoading,
  } = usePipelineStepsStore();

  const [projectsName, setProjectsName] = useState<string | null>(null);
  const CurrentStepComponent = {
    StepComponent: STEPS[currentStepPos].component,
    id: STEPS[currentStepPos].stepId,
  };
  // console.log(currentProductId);

  useEffect(() => {
    let isMounted = true;

    const updatePipeline = async () => {
      if (!searchProductId) return;

      try {
        setIsProductFormLoading(true);
        const getFormData = await getSepecificPipleinFormData(searchProductId);
        if (!isMounted) return;
        // console.log(getFormData?.data);

        if (getFormData.success) {
          // Handle success case
          const formData = {
            projectDetails: getFormData.data?.detailId?.productDetails || {},
            contactDetails: getFormData.data?.detailId?.contactDetails || {},
            organizationDetails:
              getFormData.data?.detailId?.organizationDetails || {},
            documents: [],
          };
          setProjectsName(
            getFormData.data?.detailId?.contactDetails?.companyName
          );
          // Use the new openPipelineModal with both productId and formData
          // console.log(formData);
          setIsProductFormLoading(false);
          openPipelineModal(searchProductId, formData);
        } else {
          toast.error(getFormData.message || "Your product ID is invalid");
        }
      } catch (error) {
        if (!isMounted) return;
        toast.error("Error fetching pipeline data");
      } finally {
        // Make sure to reset loading state even if there's an error
        if (isMounted) {
          setIsProductFormLoading(false);
        }
      }
    };

    updatePipeline();
    return () => {
      isMounted = false;
    };
  }, [searchProductId, openPipelineModal, setIsProductFormLoading]);

  useEffect(() => {
    if (shouldOpenNewProject) {
      openModal();
    }
  }, [shouldOpenNewProject, openModal]);

  const handleClose = () => {
    // console.log(searchProductId);

    if (searchProductId === null && CurrentStepComponent?.id === 1) {
      openSaveProjectModal();
    } else {
      closeModal();
      router.push("/pipeline");
      refetch();
    }
  };

  console.log(isLoading);

  const handleDeleteProduct = async () => {
    try {
      setLoading(true);
      // console.log("hllo I'm trye", currentProductId);

      const response = await fetch("/api/product/add", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id: currentProductId }),
      });

      if (!response.ok) {
        throw new Error("Failed to create product");
      }
      console.log("response", response);

      const data = await response.json();
      console.log(data);

      setLoading(false);

      clsoeSaveProjectModal();
      refetch();
      closeModal();
    } catch (error) {
      console.error("Error creating product:", error);
      // You might want to show an error toast here
      clsoeSaveProjectModal();
      setLoading(false);
    }
  };
  const handleSaveProduct = () => {
    refetch();
    clsoeSaveProjectModal();
  };

  // Show loading state while checking user permissions
  if (userLoading) {
    return (
      <button
        disabled
        className="w-fit bg-gradient-to-t from-[#E3FF00] via-[#EBF44B] to-[#FFFFFF] text-theme-black px-6 h-10 rounded-full font-semibold opacity-50"
      >
        LOADING...
      </button>
    );
  }

  // Show the button if user is admin, seller, mentor, or strategist
  if (
    !isAdmin &&
    userType !== "seller" &&
    userType !== "mentor" &&
    userType !== "strategist"
  ) {
    return null;
  }

  return (
    <>
      <button
        onClick={() => openModal()}
        disabled={isLoading}
        className="w-fit bg-gradient-to-t from-[#E3FF00] via-[#EBF44B] to-[#FFFFFF] text-theme-black px-6 h-10 rounded-full font-semibold"
      >
        {isLoading ? "CREATING PROJECT.." : "+ ADD PROJECT "}
      </button>
      {isProductFormLoading ? (
        <>
          <div className="fixed top-0 left-0 h-screen w-screen flex items-center justify-center bg-primaryBlack/50 z-50 ">
            <svg
              width="162"
              className="w-6 h-12 animate-pulse"
              height="281"
              viewBox="0 0 162 281"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M162 131.734L44.6186 281L66.5847 177.316H0L120.127 0L95.4153 126.725L162 131.734Z"
                fill="#E3FF00"
              ></path>
            </svg>
            {/* <div className=" backdrop-blur-md  w-[30rem] h-[30rem] border border-[#242425] rounded-xl  ">
              <div className=" animate-pulse bg-[#101010] w-full h-full  "></div>
            </div> */}
          </div>
        </>
      ) : (
        <>
          <Dialog open={isOpen} onOpenChange={handleClose}>
            <DialogContent
              onInteractOutside={(e) => {
                e.preventDefault();
              }}
              className="w-fit !bg-[#101010] !border-zinc-800 p-0 !rounded-xl text-white  overflow-x-hidden"
            >
              <ScrollArea className="max-h-[90vh] w-[32rem]">
                <DialogHeader className="flex flex-row items-center justify-between space-y-0 pb-2 2xl:p-6 p-4">
                  <div className="flex items-center gap-2">
                    <div className="size-10">
                      <Image
                        src="/img/surge-rounded-icon.png"
                        width={200}
                        height={200}
                        alt="surge-icon"
                      />
                    </div>
                    <DialogTitle className="text-2xl font-normal tracking-wider">
                      {(projectsName && projectsName) || "NEW PROJECT"}
                    </DialogTitle>
                  </div>
                </DialogHeader>

                <div className="2xl:p-6 p-4">
                  {/* <StepIndicator steps={STEPS} currentStep={currentStepPos} /> */}
                  {isSaveProject ? (
                    <div className="py-10">
                      <h1 className="text-2xl text-center">
                        Do you want to save <br /> it as draft?
                      </h1>
                      <div className="flex gap-2 justify-center items-center pt-4">
                        <button
                          onClick={handleSaveProduct}
                          className="text-sm w-fit bg-gradient-to-l from-[#EBF44B] border border-primaryColor text-white px-6 py-2 rounded-full font-medium"
                        >
                          Save
                        </button>
                        <button
                          onClick={handleDeleteProduct}
                          className="text-sm w-fit bg-gradient-to-r from-[#f4804b] border border-[#f4804b] text-white px-6 py-2 rounded-full font-medium"
                        >
                          {isLoading ? "Loading..." : "Cancel"}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <CurrentStepComponent.StepComponent />
                    </>
                  )}
                </div>
              </ScrollArea>
            </DialogContent>
          </Dialog>
        </>
      )}
    </>
  );
}
