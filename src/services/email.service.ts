import sgMail from '@sendgrid/mail';
import { S3Client, GetObjectCommand } from "@aws-sdk/client-s3";

// Initialize SendGrid with API key from environment variable
sgMail.setApiKey(process.env.SENDGRID_API_KEY || '');

const SENDER_EMAIL = 'team@usesurge.com';
const APP_URL = 'https://app.usesurge.com';
const TEMPLATE_ID = 'd-d9dffba3978648d6baf7e0f8b7e39f4f';

const s3Client = new S3Client({
  region: process.env.AWS_REGION || "us-east-1",
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || "",
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || "",
  },
});

// Helper function to send email using dynamic template
async function sendEmailWithTemplate(data: {
  to: string;
  subject: string;
  name: string;
  messageBody: string;
  buttonText: string;
  buttonUrl: string;
  skipSignature?: boolean;
}) {
  try {
    // Validate recipient email
    if (!data.to || !data.to.includes('@') || !data.to.includes('.')) {
      console.warn(`

🔵 ===== EMAIL SENDING SKIPPED =====
📧 WARNING: Attempted to send email to an invalid or empty recipient: "${data.to}". Email not sent.
🔵 ===== EMAIL SENDING SKIPPED =====
`);
      return; // Do not proceed with sending
    }

    console.log("\n🔵 ===== EMAIL SENDING PROCESS STARTED =====");
    console.log("📧 Recipient:", data.to);
    console.log("📝 Subject:", data.subject);
    
    if (!process.env.SENDGRID_API_KEY) {
      console.error("❌ ERROR: SENDGRID_API_KEY is not set!");
      throw new Error('SENDGRID_API_KEY is not set in environment variables');
    }
    console.log("✅ SendGrid API Key is set");

    // Add signature to message body (unless skipped)
    const fullMessageBody = data.skipSignature
      ? data.messageBody
      : `${data.messageBody}

Cheers,
Team Surge`;

    // Convert line breaks to HTML <br> tags for proper rendering in email
    const messageBodyWithBreaks = fullMessageBody.replace(/\n/g, '<br>');

    const msg = {
      to: data.to,
      from: SENDER_EMAIL,
      subject: data.subject,
      templateId: TEMPLATE_ID,
      dynamicTemplateData: {
        email_subject: data.subject,
        name: data.name,
        message_body: messageBodyWithBreaks,
        button_text: data.buttonText,
        button_url: data.buttonUrl,
        text_color: "#FFFFFF",
        heading_color: "#FFFFFF",
        signature_color: "#FFFFFF"
      }
    };

    console.log("🚀 Attempting to send email via SendGrid...");
    await sgMail.send(msg);
    
    console.log("✅ Email sent successfully!");
    console.log("🔵 ===== EMAIL SENDING PROCESS COMPLETED =====\n");
  } catch (error: any) {
    console.error("\n❌ ===== EMAIL SENDING FAILED =====");
    console.error("Error details:", error);
    if (error.response) {
      console.error("SendGrid API Error:", error.response.body);
    }
    console.error("❌ ===== EMAIL SENDING FAILED =====\n");
    throw error;
  }
}

// Common email styles
const emailStyles = {
  container: 'font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;',
  heading: 'color: #333;',
  button: `background-color: #E3FF00; 
           color: #000000; 
           padding: 12px 24px; 
           text-decoration: none; 
           border-radius: 999px; 
           font-weight: 500;`,
  buttonContainer: 'text-align: center; margin: 30px 0;'
};

export class EmailService {
  static async sendSurgeTwoInvite({
    email,
    firstName,
    ctaUrl,
  }: {
    email: string;
    firstName?: string;
    ctaUrl: string;
  }) {
    const safeName = firstName?.trim() || "there";

   const messageBody = `Unless you're already logged in, just a quick reminder — if you haven't set your new password and logged into Surge 2.0 yet, now is the time.

The new platform is live, your account is ready, and we need all users fully migrated.

⚠️ Please note: the invitation link contained in this email will expire in 48 hours.

1⃣ Click the link below to access the updated Surge 2.0 migration process  
2⃣ Set your new password, something strong with at least 8 characters, an uppercase and lowercase letter, a number, and a symbol  
3⃣ Sign your updated platform documents: Independent Contractor Agreement and Surge Policies & Procedures  
4⃣ Log in and start exploring your new pipeline and portal!

👉 Activate Your Surge 2.0 Account

If you run into anything at all, our team is here to help at support@usesurge.com.

Thanks for taking a moment to get this done — excited to have you inside the new platform!

— The Surge Team ⚡
`;

    await sendEmailWithTemplate({
      to: email,
      subject: "Quick Reminder: Activate Your Surge 2.0 Account ⚡",
      name: safeName,
      messageBody,
      buttonText: "Join Surge 2.0 Now",
      buttonUrl: ctaUrl,
      skipSignature: true,
    });
  }

