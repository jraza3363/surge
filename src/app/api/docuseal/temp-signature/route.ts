// @ts-nocheck
"use server";

import { NextResponse } from "next/server";
import docuseal from "@docuseal/api";

const DOCUSEAL_API_KEY = process.env.DOCUSEAL_API_KEY;
const DOCUSEAL_TEMP_TEMPLATE_ID = process.env.DOCUSEAL_TEMP_TEMPLATE_ID;

if (DOCUSEAL_API_KEY) {
  docuseal.configure({
    key: DOCUSEAL_API_KEY,
    url: "https://api.docuseal.com",
  });
}

export async function POST(request: Request) {
  if (!DOCUSEAL_API_KEY || !DOCUSEAL_TEMP_TEMPLATE_ID) {
    return NextResponse.json(
      { error: "DocuSeal template is not configured." },
      { status: 400 }
    );
  }

  try {
    const body = await request.json().catch(() => null);
    const email = body?.email as string | undefined;
    const name = body?.name as string | undefined;
    const metadata = body?.metadata as Record<string, unknown> | undefined;

    if (!email) {
      return NextResponse.json({ error: "Email is required." }, { status: 400 });
    }

    if (process.env.NODE_ENV === "development") {
      console.log("[DocuSeal API] Creating submission", {
        templateId: DOCUSEAL_TEMP_TEMPLATE_ID,
        email,
      });
    }

    const submission = await docuseal.createSubmission({
      template_id: Number(DOCUSEAL_TEMP_TEMPLATE_ID),
      send_email: false,
      submitters: [
        {
          email,
          name: name ?? email,
          order: 1,
          redirect_url: `${process.env.NEXT_PUBLIC_APP_URL ?? ""}/signup/temp/esignature/callback`,
        },
      ],
      metadata: {
        source: "temp-signup",
        ...(metadata ?? {}),
      },
    });

    const primarySubmitter = submission?.submitters?.[0];

    if (process.env.NODE_ENV === "development") {
      console.log("[DocuSeal API] Submission response", {
        submissionId: submission.id,
        primarySubmitter: primarySubmitter
          ? {
              id: primarySubmitter.id,
              slug: (primarySubmitter as any)?.slug,
              embed_src: (primarySubmitter as any)?.embed_src,
            }
          : null,
      });
    }

    if (!primarySubmitter?.id) {
      return NextResponse.json(
        { error: "DocuSeal submission did not include submitter details." },
        { status: 502 }
      );
    }

    const sessionResponse = await fetch(
      `https://api.docuseal.com/api/v1/submissions/${submission.id}/sessions`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Auth-Token": DOCUSEAL_API_KEY,
        },
        body: JSON.stringify({
          submitter_id: primarySubmitter.id,
        }),
      }
    );

    if (!sessionResponse.ok) {
      const body = await sessionResponse.json().catch(() => ({}));
      if (process.env.NODE_ENV === "development") {
        console.error("[DocuSeal API] Session creation failed", body);
      }
      return NextResponse.json(
        { error: body.error ?? "DocuSeal session request failed." },
        { status: 502 }
      );
    }

    const sessionPayload = (await sessionResponse.json()) as {
      token?: string;
      expires_at?: string;
    };

    if (process.env.NODE_ENV === "development") {
      console.log("[DocuSeal API] Session response", sessionPayload);
    }

    if (!sessionPayload?.token) {
      return NextResponse.json(
        { error: "DocuSeal session did not include a token." },
        { status: 502 }
      );
    }

    return NextResponse.json({
      token: sessionPayload.token,
      submissionId: submission.id,
      submitterSlug: (primarySubmitter as any)?.slug,
      embedSrc: (primarySubmitter as any)?.embed_src,
      sessionExpiresAt: sessionPayload.expires_at ?? null,
    });
  } catch (error) {
    console.error("[DocuSeal] Failed to create temp submission", error);
    return NextResponse.json(
      { error: "Failed to initialize DocuSeal" },
      { status: 500 }
    );
  }
}

