import { clerkMiddleware } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

const publicPaths = [
  "/",
  "/signin",
  "/reset-password",
  "/signup",
  "/signup/strategist(.*)",
  "/signup/scout(.*)",
  "/signup/temp(.*)",
  "/signup/strategist/esignature",
  "/signup/strategist/payment",
  "/signup/strategist/success",
  "/signup/scout/esignature",
  "/signup/scout/success",
  "/signup/temp(.*)",
  "/api/temp-signup(.*)",
  "/api/webhook(.*)",
  "/api/stripe/webhook(.*)",
];

const isPublic = (path: string) => {
  return publicPaths.find((x) =>
    path.match(new RegExp(`^${x}$`.replace("*$", "($|/)")))
  );
};

export default clerkMiddleware(async (auth, request) => {
  const { userId } = await auth();
  const path = request.nextUrl.pathname;

  // ✅ Allow temp signup paths even for logged-in users (they might be completing onboarding)
  const isTempSignupPath = path.startsWith("/signup/temp");

  // ✅ Redirect logged-in users away from sign-in or sign-up (except temp signup)
  if (
    userId &&
    (path === "/signin" || (path.startsWith("/signup") && !isTempSignupPath))
  ) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  // ✅ Allow public routes
  if (isPublic(path)) {
    return NextResponse.next();
  }

  // ✅ Protect private routes
  if (!userId) {
    const signInUrl = new URL("/signin", request.url);
    signInUrl.searchParams.set("redirect_url", request.url);
    return NextResponse.redirect(signInUrl);
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    // Skip Next.js internals and all static files, unless found in search params
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    // Always run for API routes
    "/(api|trpc)(.*)",
  ],
};

// typeof window === "undefined";