  // Welcome email for new strategist registration
  static async sendStrategistWelcome(data: {
    strategistEmail: string;
    strategistName: string;
  }) {
    const messageBody = `Welcome to Surge, ${data.strategistName}!
    
    Congratulations on joining our platform as a Strategist! You're now part of an elite community of solar professionals who are transforming the industry.`;

    await sendEmailWithTemplate({
      to: data.strategistEmail,
      subject: "Welcome to Surge - Your Solar Journey Starts Here! 🚀",
      name: data.strategistName,
      messageBody,
      buttonText: "Get Started",
      buttonUrl: `${APP_URL}/dashboard`
    });
  }

  // Mentor invitation email
  static async sendMentorInvitation(data: {
    mentorEmail: string;
    mentorName: string;
    sellerName: string;
    projectName: string;
    state: string;
    annualUsage: number;
    industry: string;
    projectId: string;
  }) {
    const messageBody = `Hey ${data.mentorName}!

Great news – ${data.sellerName} has requested you as their Master Strategist to collaborate on their new project, ${data.projectName}.

Here is some information about the project:
• State: ${data.state}
• Annual Usage: ${data.annualUsage} kWh
• Industry: ${data.industry}

If this project interests you and you'd like to work with ${data.sellerName} to quote and close together, please click the button below to gain full access to the project opportunity and view it in your Surge pipeline.`;

    await sendEmailWithTemplate({
      to: data.mentorEmail,
      subject: "Your mission, should you choose to accept it...",
      name: data.mentorName,
      messageBody,
      buttonText: "Challenge Accepted",
      buttonUrl: `${APP_URL}/api/pipeline/${data.projectId}/accept-mentor?mentorEmail=${encodeURIComponent(data.mentorEmail)}`
    });
  }

  // Seller notification when mentor accepts
  static async sendSellerMentorAccepted(data: {
    sellerEmail: string;
    sellerName: string;
    mentorName: string;
    projectName: string;
    projectId: string;
  }) {
    const messageBody = `Great news – ${data.mentorName} has accepted the opportunity to serve as Master Strategist on your new project, ${data.projectName}.

${data.mentorName} is reviewing your project information and will book a project review meeting with you shortly. If you'd like to connect with your Master Strategist via Surge messenger, click below and drop a line.`;

    await sendEmailWithTemplate({
      to: data.sellerEmail,
      subject: `Your project has been accepted by ${data.mentorName}!`,
      name: data.sellerName,
      messageBody,
      buttonText: "Chat Now",
      buttonUrl: `${APP_URL}/pipeline/${data.projectId}/messages`
    });
  }

  // Project stage change notification
  static async sendStageChangeNotification(data: {
    projectName: string;
    newStage: string;
    projectId: string;
  }) {
    const messageBody = `Hey team,

${data.projectName} has moved to the ${data.newStage} stage.

Click below to view the project details:`;

    await sendEmailWithTemplate({
      to: 'projects@usesurge.com',
      subject: `Project Stage Update: ${data.projectName}`,
      name: "Team",
      messageBody,
      buttonText: "View Project",
      buttonUrl: `${APP_URL}/pipeline/${data.projectId}`
    });
  }

  // Quick Quote Ready Notification
  static async sendQuickQuoteReady({
    sellerEmail,
    mentorEmail,
    sellerName,
    mentorName,
    projectName,
    projectId
  }: {
    sellerEmail: string;
    mentorEmail: string;
    sellerName: string;
    mentorName: string;
    projectName: string;
    projectId: string;
  }) {
    try {
      console.log('[EmailService] sendQuickQuoteReady: Attempting to send quick quote email to', sellerEmail, 'and', mentorEmail, 'for project', projectId);
      // Send to seller
      await sendEmailWithTemplate({
        to: sellerEmail,
        subject: `Your proposal for ${projectName} is ready!`,
        name: sellerName,
        messageBody: `Good news – your proposal has been created for ${projectName}. Click the button below to book a time to review the proposal with your Master Strategist. You must book a call within 48 hours of receiving this email.`,
        buttonText: "Book Proposal Review",
        buttonUrl: `${APP_URL}/pipeline/${projectId}/calendar`
      });

      // Send to mentor
      await sendEmailWithTemplate({
        to: mentorEmail,
        subject: `Your proposal for ${projectName} is ready!`,
        name: mentorName,
        messageBody: `Good news – your proposal has been created for ${projectName}. Click the button below to book a time to review the proposal with ${sellerName}. You must book a call within 48 hours of receiving this email.`,
        buttonText: "Book Proposal Review",
        buttonUrl: `${APP_URL}/pipeline/${projectId}/calendar`
      });
      console.log('[EmailService] sendQuickQuoteReady: Email sent successfully to', sellerEmail, 'and', mentorEmail, 'for project', projectId);
    } catch (error) {
      console.error('[EmailService] sendQuickQuoteReady: Failed to send email:', error);
      throw error;
    }
  }

