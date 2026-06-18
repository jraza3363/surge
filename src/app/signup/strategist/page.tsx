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
import { useStrategistStore } from "@/store/strategistStore";

export default function StrategistSignUpPage() {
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
  const { setCredentials } = useStrategistStore();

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
    console.log("🚀 Starting signup process...");
    e.preventDefault();
    const target = e.target as HTMLFormElement;
    ref.current?.classList.remove("hidden");

    try {
      const { email, password, firstName, lastName, ...restObj } = formData;
      console.log("📝 Form data:", { email, firstName, lastName });

      // Upload photo if provided
      let imageUrl = "";
      if (fileData.length > 0) {
        console.log("📸 Uploading photo...");
        const uploadResult = await uploadRegistrationPhoto(
          fileData[0].files[0].file
        );
        if (uploadResult.success) {
          imageUrl = uploadResult.imageUrl || "";
          console.log("✅ Photo uploaded successfully:", imageUrl);
        }
      }

      // Create user with Clerk
      console.log("🔐 Creating Clerk user...");
      const c = await signUp?.create({
        emailAddress: email,
        password,
        firstName,
        lastName,
      });

      console.log("📊 Clerk signup result:", {
        status: c?.status,
        userId: c?.createdUserId,
        email: c?.emailAddress,
      });

      if (c?.status === "complete") {
        console.log("✅ Clerk user created successfully");

        const userData = {
          ...restObj,
          firstName,
          lastName,
          yearsExperience: target.yearsExperience.value,
          photos: { imageUrl },
          userType: "seller", // Database mein seller, UI mein strategist
        };

        console.log("💾 Saving user data to database:", userData);
        await handleEmailLogin(c.emailAddress!, c.createdUserId!, userData);
        console.log("✅ User data saved to database");

        // Trigger DocuSeal to email the Strategist agreement
        try {
          await fetch("/api/docuseal/registration", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              email,
              name: `${firstName} ${lastName}`.trim(),
              type: "strategist",
              metadata: { userType: "seller" },
            }),
          });
        } catch (docuError) {
          console.error(
            "[StrategistSignUp] Failed to trigger DocuSeal email",
            docuError
          );
          // Do not block signup if DocuSeal email fails
        }

        // Send welcome email to strategist via API
        try {
          console.log("📧 Sending welcome email to strategist...");
          await fetch("/api/email/send-strategist-welcome", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              strategistEmail: email,
              strategistName: firstName,
            }),
          });
          console.log("✅ Welcome email sent successfully");
        } catch (emailError) {
          console.error("❌ Failed to send welcome email:", emailError);
          // Don't block the registration process if email fails
        }

        console.log("🔄 Redirecting to e-signature page...");
        setCredentials(email, password);

        // For strategist: redirect to e-signature step
        router.push("/signup/strategist/esignature");
        console.log("✅ Redirect initiated");
      } else {
        console.error("❌ Sign up incomplete:", JSON.stringify(c, null, 2));
        toast.error("Sign up incomplete. Please try again.");
      }
    } catch (error: any) {
      console.error("❌ Sign up error:", error);

      if (error.errors && error.errors.length > 0) {
        const errorMessage = error.errors[0].message;
        console.error("❌ Clerk error:", errorMessage);
        toast.error(errorMessage);
      } else {
        console.error("❌ General error:", error);
        toast.error("Failed to create account. Please try again.");
      }
    } finally {
      ref.current?.classList.add("hidden");
      console.log("🏁 Signup process completed");
    }
  }

  return (
    <>
      <RegisterForm
        submit={submit}
        handleInputChange={handleInputChange}
        formData={formData}
        setFormData={setFormData}
        heading="REGISTER as a Strategist"
      />
    </>
  );
}
