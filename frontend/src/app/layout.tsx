import type { Metadata } from "next";
import { JetBrains_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Z4-LAB — Train any robot. No PhD required.",
  description:
    "Upload your robot model, describe a task in plain English, and watch AI train it on GPU cloud. No coding. No PhD. No local hardware needed.",
  keywords: [
    "robot training",
    "reinforcement learning",
    "URDF",
    "Isaac Lab",
    "RunPod",
    "robotics simulation",
    "AI robotics",
  ],
  openGraph: {
    title: "Z4-LAB — Train any robot. No PhD required.",
    description:
      "Upload your robot model, describe a task in plain English, and watch AI train it on GPU cloud.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${jetbrainsMono.variable} dark h-full antialiased`}
    >
      <body className="min-h-full bg-[#060608] text-[#f0f0f8] flex flex-col">
        {children}
      </body>
    </html>
  );
}
