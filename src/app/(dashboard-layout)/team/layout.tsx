"use client";

import Image from "next/image";
import inviteIcon from "@/assets/icons/invite.png";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import InviteMemberModal from "@/components/team/invite-member-modal";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { cn } from "@/lib/utils";

export default function TeamLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [copyStatus, setCopyStatus] = useState("Copy");
  const { sponsorLink,isLoading } = useCurrentUser(); 


  // console.log("sponsorLink", sponsorLink);
  // console.log("userType", userType);
  const copyLinkToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(sponsorLink);
      setCopyStatus("Copied!");
      // Reset button text after 3 seconds
      setTimeout(() => {
        setCopyStatus("Copy");
      }, 3000);
    } catch (err) {
      console.error("Failed to copy text: ", err);
      setCopyStatus("Failed");
      // Reset button text after 3 seconds
      setTimeout(() => {
        setCopyStatus("Copy");
      }, 3000);
    }
  };

  const tabs = [
    { id: "community", label: "Community", href: "/team/community" },
    { id: "my-team", label: "My Team", href: "/team/my-team" },
    { id: "directory", label: "Directory", href: "/team/directory" },
    { id: "invites", label: "Invites", href: "/team/invites" },
  ];

  return (
    <>
      <div className="p-6">
        <div className="flex justify-between items-start mb-1">
          <h1 className="text-4xl">MY TEAM</h1>
          <div className="flex flex-col justify-end">
            <button
              onClick={() => setIsInviteModalOpen(true)}
              className="bg-primaryColor w-fit ml-auto px-6 border-b-primaryColor text-primaryBlack h-[42px] flex items-center rounded-full text-sm hover:bg-primaryColor/90 transition-colors gap-2"
            >
              <Image src={inviteIcon} alt="Invite" width={22} height={22} />
              INVITE
            </button>
            {/* The new section for the link and copy button */}
            <div className={cn("flex items-center space-x-2 text-sm p-2 border bg-neutral-950  rounded-xl my-2",isLoading && "bg-neutral-800 animate-pulse w-96 h-10")}>
              {isLoading ? <></> : <>
              <span className="text-primaryColor truncate max-w-xs">
                {sponsorLink || "Sponsor Link Not Found"}
              </span>
              <button
                onClick={copyLinkToClipboard}
                className={`px-3 py-1 text-xs rounded transition-colors ${
                  copyStatus === "Copied!"
                    ? "bg-primaryColor text-black"
                    : "bg-gray-200 text-gray-800 hover:bg-gray-300"
                }`}
                aria-label="Copy invitation link"
              >
                {copyStatus}
                </button>
              </>}
                
            </div>
          </div>
        </div>

        {/* Tabs Navigation */}
        <div className="border-b border-[#262626] mb-6">
          <nav className="flex gap-8">
            {tabs.map((tab) => (
              <Link
                key={tab.id}
                href={tab.href}
                className={`pb-2 px-1 border-b-2 transition-colors ${
                  pathname === tab.href
                    ? "border-b-primaryColor"
                    : "border-transparent text-gray-400 hover:text-gray-300"
                }`}
              >
                {tab.label}
              </Link>
            ))}
          </nav>
        </div>

        {children}
      </div>

      <InviteMemberModal
        isOpen={isInviteModalOpen}
        onClose={() => setIsInviteModalOpen(false)}
      />
    </>
  );
}
