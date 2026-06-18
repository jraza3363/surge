import React, { useState } from 'react';
import { Pencil } from "lucide-react";
import PaymentMethodPopup from "./payment-method-popup";
import SubscriptionPopup from "./subscription-popup";
import Image from "next/image";
import paymentMethodIcon from "@/assets/icons/payment method.png";
import subscriptionIcon from "@/assets/icons/subscription.png";
import masterCardIcon from "@/assets/icons/mastercard (1).png";
import salesProIcon from "@/assets/icons/sales pro.png";

export default function BillingTab() {
  const [showPaymentPopup, setShowPaymentPopup] = useState(false);
  const [showSubscriptionPopup, setShowSubscriptionPopup] = useState(false);

  const handlePaymentSave = (data: any) => {
    // Handle payment method update
    setShowPaymentPopup(false);
  };

  const handleSubscriptionSave = (data: any) => {
    // Handle subscription update
    setShowSubscriptionPopup(false);
  };

  return (
    <div className="relative">
      {/* Blur Overlay */}
      {(showPaymentPopup || showSubscriptionPopup) && (
        <div className="fixed inset-0 bg-primaryBlack/30 backdrop-blur-sm z-10" />
      )}

      <div className={`space-y-6 ${(showPaymentPopup || showSubscriptionPopup) ? 'blur-sm' : ''}`}>
        {/* Cards Grid */}
        <div className="grid grid-cols-2 gap-6">
          {/* Payment Method Card */}
          <div className="bg-[#121212] rounded-xl p-8 flex flex-col">
            <div className="flex items-center gap-2 mb-6">
              <Image 
                src={paymentMethodIcon} 
                alt="Payment Method" 
                width={42} 
                height={42}
              />
              <h2 className="text-[32px]">PAYMENT METHOD</h2>
            </div>

            <div className="flex-grow space-y-1">
              <div className="flex items-center gap-2">
                <Image 
                  src={masterCardIcon} 
                  alt="Master Card" 
                  width={32} 
                  height={20}
                />
                <span>Master Card</span>
              </div>
              <p className="text-lg leading-tight">**** **** **** 4002</p>
              <p className="text-gray-400 leading-tight">Expires 02/2027</p>
              <p className="text-gray-400 leading-tight">Alilastname@mail.com</p>
            </div>

            <div className="flex justify-end mt-4">
              <button 
                onClick={() => setShowPaymentPopup(true)}
                className="bg-transparent border border-[#E3FF00] rounded-full px-4 py-2 flex items-center gap-2 bg-primaryColor"
              >
                <Pencil className="w-4 h-4" />
                <span className="text-sm">EDIT</span>
              </button>
            </div>
          </div>

          {/* Subscription Card */}
          <div className="bg-[#121212] rounded-xl p-8 flex flex-col">
            <div className="flex items-center gap-2 mb-6">
              <Image 
                src={subscriptionIcon} 
                alt="Subscription" 
                width={42} 
                height={42}
              />
              <h2 className="text-[32px]">SUBSCRIPTION</h2>
            </div>

            <div className="flex-grow space-y-1">
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  <button 
                    className="bg-gradient-to-r from-primaryColor/80 to-[#E3FF00]/5 font-semibold px-6 py-1.5 rounded-full text-sm"
                  >
                    PRO
                  </button>
                  <span>PLAN</span>
                </div>
                <p className="text-lg leading-tight">$497 / YEAR</p>
              </div>
              <p className="text-gray-400 leading-tight">Renews October 31st</p>
            </div>

            <div className="flex justify-end mt-4">
              <button 
                onClick={() => setShowSubscriptionPopup(true)}
                className="bg-transparent border border-[#E3FF00] rounded-full px-4 py-2 flex items-center gap-2 bg-primaryColor"
              >
                <Pencil className="w-4 h-4" />
                <span className="text-sm">EDIT</span>
              </button>
            </div>
          </div>
        </div>

        {/* Billing History */}
        <div>
          <h2 className="text-xl font-semibold mb-4">Billing History</h2>
          <div className="bg-[#121212] rounded-xl overflow-hidden">
            <div className="grid grid-cols-5 gap-4 p-4 border-b border-[#262626] text-gray-400 text-sm">
              <div>Invoice #</div>
              <div>Date</div>
              <div>Plan</div>
              <div>Amount</div>
              <div>Status</div>
            </div>
            <div className="grid grid-cols-5 gap-4 p-4 border-b border-[#262626]">
              <div>56489</div>
              <div>23 Oct 2024</div>
              <div>PRO</div>
              <div>$84</div>
              <div className="text-[#FFA500]">Pending</div>
            </div>
            <div className="grid grid-cols-5 gap-4 p-4 border-b border-[#262626]">
              <div>56489</div>
              <div>23 Sep 2024</div>
              <div>PRO</div>
              <div>$84</div>
              <div className="text-[#00FF00]">Paid</div>
            </div>
            <div className="grid grid-cols-5 gap-4 p-4 border-b border-[#262626]">
              <div>56489</div>
              <div>23 Aug 2024</div>
              <div>PRO</div>
              <div>$84</div>
              <div className="text-[#00FF00]">Paid</div>
            </div>
            <div className="grid grid-cols-5 gap-4 p-4">
              <div>56489</div>
              <div>23 Jul 2024</div>
              <div>PRO</div>
              <div>$84</div>
              <div className="text-[#00FF00]">Paid</div>
            </div>
          </div>
        </div>
      </div>

      {/* Popups */}
      {showPaymentPopup && (
        <div className="relative z-20">
          <PaymentMethodPopup onClose={() => setShowPaymentPopup(false)} onSave={handlePaymentSave} />
        </div>
      )}
      {showSubscriptionPopup && (
        <div className="relative z-20">
          <SubscriptionPopup onClose={() => setShowSubscriptionPopup(false)} onSave={handleSubscriptionSave} />
        </div>
      )}
    </div>
  );
} 