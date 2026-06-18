"use server";

import { NextResponse } from "next/server";
import docuseal from "@docuseal/api";

const DOCUSEAL_API_KEY = process.env.DOCUSEAL_API_KEY;
const DOCUSEAL_STRATEGIST_TEMPLATE_ID =
  process.env.DOCUSEAL_STRATEGIST_TEMPLATE_ID;
const DOCUSEAL_TEMP_TEMPLATE_ID = process.env.DOCUSEAL_TEMP_TEMPLATE_ID;
const DOCUSEAL_GENERAL_TEMPLATE_ID =
  process.env.DOCUSEAL_GENERAL_TEMPLATE_ID;

if (DOCUSEAL_API_KEY) {
  docuseal.configure({
    key: DOCUSEAL_API_KEY,
    url: "https://api.docuseal.com",
  });
}

type SignupType = "strategist" | "temp" | "general";

function getTemplateId(type: SignupType): string | undefined {
  switch (type) {
    case "strategist":
      return DOCUSEAL_STRATEGIST_TEMPLATE_ID || DOCUSEAL_GENERAL_TEMPLATE_ID;
    case "temp":
      return DOCUSEAL_TEMP_TEMPLATE_ID || DOCUSEAL_GENERAL_TEMPLATE_ID;
    default:
      return DOCUSEAL_GENERAL_TEMPLATE_ID;
  }
}

export async function POST(request: Request) {
  if (!DOCUSEAL_API_KEY) {
    return NextResponse.json(
      { error: "DocuSeal API key is not configured." },
      { status: 400 }
    );
  }

  try {
    const body = (await request.json().catch(() => null)) as
      | {
          email?: string;
          name?: string;
          type?: SignupType;
          metadata?: Record<string, unknown>;
        }
      | null;

    const email = body?.email?.trim();
    const name = body?.name?.trim();
    const type: SignupType = body?.type ?? "general";
    const metadata = body?.metadata ?? {};

    if (!email) {
      return NextResponse.json(
        { error: "Email is required." },
        { status: 400 }
      );
    }

    const templateId = getTemplateId(type);

    if (!templateId) {
      return NextResponse.json(
        { error: "DocuSeal template is not configured for this signup type." },
        { status: 400 }
      );
    }

    if (process.env.NODE_ENV === "development") {
      console.log("[DocuSeal Registration] Creating submission", {
        type,
        templateId,
        email,
      });
    }

    const submission = await docuseal.createSubmission({
      template_id: Number(templateId),
      send_email: true,
      submitters: [
        {
          email,
          name: name || email,
          order: 1,
        },
      ],
      metadata: {
        source: "signup",
        type,
        ...metadata,
      },
    });

    if (process.env.NODE_ENV === "development") {
      console.log("[DocuSeal Registration] Submission created", {
        submissionId: submission.id,
      });
    }

    return NextResponse.json({
      success: true,
      submissionId: submission.id,
    });
  } catch (error) {
    console.error("[DocuSeal Registration] Failed to create submission", error);
    return NextResponse.json(
      { error: "Failed to send DocuSeal document." },
      { status: 500 }
    );
  }
}


