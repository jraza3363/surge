"use client";

import { useCallback, useEffect, useMemo } from "react";
import { DocusealForm } from "@docuseal/react";

interface DocuSealEmbedProps {
  templateUrl?: string; // Public DocuSeal template link
  token?: string; // Optional DocuSeal embed token
  redirectTo: string; // Path to redirect after completion
  height?: number | string;
}

export default function DocuSealEmbed({
  templateUrl,
  token,
  redirectTo,
  height = 720,
}: DocuSealEmbedProps) {
  const normalizedRedirectUrl = useMemo(() => {
    if (typeof window === "undefined") return redirectTo;
    try {
      return new URL(redirectTo, window.location.origin).toString();
    } catch {
      return redirectTo;
    }
  }, [redirectTo]);

  const src = useMemo(() => {
    const trimmedTemplate = templateUrl?.trim() ?? "";
    if (!trimmedTemplate) return "";
    try {
      const url = new URL(trimmedTemplate);
      if (normalizedRedirectUrl) {
        url.searchParams.set("redirect_url", normalizedRedirectUrl);
      }
      return url.toString();
    } catch {
      return trimmedTemplate; // Fallback raw URL
    }
  }, [templateUrl, normalizedRedirectUrl]);

  const handleComplete = useCallback(() => {
    if (normalizedRedirectUrl) {
      window.location.href = normalizedRedirectUrl;
    }
  }, [normalizedRedirectUrl]);

  useEffect(() => {
    // Best-effort autosize on small screens
    const handleResize = () => {
      const root = document.documentElement;
      root.style.setProperty("--ds-embed-height", `${window.innerHeight - 120}px`);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const docusealProps = token
    ? { token }
    : src
    ? { src }
    : undefined;

  if (process.env.NODE_ENV === "development") {
    console.log("[DocuSealEmbed] Props", {
      templateUrl,
      tokenPresent: Boolean(token),
      srcUsed: Boolean(src),
      redirectTo: normalizedRedirectUrl,
    });
  }

  if (!docusealProps) {
    return null;
  }

  return (
    <div className="w-full">
      <DocusealForm
        {...docusealProps}
        completedRedirectUrl={normalizedRedirectUrl}
        onComplete={handleComplete}
        className="w-full rounded-lg border border-gray-700 bg-white"
        style={{ minHeight: typeof height === "number" ? `${height}px` : (height as string) }}
      />
      <p className="mt-3 text-xs text-gray-400">
        Powered by DocuSeal. After signing, you will be redirected automatically.
      </p>
    </div>
  );
}


