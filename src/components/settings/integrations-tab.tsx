import React, { useState, useEffect } from "react";
import { Github, Slack, Trello, Figma, CreditCard, Calendar, ExternalLink } from "lucide-react";
import { useAuth, useUser } from "@clerk/nextjs";
import { saveCalendlyLink, getCalendlyLink, disconnectCalendly } from "@/actions/calendly";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

interface Integration {
  name: string;
  description: string;
  logo: string;
  connected?: boolean;
  calendlyLink?: string;
}

const initialIntegrations: Integration[] = [
  // {
  //   name: 'Slack',
  //   description: 'dsadas li, Lorem ipsum dolor sit amet, consectetu',
  //   logo: '/images/slack-logo.svg',
  //   connected: false
  // },
  {
    name: "Google",
    description: "dsadas li, Lorem ipsum dolor sit amet, consectetu",
    logo: "/images/google-logo.svg",
    connected: false,
  },
  {
    name: "Calendly",
    description: "Schedule meetings and appointments with your clients",
    logo: "/images/calendly-logo.svg",
    connected: false,
    calendlyLink: "",
  },
  // {
  //   name: 'Stripe',
  //   description: 'Process payments securely with Stripe integration',
  //   logo: '/images/stripe-logo.svg',
  //   connected: false
  // }
];

