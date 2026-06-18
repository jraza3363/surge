"use client";

import { useState } from "react";
import Image from "next/image";
import PaymentMethodPopup from "@/components/settings/payment-method-popup";
import SubscriptionPopup from "@/components/settings/subscription-popup";
import DetailsTab from "@/components/settings/details-tab";
import BillingTab from "@/components/settings/billing-tab";
import IntegrationsTab from "@/components/settings/integrations-tab";
import profileImage from "@/assets/images/photos/image.png";
import cameraIcon from "@/assets/icons/camera.png";

const tabs = [
  { id: "details", label: "Details" },
  { id: "billing", label: "Billing" },
  // { id: "integrations", label: "Integrations" },
];

export default function SettingsPage({ userData }: { userData: any }) {
  const [activeTab, setActiveTab] = useState("details");

  return (
    <>
      {/* Tabs */}
      <div className="border-b border-[#262626] mb-8">
        <div className="flex gap-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`pb-4 relative text-[20px] ${
                activeTab === tab.id 
                  ? "text-primaryColor" 
                  : "text-gray-400 hover:text-gray-200"
              }`}
            >
              {tab.label}
              {activeTab === tab.id && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primaryColor"></div>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <div>
        {activeTab === "details" && <DetailsTab userData={userData} />}
        {activeTab === "billing" && <BillingTab />}
        {/* {activeTab === "integrations" && <IntegrationsTab />} */}
      </div>
    </>
  );
} 