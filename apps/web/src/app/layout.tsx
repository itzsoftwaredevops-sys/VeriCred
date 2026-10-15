import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "../lib/auth-context";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL("https://vericred.web.app"),
  title: {
    default: "VeriCred — Verified Credentials. Trusted Futures.",
    template: "%s | VeriCred",
  },
  description:
    "Decentralized academic credential platform. Tamper-evident issuance, RFC 8785 canonicalization, Zero-PII privacy, and Ethereum Sepolia blockchain anchoring.",
  applicationName: "VeriCred",
  authors: [{ name: "Abdulganiyyu Mustapha Muhammad" }],
  keywords: [
    "VeriCred",
    "Academic Credentials",
    "Degree Verification",
    "Blockchain Verification",
    "Zero-PII",
    "RFC 8785",
    "Ethereum Sepolia",
    "FUTA",
    "Smart Contracts",
    "Diploma Authenticity",
  ],
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon.png", type: "image/png", sizes: "512x512" },
      { url: "/logo-icon.jpg", type: "image/jpeg" },
    ],
    shortcut: "/favicon.ico",
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://vericred.web.app",
    siteName: "VeriCred",
    title: "VeriCred — Verified Credentials. Trusted Futures.",
    description:
      "Decentralized academic credential issuance and zero-PII verification anchored to the Ethereum blockchain.",
    images: [
      {
        url: "/logo-full.png",
        width: 1200,
        height: 630,
        alt: "VeriCred — Verified Credentials. Trusted Futures.",
      },
      {
        url: "/logo-icon.jpg",
        width: 512,
        height: 512,
        alt: "VeriCred 3D Hex Icon",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "VeriCred — Verified Credentials. Trusted Futures.",
    description:
      "Decentralized academic credential issuance and zero-PII verification anchored to the Ethereum blockchain.",
    images: ["/logo-full.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": "https://vericred.web.app/#organization",
        "name": "VeriCred",
        "url": "https://vericred.web.app",
        "logo": {
          "@type": "ImageObject",
          "url": "https://vericred.web.app/logo-full.png",
          "caption": "VeriCred Logo"
        },
        "sameAs": ["https://github.com/itzsoftwaredevops-sys/VeriCred"]
      },
      {
        "@type": "WebSite",
        "@id": "https://vericred.web.app/#website",
        "url": "https://vericred.web.app",
        "name": "VeriCred",
        "description": "Decentralized academic credential issuance and zero-PII public verification anchored to the blockchain.",
        "publisher": {
          "@id": "https://vericred.web.app/#organization"
        }
      }
    ]
  };

  return (
    <html lang="en" className="dark">
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" type="image/png" href="/favicon.png" sizes="512x512" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className={`${inter.className} bg-[#02040a] text-slate-100 cyber-bg-radial min-h-screen antialiased selection:bg-cyan-500/30 selection:text-cyan-200`}>
        <AuthProvider>
          <div className="min-h-screen flex flex-col">
            {children}
          </div>
        </AuthProvider>
      </body>
    </html>
  );
}