export default function IntegrationsTab() {
  const { userId } = useAuth();
  const { user } = useUser();
  const [integrations, setIntegrations] =
    useState<Integration[]>(initialIntegrations);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [calendlyInput, setCalendlyInput] = useState("");
  const [showCalendlyDialog, setShowCalendlyDialog] = useState(false);

  // Test the API routes to make sure they're working
  useEffect(() => {
    const testApiRoutes = async () => {
      try {
        // Test standard route
        const testResponse = await fetch("/api/stripe/test");
        if (testResponse.ok) {
          console.log("Test API route is working!");
          const data = await testResponse.json();
          console.log("Test response:", data);
        } else {
          console.error("Test API route failed:", testResponse.status);
        }

        // Test simplified route
        const simpleTestResponse = await fetch("/api/stripe/simple-test", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ test: true }),
        });

        if (simpleTestResponse.ok) {
          console.log("Simple test API route is working!");
          const simpleData = await simpleTestResponse.json();
          console.log("Simple test response:", simpleData);
        } else {
          console.error(
            "Simple test API route failed:",
            simpleTestResponse.status
          );
        }
      } catch (error) {
        console.error("Error testing API routes:", error);
      }
    };

    testApiRoutes();
  }, []);

  useEffect(() => {
    // Check if user has connected Stripe account
    const checkStripeConnection = async () => {
      if (!userId) return;
      try {
        const response = await fetch(
          `/api/stripe/check-connection?userId=${userId}`
        );
        if (!response.ok) {
          throw new Error(`HTTP error! Status: ${response.status}`);
        }
        const data = await response.json();

        if (data.connected) {
          // Update Stripe integration to show as connected
          setIntegrations((prev) =>
            prev.map((integration) =>
              integration.name === "Stripe"
                ? { ...integration, connected: true }
                : integration
            )
          );
        }
      } catch (error) {
        console.error("Error checking Stripe connection:", error);
        setError("Failed to check Stripe connection status.");
      } finally {
        setIsLoading(false);
      }
    };

    checkStripeConnection();
    checkCalendlyConnection();
  }, [userId]);

  // Check Calendly connection status
  const checkCalendlyConnection = async () => {
    try {
      const result = await getCalendlyLink();
      if (result.success && result.calendlyConnected) {
        setIntegrations((prev) =>
          prev.map((integration) =>
            integration.name === "Calendly"
              ? { 
                  ...integration, 
                  connected: true, 
                  calendlyLink: result.calendlyLink || "" 
                }
              : integration
          )
        );
        setCalendlyInput(result.calendlyLink || "");
      }
    } catch (error) {
      console.error("Error checking Calendly connection:", error);
    }
  };

  const handleConnectStripe = async () => {
    try {
      setIsLoading(true);
      setError(null);

      // Get the email from the user object
      const email = user?.primaryEmailAddress?.emailAddress || "";

      // First test the simple API route
      console.log("Testing simplified API route");
      try {
        const simpleResponse = await fetch("/api/stripe/simple-test", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ test: true }),
        });

        if (!simpleResponse.ok) {
          const errorText = await simpleResponse.text();
          console.error(
            "Simple test failed:",
            simpleResponse.status,
            errorText
          );
          throw new Error(
            `API routes may not be working properly. Status: ${simpleResponse.status}`
          );
        }

        const simpleData = await simpleResponse.json();
        console.log("Simple test successful:", simpleData);
      } catch (testError) {
        console.error("Simple test request failed:", testError);
        setError(
          "API routes are not working properly. Please try again later or contact support."
        );
        setIsLoading(false);
        return; // Exit early
      }

      // Now try the regular test API
      console.log("Testing /api/stripe/test with POST");
      try {
        const testResponse = await fetch("/api/stripe/test", {
          method: "POST",
        });
        const testData = await testResponse.json();
        console.log("Test POST response:", testData);
      } catch (testError) {
        console.error("Test POST request failed:", testError);
      }

      // Redirect to Stripe Connect onboarding
      console.log(
        "Attempting to connect to Stripe with userId:",
        userId,
        "email:",
        email
      );
      const response = await fetch("/api/stripe/create-account", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ userId, email }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error(
          "Non-OK response from server:",
          response.status,
          errorText
        );
        throw new Error(
          `Server responded with ${response.status}: ${errorText}`
        );
      }

      const data = await response.json();
      console.log("Response data:", data);

      if (data.url) {
        // Store the stripe account ID in localStorage for later use
        if (data.stripeAccountId) {
          localStorage.setItem("stripeAccountId", data.stripeAccountId);
        }

        // Redirect to Stripe hosted onboarding
        console.log("Redirecting to Stripe:", data.url);
        window.location.href = data.url;
      } else {
        throw new Error("No redirect URL provided by server");
      }
    } catch (error) {
      console.error("Error connecting to Stripe:", error);
      setError(
        error instanceof Error ? error.message : "Failed to connect to Stripe."
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Check for stripe=success in the URL params when returning from Stripe
  useEffect(() => {
    const handleStripeReturn = async () => {
      if (typeof window !== "undefined") {
        const urlParams = new URLSearchParams(window.location.search);
        const stripeSuccess = urlParams.get("stripe");
        const stripeAccountId =
          urlParams.get("stripeAccountId") ||
          localStorage.getItem("stripeAccountId");

        if (stripeSuccess === "success" && stripeAccountId && userId) {
          console.log(
            "Returned from Stripe successfully with account ID:",
            stripeAccountId
          );

          try {
            // Clear the URL params
            const newUrl = window.location.pathname + "?tab=integrations";
            window.history.replaceState({}, "", newUrl);

            // Clear localStorage
            localStorage.removeItem("stripeAccountId");

            // Save the account ID
            const response = await fetch("/api/stripe/save-account", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({ userId, stripeAccountId }),
            });

            if (response.ok) {
              // Update the UI to show the account as connected
              setIntegrations((prev) =>
                prev.map((integration) =>
                  integration.name === "Stripe"
                    ? { ...integration, connected: true }
                    : integration
                )
              );
            }
          } catch (error) {
            console.error("Error saving Stripe account:", error);
            setError("Failed to save Stripe account. Please try again.");
          }
        }
      }
    };

    handleStripeReturn();
  }, [userId]);

  // Calendly handlers
  const handleConnectCalendly = async () => {
    try {
      if (!calendlyInput.trim()) {
        setError("Please enter a valid Calendly link");
        return;
      }

      setIsLoading(true);
      setError(null);

      const result = await saveCalendlyLink(calendlyInput.trim());
      
      if (result.success) {
        setIntegrations((prev) =>
          prev.map((integration) =>
            integration.name === "Calendly"
              ? { 
                  ...integration, 
                  connected: true, 
                  calendlyLink: result.calendlyLink || "" 
                }
              : integration
          )
        );
        setShowCalendlyDialog(false);
      } else {
        setError(result.message);
      }
    } catch (error) {
      console.error("Error connecting Calendly:", error);
      setError("Failed to connect Calendly. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDisconnectCalendly = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const result = await disconnectCalendly();
      
      if (result.success) {
        setIntegrations((prev) =>
          prev.map((integration) =>
            integration.name === "Calendly"
              ? { 
                  ...integration, 
                  connected: false, 
                  calendlyLink: "" 
                }
              : integration
          )
        );
        setCalendlyInput("");
      } else {
        setError(result.message);
      }
    } catch (error) {
      console.error("Error disconnecting Calendly:", error);
      setError("Failed to disconnect Calendly. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {integrations.map((integration) => (
        <div
          key={integration.name}
          className="bg-[#111111] rounded-xl p-4 flex flex-col items-center text-center border border-[#1A1A1A] hover:border-[#E3FF00]/20 transition-all duration-300"
        >
          <div className="w-7 h-7 mb-2">
            <img
              src={integration.logo}
              alt={integration.name}
              className="w-full h-full object-contain"
            />
          </div>
          <h3 className="text-white text-xs font-medium mb-1.5">
            {integration.name}
          </h3>
          <p className="text-[11px] text-gray-500 mb-3 line-clamp-2">
            {integration.description}
          </p>
          {/* {integration.name === "Stripe" ? (
            <button
              className={`w-full px-3 py-4 rounded-full  border bg-gradient-to-t to-[#1A1F1C] from-primaryColor hover:bg-primaryColor hover:text-primaryBlack transition-colors duration-300 uppercase tracking-wider ${
                integration.connected
                  ? "bg-gradient-to-t to-[#1A1F1C] from-primaryColor"
                  : ""
              }`}
              onClick={handleConnectStripe}
              disabled={isLoading}
            >
              {isLoading
                ? "Loading..."
                : integration.connected
                ? "Connected"
                : "Connect"}
            </button>
          ) : ( */}
          {integration.name === "Calendly" ? (
            integration.connected ? (
              <div className="w-full space-y-2">
                <button
                  className="w-full p-3 rounded-full border bg-gradient-to-t to-[#1A1F1C] from-primaryColor text-primaryColor uppercase tracking-wider"
                  onClick={handleDisconnectCalendly}
                  disabled={isLoading}
                >
                  {isLoading ? "Loading..." : "Disconnect"}
                </button>
                <button
                  className="w-full p-2 rounded-full border border-primaryColor text-primaryColor hover:bg-primaryColor hover:text-primaryBlack transition-colors duration-300 uppercase tracking-wider text-xs"
                  onClick={() => setShowCalendlyDialog(true)}
                >
                  Edit Link
                </button>
              </div>
            ) : (
              <Dialog open={showCalendlyDialog} onOpenChange={setShowCalendlyDialog}>
                <DialogTrigger asChild>
                  <button
                    className="w-full p-3 rounded-full border bg-gradient-to-l to-[#1A1F1C] from-primaryColor hover:bg-primaryColor transition-colors duration-300 uppercase tracking-wider"
                  >
                    Connect
                  </button>
                </DialogTrigger>
                <DialogContent className="bg-[#121212] border-[#262626] text-white">
                  <DialogHeader>
                    <DialogTitle className="text-primaryColor text-xl">Connect Calendly</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-sm text-gray-400">Calendly Username</label>
                      <div className="flex">
                        <div className="bg-[#1A1A1A] border border-r-0 border-[#262626] rounded-l-lg px-3 py-2 text-gray-400 text-sm">
                          https://calendly.com/
                        </div>
                        <Input
                          type="text"
                          placeholder="your-username"
                          value={calendlyInput.replace('https://calendly.com/', '')}
                          onChange={(e) => {
                            const username = e.target.value;
                            setCalendlyInput(`https://calendly.com/${username}`);
                          }}
                          className="bg-[#1A1A1A] border-[#262626] text-white rounded-l-none"
                        />
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        Enter only your Calendly username (e.g., "your-username")
                      </p>
                    </div>
                    {error && (
                      <p className="text-red-400 text-sm">{error}</p>
                    )}
                    <div className="flex gap-3">
                      <Button
                        onClick={handleConnectCalendly}
                        disabled={isLoading || !calendlyInput.trim()}
                        className="bg-primaryColor text-primaryBlack hover:bg-primaryColor/90"
                      >
                        {isLoading ? "Connecting..." : "Connect"}
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => setShowCalendlyDialog(false)}
                        className="border-[#262626] text-gray-400 hover:bg-[#1A1A1A]"
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            )
          ) : (
            <button
              className={`w-full p-3 rounded-full border bg-gradient-to-l to-[#1A1F1C] from-primaryColor hover:bg-primaryColor transition-colors duration-300 uppercase tracking-wider ${
                integration.connected
                  ? "bg-gradient-to-t to-[#1A1F1C] from-primaryColor"
                  : ""
              }`}
            >
              {integration.connected ? "Connected" : "Connect"}
            </button>
          )}
          {/* )} */}
        </div>
      ))}
    </div>
  );
}
