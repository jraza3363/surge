"use client";

import { useEffect, useMemo, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { toast } from "sonner";
import {
  Check,
  ChevronsUpDown,
  Eye,
  EyeOff,
  Facebook,
  Instagram,
  Linkedin,
  Youtube,
} from "lucide-react";
import { useSignIn } from "@clerk/nextjs";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import UploadBox from "@/components/common/upload-box";
import type { FileData } from "@/interfaces/props";
import { getUsersWithReferrals, uploadRegistrationPhoto } from "@/actions/user";

import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useQuery } from "@tanstack/react-query";
import { cn } from "@/lib/utils";

type ProfilePayload = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
  phone: string;
  sponsor: string;
  companyName: string;
  companyAddress: string;
  city: string;
  state: string;
  zip: string;
  linkedinURL: string;
  biography: string;
  yearsExperience: string;
  bookingLink: Record<string, string>;
  photoUrl: string;
};

type LoadedData = {
  user: ProfilePayload & { email: string };
  missingFields: string[];
  expiresAt: string | null;
  hasClerkAccount?: boolean;
};

const DEFAULT_BOOKING_KEYS = ["calComLink"] as const;

function TempOnboardingPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const {
    refetch,
    data: teamSponsor,
    isLoading: teamSponsorLoading,
    isError: teamSponsorError,
  } = useQuery({
    queryKey: ["referralUsers"],
    queryFn: async () => {
      const users = await getUsersWithReferrals();
      return users;
    },
    refetchOnWindowFocus: true, // Refetch when user returns to tab
  });
  const token = searchParams.get("token") ?? "";
  const rawEmail = searchParams.get("email") ?? "";
  const email = decodeURIComponent(rawEmail);

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<LoadedData | null>(null);
  const [formData, setFormData] = useState<ProfilePayload>({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
    phone: "",
    companyName: "",
    companyAddress: "",
    city: "",
    state: "",
    sponsor: "",
    zip: "",
    linkedinURL: "",
    biography: "",
    yearsExperience: "",
    bookingLink: DEFAULT_BOOKING_KEYS.reduce<Record<string, string>>(
      (acc, key) => {
        acc[key] = "";
        return acc;
      },
      {}
    ),
    photoUrl: "",
  });
  const [fileData, setFileData] = useState<FileData[]>([]);
  const [showPassword, setShowPassword] = useState(false);
  const [resetCode, setResetCode] = useState("");
  const [needsResetCode, setNeedsResetCode] = useState(false);
  const [isResettingPassword, setIsResettingPassword] = useState(false);
  const [passwordErrors, setPasswordErrors] = useState<string[]>([]);
  const [confirmPasswordError, setConfirmPasswordError] = useState<string>("");
  const { signIn, setActive, isLoaded: isSignInLoaded } = useSignIn();

  useEffect(() => {
    const load = async () => {
      if (!token || !email) {
        setError("Invalid or missing invite link.");
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        const response = await fetch(
          `/api/temp-signup?token=${encodeURIComponent(
            token
          )}&email=${encodeURIComponent(email)}`
        );

        if (!response.ok) {
          const body = await response.json().catch(() => ({}));
          throw new Error(body.error ?? "Failed to load invite.");
        }

        const payload = (await response.json()) as LoadedData & {
          requiredFields: Array<{ label: string; path: string }>;
        };

        setData(payload);
        setFormData((prev) => ({
          ...prev,
          firstName: payload.user.firstName ?? "",
          lastName: payload.user.lastName ?? "",
          email: payload.user.email ?? "",
          phone: payload.user.phone ?? "",
          companyName: payload.user.companyName ?? "",
          companyAddress: payload.user.companyAddress ?? "",
          city: payload.user.city ?? "",
          state: payload.user.state ?? "",
          zip: (payload.user as any).zip ?? "",
          linkedinURL: (payload.user as any).linkedinURL ?? "",
          biography: payload.user.biography ?? "",
          yearsExperience: payload.user.yearsExperience ?? "",
          bookingLink: {
            ...DEFAULT_BOOKING_KEYS.reduce<Record<string, string>>(
              (acc, key) => {
                acc[key] = "";
                return acc;
              },
              {}
            ),
            ...(payload.user.bookingLink ?? {}),
          },
          photoUrl: payload.user.photoUrl ?? "",
        }));
      } catch (err) {
        console.error("[TempOnboardingPage] Failed to load invite", err);
        setError(
          err instanceof Error ? err.message : "Failed to load invite link."
        );
      } finally {
        setIsLoading(false);
      }
    };

    void load();
  }, [email, token]);

  const bookingKeys = useMemo(() => {
    const keys = new Set<string>(DEFAULT_BOOKING_KEYS);
    Object.keys(formData.bookingLink ?? {}).forEach((key) => keys.add(key));
    return Array.from(keys);
  }, [formData.bookingLink]);

  const handleBookingLinkChange = (key: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      bookingLink: {
        ...prev.bookingLink,
        [key]: value,
      },
    }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!token || !email) {
      toast.error("Invite link is missing required parameters.");
      return;
    }

    const password = formData.password.trim();

    // Full Clerk-style password rules
    const rules = {
      length: password.length >= 8,
      number: /\d/.test(password),
      special: /[!@#$%^&*(),.?":{}|<>]/.test(password),
      uppercase: /[A-Z]/.test(password),
    };

    const failedRules = [];

    if (!rules.length) failedRules.push("at least 8 characters");
    if (!rules.number) failedRules.push("at least one number");
    if (!rules.special) failedRules.push("at least one special character");
    if (!rules.uppercase) failedRules.push("at least one uppercase letter");

    if (failedRules.length > 0) {
      toast.error(`Password must contain ${failedRules.join(", ")}.`);
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    // If user has Clerk account and we need to reset password
    if (data?.hasClerkAccount && !needsResetCode && !isResettingPassword) {
      if (!isSignInLoaded || !signIn) {
        toast.error("Please wait, authentication is loading...");
        return;
      }

      try {
        setIsResettingPassword(true);
        // Start password reset flow
        await signIn.create({
          strategy: "reset_password_email_code",
          identifier: email,
        });

        setNeedsResetCode(true);
        setIsResettingPassword(false); // Reset loading state after code is sent
        toast.success(
          "Password reset code sent to your email. Please enter the code."
        );
        return;
      } catch (err: any) {
        console.error(
          "[TempOnboardingPage] Failed to start password reset",
          err
        );
        toast.error(
          err?.errors?.[0]?.longMessage || "Failed to send reset code."
        );
        setIsResettingPassword(false);
        return;
      }
    }

    // If we need to verify the reset code
    if (needsResetCode) {
      if (!resetCode.trim()) {
        toast.error("Please enter the reset code sent to your email.");
        return;
      }

      if (!isSignInLoaded || !signIn) {
        toast.error("Please wait, authentication is loading...");
        return;
      }

      try {
        setIsResettingPassword(true);
        // Attempt to reset password with code
        const result = await signIn.attemptFirstFactor({
          strategy: "reset_password_email_code",
          code: resetCode.trim(),
          password: formData.password,
        });

        if (result.status === "complete") {
          if (setActive && result.createdSessionId) {
            await setActive({ session: result.createdSessionId });
          }
          toast.success("Password reset successfully!");
          setNeedsResetCode(false);
          setIsResettingPassword(false);
          // Continue with profile update below
        } else {
          toast.error("Password reset failed. Please try again.");
          setIsResettingPassword(false);
          return;
        }
      } catch (err: any) {
        console.error("[TempOnboardingPage] Failed to reset password", err);
        toast.error(
          err?.errors?.[0]?.longMessage ||
            "Invalid reset code. Please try again."
        );
        setIsResettingPassword(false);
        return;
      }
    }

    try {
      setIsSaving(true);

      let nextPhotoUrl = formData.photoUrl;
      const photoBucket = fileData.find((item) => item.fileType === "photos");
      const firstPhoto = photoBucket?.files?.[0]?.file;

      if (firstPhoto) {
        const uploadResult = await uploadRegistrationPhoto(firstPhoto);
        if (!uploadResult.success || !uploadResult.imageUrl) {
          toast.error(
            uploadResult.message ??
              "Failed to upload profile photo. Please try again."
          );
          setIsSaving(false);
          return;
        }

        nextPhotoUrl = uploadResult.imageUrl;
      }

      const response = await fetch("/api/temp-signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          token,
          email,
          profile: {
            ...formData,
            photoUrl: nextPhotoUrl,
          },
        }),
      });

      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body.error ?? "Failed to save your profile.");
      }

      toast.success("Profile updated successfully.");
      setFormData((prev) => ({
        ...prev,
        photoUrl: nextPhotoUrl,
      }));
      setFileData([]);

      // Trigger DocuSeal to email the temp/onboarding documents
      try {
        await fetch("/api/docuseal/registration", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email,
            name: `${formData.firstName} ${formData.lastName}`.trim(),
            type: "temp",
            metadata: {
              source: "temp-signup",
            },
          }),
        });
      } catch (docuError) {
        console.error(
          "[TempOnboardingPage] Failed to trigger DocuSeal email",
          docuError
        );
        // Do not block profile save if DocuSeal email fails
      }

      router.push(
        `/signup/temp/esignature?token=${encodeURIComponent(
          token
        )}&email=${encodeURIComponent(email)}`
      );
    } catch (err) {
      console.error("[TempOnboardingPage] Failed to save profile", err);
      toast.error(
        err instanceof Error ? err.message : "Could not save your profile."
      );
    } finally {
      setIsSaving(false);
    }
  };

  const inviteExpired =
    data?.expiresAt && new Date(data.expiresAt) < new Date(Date.now());

  const validatePassword = (password: string) => {
    const errors: string[] = [];

    if (password.length > 0) {
      if (password.length < 8) {
        errors.push("Must be at least 8 characters");
      }
      if (!/[A-Z]/.test(password)) {
        errors.push("Must contain at least one uppercase letter");
      }
      if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
        errors.push("Must contain at least one special character");
      }
      if (!/\d/.test(password)) {
        errors.push("Must contain at least one number");
      }
    }

    setPasswordErrors(errors);
  };

  // Add this function to validate confirm password
  const validateConfirmPassword = (
    password: string,
    confirmPassword: string
  ) => {
    if (confirmPassword.length > 0 && password !== confirmPassword) {
      setConfirmPasswordError("Passwords do not match");
    } else {
      setConfirmPasswordError("");
    }
  };
  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-primaryBlack">
        <div className="text-center text-neutral-300">
          <div className="mx-auto h-14 w-14 animate-spin rounded-full border-b-2 border-theme-green" />
          <p className="mt-4 text-sm text-neutral-400">
            Preparing your Surge 2.0 onboarding…
          </p>
        </div>
      </div>
    );
  }

  if (error || inviteExpired || !data) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-primaryBlack p-6 text-white">
        <div className="max-w-lg rounded-xl border border-red-500/40 bg-neutral-900/70 p-8 text-center shadow-2xl">
          <h1 className="text-2xl font-semibold text-red-400">
            Unable to open invite
          </h1>
          <p className="mt-4 text-sm text-neutral-300">
            {inviteExpired
              ? "This invite link has expired. Please contact the Surge team so we can send you a fresh invitation."
              : error ?? "We couldn’t validate your invite link."}
          </p>
          <Button
            className="mt-6"
            variant="default"
            onClick={() => router.push("/signin")}
          >
            Back to sign in
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="grid min-h-screen bg-primaryBlack text-white lg:grid-cols-2">
      <div className="relative hidden items-center justify-center bg-[url('/sing-up-bg.png')] bg-cover bg-center lg:flex">
        <div className="absolute inset-0 bg-primaryBlack/40" />
        <div className="relative z-10 flex items-center gap-2">
          <Image
            src="/img/logo.png"
            width={280}
            height={280}
            alt="Surge"
            className="w-56"
          />
        </div>
        <div className="absolute bottom-8 left-0 flex w-full items-center justify-center gap-4">
          <Link
            href="https://www.linkedin.com/company/usesurge"
            target="_blank"
            className="rounded-full bg-theme-green p-2 text-primaryBlack"
          >
            <Linkedin className="h-5 w-5" />
          </Link>
          <Link
            href="https://www.youtube.com/@SurgePlatform"
            target="_blank"
            className="rounded-full bg-theme-green p-2 text-primaryBlack"
          >
            <Youtube className="h-5 w-5" />
          </Link>
          <Link
            href="https://www.facebook.com/usesurge"
            target="_blank"
            className="rounded-full bg-theme-green p-2 text-primaryBlack"
          >
            <Facebook className="h-5 w-5" />
          </Link>
          <Link
            href="https://www.instagram.com/_usesurge/"
            target="_blank"
            className="rounded-full bg-theme-green p-2 text-primaryBlack"
          >
            <Instagram className="h-5 w-5" />
          </Link>
        </div>
      </div>

      <div className="flex flex-col overflow-y-auto p-6 lg:p-8">
        <div className="mb-12 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="text-3xl font-bold text-theme-green">
              SURGE 2.0 ONBOARDING
            </h2>
            <p className="mt-2 text-sm text-neutral-300">
              Update any missing information so we can activate your account.
              After you save, we’ll take you straight to the DocuSeal packet.
            </p>
          </div>
          <div className="text-sm text-neutral-400">
            Need help?{" "}
            <a
              href="mailto:team@usesurge.com"
              className="text-theme-green underline-offset-4 hover:underline"
            >
              team@usesurge.com
            </a>
          </div>
        </div>

        <form className="space-y-6" onSubmit={handleSubmit}>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label className="text-sm text-neutral-300">First Name</Label>
              <Input
                value={formData.firstName}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    firstName: e.target.value,
                  }))
                }
                required
                className="h-12 rounded-full border border-[#2A2A2B] bg-[#1A1A1A] px-3 text-white"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-sm text-neutral-300">Last Name</Label>
              <Input
                value={formData.lastName}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, lastName: e.target.value }))
                }
                required
                className="h-12 rounded-full border border-[#2A2A2B] bg-[#1A1A1A] px-3 text-white"
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label className="text-sm text-neutral-300">Email Address</Label>
              <Input
                value={data.user.email || email}
                readOnly
                disabled
                className="h-12 cursor-not-allowed rounded-full border border-[#2A2A2B] bg-[#1A1A1A] px-3 text-white opacity-70"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-sm text-neutral-300">Phone Number</Label>
              <Input
                value={formData.phone}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, phone: e.target.value }))
                }
                required
                placeholder="+1"
                className="h-12 rounded-full border border-[#2A2A2B] bg-[#1A1A1A] px-3 text-white"
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label className="text-sm text-neutral-300">Password</Label>
              <div className="relative">
                <Input
                  value={formData.password}
                  onChange={(e) => {
                    const newPassword = e.target.value;
                    setFormData((prev) => ({
                      ...prev,
                      password: newPassword,
                    }));
                    validatePassword(newPassword);
                    validateConfirmPassword(
                      newPassword,
                      formData.confirmPassword
                    );
                  }}
                  required
                  type={showPassword ? "text" : "password"}
                  placeholder="Create password"
                  className="h-12 rounded-full border border-[#2A2A2B] bg-[#1A1A1A] px-3 text-white pr-12"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white"
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              </div>
              {passwordErrors.length > 0 && (
                <div className="space-y-1">
                  {passwordErrors.map((error, index) => (
                    <span key={index} className="block text-xs text-red-400">
                      • {error}
                    </span>
                  ))}
                </div>
              )}
            </div>
            <div className="space-y-2">
              <Label className="text-sm text-neutral-300">
                Confirm Password
              </Label>
              <Input
                value={formData.confirmPassword}
                onChange={(e) => {
                  const newConfirmPassword = e.target.value;
                  setFormData((prev) => ({
                    ...prev,
                    confirmPassword: newConfirmPassword,
                  }));
                  validateConfirmPassword(
                    formData.password,
                    newConfirmPassword
                  );
                }}
                required
                type={showPassword ? "text" : "password"}
                placeholder="Re-enter password"
                className="h-12 rounded-full border border-[#2A2A2B] bg-[#1A1A1A] px-3 text-white"
              />
              {confirmPasswordError && (
                <span className="block text-xs text-red-400">
                  • {confirmPasswordError}
                </span>
              )}
            </div>
          </div>

          {needsResetCode && (
            <div className="space-y-2">
              <Label className="text-sm text-neutral-300">
                Reset Code (sent to your email)
              </Label>
              <Input
                value={resetCode}
                onChange={(e) => setResetCode(e.target.value)}
                required
                placeholder="Enter 6-digit code"
                maxLength={6}
                className="h-12 rounded-full border border-[#2A2A2B] bg-[#1A1A1A] px-3 text-white"
              />
              <p className="text-xs text-neutral-400">
                Check your email for the password reset code
              </p>
            </div>
          )}

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label className="text-sm text-neutral-300">Address</Label>
              <Input
                value={formData.companyAddress}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    companyAddress: e.target.value,
                  }))
                }
                placeholder="Address"
                className="h-12 rounded-full border border-[#2A2A2B] bg-[#1A1A1A] px-3 text-white"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-sm text-neutral-300">City</Label>
              <Input
                value={formData.city}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, city: e.target.value }))
                }
                placeholder="City"
                className="h-12 rounded-full border border-[#2A2A2B] bg-[#1A1A1A] px-3 text-white"
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label className="text-sm text-neutral-300">State</Label>
              <Input
                value={formData.state}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, state: e.target.value }))
                }
                placeholder="State"
                className="h-12 rounded-full border border-[#2A2A2B] bg-[#1A1A1A] px-3 text-white"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-sm text-neutral-300">ZIP</Label>
              <Input
                value={formData.zip}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, zip: e.target.value }))
                }
                placeholder="ZIP"
                className="h-12 rounded-full border border-[#2A2A2B] bg-[#1A1A1A] px-3 text-white"
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label className="text-sm text-neutral-300">LinkedIn URL</Label>
              <Input
                value={formData.linkedinURL}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    linkedinURL: e.target.value,
                  }))
                }
                placeholder="https://linkedin.com/in/yourname"
                className="h-12 rounded-full border border-[#2A2A2B] bg-[#1A1A1A] px-3 text-white"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-sm text-neutral-300">
                Years Experience
              </Label>
              <Select
                value={formData.yearsExperience}
                onValueChange={(value) =>
                  setFormData((prev) => ({ ...prev, yearsExperience: value }))
                }
              >
                <SelectTrigger className="h-12 rounded-full border border-[#2A2A2B] bg-[#1A1A1A] px-3 text-left text-white">
                  <SelectValue placeholder="Select an option" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="0-1">0-1 years</SelectItem>
                  <SelectItem value="1-3">1-3 years</SelectItem>
                  <SelectItem value="3-5">3-5 years</SelectItem>
                  <SelectItem value="5+">5+ years</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div className="space-y-2">
              <Label className="text-sm text-neutral-300">Biography</Label>
              <Textarea
                value={formData.biography}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    biography: e.target.value,
                  }))
                }
                rows={4}
                required
                placeholder="Hi there! 👋 I'm Al, Lorem ipsum dolor sit amet, consectetur adipiscing elit..."
                className="min-h-[150px] resize-none rounded-2xl border border-[#2A2A2B] bg-[#1A1A1A] px-4 py-3 text-white"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-sm text-neutral-300">
                Upload A Profile Picture
              </Label>
              <UploadBox
                setFileData={setFileData}
                uploadType="photos"
                max={1}
                className="rounded-2xl border border-dashed border-[#414141] bg-[#111111]"
              />
              {formData.photoUrl && (
                <p className="text-xs text-neutral-400">
                  Current photo:{" "}
                  <a
                    href={formData.photoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-theme-green underline-offset-4 hover:underline"
                  >
                    View image
                  </a>
                </p>
              )}
            </div>
          </div>

          <div>
            <Label className="text-sm text-neutral-300">
              Personal Booking Links
            </Label>
            <div className="mt-3 grid gap-4 md:grid-cols-2">
              {bookingKeys.slice(0, 1).map((key) => (
                <div key={key} className="flex items-center gap-2">
                  {/* <Image
                    src={`/${key}.png`}
                    alt={key}
                    width={48}
                    height={48}
                    className="h-12 w-12 rounded-md object-cover"
                  /> */}
                  <Input
                    value={formData.bookingLink?.[key] ?? ""}
                    onChange={(e) =>
                      handleBookingLinkChange(key, e.target.value)
                    }
                    placeholder={`paste your link`}
                    className="h-12 flex-1 rounded-full border border-[#2A2A2B] bg-[#1A1A1A] px-3 text-white"
                  />
                </div>
              ))}
              {/* <div className="space-y-2">
                <Label htmlFor="sponsor">Sponsor</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      role="combobox"
                      className="flex h-12 dark:bg-[#1A1A1A] bg-[#1A1A1A] w-full rounded-full justify-between"
                    >
                      {formData.sponsor
                        ? teamSponsor?.data?.find(
                            (user) => user.sponsorID === formData.sponsor
                          )?.sponsorID
                        : "Select Sponsor..."}
                      <ChevronsUpDown className="opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="2xl:w-96 w-72 p-0 rounded-lg">
                    <Command>
                      <CommandInput
                        placeholder="Search Sponsor..."
                        className="h-9"
                      />
                      <CommandList>
                        <CommandEmpty>No Sponsor found.</CommandEmpty>
                        <CommandGroup>
                          {teamSponsor?.data?.map((user) => (
                            <CommandItem
                              key={user.sponsorID}
                              value={user.sponsorID}
                              onSelect={(currentValue) => {
                                setFormData((prev) => ({
                                  ...prev,
                                  sponsor: currentValue,
                                }));
                              }}
                            >
                              {user.sponsorID}
                              <Check
                                className={cn(
                                  "ml-auto rounded-xl",
                                  formData.sponsor === user.sponsorID
                                    ? "opacity-100"
                                    : "opacity-0"
                                )}
                              />
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
              </div> */}
            </div>
          </div>

          <Button
            type="submit"
            variant="auth"
            disabled={isSaving || isResettingPassword}
            className="h-12 w-full rounded-full font-medium md:w-80"
          >
            {isResettingPassword
              ? "Processing…"
              : needsResetCode
              ? "Verify Code & Continue"
              : data?.hasClerkAccount
              ? "Send Reset Code"
              : isSaving
              ? "Saving…"
              : "Save & Continue"}
          </Button>
        </form>

      </div>
    </div>
  );
}

export default function TempOnboardingPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-primaryBlack">
          <div className="text-center text-neutral-300">
            <div className="mx-auto h-14 w-14 animate-spin rounded-full border-b-2 border-theme-green" />
            <p className="mt-4 text-sm text-neutral-400">
              Loading onboarding page…
            </p>
          </div>
        </div>
      }
    >
      <TempOnboardingPageContent />
    </Suspense>
  );
}
