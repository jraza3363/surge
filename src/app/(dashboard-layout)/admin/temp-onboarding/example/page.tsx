"use client";

import { useState } from "react";
// import { notFoundUsersData } from "../../../../../../data";
import { createClerkAccounts } from "@/actions/create-remain-user";

export default function CreateClerkAccountsPage() {
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  async function handleCreateClerkAccounts() {
    setLoading(true);
    const res = await createClerkAccounts();
    setResult(res);
    setLoading(false);
  }

  return (
    <div className="p-10 text-white">
      <h1 className="text-3xl font-bold mb-6">Create Clerk Accounts</h1>

      <button
        onClick={handleCreateClerkAccounts}
        disabled={loading}
        className="bg-purple-600 hover:bg-purple-700 disabled:bg-gray-600 px-6 py-3 rounded font-semibold"
      >
        {loading ? "Creating..." : `Create  Clerk Accounts`}
      </button>

      {result && (
        <div className="mt-6 bg-neutral-800 p-6 rounded">
          <h2 className="text-xl font-semibold mb-4">Results:</h2>

          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="bg-neutral-900 p-4 rounded">
              <p className="text-neutral-400 text-sm">Total</p>
              <p className="text-2xl font-bold">{result.summary.total}</p>
            </div>
            <div className="bg-purple-900/30 p-4 rounded">
              <p className="text-purple-400 text-sm">Created</p>
              <p className="text-2xl font-bold text-purple-400">
                {result.summary.createdCount}
              </p>
            </div>
            <div className="bg-yellow-900/30 p-4 rounded">
              <p className="text-yellow-400 text-sm">Already Exists</p>
              <p className="text-2xl font-bold text-yellow-400">
                {result.summary.existingCount}
              </p>
            </div>
            <div className="bg-red-900/30 p-4 rounded">
              <p className="text-red-400 text-sm">Failed</p>
              <p className="text-2xl font-bold text-red-400">
                {result.summary.failedCount}
              </p>
            </div>
          </div>

          {result.created.length > 0 && (
            <div className="mb-4">
              <h3 className="font-semibold text-purple-400 mb-2">
                Created in Clerk:
              </h3>
              <ul className="text-sm space-y-1">
                {result.created.map((email: string) => (
                  <li key={email}>✓ {email}</li>
                ))}
              </ul>
            </div>
          )}

          {result.alreadyExists.length > 0 && (
            <div className="mb-4">
              <h3 className="font-semibold text-yellow-400 mb-2">
                Already Existed in Clerk:
              </h3>
              <ul className="text-sm space-y-1">
                {result.alreadyExists.map((email: string) => (
                  <li key={email}>⚠ {email}</li>
                ))}
              </ul>
            </div>
          )}

          {result.failed.length > 0 && (
            <div>
              <h3 className="font-semibold text-red-400 mb-2">Failed:</h3>
              <ul className="text-sm space-y-1">
                {result.failed.map((fail: any) => (
                  <li key={fail.email}>
                    ✗ {fail.email}: {fail.error}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}