  // Client Review Status Notification
  static async sendClientReviewStatus(data: {
    teamEmail: string;
    sellerName: string;
    clientName: string;
    projectName: string;
    status: string;
    notes?: string;
    projectId: string;
  }) {
    const messageBody = `Hey team,

${data.sellerName} has completed the client review for ${data.projectName} with ${data.clientName}.

Status: ${data.status}
${data.notes ? `Notes: ${data.notes}` : ''}

Click below to view the project details and take any necessary actions.`;

    await sendEmailWithTemplate({
      to: data.teamEmail,
      subject: `Client Review Status: ${data.projectName}`,
      name: "Team",
      messageBody,
      buttonText: "View Project",
      buttonUrl: `${APP_URL}/pipeline/${data.projectId}`
    });
  }

  // Proposal Adjustments Needed
  static async sendProposalAdjustmentsNeeded(data: {
    teamEmail: string;
    sellerName: string;
    clientName: string;
    projectName: string;
    adjustments: string;
    projectId: string;
  }) {
    // Email copy per documentation step 10
    const messageBody = `Hey team,\n\n${data.sellerName} has reviewed the proposal with ${data.clientName}, and has requested the following adjustments:\n\n${data.adjustments}`;
    console.log('[EmailService] Preparing to send adjustments-needed email to', data.teamEmail, 'for project', data.projectId);
    try {
      await sendEmailWithTemplate({
        to: data.teamEmail,
        subject: `Adjustments needed: ${data.projectName}`,
        name: "Team",
        messageBody,
        buttonText: "View Project",
        buttonUrl: `${APP_URL}/pipeline/${data.projectId}`
      });
      console.log('[EmailService] Adjustments-needed email sent SUCCESSFULLY to', data.teamEmail, 'for project', data.projectId);
    } catch (err) {
      console.error('[EmailService] ERROR sending adjustments-needed email to', data.teamEmail, 'for project', data.projectId, err);
      throw err;
    }
  }

  // LOI Ready for Signature
  static async sendLOIReadyForSignature(data: {
    clientEmail: string;
    clientName: string;
    projectName: string;
    projectId: string;
  }) {
    const messageBody = `Dear ${data.clientName},

Your Letter of Intent (LOI) for ${data.projectName} is ready for your signature. Please review and sign the document at your earliest convenience.

After signing, you'll be redirected to complete the deposit payment.`;

    await sendEmailWithTemplate({
      to: data.clientEmail,
      subject: `Action Required: Sign LOI for ${data.projectName}`,
      name: data.clientName,
      messageBody,
      buttonText: "Sign LOI",
      buttonUrl: `${APP_URL}/pipeline/${data.projectId}/documents`
    });
  }

  // Final Contract Ready for Signature
  static async sendFinalContractReady(data: {
    clientEmail: string;
    clientName: string;
    projectName: string;
    projectId: string;
  }) {
    const messageBody = `Dear ${data.clientName},

Your final contract for ${data.projectName} is ready for your signature. Please review and sign the document to proceed with the installation.`;

    await sendEmailWithTemplate({
      to: data.clientEmail,
      subject: `Action Required: Sign Final Contract for ${data.projectName}`,
      name: data.clientName,
      messageBody,
      buttonText: "Sign Contract",
      buttonUrl: `${APP_URL}/pipeline/${data.projectId}/documents`
    });
  }

  // Send additional information request email
  static async sendAdditionalInfoRequest(data: {
    sellerEmail: string;
    sellerName: string;
    projectName: string;
    additionalInfo: string;
    projectId: string;
  }) {
    const messageBody = `Hey ${data.sellerName}!

We're reviewing your lead, ${data.projectName} and discovered a few missing pieces:

${data.additionalInfo}

Please update and upload the requested information on your lead inside Surge by clicking below. If you have questions or would like to connect with our team via Surge messenger, just navigate to the messages tab on your project. Once you've updated your project file with all requested information, check the task off in your project task list.`;

    await sendEmailWithTemplate({
      to: data.sellerEmail,
      subject: `Action required – we need some more information about your project, ${data.projectName}`,
      name: data.sellerName,
      messageBody,
      buttonText: "Update Lead",
      buttonUrl: `${APP_URL}/pipeline/${data.projectId}`
    });
  }

