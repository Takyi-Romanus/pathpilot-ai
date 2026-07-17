import type { Metadata } from "next";
import "./styles.css";

export const metadata: Metadata = {
  title: "PathPilot AI",
  description: "AI-powered academic and career navigation for incoming students."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
