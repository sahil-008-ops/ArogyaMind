import type { Metadata, Viewport } from "next";
import AppWrapper from "../components/AppWrapper";
import "../styles/globals.css";

export const metadata: Metadata = {
  title: "Paranoid Home — Your Calm Digital Sanctuary",
  description:
    "India's most advanced, gentle & futuristic AI mental-health companion. Personalised counselling chats + instant professional session reports.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Paranoid Home",
  },
  openGraph: {
    title: "Paranoid Home",
    description: "Your Calm Digital Sanctuary",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#060814",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Sans:ital,opsz,wght@0,9..40,200..700;1,9..40,300..500&family=JetBrains+Mono:wght@300;400&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-body antialiased bg-[#060814] text-white">
        <div className="cosmic-bg" />
        <AppWrapper>
          {children}
        </AppWrapper>
      </body>
    </html>
  );
}