  // New Proposal Request
  static async sendNewProposalRequest(data: {
    teamEmail: string;
    sellerName: string;
    projectName: string;
    projectId: string;
  }) {
    const messageBody = `Hey team,

${data.sellerName} has now updated the project file with all required information, and requested a quick quote. Click below to view all opportunity details and start the quick quote process.`;

    await sendEmailWithTemplate({
      to: data.teamEmail,
      subject: `New proposal requested: ${data.projectName}`,
      name: "Team",
      messageBody,
      buttonText: "View Opportunity",
      buttonUrl: `${APP_URL}/pipeline/${data.projectId}`
    });
  }

  // EPC Invitation
  static async sendEpcInvitation(data: {
    epcEmail: string;
    epcName: string;
    projectName: string;
    city: string;
    state: string;
    industry: string;
    scope: string;
    systemSize: number;
    projectId: string;
  }) {
    const messageBody = `Great news, we have a project for you. Here are the core details:

• Location: ${data.city}, ${data.state}
• Industry: ${data.industry}
• Scope: ${data.scope}
• System Size: ${data.systemSize} kW

To review the bid sheet with our project team please click below and book a call!`;

    await sendEmailWithTemplate({
      to: data.epcEmail,
      subject: `We want YOU for our upcoming ${data.state} ${data.industry} project!`,
      name: `${data.epcName} team`,
      messageBody,
      buttonText: "Book Project Review",
      buttonUrl: `${APP_URL}/pipeline/${data.projectId}/calendar`
    });
  }

  // Send adjustments needed email
  static async sendAdjustmentsNeeded(data: {
    teamEmail: string;
    sellerName: string;
    clientName: string;
    projectName: string;
    adjustments: string;
    projectId: string;
  }) {
    const messageBody = `Hey team,

${data.sellerName} has reviewed the proposal with ${data.clientName}, and has requested the following adjustments:

${data.adjustments}`;

    await sendEmailWithTemplate({
      to: data.teamEmail,
      subject: `Adjustments needed: ${data.projectName}`,
      name: "Team",
      messageBody,
      buttonText: "View Project",
      buttonUrl: `${APP_URL}/pipeline/${data.projectId}`
    });
  }

  // Build Partner Signed
  static async sendBuildPartnerSigned(data: {
    teamEmail: string;
    sellerEmail: string;
    mentorEmail: string;
    projectName: string;
    projectId: string;
  }) {
    const messageBody = `Great news! A build team has been allocated and has signed the service agreement for ${data.projectName}.`;

    const emailContent = {
      subject: `Build Partner Signed: ${data.projectName}`,
      messageBody,
      buttonText: "View Project",
      buttonUrl: `${APP_URL}/pipeline/${data.projectId}`
    };

    await Promise.all([
      sendEmailWithTemplate({
        to: data.teamEmail,
        name: "Team",
        ...emailContent
      }),
      sendEmailWithTemplate({
        to: data.sellerEmail,
        name: "Seller",
        ...emailContent
      }),
      sendEmailWithTemplate({
        to: data.mentorEmail,
        name: "Mentor",
        ...emailContent
      })
    ]);
  }

  // Site Visit Adjustments
  static async sendSiteVisitAdjustments(data: {
    teamEmail: string;
    projectName: string;
    adjustments: string;
    projectId: string;
  }) {
    const messageBody = `The site visit for ${data.projectName} has been completed. Additional information or adjustments are requested:

${data.adjustments}`;

    await sendEmailWithTemplate({
      to: data.teamEmail,
      subject: `Site Visit Adjustments: ${data.projectName}`,
      name: "Team",
      messageBody,
      buttonText: "View Project",
      buttonUrl: `${APP_URL}/pipeline/${data.projectId}`
    });
  }

