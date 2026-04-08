import type { Metadata } from "next";
import "./globals.css";
import Sidebar from "@/components/Sidebar";

export const metadata: Metadata = {
  title: "Placement Reality Check — AI-Powered Student Placement Intelligence",
  description: "Get an honest, data-driven assessment of your placement readiness. AI-powered resume analysis, mock interviews, personalized roadmaps, and company readiness scores.",
  keywords: "placement, campus recruitment, resume analysis, ATS score, mock interview, career guidance, AI mentor",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <body>
        <div className="app-layout">
          <Sidebar />
          <main className="main-content">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
