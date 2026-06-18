import LoginForm from "@/components/view/auth/login-form";
import { SignIn } from "@clerk/nextjs";
export const metadata = {
  title: "Sign In | Surge",
  description: "Sign in to your account",
};
function page() {
  return (
    <>
      <LoginForm />
    </>
  );
}

export default page;