  // Commission M1 Notifications
  static async sendCommissionM1(data: {
    sellerEmail: string;
    mentorEmail: string;
    teamEmail: string;
    sellerName: string;
    mentorName: string;
    projectName: string;
    projectContactName: string;
    sellerCommission: number;
    mentorCommission: number;
    projectId: string;
  }) {
    const baseMessageBody = `Great news! ${data.projectContactName} from ${data.projectName} had paid their invoice.`;
    
    // Send to seller
    await sendEmailWithTemplate({
      to: data.sellerEmail,
      subject: `${data.projectName} paid, your M1 commission is on the way!`,
      name: data.sellerName,
      messageBody: `${baseMessageBody} We've initiated your M1 commission of $${0.2 * data.sellerCommission}. You should see it in your Stripe account shortly.`,
      buttonText: "View Project",
      buttonUrl: `${APP_URL}/pipeline/${data.projectId}`
    });

    // Send to mentor
    await sendEmailWithTemplate({
      to: data.mentorEmail,
      subject: `${data.projectName} paid, your M1 commission is on the way!`,
      name: data.mentorName,
      messageBody: `${baseMessageBody} We've initiated your M1 commission of $${0.2 * data.mentorCommission}. You should see it in your Stripe account shortly.`,
      buttonText: "View Project",
      buttonUrl: `${APP_URL}/pipeline/${data.projectId}`
    });

    // Send to team
    await sendEmailWithTemplate({
      to: data.teamEmail,
      subject: `${data.projectName} paid, commissions have been sent`,
      name: "Team",
      messageBody: `${baseMessageBody} We've initiated M1 milestone payments to ${data.sellerName} ($${0.2 * data.sellerCommission}) and ${data.mentorName} ($${0.2 * data.mentorCommission}) via Stripe.`,
      buttonText: "View Project",
      buttonUrl: `${APP_URL}/pipeline/${data.projectId}`
    });
  }

  // Equipment Shipped
  static async sendEquipmentShipped(data: {
    sellerEmail: string;
    mentorEmail: string;
    teamEmail: string;
    projectName: string;
    projectId: string;
  }) {
    const messageBody = `Hey, great news! The equipment for ${data.projectName} has shipped. We will update you again once it has landed.`;

    const emailContent = {
      subject: `Equipment shipped: ${data.projectName}`,
      messageBody,
      buttonText: "View Project",
      buttonUrl: `${APP_URL}/pipeline/${data.projectId}`
    };

    const sendPromises = [];

    if (data.teamEmail) {
      sendPromises.push(sendEmailWithTemplate({
        to: data.teamEmail,
        name: "Team",
        ...emailContent
      }));
    }
    if (data.sellerEmail) {
       sendPromises.push(sendEmailWithTemplate({
        to: data.sellerEmail,
        name: "Seller",
        ...emailContent
      }));
    }
    if (data.mentorEmail) {
      sendPromises.push(sendEmailWithTemplate({
        to: data.mentorEmail,
        name: "Mentor",
        ...emailContent
      }));
    }

    await Promise.all(sendPromises);
  }

  // Equipment Landed
  static async sendEquipmentLanded(data: {
    sellerEmail: string;
    mentorEmail: string;
    teamEmail: string;
    projectName: string;
    projectId: string;
  }) {
    const messageBody = `Hey, great news! The equipment for ${data.projectName} has landed. We will update you again once installation has started.`;

    const emailContent = {
      subject: `Equipment landed: ${data.projectName}`,
      messageBody,
      buttonText: "View Project",
      buttonUrl: `${APP_URL}/pipeline/${data.projectId}`
    };

    const sendPromises = [];

    if (data.teamEmail) {
      sendPromises.push(sendEmailWithTemplate({
        to: data.teamEmail,
        name: "Team",
        ...emailContent
      }));
    }
    if (data.sellerEmail) {
       sendPromises.push(sendEmailWithTemplate({
        to: data.sellerEmail,
        name: "Seller",
        ...emailContent
      }));
    }
    if (data.mentorEmail) {
      sendPromises.push(sendEmailWithTemplate({
        to: data.mentorEmail,
        name: "Mentor",
        ...emailContent
      }));
    }

    await Promise.all(sendPromises);
  }

  // Installation Started
  static async sendInstallationStarted(data: {
    sellerEmail: string;
    mentorEmail: string;
    teamEmail: string;
    projectName: string;
    projectId: string;
  }) {
    const messageBody = `Hey, great news! Installation for ${data.projectName} has started. We will update you again once installation has been completed.`;

    const emailContent = {
      subject: `Installation started: ${data.projectName}`,
      messageBody,
      buttonText: "View Project",
      buttonUrl: `${APP_URL}/pipeline/${data.projectId}`
    };

    const sendPromises = [];

    if (data.teamEmail) {
      sendPromises.push(sendEmailWithTemplate({
        to: data.teamEmail,
        name: "Team",
        ...emailContent
      }));
    }
    if (data.sellerEmail) {
       sendPromises.push(sendEmailWithTemplate({
        to: data.sellerEmail,
        name: "Seller",
        ...emailContent
      }));
    }
    if (data.mentorEmail) {
      sendPromises.push(sendEmailWithTemplate({
        to: data.mentorEmail,
        name: "Mentor",
        ...emailContent
      }));
    }

    await Promise.all(sendPromises);
  }

