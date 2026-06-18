import type { Metadata } from "next";
import "./globals.css";
import { ClerkProvider } from "@clerk/nextjs";
import { TooltipProvider } from "@radix-ui/react-tooltip";
import { Toaster } from "sonner";
import QueryProvider from "@/lib/providers";
import Progressbar from "@/lib/progressbar";
import {
  acidGroteskRegular,
  nimbusSanCondReg,
  openSauceSansBody,
  styreneARegular,
} from "@/lib/fonts"

export const metadata: Metadata = {
  title: "Surge",
  description: "Surge is the ultimate platform for solar professionals to connect, learn, and grow.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider>
      <html
        lang="en"
        className={`${acidGroteskRegular.variable} ${nimbusSanCondReg.variable} ${openSauceSansBody.variable} ${styreneARegular.variable}`}
      >
        <body>
          <Progressbar>
            <QueryProvider>
              <TooltipProvider delayDuration={300}>{children}</TooltipProvider>
              <Toaster position="top-right" richColors />
            </QueryProvider>
          </Progressbar>
        </body>
      </html>
    </ClerkProvider>
  );
}
