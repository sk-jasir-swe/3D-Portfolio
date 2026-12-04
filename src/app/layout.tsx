import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Space_Grotesk, Syne } from "next/font/google";
import { SITE_URL } from "@/lib/seo";
import "./globals.css";

const syne = Syne({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-display",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
  display: "swap",
});

const DEFAULT_TITLE =
  "Sk Jasir — Full-Stack Developer Portfolio | Software & 3D Web Engineer";
const DEFAULT_DESCRIPTION =
  "Official portfolio of Sk Jasir (skjasirswe) — Full-Stack Developer & Software Engineer building production Next.js, TypeScript, MongoDB web applications and interactive Three.js / WebGL experiences.";

const DEFAULT_GOOGLE_VERIFICATION =
  "4_m88957FrqjOWUEO7pD0Kf0XeKZpLGdy7Ge9uVD7GM";

const googleVerification =
  (
    process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim().replace(
      /^google-site-verification=/i,
      ""
    ) || DEFAULT_GOOGLE_VERIFICATION
  ).trim() || undefined;
const bingVerification =
  process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION?.trim() || undefined;

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  colorScheme: "dark light",
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#050608" },
    { media: "(prefers-color-scheme: light)", color: "#eceae4" },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: DEFAULT_TITLE,
    template: "%s | Sk Jasir",
  },
  description: DEFAULT_DESCRIPTION,
  applicationName: "Sk Jasir Portfolio",
  authors: [{ name: "Sk Jasir", url: SITE_URL }],
  creator: "Sk Jasir",
  publisher: "Sk Jasir",
  category: "technology",
  referrer: "origin-when-cross-origin",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  keywords: [
    "Sk Jasir",
    "skjasirswe",
    "Sk Jasir portfolio",
    "Full-Stack Developer",
    "Software Engineer",
    "Next.js Developer",
    "React Developer",
    "TypeScript Engineer",
    "MongoDB Developer",
    "Three.js",
    "WebGL",
    "Interactive 3D Portfolio",
  ],
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: "Sk Jasir Portfolio",
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    creator: "@skjasir",
  },
  robots: {
    index: true,
    follow: true,
    nocache: false,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  ...(googleVerification || bingVerification
    ? {
        verification: {
          ...(googleVerification ? { google: googleVerification } : {}),
          ...(bingVerification
            ? { other: { "msvalidate.01": bingVerification } }
            : {}),
        },
      }
    : {}),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${syne.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable} scroll-smooth`}
    >
      <body className="bg-[#050608] text-[#F4F5F7] font-sans antialiased selection:bg-[#C8FF2E] selection:text-[#050608] overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}
