"use client";

import React from 'react';
import { X } from 'lucide-react';
import Image from 'next/image';
import paymentMethodIcon from "@/assets/icons/payment method.png";
import masterCardIcon from "@/assets/icons/mastercard (1).png";
import { Input } from '../ui/input';

interface PaymentMethodPopupProps {
  onClose: () => void;
  onSave: (data: any) => void;
}

export default function PaymentMethodPopup({ onClose, onSave }: PaymentMethodPopupProps) {
  return (
    <div className="fixed inset-0 flex items-center justify-center z-50">
      <div className="bg-[#121212] rounded-2xl p-12 w-[700px]">
        {/* Header */}
        <div className="flex items-center justify-between mb-12">
          <div className="flex items-center gap-2">
            <Image 
              src={paymentMethodIcon} 
              alt="Payment Method" 
              width={42} 
              height={42}
            />
            <h2 className="text-[32px]">PAYMENT METHOD</h2>
          </div>
       <button onClick={onClose} className="bg-neutral-800 p-2 rounded-s-lg text-primaryColor hover:opacity-80">
            <X size={24} />
          </button>
        </div>

        {/* Form */}
        <form className="space-y-8">
          {/* Name and Card Number */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block mb-2">Name On Card</label>
              <Input
                type="text"
                className="w-full bg-[#1A1A1A] border border-[#262626] rounded-full px-4 py-3 text-white focus:outline-none focus:border-[#E3FF00]"
                placeholder="Ali Lastname"
              />
            </div>
            <div>
              <label className="block mb-2">Card Number</label>
              <div className="relative">
                <div className="absolute left-4 top-1/2 transform -translate-y-1/2">
                  <Image 
                    src={masterCardIcon} 
                    alt="Master Card" 
                    width={32} 
                    height={20}
                  />
                </div>
                <Input
                  type="text"
                  className="w-full bg-[#1A1A1A] border border-[#262626] rounded-full pl-14 pr-4 py-3 text-white focus:outline-none focus:border-[#E3FF00]"
                  placeholder="**** **** **** 4002"
                />
              </div>
            </div>
          </div>

          {/* Expiration and CVV */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block mb-2">Expiration Date</label>
              <div className="relative">
                <div className="absolute left-4 top-1/2 transform -translate-y-1/2">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" className="text-gray-400">
                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                    <line x1="16" y1="2" x2="16" y2="6"></line>
                    <line x1="8" y1="2" x2="8" y2="6"></line>
                    <line x1="3" y1="10" x2="21" y2="10"></line>
                  </svg>
                </div>
                <Input
                  type="text"
                  className="w-full bg-[#1A1A1A] border border-[#262626] rounded-full pl-12 pr-4 py-3 text-white focus:outline-none focus:border-[#E3FF00]"
                  placeholder="12/2024"
                />
              </div>
            </div>
            <div>
              <label className="block mb-2">CVV</label>
              <Input
                type="text"
                className="w-full bg-[#1A1A1A] border border-[#262626] rounded-full px-4 py-3 text-white focus:outline-none focus:border-[#E3FF00]"
                placeholder="Ali Lastname"
              />
            </div>
          </div>

          {/* Email and Zip */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block mb-2">Email Receipt To</label>
              <div className="relative">
                <div className="absolute left-4 top-1/2 transform -translate-y-1/2">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" className="text-gray-400">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                    <polyline points="22,6 12,13 2,6"></polyline>
                  </svg>
                </div>
                <Input
                  type="email"
                  className="w-full bg-[#1A1A1A] border border-[#262626] rounded-full pl-12 pr-4 py-3 text-white focus:outline-none focus:border-[#E3FF00]"
                  placeholder="Alilastnamen@mail.com"
                />
              </div>
            </div>
            <div>
              <label className="block mb-2">Zip Code</label>
              <Input
                type="text"
                className="w-full bg-[#1A1A1A] border border-[#262626] rounded-full px-4 py-3 text-white focus:outline-none focus:border-[#E3FF00]"
                placeholder="90210"
              />
            </div>
          </div>

          {/* Buttons */}
          <div className="flex justify-end gap-4 mt-8">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2 rounded-full border border-[#E3FF00] bg-primaryColor hover:bg-primaryColor text-primaryBlack transition-colors"
            >
              CANCEL
            </button>
            <button
              type="submit"
              className="px-6 py-2 rounded-full bg-primaryColor text-primaryBlack hover:bg-[#c7df00] transition-colors"
            >
              SAVE
            </button>
          </div>
        </form>
      </div>
    </div>
  );
} 