  // Installation Completed
  static async sendInstallationCompleted(data: {
    sellerEmail: string;
    mentorEmail: string;
    teamEmail: string;
    projectName: string;
    projectContactName: string;
    netSystemCost: number;
    projectId: string;
  }) {
    const messageBody = `Dear ${data.projectContactName},

Congratulations! Your solar installation for ${data.projectName} is now complete.

We will now proceed with the Permission to Operate (PTO) process.

A 35% payment of the total system cost ($${data.netSystemCost.toFixed(2)}) is now due. Please find the invoice attached.

Click below to view your project dashboard:`;

    const emailContent = {
      subject: `Installation Complete & 35% Payment Due: ${data.projectName}`,
      messageBody,
      buttonText: "View Project Dashboard",
      buttonUrl: `${APP_URL}/pipeline/${data.projectId}`
    };

    const sendPromises = [];

    if (data.teamEmail) {
      sendPromises.push(sendEmailWithTemplate({
        to: data.teamEmail,
        name: "Team",
        ...emailContent
      }));
    }
    if (data.sellerEmail) {
       sendPromises.push(sendEmailWithTemplate({
        to: data.sellerEmail,
        name: "Seller",
        ...emailContent
      }));
    }
    if (data.mentorEmail) {
      sendPromises.push(sendEmailWithTemplate({
        to: data.mentorEmail,
        name: "Mentor",
        ...emailContent
      }));
    }

    await Promise.all(sendPromises);

    // TODO: Add logic here to create and send the 35% Stripe invoice
  }

  // Commission M2 Notifications
  static async sendCommissionM2(data: {
    sellerEmail: string;
    mentorEmail: string;
    teamEmail: string;
    sellerName: string;
    mentorName: string;
    projectName: string;
    projectContactName: string;
    sellerCommission: number;
    mentorCommission: number;
    projectId: string;
  }) {
    const baseMessageBody = `Great news! ${data.projectContactName} from ${data.projectName} had paid their invoice.`;
    
    // Send to seller
    await sendEmailWithTemplate({
      to: data.sellerEmail,
      subject: `${data.projectName} paid, your M2 commission is on the way!`,
      name: data.sellerName,
      messageBody: `${baseMessageBody} We've initiated your M2 commission of $${0.8 * data.sellerCommission}. You should see it in your Stripe account shortly.`,
      buttonText: "View Project",
      buttonUrl: `${APP_URL}/pipeline/${data.projectId}`
    });

    // Send to mentor
    await sendEmailWithTemplate({
      to: data.mentorEmail,
      subject: `${data.projectName} paid, your M2 commission is on the way!`,
      name: data.mentorName,
      messageBody: `${baseMessageBody} We've initiated your M2 commission of $${0.8 * data.mentorCommission}. You should see it in your Stripe account shortly.`,
      buttonText: "View Project",
      buttonUrl: `${APP_URL}/pipeline/${data.projectId}`
    });

    // Send to team
    await sendEmailWithTemplate({
      to: data.teamEmail,
      subject: `${data.projectName} paid, commissions have been sent`,
      name: "Team",
      messageBody: `${baseMessageBody} We've initiated M2 milestone payments to ${data.sellerName} ($${0.8 * data.sellerCommission}) and ${data.mentorName} ($${0.8 * data.mentorCommission}) via Stripe.`,
      buttonText: "View Project",
      buttonUrl: `${APP_URL}/pipeline/${data.projectId}`
    });
  }

  // Inspection Scheduled
  static async sendInspectionScheduled(data: {
    sellerEmail: string;
    mentorEmail: string;
    teamEmail: string;
    projectName: string;
    projectId: string;
  }) {
    const messageBody = `Great news, the inspection has been scheduled for ${data.projectName}. We will update you again once it has been completed.`;

    const emailContent = {
      subject: `Inspection Scheduled: ${data.projectName}`,
      messageBody,
      buttonText: "View Project",
      buttonUrl: `${APP_URL}/pipeline/${data.projectId}`
    };

    const sendPromises = [];

    if (data.teamEmail) {
      sendPromises.push(sendEmailWithTemplate({
        to: data.teamEmail,
        name: "Team",
        ...emailContent
      }));
    }
    if (data.sellerEmail) {
       sendPromises.push(sendEmailWithTemplate({
        to: data.sellerEmail,
        name: "Seller",
        ...emailContent
      }));
    }
    if (data.mentorEmail) {
      sendPromises.push(sendEmailWithTemplate({
        to: data.mentorEmail,
        name: "Mentor",
        ...emailContent
      }));
    }

    await Promise.all(sendPromises);
  }

