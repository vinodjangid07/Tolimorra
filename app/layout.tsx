import type { Metadata } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import NextTopLoader from "nextjs-toploader";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  weight: ["400"],
  style: ["normal", "italic"],
  subsets: ["latin"],
});

const SITE_URL = "https://tolimorra.vinodjangid.site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Tolimorra: Quiet hours, measured by presence",
    template: "%s | Tolimorra",
  },
  description:
    "Private, offline-first study timer with on-device desk presence detection and quiet focus circles. Video never leaves your browser.",
  applicationName: "Tolimorra",
  keywords: [
    "study timer",
    "focus tracker",
    "study circles",
    "on-device presence",
    "offline-first study app",
    "pomodoro alternative",
  ],
  authors: [{ name: "Vinod Jangid", url: "https://github.com/vinodjangid07" }],
  creator: "Vinod Jangid",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: "Tolimorra",
    title: "Tolimorra: Quiet hours, measured by presence",
    description:
      "Keep your camera on your desk, not in a call. Track honest study time privately in your browser and study quietly alongside friends.",
    images: [
      {
        url: "/og-image.webp",
        width: 1200,
        height: 630,
        alt: "Tolimorra: Quiet hours, measured by presence",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Tolimorra: Quiet hours, measured by presence",
    description:
      "Private, offline-first study timer with on-device desk presence and shared study circles.",
    images: ["/og-image.webp"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${instrumentSerif.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
        <NextTopLoader
          color="#5e8c7a"
          height={2}
          showSpinner={false}
          shadow="0 0 8px rgba(94, 140, 122, 0.55)"
        />
        {children}
      </body>
    </html>
  );
}
