"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Image from "next/image";

interface TeamMemberProps {
  name: string;
  role: string;
  image?: string;
}

function TeamMemberCard({ name, role, image }: TeamMemberProps) {
  return (
    <div className="relative flex items-center bg-gradient-to-r  from-primaryGray from-30%   py-1.5 gap-2 pl-1.5 border border-neutral-950 pr-4 rounded-full">
      {/* <Image
        src={"/img/member-group-container.png"}
        width={500}
        height={500}
        alt="message-icon"
        className="w-full absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 object-center object-cover"
      /> */}
      <Avatar className="h-8 w-8 border-2 border-zinc-800">
        <AvatarImage src={image} alt={name} />
        <AvatarFallback className="bg-zinc-800">
          {name
            .split(" ")
            .map((n) => n[0])
            .join("")}
        </AvatarFallback>
      </Avatar>
      <div className="flex flex-col">
        <span className="text-xs text-white font-medium">{name}</span>
        <span className={`text-[10px] text-theme-green`}>{role}</span>
      </div>
    </div>
  );
}

export default function Members({
  sellerData,
  epcTeamMember,
}: {
  sellerData?: {
    photos?: { imageUrl?: string };
    email?: string;
    firstName?: string;
  };
  epcTeamMember?: string[];
}) {
  const members = [
    {
      name: sellerData?.firstName || "Unknown",
      role: "Seller",
      image: sellerData?.photos?.imageUrl || "/img/member.png",
    },
    ...(epcTeamMember?.map((member) => ({
      name: member,
      role: "EPC/GC",
      image: "/img/member.png",
    })) || []),
  ];

  return (
    <div className="flex gap-4 flex-wrap">
      {members.map((member, index) => (
        <TeamMemberCard
          key={index}
          name={member.name}
          role={member.role}
          image={member.image}
        />
      ))}
    </div>
  );
}
