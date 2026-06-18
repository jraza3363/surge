import localFont from "next/font/local";

// Acid Grotesk Regular for headers
export const acidGroteskRegular = localFont({
  src: "../app/fonts/acidGrotex.woff",
  variable: "--font-acid-grotesk-regular",
  display: "swap",
});

// NimbusSanCondD-Reg for pre and subheaders
export const nimbusSanCondReg = localFont({
  src: "../app/fonts/nimbusSan.woff",
  variable: "--font-nimbus-san-cond-reg",
  display: "swap",
});

// OpenSauceSans for body text
export const openSauceSansBody = localFont({
  src: "../app/fonts/openSauceSans.woff",
  variable: "--font-open-sauce-sans-body",
  display: "swap",
});

// StyreneA Regular for buttons
export const styreneARegular = localFont({
  src: "../app/fonts/styrianWeb.woff",
  variable: "--font-styrene-a-regular",
  display: "swap",
});