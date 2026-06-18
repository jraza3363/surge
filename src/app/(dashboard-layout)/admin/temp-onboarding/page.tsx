"use client";

import { useCallback, useEffect, useState } from "react";
import { formatDistanceToNowStrict } from "date-fns";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";

type TodayUser = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  companyName: string;
  userType: string;
  createdAt: string;
  lastInvitationAt: string | null;
};

export default function TempOnboardingPage() {
  const [users, setUsers] = useState<TodayUser[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [dayOffset, setDayOffset] = useState(0);
  const [search, setSearch] = useState("");

  const hasAnyUsers = users.length > 0;
  const allSelected = hasAnyUsers && selectedIds.length === users.length;

  const refreshUsers = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await fetch(
        `/api/users/incomplete`,
      );

      if (!response.ok) {
        const { error } = await response.json().catch(() => ({
          error: "Failed to load users",
        }));
        throw new Error(error ?? "Failed to load users");
      }

      const data = (await response.json()) as {
        users: TodayUser[];
      };
      setUsers(data.users ?? []);
      setSelectedIds([]);
    } catch (error) {
      console.error("[TempOnboardingPage] Failed to fetch users", error);
      toast.error(`Could not load today's users. error: ${error}`);
    } finally {
      setIsLoading(false);
    }
  }, [dayOffset]);



  useEffect(() => {
    void refreshUsers();
  }, [refreshUsers, dayOffset]);

  const toggleSelection = (userId: string) => {
    setSelectedIds((prev) =>
      prev.includes(userId)
        ? prev.filter((id) => id !== userId)
        : [...prev, userId],
    );
  };

  const handleSelectAll = (checked: boolean | string) => {
    if (checked) {
      setSelectedIds(users.map((user) => user.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSendInvites = async () => {
    if (selectedIds.length === 0) {
      toast.warning("Select at least one user before sending invites.");
      return;
    }

    try {
      setIsSending(true);

      const response = await fetch("/api/users/incomplete", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ userIds: selectedIds }),
      });

      if (!response.ok) {
        const { error } = await response.json().catch(() => ({
          error: "Failed to send invites",
        }));
        throw new Error(error ?? "Failed to send invites");
      }

      const { processed } = await response.json();
      toast.success(
        processed > 1
          ? `Invites sent to ${processed} users.`
          : "Invite sent successfully.",
      );

      await refreshUsers();
    } catch (error) {
      console.error("[TempOnboardingPage] Failed to send invites", error);
      toast.error("Could not send invites. Please try again.");
    } finally {
      setIsSending(false);
    }
  };


  const renderLastInvitation = (user: TodayUser) => {
    if (!user.lastInvitationAt) {
      return "Never";
    }

    try {
      return `${formatDistanceToNowStrict(new Date(user.lastInvitationAt))} ago`;
    } catch (error) {
      console.warn(
        "[TempOnboardingPage] Failed to format date for",
        user.email,
        error,
      );
      return "Unknown";
    }
  };

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 p-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold text-white">
          Surge 2.0 Temporary Onboarding
        </h1>
        <p className="text-sm text-neutral-400">
          Send Surge 2.0 reset+DocuSeal invites to users created{" "}
          {dayOffset === 0 ? "today" : dayOffset === 1 ? "yesterday" : `${dayOffset} days ago`}.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Button
          variant="default"
          onClick={() => void refreshUsers()}
          disabled={isLoading || isSending}
        >
          {isLoading ? "Refreshing..." : "Refresh list"}
        </Button>

        <Button
          variant="green"
          className="w-auto justify-center px-6"
          onClick={() => void handleSendInvites()}
          disabled={selectedIds.length === 0 || isSending}
        >
          {isSending ? "Sending…" : "Send Surge 2.0 invites"}
        </Button>

        <div className="text-sm text-neutral-400">
          {hasAnyUsers
            ? `${selectedIds.length} of ${users.length} selected`
            : "No users found for this date"}
        </div>

        {/* <div className="flex items-center gap-2">
          <span className="text-xs uppercase text-neutral-500">Range:</span>
          <Button
            variant={dayOffset === 0 ? "green" : "outline"}
            size="sm"
            onClick={() => setDayOffset(0)}
            disabled={isLoading}
          >
            Today
          </Button>
          <Button
            variant={dayOffset === 1 ? "green" : "outline"}
            size="sm"
            onClick={() => setDayOffset(1)}
            disabled={isLoading}
          >
            Yesterday
          </Button>
        </div> */}
      </div>

      <div className="overflow-hidden rounded-lg border border-neutral-800">
        <table className="min-w-full divide-y divide-neutral-800 text-left text-sm text-neutral-200">
          <thead className="bg-neutral-950 uppercase tracking-wide text-xs text-neutral-500">
            <tr>
              <th className="px-4 py-3">
                <Checkbox
                  checked={allSelected}
                  onCheckedChange={handleSelectAll}
                  aria-label="Select all"
                />
              </th>
              <th className="px-4 py-3">User</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">User type</th>
              <th className="px-4 py-3">Company</th>
              <th className="px-4 py-3">Created</th>
              <th className="px-4 py-3">Last invite</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-900">
            {isLoading ? (
              <tr>
                <td className="px-4 py-6 text-center text-neutral-400" colSpan={7}>
                  Loading users…
                </td>
              </tr>
            ) : users.length === 0 ? (
              <tr>
                <td className="px-4 py-6 text-center text-neutral-400" colSpan={7}>
                  No users created today.
                </td>
              </tr>
            ) : (
              users.map((user) => {
                const isSelected = selectedIds.includes(user.id);
                const displayName =
                  [user.firstName, user.lastName].filter(Boolean).join(" ") ||
                  "Unnamed";

                return (
                  <tr
                    key={user.id}
                    className={isSelected ? "bg-neutral-900/40" : undefined}
                  >
                    <td className="px-4 py-3">
                      <Checkbox
                        checked={isSelected}
                        onCheckedChange={() => toggleSelection(user.id)}
                        aria-label={`Select ${displayName}`}
                      />
                    </td>
                    <td className="px-4 py-3 font-medium text-white">
                      {displayName}
                    </td>
                    <td className="px-4 py-3 text-neutral-300">{user.email}</td>
                    <td className="px-4 py-3 capitalize text-neutral-300">
                      {user.userType || "—"}
                    </td>
                    <td className="px-4 py-3 text-neutral-300">
                      {user.companyName || "—"}
                    </td>
                    <td className="px-4 py-3 text-neutral-300">
                      {formatDistanceToNowStrict(new Date(user.createdAt))} ago
                    </td>
                    <td className="px-4 py-3 text-neutral-300">
                      {renderLastInvitation(user)}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