  // Inspection Completed
  static async sendInspectionCompleted(data: {
    sellerEmail: string;
    mentorEmail: string;
    teamEmail: string;
    projectName: string;
    projectContactName: string;
    netSystemCost: number;
    projectId: string;
  }) {
    const messageBody = `Great news, the inspection has been completed for ${data.projectName}. An invoice has been sent to ${data.projectContactName} for the final 5% of the project cost ($${0.05 * data.netSystemCost}).`;

    const emailContent = {
      subject: `Inspection Completed: ${data.projectName}`,
      messageBody,
      buttonText: "View Project",
      buttonUrl: `${APP_URL}/pipeline/${data.projectId}`
    };

    await Promise.all([
      sendEmailWithTemplate({
        to: data.teamEmail,
        name: "Team",
        ...emailContent
      }),
      sendEmailWithTemplate({
        to: data.sellerEmail,
        name: "Seller",
        ...emailContent
      }),
      sendEmailWithTemplate({
        to: data.mentorEmail,
        name: "Mentor",
        ...emailContent
      })
    ]);
  }

  // Final Invoice Paid
  static async sendFinalInvoicePaid(data: {
    teamEmail: string;
    projectName: string;
    projectId: string;
  }) {
    await sendEmailWithTemplate({
      to: data.teamEmail,
      subject: `Final invoice paid: ${data.projectName}`,
      name: "Team",
      messageBody: `Hey team, great news! The final invoice for ${data.projectName} has been paid.`,
      buttonText: "View Project",
      buttonUrl: `${APP_URL}/pipeline/${data.projectId}`
    });
  }

  // System Switched On
  static async sendSystemSwitchedOn(data: {
    sellerEmail: string;
    mentorEmail: string;
    teamEmail: string;
    projectName: string;
    systemSize: number;
    projectId: string;
  }) {
    const messageBody = `Team, congratulations! The system for ${data.projectName} has been switched on. That's ${data.systemSize}kW worth of impact, way to go. Time to plan that PTO party!`;

    const emailContent = {
      subject: `System switched ON: ${data.projectName}!`,
      messageBody,
      buttonText: "View Project",
      buttonUrl: `${APP_URL}/pipeline/${data.projectId}`
    };

    const sendPromises = [];

    if (data.teamEmail) {
      sendPromises.push(sendEmailWithTemplate({
        to: data.teamEmail,
        name: "Team",
        ...emailContent
      }));
    }
    if (data.sellerEmail) {
       sendPromises.push(sendEmailWithTemplate({
        to: data.sellerEmail,
        name: "Seller",
        ...emailContent
      }));
    }
    if (data.mentorEmail) {
      sendPromises.push(sendEmailWithTemplate({
        to: data.mentorEmail,
        name: "Mentor",
        ...emailContent
      }));
    }

    await Promise.all(sendPromises);
  }

  // Project Completed
  static async sendProjectCompleted(data: {
    sellerEmail: string;
    mentorEmail: string;
    projectName: string;
    systemSize: number;
    projectId: string;
  }) {
    const messageBody = `Congratulations! You've completed your PTO party for ${data.projectName} and they're able to enjoy their new solar install. That's ${data.systemSize}kW worth of impact. Celebrate and let's continue to Surge forward together.`;

    const emailContent = {
      subject: `Project complete: ${data.projectName}!`,
      messageBody,
      buttonText: "View Project",
      buttonUrl: `${APP_URL}/pipeline/${data.projectId}`
    };

    const sendPromises = [];

    if (data.sellerEmail) {
      sendPromises.push(sendEmailWithTemplate({
        to: data.sellerEmail,
        name: "Seller",
        ...emailContent
      }));
    }
    if (data.mentorEmail) {
      sendPromises.push(sendEmailWithTemplate({
        to: data.mentorEmail,
        name: "Mentor",
        ...emailContent
      }));
    }

    await Promise.all(sendPromises);
  }

