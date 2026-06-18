"use client";

import { ChangeEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { useSignUp } from "@clerk/nextjs";
import RegisterForm from "@/components/view/auth/register-form";
import { handleEmailLogin } from "@/actions/login";
import { FormDataType } from "@/types/resister-form";
import { FileData, IPhotos } from "@/interfaces/props";
import { toast } from "sonner";
import { checkUser, uploadRegistrationPhoto } from "@/actions/user";

export default function SignUpPage() {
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
    sponsor:"",
    zip: "",
    linkedinURL: "",
    bookingLink: {
      calComLink: "",
    },
    yearsExperience: "",
    biography: "",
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
    // Handle loading state
    return null;
  }

  async function submit(
    e: React.FormEvent,
    ref: React.RefObject<HTMLDivElement | null>,
    fileData: FileData[] | []
  ) {
    e.preventDefault();
    const target = e.target as HTMLFormElement;

    if (!isLoaded) {
      return;
    }

    try {
      const isUserExist = await checkUser(formData.email);

      if (isUserExist) {
        console.error("User already exists.");
        toast.error("User already exists", {
          description:
            "the email you're using already in the Database, so use another email",
        });
        return;
      }

      // Find photo file
      const fileEntry = fileData.find((entry) => entry.fileType === "photos");
      if (!fileEntry || fileEntry.files.length === 0) {
        console.error("No valid photo file found.");
        toast.error("Please upload a profile photo");
        return;
      }

      const file = fileEntry.files[0].file;
      console.log("Uploading file:", file.name);

      // Show loading state
      ref.current?.classList.remove("hidden");

      const uploadResult = await uploadRegistrationPhoto(file);

      if (!uploadResult.success) {
        console.error("Upload failed:", uploadResult.message);
        ref.current?.classList.add("hidden");
        return;
      }

      const imageUrl = uploadResult.imageUrl;
      console.log("Uploaded image URL:", imageUrl);

      // Prepare user data
      const { email, password, firstName, lastName, ...restObj } = formData;

      try {
        // Create user with Clerk
        const c = await signUp.create({
          emailAddress: email,
          password,
          firstName,
          lastName,
        });

        if (c?.status === "complete") {
          console.log("User created successfully");

          const userData = {
            ...restObj,
            firstName,
            lastName,
            yearsExperience: target.yearsExperience.value,
            photos: { imageUrl },
          };

          console.log("Saving user data:", userData);

          await handleEmailLogin(c.emailAddress!, c.createdUserId!, userData);

          router.push("/");
        } else {
          console.error("Sign up incomplete:", JSON.stringify(c, null, 2));
        }
      } catch (error: any) {
        console.error("Sign up error:", error);

        // Handle specific Clerk errors
        if (error.errors && error.errors.length > 0) {
          const errorMessage = error.errors[0].message;
          console.error(errorMessage);
        } else {
          console.error("Failed to create account. Please try again.");
        }
      }
    } catch (error) {
      console.error("Submit error:", error);
      console.error("An error occurred. Please try again.");
    } finally {
      ref.current?.classList.add("hidden");
    }
  }

  return (
    <>
      <RegisterForm
        submit={submit}
        handleInputChange={handleInputChange}
        formData={formData}
        setFormData={setFormData}
      />
    </>
  );
}
