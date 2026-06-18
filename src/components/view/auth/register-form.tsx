"use client";

import { getUsersWithReferrals } from "@/actions/user";
import UploadBox from "@/components/common/upload-box";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import { Textarea } from "@/components/ui/textarea";
import { FileData, IPhotos } from "@/interfaces/props";
import { FormDataType } from "@/types/resister-form";
import { useQuery } from "@tanstack/react-query";
import {
  Facebook,
  Github,
  Twitter,
  Eye,
  EyeOff,
  LoaderCircle,
  Linkedin,
  Youtube,
  Instagram,
  Info,
  ChevronsUpDown,
  Check,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import React, {
  ChangeEvent,
  FormEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import { z } from "zod";
import { cn } from "@/lib/utils";

// Zod schema
const registerSchema = z
  .object({
    firstName: z.string().min(1, "First name is required"),
    lastName: z.string().min(1, "Last name is required"),
    email: z.string().email("Invalid email address"),
    phone: z.string().min(10, "Phone number is too short"),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
      .regex(/[a-z]/, "Password must contain at least one lowercase letter")
      .regex(/[0-9]/, "Password must contain at least one number"),
    confirmPassword: z.string(),
    companyAddress: z.string().min(1, "Company address is required"),
    city: z.string().min(1, "City is required"),
    state: z.string().min(1, "State is required"),
    zip: z.string().min(1, "ZIP code is required"),
    linkedinURL: z.string().optional(), // Only LinkedIn URL is optional
    yearsExperience: z.string().min(1, "Years of experience is required"),
    bookingLink: z.object({
      calComLink: z.string().optional(),
      roamLink: z.string().optional(),
      highLevelLink: z.string().optional(),
      acuityLink: z.string().optional(),
      calendlyLink: z.string().optional(),
    }),
    biography: z.string().min(10, "Biography must be at least 10 characters"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords must match",
  });

export default function RegisterForm({
  submit,
  handleInputChange,
  formData,
  setFormData,
  heading = "REGISTER",
}: {
  submit: (
    e: FormEvent<Element>,
    ref: React.RefObject<HTMLDivElement | null>,
    fileData: FileData[] | []
  ) => Promise<void>;
  handleInputChange: (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => void;
  formData: FormDataType;
  setFormData: React.Dispatch<React.SetStateAction<FormDataType>>;
  heading?: string;
}) {
  const [fileData, setFileData] = useState<FileData[] | []>([]);
  const signupSpinner = useRef<HTMLDivElement | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const {
    refetch,
    data: teamSponsor,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["referralUsers"],
    queryFn: async () => {
      const users = await getUsersWithReferrals();
      return users;
    },
    refetchOnWindowFocus: true, // Refetch when user returns to tab
  });

  console.log(teamSponsor);
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null); // Clear any previous errors

    const validation = registerSchema.safeParse(formData);

    if (!validation.success) {
      console.log(validation.error.format());
      signupSpinner.current?.classList.add("hidden");

      // Get the first error message
      const firstError = validation.error.errors[0];
      setError(firstError.message);

      // Also show toast for better UX
      // toast.error("Validation Error", {
      //   description: firstError.message,
      // });

      return;
    }

    signupSpinner.current?.classList.remove("hidden");
    submit(e, signupSpinner, fileData);
  };

  return (
    <div className="grid lg:grid-cols-2 bg-primaryBlack text-white min-h-screen">
      {/* Left Section */}
      <div className="relative hidden lg:flex items-center justify-center bg-[url('/sing-up-bg.png')] bg-cover bg-center">
        <div className="absolute inset-0 bg-primaryBlack/40" />
        <div className="relative z-10 flex items-center gap-2">
          <Image
            src="/img/logo.png"
            width={300}
            height={300}
            alt="logo"
            className="w-58"
          />
        </div>
        <div className="flex items-center justify-center gap-4 pt-4 absolute bottom-8 left-0 w-full">
          <Link
            href="https://www.linkedin.com/company/usesurge"
            target="_blank"
            className="text-primaryBlack p-2 bg-theme-green rounded-full "
          >
            <Linkedin className="w-5 h-5" />
          </Link>
          <Link
            href="https://www.youtube.com/@SurgePlatform"
            target="_blank"
            className="text-primaryBlack p-2 bg-theme-green rounded-full "
          >
            <Youtube className="w-5 h-5" />
          </Link>
          <Link
            href="https://www.facebook.com/usesurge"
            target="_blank"
            className="text-primaryBlack p-2 bg-theme-green rounded-full "
          >
            <Facebook className="w-5 h-5" />
          </Link>
          <Link
            href="https://www.instagram.com/_usesurge/"
            target="_blank"
            className="text-primaryBlack p-2 bg-theme-green rounded-full "
          >
            <Instagram className="w-5 h-5" />
          </Link>
          <Link
            href="https://x.com/UseSurge"
            target="_blank"
            className="text-primaryBlack p-2 bg-theme-green rounded-full "
          >
            <svg
              role="img"
              className="w-5 h-5"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
              id="X--Streamline-Simple-Icons"
              height="24"
              width="24"
            >
              <path
                d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8 -7.584 -6.638 7.584H0.474l8.6 -9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z"
                fill="#000000"
                stroke-width="1"
              ></path>
            </svg>
          </Link>
        </div>
      </div>

      {/* Right Section */}
      <div className="p-6 lg:p-8 flex flex-col">
        <div className="flex justify-between items-center mb-12">
          <div>
            <h2 className="text-3xl font-bold text-theme-green">{heading}</h2>
            <p className="text-gray-400">Create your Surge platform profile</p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-gray-400">Already have an account?</span>
            <Link href="/signin">
              <Button
                variant="transparent"
                className="w-full rounded-full h-12 font-medium"
              >
                LOG IN
              </Button>
            </Link>
          </div>
        </div>

        <form className="space-y-6" onSubmit={handleSubmit}>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="firstName">First Name</Label>
              <Input
                required
                id="firstName"
                name="firstName"
                placeholder="First Name"
                className="bg-[#1A1A1A] rounded-full border border-[#2A2A2B] px-3 h-12 text-white "
                onChange={handleInputChange}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="lastName">Last Name</Label>
              <Input
                required
                id="lastName"
                name="lastName"
                placeholder="Last Name"
                className="bg-[#1A1A1A] rounded-full border border-[#2A2A2B] px-3 h-12 text-white "
                onChange={handleInputChange}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <Input
                required
                id="email"
                name="email"
                type="email"
                placeholder="alex@company.com"
                className="bg-[#1A1A1A] rounded-full border border-[#2A2A2B] px-3 h-12 text-white "
                onChange={handleInputChange}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number</Label>
              <Input
                required
                id="phone"
                name="phone"
                type="tel"
                placeholder="+1 (XXX) XXX-XXX"
                className="bg-[#1A1A1A] rounded-full border border-[#2A2A2B] px-3 h-12 text-white "
                onChange={handleInputChange}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2 relative">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input
                  required
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="password"
                  className="bg-[#1A1A1A] rounded-full border border-[#2A2A2B] px-3 h-12 text-white "
                  onChange={handleInputChange}
                />
                <div
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 cursor-pointer"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </div>
              </div>
            </div>
            <div className="space-y-2 relative">
              <Label htmlFor="confirmPassword">Confirm Password</Label>
              <Input
                required
                id="confirmPassword"
                name="confirmPassword"
                type={showPassword ? "text" : "password"}
                placeholder="confirm password"
                className="bg-[#1A1A1A] rounded-full border border-[#2A2A2B] px-3 h-12 text-white "
                onChange={handleInputChange}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="address">Address</Label>
              <Input
                id="address"
                name="companyAddress"
                placeholder="Address"
                className="bg-[#1A1A1A] rounded-full border border-[#2A2A2B] px-3 h-12 text-white "
                onChange={handleInputChange}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="city">City</Label>
              <Input
                id="city"
                name="city"
                placeholder="City"
                className="bg-[#1A1A1A] rounded-full border border-[#2A2A2B] px-3 h-12 text-white "
                onChange={handleInputChange}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="state">State</Label>
              <Input
                id="state"
                name="state"
                placeholder="State"
                className="bg-[#1A1A1A] rounded-full border border-[#2A2A2B] px-3 h-12 text-white "
                onChange={handleInputChange}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="zip">ZIP</Label>
              <Input
                id="zip"
                name="zip"
                placeholder="ZIP"
                className="bg-[#1A1A1A] rounded-full border border-[#2A2A2B] px-3 h-12 text-white "
                onChange={handleInputChange}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="linkedin">LinkedIn URL</Label>
              <Input
                id="linkedin"
                name="linkedinURL"
                placeholder="LinkedIn URL"
                className="bg-[#1A1A1A] rounded-full border border-[#2A2A2B] px-3 h-12 text-white "
                onChange={handleInputChange}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="experience">Years Experience</Label>
              <Select
                defaultValue={formData.yearsExperience}
                name="yearsExperience"
                onValueChange={(value) =>
                  setFormData((prev) => ({ ...prev, yearsExperience: value }))
                }
              >
                <SelectTrigger className="bg-[#1A1A1A] rounded-full border border-[#2A2A2B] px-3 h-12 text-white ">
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

          <div className="grid grid-cols-2 gap-5">
            <div className="space-y-2">
              <Label htmlFor="bio">Biography</Label>
              <Textarea
                id="bio"
                name="biography"
                placeholder="Hi there! 👋 I'm Al, Lorem ipsum dolor sit amet, consectetur adipiscing elit..."
                className="bg-[#1A1A1A] border border-[#2A2A2B] min-h-[150px] rounded-2xl "
                onChange={handleInputChange}
              />
            </div>

            <div className="space-y-2">
              <Label>Upload A Profile Picture</Label>

              <UploadBox
                // @ts-ignore
                setFileData={setFileData}
                uploadType={`photos`}
                max={1}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>Personal Booking Links</Label>
              {Object.entries(formData.bookingLink || {}).map(
                ([key, value]) => (
                  <div key={key} className="flex items-center gap-1.5">
                    {/* <img
                  src={`/${key}.png`}
                  alt={key}
                  className="w-12 h-12 rounded-md object-cover "
                /> */}
                    <Input
                      type="text"
                      name={key}
                      value={value}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          bookingLink: {
                            ...prev.bookingLink,
                            [key]: e.target.value,
                          },
                        }))
                      }
                      placeholder="paste your URL"
                      className="bg-[#1A1A1A] rounded-full border border-[#2A2A2B] px-3 h-12 text-white w-full"
                    />
                    {/* <Button
        type="button"
        variant="ghost"
        className="text-gray-400 hover:text-red-500"
        onClick={() => {
          const updated = { ...formData.bookingLink };
          delete updated[key];
          setFormData((prev) => ({ ...prev, bookingLink: updated }));
        }}
      >
        Remove
      </Button> */}
                  </div>
                )
              )}
            </div>
            <div className="space-y-2">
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
            </div>
          </div>
          {/* Error Message */}
          {error && (
            <div className="text-red-500 text-sm text-start flex gap-1.5 items-center">
              <Info size={16} />
              {error}
            </div>
          )}

          <div id="clerk-captcha" />

          <Button
            type="submit"
            variant={"auth"}
            className="w-96 h-12 rounded-full font-medium "
          >
            <div
              ref={signupSpinner}
              className="hidden size-8 border-4 border-t-4 border-t-white border-solid rounded-full animate-spin"
            ></div>
            REGISTER
          </Button>
        </form>
      </div>
    </div>
  );
}
