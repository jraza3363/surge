"use client";

import { useState } from "react";
type UserRole =
  | "user"
  | "admin"
  | "apprentice_seller"
  | "pro_seller"
  | "mentor_seller"
  | "mentor"
  | "epc"
  | "product_partner"
  | "finance_partner";
import { useUser, useClerk } from "@clerk/nextjs";
import { useRouter } from "next/navigation";

export default function ChangeRolePage() {
  const { user } = useUser();
  const { signOut } = useClerk();
  const router = useRouter();
  const [newRole, setNewRole] = useState<UserRole>("user");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const roles: UserRole[] = [
    "user",
    "admin",
    "apprentice_seller",
    "pro_seller",
    "mentor_seller",
    "epc",
    "product_partner",
    "finance_partner",
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (!user) {
      setError("You must be logged in to change roles");
      return;
    }

    try {
      const response = await fetch("/api/users/update-role", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId: user.id,
          newRole,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to update role");
      }

      setMessage(
        "Role updated successfully! You will be logged out in 3 seconds..."
      );

      // Wait for 3 seconds then log out
      setTimeout(async () => {
        await signOut();
        // Redirect to signin page after logout
        router.push("/signin");
      }, 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update role");
    }
  };

  if (!user) {
    return (
      <div className="max-w-2xl mx-auto p-6">
        <div className="p-3 bg-red-500/20 border border-red-500 rounded-md text-red-500">
          Please log in to change your role
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">Change Your Role</h1>

      <div className="mb-6 p-4 bg-[#1A1A1A] rounded-md">
        <p className="text-gray-400">
          Current User:{" "}
          <span className="text-white">
            {user.emailAddresses[0]?.emailAddress}
          </span>
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2">
            Select New Role
            <select
              value={newRole}
              onChange={(e) => setNewRole(e.target.value as UserRole)}
              className="mt-1 block w-full px-3 py-2 bg-[#1A1A1A] border border-gray-600 rounded-md text-white"
              required
            >
              {roles.map((role) => (
                <option key={role} value={role}>
                  {role.replace(/_/g, " ").toUpperCase()}
                </option>
              ))}
            </select>
          </label>
        </div>

        <button
          type="submit"
          className="w-full px-4 py-2 bg-primaryColor text-primaryBlack font-medium rounded-md hover:bg-primaryColor/90 transition-colors"
        >
          Update Role
        </button>

        {message && (
          <div className="p-3 bg-green-500/20 border border-green-500 rounded-md text-green-500">
            {message}
          </div>
        )}

        {error && (
          <div className="p-3 bg-red-500/20 border border-red-500 rounded-md text-red-500">
            {error}
          </div>
        )}
      </form>
    </div>
  );
}
