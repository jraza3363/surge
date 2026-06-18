export const dynamic = "force-dynamic";

import SettingsPage from "@/components/settings";
import Image from "next/image";
import React from "react";
import profileImage from "@/assets/images/photos/image.png";
import cameraIcon from "@/assets/icons/camera.png";
import { getUserData } from "@/actions/user";
import ProfileHeader from "@/components/settings/profile-header";

async function page() {
  const userData = await getUserData();

  return (
    <div className="min-h-screen bg-primaryBlack text-white p-8">
      {/* Header */}
      <h1 className="text-4xl font-semibold mb-8">SETTINGS</h1>
      <ProfileHeader
        userData={userData.data}
        cameraIcon={cameraIcon}
        editable={true} // Set to false to disable photo upload
      />
      <SettingsPage userData={userData} />
    </div>
  );
}

export default page;
