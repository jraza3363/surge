"use client";

import React from 'react';
import { X, Check, X as XIcon } from 'lucide-react';
import Image from 'next/image';
import subscriptionIcon from "@/assets/icons/subscription.png";

interface SubscriptionPopupProps {
  onClose: () => void;
  onSave: (data: any) => void;
}

export default function SubscriptionPopup({ onClose, onSave }: SubscriptionPopupProps) {
  return (
    <div className="fixed inset-0 flex items-center justify-center z-50">
      <div className="bg-[#121212] rounded-2xl p-12 w-[1000px]">
        {/* Header */}
        <div className="flex items-center justify-between mb-12">
          <div className="flex items-center gap-2">
            <Image 
              src={subscriptionIcon} 
              alt="Subscription" 
              width={42} 
              height={42}
            />
            <h2 className="text-[32px]">SUBSCRIPTION</h2>
          </div>
          <button onClick={onClose} className="bg-neutral-800 p-2 rounded-s-lg text-primaryColor hover:opacity-80">
            <X size={24} />
          </button>
        </div>

        {/* Plans Grid */}
        <div className="grid grid-cols-3 gap-8 mb-8">
          {/* Intro Plan */}
          <div className="bg-[#1A1A1A] rounded-xl p-8 space-y-4">
            <div>
              <div className="flex items-baseline">
                <span className="text-primaryColor text-2xl font-medium">20</span>
                <span className="text-primaryColor text-lg font-medium">/month</span>
              </div>
              <h3 className="text-primaryColor text-2xl font-medium mt-2">INTRO</h3>
            </div>
            <p className="text-gray-400 text-sm leading-relaxed">For most users that want to get started with a small invest</p>
            
            <div className="space-y-4 mt-6">
              <div className="flex items-center gap-3">
                <Check className="w-5 h-5 text-primaryColor" />
                <span className="text-base">Unlimited Links</span>
              </div>
              <div className="flex items-center gap-3">
                <Check className="w-5 h-5 text-primaryColor" />
                <span className="text-base">Own analytics platform</span>
              </div>
              <div className="flex items-center gap-3">
                <XIcon className="w-5 h-5 text-red-500" />
                <span className="text-gray-400 text-base">Chat support</span>
              </div>
              <div className="flex items-center gap-3">
                <XIcon className="w-5 h-5 text-red-500" />
                <span className="text-gray-400 text-base">Optimize Projects</span>
              </div>
              <div className="flex items-center gap-3">
                <XIcon className="w-5 h-5 text-red-500" />
                <span className="text-gray-400 text-base">Unlimited users</span>
              </div>
            </div>

            <button className="w-full bg-gradient-to-r from-[#E3FF00] to-[#F9FF80] text-primaryBlack rounded-full py-3 mt-6 hover:opacity-90 transition-all font-medium text-base">
              CHOOSE
            </button>
          </div>

          {/* Standard Plan */}
          <div className="bg-[#1A1A1A] rounded-xl p-8 space-y-4">
            <div>
              <div className="flex items-baseline">
                <span className="text-primaryColor text-2xl font-medium">$40</span>
                <span className="text-primaryColor text-lg font-medium">/month</span>
              </div>
              <h3 className="text-primaryColor text-2xl font-medium mt-2">STANDARD</h3>
            </div>
            <p className="text-gray-400 text-sm leading-relaxed">For most the have some experience and want to explore more</p>
            
            <div className="space-y-4 mt-6">
              <div className="flex items-center gap-3">
                <Check className="w-5 h-5 text-primaryColor" />
                <span className="text-base">Unlimited Links</span>
              </div>
              <div className="flex items-center gap-3">
                <Check className="w-5 h-5 text-primaryColor" />
                <span className="text-base">Own analytics platform</span>
              </div>
              <div className="flex items-center gap-3">
                <Check className="w-5 h-5 text-primaryColor" />
                <span className="text-base">Chat support</span>
              </div>
              <div className="flex items-center gap-3">
                <XIcon className="w-5 h-5 text-red-500" />
                <span className="text-gray-400 text-base">Optimize Projects</span>
              </div>
              <div className="flex items-center gap-3">
                <XIcon className="w-5 h-5 text-red-500" />
                <span className="text-gray-400 text-base">Unlimited users</span>
              </div>
            </div>

            <button className="w-full bg-gradient-to-r from-[#E3FF00] to-[#F9FF80] text-primaryBlack rounded-full py-3 mt-6 hover:opacity-90 transition-all font-medium text-base">
              CHOOSE
            </button>
          </div>

          {/* Pro Plan */}
          <div className="bg-[#1A1A1A] rounded-xl p-8 space-y-4 border border-[#E3FF00]">
            <div>
              <div className="flex items-baseline">
                <span className="text-primaryColor text-2xl font-medium">$80</span>
                <span className="text-primaryColor text-lg font-medium">/month</span>
              </div>
              <h3 className="text-primaryColor text-2xl font-medium mt-2">PRO PLAN</h3>
            </div>
            <p className="text-gray-400 text-sm leading-relaxed">For users with experience that one to take it to the next level</p>
            
            <div className="space-y-4 mt-6">
              <div className="flex items-center gap-3">
                <Check className="w-5 h-5 text-primaryColor" />
                <span className="text-base">Unlimited Links</span>
              </div>
              <div className="flex items-center gap-3">
                <Check className="w-5 h-5 text-primaryColor" />
                <span className="text-base">Own analytics platform</span>
              </div>
              <div className="flex items-center gap-3">
                <Check className="w-5 h-5 text-primaryColor" />
                <span className="text-base">Chat support</span>
              </div>
              <div className="flex items-center gap-3">
                <Check className="w-5 h-5 text-primaryColor" />
                <span className="text-base">Optimize Projects</span>
              </div>
              <div className="flex items-center gap-3">
                <Check className="w-5 h-5 text-primaryColor" />
                <span className="text-base">Unlimited users</span>
              </div>
            </div>

            <button className="w-full border border-[#E3FF00] text-black bg-primaryColor rounded-full py-3 mt-6 hover:bg-gradient-to-r hover:from-[#E3FF00] hover:to-[#F9FF80] hover:text-primaryBlack transition-all font-medium text-base">
              END MEMBERSHIP
            </button>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex justify-end gap-4">
          <button
            onClick={onClose}
            className="px-6 py-2 rounded-full border border-[#E3FF00] bg-primaryColor hover:bg-gradient-to-r hover:from-[#E3FF00] hover:to-[#F9FF80] text-primaryBlack transition-all font-medium"
          >
            CANCEL
          </button>
          <button
            onClick={() => onSave({})}
            className="px-6 py-2 rounded-full bg-gradient-to-r from-[#E3FF00] to-[#F9FF80] text-primaryBlack hover:opacity-90 transition-all font-medium"
          >
            SAVE
          </button>
        </div>
      </div>
    </div>
  );
} 