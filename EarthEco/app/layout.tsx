import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AppProvider } from "@/lib/AppContext";
import Script from "next/script";



export const metadata: Metadata = {
  title: "ReCircuit — E-Waste Recycling",
  description: "Connect with certified recyclers nearby. Nothing toxic in landfill, nothing valuable wasted.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};


export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <AppProvider>
          {children}
        </AppProvider>
         <Script src="https://supportai-sand.vercel.app/chatBot.js"
  data-owner-id="usr_130679595279057414">
</Script>
      </body>
    </html>
  );
}