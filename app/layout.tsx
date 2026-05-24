import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Drone Survey Management System | FlytBase",
  description: "Enterprise-grade drone survey management platform for mission planning, fleet coordination, and real-time monitoring",
  keywords: "drone, survey, management, fleet, mission planning, autonomous drones, FlytBase",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
