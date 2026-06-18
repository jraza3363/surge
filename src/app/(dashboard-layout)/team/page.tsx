"use client";

import Image from "next/image";
import inviteIcon from "@/assets/icons/invite.png";
import { redirect } from "next/navigation";

export default function TeamPage() {
  // Redirect to my-team by default
  redirect("/team/my-team");
} 