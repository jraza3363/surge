"use client";

import { ChangeEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { useSignUp } from "@clerk/nextjs";
import RegisterForm from "@/components/view/auth/register-form";
import { handleEmailLogin } from "@/actions/login";
import { FormDataType } from "@/types/resister-form";
import { FileData } from "@/interfaces/props";
import { toast } from "sonner";
import { checkUser, uploadRegistrationPhoto } from "@/actions/user";

export default function ScoutSignUpPage() {
  const [formData, setFormData] = useState<FormDataType>({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    companyName: "",
    companyAddress: "",
    city: "",
    state: "",
    zip: "",
    sponsor: "",
    linkedinURL: "",
    yearsExperience: "",
    biography: "",
    bookingLink: {
      calComLink: "",
    },
    photos: [],
  });

  const { isLoaded, signUp } = useSignUp();
  const router = useRouter();

  function handleInputChange(
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  }

  if (!isLoaded) {
    return null;
  }

  async function submit(
    e: React.FormEvent,
    ref: React.RefObject<HTMLDivElement | null>,
    fileData: FileData[] | []
  ) {
    e.preventDefault();
    const target = e.target as HTMLFormElement;
    ref.current?.classList.remove("hidden");

    try {
      const { email, password, firstName, lastName, ...restObj } = formData;

      // Upload photo if provided
      let imageUrl = "";
      if (fileData.length > 0) {
        const uploadResult = await uploadRegistrationPhoto(
          fileData[0].files[0].file
        );
        if (uploadResult.success) {
          imageUrl = uploadResult.imageUrl || "";
        }
      }

      // Create user with Clerk
      const c = await signUp?.create({
        emailAddress: email,
        password,
        firstName,
        lastName,
      });

      if (c?.status === "complete") {
        const userData = {
          ...restObj,
          firstName,
          lastName,
          yearsExperience: target.yearsExperience.value,
          photos: { imageUrl },
          userType: "scout", // Scout remains same
        };

        await handleEmailLogin(c.emailAddress!, c.createdUserId!, userData);

        // For scout: redirect to e-signature step (no payment)
        router.push("/signup/scout/esignature");
      } else {
        console.error("Sign up incomplete:", JSON.stringify(c, null, 2));
        toast.error("Sign up incomplete. Please try again.");
      }
    } catch (error: any) {
      console.error("Sign up error:", error);

      if (error.errors && error.errors.length > 0) {
        const errorMessage = error.errors[0].message;
        toast.error(errorMessage);
      } else {
        toast.error("Failed to create account. Please try again.");
      }
    } finally {
      ref.current?.classList.add("hidden");
    }
  }

  return (
    <div>
      <RegisterForm
        submit={submit}
        handleInputChange={handleInputChange}
        formData={formData}
        setFormData={setFormData}
        heading="REGISTER as a Scout"
      />
    </div>
  );
}
