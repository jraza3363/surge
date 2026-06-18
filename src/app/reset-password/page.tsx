import ResetPasswordClient from "@/components/view/auth/reset-password";
import { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Reset Password",
  description: "Reset your Surge account password.",
};

export default function Page() {
  return (
    <div className="min-h-screen bg-primaryBlack text-white flex items-center justify-center">
      <Suspense>
        <ResetPasswordClient />
      </Suspense>
    </div>
  );
}
