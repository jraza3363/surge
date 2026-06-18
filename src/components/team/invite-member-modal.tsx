"use client";

import { X } from "lucide-react";
import { useEffect, useState } from "react";
import { generateToken } from "@/lib/utils/token";
import { Input } from "../ui/input";
import { SmartDatetimeInput } from "../ui/datetime-picker";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";

interface InviteMemberModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function InviteMemberModal({
  isOpen,
  onClose,
}: InviteMemberModalProps) {
  const [shouldRender, setShouldRender] = useState(false);

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    preferredLanguage: "English",
    languagesSpoken: {
      english: true,
      spanish: false,
    },
    gender: "Male",
    role: "strategist" as "strategist" | "scout",
  });

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleDateChange = (date: Date) => {
    setFormData((prev) => ({
      ...prev,
      dateOfBirth: date.toISOString(),
    }));
  };

  const handleCheckboxChange = (language: "english" | "spanish") => {
    setFormData((prev) => ({
      ...prev,
      languagesSpoken: {
        ...prev.languagesSpoken,
        [language]: !prev.languagesSpoken[language],
      },
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      // Generate a unique token for this invitation
      const inviteToken = generateToken();
      const getData = {
        recipientEmail: formData.email,
        firstName: formData.firstName,
        lastName: formData.lastName,
        phone: formData.phone,
        role: formData.role,
        inviteToken,
        dateInvited: new Date().toISOString(),
      };
      console.log("getData", getData);

      // Send invitation email through our API
      const response = await fetch("/api/invite", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          recipientEmail: formData.email,
          firstName: formData.firstName,
          lastName: formData.lastName,
          phone: formData.phone,
          role: formData.role,
          inviteToken,
          dateInvited: new Date().toISOString(),
        }),
      });

      const result = await response.json();

      if (result.success) {
        alert("Invitation sent successfully!");
        onClose();
      } else {
        alert("Failed to send invitation. Please try again.");
      }
    } catch (error) {
      console.error("Error sending invitation:", error);
      alert("An error occurred. Please try again.");
    }
  };

  useEffect(() => {
    if (isOpen) {
      setShouldRender(true);
    } else {
      const timer = setTimeout(() => {
        setShouldRender(false);
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  if (!shouldRender && !isOpen) return null;

  return (
    <div
      className={`fixed inset-0 z-50 transition-opacity duration-300 ${
        isOpen ? "opacity-100" : "opacity-0"
      }`}
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-primaryBlack/30" />
      <div
        className={`fixed right-0 top-0 bottom-0 w-[650px] bg-[#121212] transform transition-transform duration-300 ease-in-out ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-full flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between px-8 py-8 border-b border-[#262626]">
            <div className="flex items-center gap-2">
              <div className="w-5 h-5 bg-primaryColor rounded-full flex items-center justify-center">
                <span className="text-primaryBlack text-sm">👤</span>
              </div>
              <h2 className="text-xl font-medium">INVITE MEMBER</h2>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-white transition-colors"
            >
              <X size={24} />
            </button>
          </div>

          {/* Form */}
          <form
            onSubmit={handleSubmit}
            className="flex-1 overflow-y-auto px-8 py-4 space-y-5"
          >
            {/* Name */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm mb-2">First Name</label>
                <Input
                  type="text"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleInputChange}
                  placeholder="Alec"
                  className="w-full  rounded-full px-4 py-2 focus:outline-none focus:ring-1 focus:ring-[#E3FF00]"
                />
              </div>
              <div>
                <label className="block text-sm mb-2">Last Name</label>
                <Input
                  type="text"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleInputChange}
                  className="w-full  rounded-full px-4 py-2 focus:outline-none focus:ring-1 focus:ring-[#E3FF00]"
                />
              </div>
            </div>

            {/* Contact */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm mb-2">Email</label>
                <Input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className="w-full  rounded-full px-4 py-2 focus:outline-none focus:ring-1 focus:ring-[#E3FF00]"
                />
              </div>
              <div>
                <label className="block text-sm mb-2">Phone</label>
                <Input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  className="w-full  rounded-full px-4 py-2 focus:outline-none focus:ring-1 focus:ring-[#E3FF00]"
                />
              </div>
            </div>

            {/* Divider */}
            <div className="border-t border-[#262626]" />

            {/* Language */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm mb-2">Preferred Language</label>
                 <Select
                  name="preferredLanguage"
                  value={formData.preferredLanguage}
                  onValueChange={(value) => handleSelectChange("preferredLanguage", value)}
                  defaultValue={formData.preferredLanguage}
                >
                  <SelectTrigger className="w-full rounded-full px-4 pr-8 py-2 focus:outline-none focus:ring-1 focus:ring-[#E3FF00] appearance-none">
                    <SelectValue  />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="English">English</SelectItem>
               
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="block text-sm mb-2">Languages Spoken</label>
                <div className="flex gap-4 mt-2">
                  <label className="flex items-center gap-2">
                    <Input
                      type="checkbox"
                      checked={formData.languagesSpoken.english}
                      onChange={() => handleCheckboxChange("english")}
                      className="accent-[#E3FF00] rounded-full w-4 h-4"
                    />
                    <span>English</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <Input
                      type="checkbox"
                      checked={formData.languagesSpoken.spanish}
                      onChange={() => handleCheckboxChange("spanish")}
                      className="accent-[#E3FF00] rounded-full w-4 h-4"
                    />
                    <span>Spanish</span>
                  </label>
                </div>
              </div>
            </div>

            {/* Personal Info */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm mb-2">Gender</label>
                <Select
                  name="gender"
                  value={formData.gender}
                  onValueChange={(value) => handleSelectChange("gender", value)}
                  defaultValue={formData.gender}
                >
                  <SelectTrigger className="w-full  rounded-full px-4 pr-8 py-2 focus:outline-none focus:ring-1 focus:ring-[#E3FF00] appearance-none">
                    <SelectValue  />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Male">Male</SelectItem>
                    <SelectItem value="Female">Female</SelectItem>
                    <SelectItem value="NonBinary">Non-Binary</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                    <SelectItem value="PreferNotToSay">
                      Prefer not to say
                    </SelectItem>
                  </SelectContent>
                </Select>
                {/* <select
                  name="gender"
                  value={formData.gender}
                  onChange={handleInputChange}
                  className="w-full bg-[#1A1A1A] rounded-full px-4 pr-8 py-2 focus:outline-none focus:ring-1 focus:ring-[#E3FF00] appearance-none"
                >
                  <option>Male</option>
                  <option>Female</option>
                  <option>Non-Binary</option>
                  <option>Other</option>
                  <option>Prefer not to say</option>
                </select> */}
              </div>
              <div>
              <label className="block text-sm mb-2">Role</label>
              <Select
                name="role"
                value={formData.role}
                onValueChange={(value) => handleSelectChange("role", value)}
                defaultValue={formData.role}
                // onValueChange={(value) =>
                //   setFormData((prev) => ({ ...prev, role: value }))
                // }
              >
                <SelectTrigger className="w-full  rounded-full px-4 pr-8 py-2 focus:outline-none focus:ring-1 focus:ring-[#E3FF00] appearance-none">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="scout">Scout</SelectItem>
                  <SelectItem value="strategist">Strategist</SelectItem>
                </SelectContent>
              </Select>
            </div>
              {/* <div>
                <label className="block text-sm mb-2">Marital Status</label>
                <Select
                  name="maritalStatus"
                  value={formData.maritalStatus}
                  onValueChange={(value) =>
                    handleSelectChange("maritalStatus", value)
                  }
                  defaultValue={formData.role}
                >
                  <SelectTrigger className="w-full bg-[#1A1A1A] rounded-full px-4 pr-8 py-2 focus:outline-none focus:ring-1 focus:ring-[#E3FF00] appearance-none">
                    <SelectValue placeholder="Select a status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Single">Single</SelectItem>
                    <SelectItem value="Married">Married</SelectItem>
                    <SelectItem value="Divorced">Divorced</SelectItem>
                    <SelectItem value="Widowed">Widowed</SelectItem>
                    <SelectItem value="Separated">Separated</SelectItem>
                    <SelectItem value="Domesticpartnership">
                      Domestic Partnership
                    </SelectItem>
                  </SelectContent>
                </Select>
            
              </div> */}
            </div>

            {/* Date of Birth */}
            {/* <div>
              <label className="block text-sm mb-2">Date of Birth</label>
              <SmartDatetimeInput
                value={new Date(formData.dateOfBirth)}
                onValueChange={handleDateChange}
                showCalendar={true}
                showTimePicker={false}
                placeholder="Enter a date and time"
                className="w-full bg-[#1A1A1A] rounded-full px-4 py-2 focus:outline-none focus:ring-1 focus:ring-[#E3FF00]"
              />
             
            </div> */}


            {/* Actions */}
            <div className="flex justify-end gap-4 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-2 rounded-full hover:bg-[#262626] transition-colors"
              >
                CANCEL
              </button>
              <button
                type="submit"
                className="bg-primaryColor text-primaryBlack px-6 py-2 rounded-full hover:bg-primaryColor/90 transition-colors"
              >
                SEND
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