  // Client review scheduling notification
  static async sendClientReviewScheduling(data: {
    clientEmail: string;
    clientName: string;
    sellerName: string;
    projectName: string;
    projectId: string;
  }) {
    console.log("\n🔵 ===== CLIENT REVIEW EMAIL PROCESS STARTED =====");
    console.log("📧 Client Email:", data.clientEmail);
    console.log("👤 Client Name:", data.clientName);
    console.log("👤 Seller Name:", data.sellerName);
    console.log("📋 Project Name:", data.projectName);
    console.log("🔑 Project ID:", data.projectId);

    const messageBody = `Great news, we have a proposal ready for your review. Please click below to book a review meeting with ${data.sellerName}.`;

    try {
      await sendEmailWithTemplate({
        to: data.clientEmail,
        subject: `Your custom Surge proposal is ready, book a review!`,
        name: data.clientName,
        messageBody,
        buttonText: "Book Review",
        buttonUrl: `${APP_URL}/pipeline/${data.projectId}/calendar`
      });

      console.log("✅ Client Review Email sent successfully!");
      console.log("🔵 ===== CLIENT REVIEW EMAIL PROCESS COMPLETED =====\n");
    } catch (error) {
      console.error("❌ ===== CLIENT REVIEW EMAIL FAILED =====");
      console.error("Error:", error);
      console.error("❌ ===== CLIENT REVIEW EMAIL FAILED =====\n");
      throw error;
    }
  }

  static async sendPermitPackageWithAttachment({
    to,
    fileUrl,
    fileName,
    fileType,
    projectId
  }: {
    to: string;
    fileUrl: string;
    fileName: string;
    fileType: string;
    projectId: string;
  }) {
    // Download file from S3
    const bucket = process.env.AWS_BUCKET_NAME;
    if (!bucket) {
      throw new Error('AWS_BUCKET_NAME is not set in environment variables');
    }
    console.log('filename', fileName);
    console.log('fileUrl', fileUrl);
    console.log('bucket', bucket);
    let key = '';
    if (fileUrl.includes(`https://${bucket}.s3.amazonaws.com/`)) {
      key = fileUrl.split(`https://${bucket}.s3.amazonaws.com/`)[1];
    } else {
      // fallback: try to extract after the bucket name
      const urlParts = fileUrl.split('/');
      const bucketIndex = urlParts.findIndex(part => part.includes(bucket));
      if (bucketIndex !== -1) {
        key = urlParts.slice(bucketIndex + 1).join('/');
      } else {
        key = urlParts.slice(3).join('/');
      }
    }
    if (!key) {
      throw new Error('Could not extract S3 key from fileUrl: ' + fileUrl);
    }
    const getObjectCommand = new GetObjectCommand({ Bucket: bucket, Key: key });
    const s3Response = await s3Client.send(getObjectCommand);
    if (!s3Response.Body) {
      throw new Error('Could not fetch file from S3 for email attachment.');
    }
    const fileBuffer = await s3Response.Body.transformToByteArray();
    const fileBase64 = Buffer.from(fileBuffer).toString('base64');

    // Prepare email
    const subject = 'Permit for review';
    const messageBody = 'We have attached the permit package for review.';
    const buttonText = 'View Project';
    const buttonUrl = `${APP_URL}/pipeline/${projectId}`;

    const msg = {
      to,
      from: SENDER_EMAIL,
      subject,
      templateId: TEMPLATE_ID,
      dynamicTemplateData: {
        email_subject: subject,
        name: to,
        message_body: messageBody,
        button_text: buttonText,
        button_url: buttonUrl,
        text_color: "#FFFFFF",
        heading_color: "#FFFFFF",
        signature_color: "#FFFFFF"
      },
      attachments: [
        {
          content: fileBase64,
          filename: fileName,
          type: fileType,
          disposition: 'attachment',
        }
      ]
    };
    await sgMail.send(msg);
  }

  // Equipment Ordered Email (Step 27)
  static async sendEquipmentOrdered(data: {
    teamEmail: string;
    projectName: string;
    projectCity: string;
    projectState: string;
    projectAddress: string;
    projectId: string;
  }) {
    const messageBody = `Hey Team,\n\nWe are ready to place the order for ${data.projectName} in ${data.projectCity}, ${data.projectState}. The proposal is attached to this email so you can review exactly which products we are to order.\n\nTo be shipped to the following address:\n${data.projectAddress}\n\nThank you,\nTeam Surge`;

    await sendEmailWithTemplate({
      to: data.teamEmail,
      subject: `Ready to order equipment: ${data.projectName}`,
      name: 'Team',
      messageBody,
      buttonText: 'View Project', // Assuming a button is desired
      buttonUrl: `${APP_URL}/pipeline/${data.projectId}` // Link to the project details page
    });
  }
} 