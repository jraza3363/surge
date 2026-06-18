"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { toast } from "react-hot-toast";

export default function EmailTestPage() {
  const [loading, setLoading] = useState<string | null>(null);
  const [testData, setTestData] = useState({
    mentorEmail: "mentor@example.com",
    sellerEmail: "seller@example.com",
    clientEmail: "client@example.com",
    epcEmail: "epc@example.com",
    teamEmail: "projects@usesurge.com",
    projectContactName: "John Contact",
    projectCompanyName: "Test Company",
    sellerCommission: 5000,
    mentorCommission: 3000,
    netSystemCost: 100000,
    systemSize: 100
  });

  const testEmails = [
    // Lead Stage
    {
      type: "mentor_invitation",
      label: "1a. Mentor Invitation",
      description: "Sends invitation email to mentor",
      recipientField: "mentorEmail",
      data: {
        mentorEmail: testData.mentorEmail,
        mentorName: "John Mentor",
        sellerName: "Jane Seller",
        projectName: testData.projectCompanyName,
        state: "California",
        annualUsage: 50000,
        industry: "Commercial",
        projectId: "test-project-123"
      }
    },
    {
      type: "seller_mentor_accepted",
      label: "1b. Mentor Accepted",
      description: "Notifies seller that mentor accepted",
      recipientField: "sellerEmail",
      data: {
        sellerEmail: testData.sellerEmail,
        sellerName: "Jane Seller",
        mentorName: "John Mentor",
        projectName: testData.projectCompanyName,
        projectId: "test-project-123"
      }
    },
    {
      type: "additional_info_request",
      label: "2. Additional Info Request",
      description: "Requests additional information from seller",
      recipientField: "sellerEmail",
      data: {
        sellerEmail: testData.sellerEmail,
        sellerName: "Jane Seller",
        projectName: testData.projectCompanyName,
        additionalInfo: "Please provide utility bill details",
        projectId: "test-project-123"
      }
    },
    {
      type: "new_proposal_request",
      label: "4. New Proposal Request",
      description: "Notifies team about new proposal request",
      recipientField: "teamEmail",
      data: {
        teamEmail: testData.teamEmail,
        sellerName: "Jane Seller",
        projectName: testData.projectCompanyName,
        projectId: "test-project-123"
      }
    },
    {
      type: "quick_quote_ready",
      label: "7. Quick Quote Ready",
      description: "Notifies seller and mentor about ready quote",
      recipientField: ["sellerEmail", "mentorEmail"],
      data: {
        sellerEmail: testData.sellerEmail,
        mentorEmail: testData.mentorEmail,
        sellerName: "Jane Seller",
        mentorName: "John Mentor",
        projectName: testData.projectCompanyName,
        projectId: "test-project-123"
      }
    },
    {
      type: "epc_invitation",
      label: "8. EPC Invitation",
      description: "Sends invitation to EPC partner",
      recipientField: "epcEmail",
      data: {
        epcEmail: testData.epcEmail,
        epcName: "Solar EPC",
        projectName: testData.projectCompanyName,
        city: "Los Angeles",
        state: "California",
        industry: "Commercial",
        scope: "Full Installation",
        systemSize: testData.systemSize,
        projectId: "test-project-123"
      }
    },
    {
      type: "client_review_scheduling",
      label: "10. Client Review Scheduling",
      description: "Sends scheduling email to client",
      recipientField: "clientEmail",
      data: {
        clientEmail: testData.clientEmail,
        clientName: "John Client",
        sellerName: "Jane Seller",
        projectName: testData.projectCompanyName,
        projectId: "test-project-123"
      }
    },
    {
      type: "adjustments_needed",
      label: "11. Adjustments Needed",
      description: "Notifies team about needed adjustments",
      recipientField: "teamEmail",
      data: {
        teamEmail: testData.teamEmail,
        sellerName: "Jane Seller",
        clientName: "John Client",
        projectName: testData.projectCompanyName,
        adjustments: "Need to revise system size and pricing",
        projectId: "test-project-123"
      }
    },
    {
      type: "build_partner_signed",
      label: "18. Build Partner Signed",
      description: "Notifies about build partner signing",
      recipientField: ["teamEmail", "sellerEmail", "mentorEmail"],
      data: {
        teamEmail: testData.teamEmail,
        sellerEmail: testData.sellerEmail,
        mentorEmail: testData.mentorEmail,
        projectName: testData.projectCompanyName,
        projectId: "test-project-123"
      }
    },
    {
      type: "site_visit_adjustments",
      label: "22. Site Visit Adjustments",
      description: "Notifies about site visit adjustments needed",
      recipientField: "teamEmail",
      data: {
        teamEmail: testData.teamEmail,
        projectName: testData.projectCompanyName,
        adjustments: "Additional roof inspection needed",
        projectId: "test-project-123"
      }
    },
    {
      type: "commission_m1",
      label: "31. Commission M1 Notifications",
      description: "Sends M1 commission notifications",
      recipientField: ["sellerEmail", "mentorEmail", "teamEmail"],
      data: {
        sellerEmail: testData.sellerEmail,
        mentorEmail: testData.mentorEmail,
        teamEmail: testData.teamEmail,
        sellerName: "Jane Seller",
        mentorName: "John Mentor",
        projectName: testData.projectCompanyName,
        projectContactName: testData.projectContactName,
        sellerCommission: testData.sellerCommission,
        mentorCommission: testData.mentorCommission,
        projectId: "test-project-123"
      }
    },
    {
      type: "equipment_shipped",
      label: "33. Equipment Shipped",
      description: "Notifies about equipment shipment",
      recipientField: ["sellerEmail", "mentorEmail", "teamEmail"],
      data: {
        sellerEmail: testData.sellerEmail,
        mentorEmail: testData.mentorEmail,
        teamEmail: testData.teamEmail,
        projectName: testData.projectCompanyName,
        projectId: "test-project-123"
      }
    },
    {
      type: "equipment_landed",
      label: "34. Equipment Landed",
      description: "Notifies about equipment arrival",
      recipientField: ["sellerEmail", "mentorEmail", "teamEmail"],
      data: {
        sellerEmail: testData.sellerEmail,
        mentorEmail: testData.mentorEmail,
        teamEmail: testData.teamEmail,
        projectName: testData.projectCompanyName,
        projectId: "test-project-123"
      }
    },
    {
      type: "installation_started",
      label: "35. Installation Started",
      description: "Notifies about installation start",
      recipientField: ["sellerEmail", "mentorEmail", "teamEmail"],
      data: {
        sellerEmail: testData.sellerEmail,
        mentorEmail: testData.mentorEmail,
        teamEmail: testData.teamEmail,
        projectName: testData.projectCompanyName,
        projectId: "test-project-123"
      }
    },
    {
      type: "installation_completed",
      label: "36. Installation Completed",
      description: "Notifies about installation completion",
      recipientField: ["sellerEmail", "mentorEmail", "teamEmail"],
      data: {
        sellerEmail: testData.sellerEmail,
        mentorEmail: testData.mentorEmail,
        teamEmail: testData.teamEmail,
        projectName: testData.projectCompanyName,
        projectContactName: testData.projectContactName,
        netSystemCost: testData.netSystemCost,
        projectId: "test-project-123"
      }
    },
    {
      type: "commission_m2",
      label: "38. Commission M2 Notifications",
      description: "Sends M2 commission notifications",
      recipientField: ["sellerEmail", "mentorEmail", "teamEmail"],
      data: {
        sellerEmail: testData.sellerEmail,
        mentorEmail: testData.mentorEmail,
        teamEmail: testData.teamEmail,
        sellerName: "Jane Seller",
        mentorName: "John Mentor",
        projectName: testData.projectCompanyName,
        projectContactName: testData.projectContactName,
        sellerCommission: testData.sellerCommission,
        mentorCommission: testData.mentorCommission,
        projectId: "test-project-123"
      }
    },
    {
      type: "inspection_scheduled",
      label: "39. Inspection Scheduled",
      description: "Notifies about scheduled inspection",
      recipientField: ["sellerEmail", "mentorEmail", "teamEmail"],
      data: {
        sellerEmail: testData.sellerEmail,
        mentorEmail: testData.mentorEmail,
        teamEmail: testData.teamEmail,
        projectName: testData.projectCompanyName,
        projectId: "test-project-123"
      }
    },
    {
      type: "inspection_completed",
      label: "40. Inspection Completed",
      description: "Notifies about completed inspection",
      recipientField: ["sellerEmail", "mentorEmail", "teamEmail"],
      data: {
        sellerEmail: testData.sellerEmail,
        mentorEmail: testData.mentorEmail,
        teamEmail: testData.teamEmail,
        projectName: testData.projectCompanyName,
        projectContactName: testData.projectContactName,
        netSystemCost: testData.netSystemCost,
        projectId: "test-project-123"
      }
    },
    {
      type: "final_invoice_paid",
      label: "41. Final Invoice Paid",
      description: "Notifies about final payment",
      recipientField: "teamEmail",
      data: {
        teamEmail: testData.teamEmail,
        projectName: testData.projectCompanyName,
        projectId: "test-project-123"
      }
    },
    {
      type: "system_switched_on",
      label: "42. System Switched On",
      description: "Notifies about system activation",
      recipientField: ["sellerEmail", "mentorEmail", "teamEmail"],
      data: {
        sellerEmail: testData.sellerEmail,
        mentorEmail: testData.mentorEmail,
        teamEmail: testData.teamEmail,
        projectName: testData.projectCompanyName,
        systemSize: testData.systemSize,
        projectId: "test-project-123"
      }
    },
    {
      type: "project_completed",
      label: "43. Project Completed",
      description: "Final completion notification",
      recipientField: ["sellerEmail", "mentorEmail"],
      data: {
        sellerEmail: testData.sellerEmail,
        mentorEmail: testData.mentorEmail,
        projectName: testData.projectCompanyName,
        systemSize: testData.systemSize,
        projectId: "test-project-123"
      }
    }
  ];

  const sendTestEmail = async (type: string, data: any) => {
    try {
      setLoading(type);
      const response = await fetch("/api/test/email", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ type, data }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Failed to send email");
      }

      toast.success(`${type} email sent successfully!`);
    } catch (error) {
      console.error("Error sending test email:", error);
      toast.error(`Failed to send ${type} email`);
    } finally {
      setLoading(null);
    }
  };

  const handleEmailChange = (field: string, value: string | number) => {
    setTestData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  return (
    <div className="container mx-auto py-8">
      <h1 className="text-2xl font-bold mb-6">Email Testing Page</h1>
      
      {/* Email Configuration */}
      <Card className="p-4 mb-6">
        <h2 className="font-semibold mb-4">Test Configuration</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm mb-2">Mentor Email:</label>
            <Input
              type="email"
              value={testData.mentorEmail}
              onChange={(e) => handleEmailChange("mentorEmail", e.target.value)}
              placeholder="mentor@example.com"
            />
          </div>
          <div>
            <label className="block text-sm mb-2">Seller Email:</label>
            <Input
              type="email"
              value={testData.sellerEmail}
              onChange={(e) => handleEmailChange("sellerEmail", e.target.value)}
              placeholder="seller@example.com"
            />
          </div>
          <div>
            <label className="block text-sm mb-2">Client Email:</label>
            <Input
              type="email"
              value={testData.clientEmail}
              onChange={(e) => handleEmailChange("clientEmail", e.target.value)}
              placeholder="client@example.com"
            />
          </div>
          <div>
            <label className="block text-sm mb-2">EPC Email:</label>
            <Input
              type="email"
              value={testData.epcEmail}
              onChange={(e) => handleEmailChange("epcEmail", e.target.value)}
              placeholder="epc@example.com"
            />
          </div>
          <div>
            <label className="block text-sm mb-2">Team Email:</label>
            <Input
              type="email"
              value={testData.teamEmail}
              onChange={(e) => handleEmailChange("teamEmail", e.target.value)}
              placeholder="projects@usesurge.com"
            />
          </div>
          <div>
            <label className="block text-sm mb-2">Project Company Name:</label>
            <Input
              type="text"
              value={testData.projectCompanyName}
              onChange={(e) => handleEmailChange("projectCompanyName", e.target.value)}
              placeholder="Test Company"
            />
          </div>
          <div>
            <label className="block text-sm mb-2">Project Contact Name:</label>
            <Input
              type="text"
              value={testData.projectContactName}
              onChange={(e) => handleEmailChange("projectContactName", e.target.value)}
              placeholder="John Contact"
            />
          </div>
          <div>
            <label className="block text-sm mb-2">Seller Commission ($):</label>
            <Input
              type="number"
              value={testData.sellerCommission}
              onChange={(e) => handleEmailChange("sellerCommission", parseFloat(e.target.value))}
              placeholder="5000"
            />
          </div>
          <div>
            <label className="block text-sm mb-2">Mentor Commission ($):</label>
            <Input
              type="number"
              value={testData.mentorCommission}
              onChange={(e) => handleEmailChange("mentorCommission", parseFloat(e.target.value))}
              placeholder="3000"
            />
          </div>
          <div>
            <label className="block text-sm mb-2">Net System Cost ($):</label>
            <Input
              type="number"
              value={testData.netSystemCost}
              onChange={(e) => handleEmailChange("netSystemCost", parseFloat(e.target.value))}
              placeholder="100000"
            />
          </div>
          <div>
            <label className="block text-sm mb-2">System Size (kW):</label>
            <Input
              type="number"
              value={testData.systemSize}
              onChange={(e) => handleEmailChange("systemSize", parseFloat(e.target.value))}
              placeholder="100"
            />
          </div>
        </div>
      </Card>

      {/* Test Email Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {testEmails.map((email) => (
          <Card key={email.type} className="p-4">
            <h2 className="font-semibold mb-2">{email.label}</h2>
            <p className="text-sm text-gray-500 mb-2">{email.description}</p>
            {email.recipientField && (
              <p className="text-xs text-gray-400 mb-4">
                Sends to: {Array.isArray(email.recipientField) 
                  ? email.recipientField.map(field => testData[field as keyof typeof testData]).join(", ")
                  : testData[email.recipientField as keyof typeof testData]}
              </p>
            )}
            <Button
              onClick={() => sendTestEmail(email.type, {
                ...email.data,
                ...(email.recipientField && Array.isArray(email.recipientField)
                  ? email.recipientField.reduce((acc, field) => ({
                      ...acc,
                      [field]: testData[field as keyof typeof testData]
                    }), {})
                  : email.recipientField
                    ? { [email.recipientField]: testData[email.recipientField as keyof typeof testData] }
                    : {}
                )
              })}
              disabled={loading === email.type}
              className="w-full"
            >
              {loading === email.type ? "Sending..." : "Send Test Email"}
            </Button>
          </Card>
        ))}
      </div>
    </div>
  );
} 