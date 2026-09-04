import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/providers/AuthProvider";

export const metadata: Metadata = {
  title: "CareVia — Healthcare Coordination Platform",
  description: "Unified healthcare coordination for Patients, Hospitals, HMOs, and Employers in Nigeria.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-surface font-sans text-on-surface">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
