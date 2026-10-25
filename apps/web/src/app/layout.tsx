import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "../lib/auth-context";
import { ThemeProvider } from "../lib/theme-context";
import { Web3Provider } from "../lib/web3-context";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL("https://vericred.web.app"),
  title: {
    default: "VeriCred — Verified Credentials. Trusted Futures.",
    template: "%s | VeriCred",
  },
  description:
    "VeriCred is a decentralized academic credential platform engineered to eradicate diploma fraud. Powered by RFC 8785 deterministic canonicalization, Zero-PII cryptographic hashing, and Ethereum Sepolia smart contract anchoring.",
  applicationName: "VeriCred",
  authors: [{ name: "Abdulganiyyu Mustapha Muhammad", url: "https://github.com/itzsoftwaredevops-sys" }],
  creator: "Abdulganiyyu Mustapha Muhammad",
  publisher: "VeriCred Architecture Team",
  alternates: {
    canonical: "https://vericred.web.app",
  },
  keywords: [
    "VeriCred",
    "VeriCred app",
    "VeriCred web app",
    "vericred.web.app",
    "Academic Credentials",
    "Degree Verification",
    "Blockchain Verification Nigeria",
    "Decentralized Academic Credentials",
    "Zero-PII Verification",
    "RFC 8785 Canonicalization",
    "Ethereum Sepolia Smart Contracts",
    "FUD Degree Verification",
    "Federal University Dutse Verification",
    "Diploma Authenticity",
    "Cryptographic Degree Audit",
    "Abdulganiyyu Mustapha Muhammad",
  ],
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon.png", type: "image/png", sizes: "512x512" },
      { url: "/logo-icon.png", type: "image/png" },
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
      "Decentralized academic credential platform. Instant, zero-auth degree verification with RFC 8785 canonicalization and Ethereum blockchain anchoring.",
    images: [
      {
        url: "/logo-full.png",
        width: 1200,
        height: 630,
        alt: "VeriCred — Verified Credentials. Trusted Futures.",
      },
      {
        url: "/logo-icon.png",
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
      "Decentralized academic credential platform. Instant, zero-auth degree verification with RFC 8785 canonicalization and Ethereum blockchain anchoring.",
    images: ["/logo-full.png"],
  },
  verification: {
    google: "googlec4f8a539da09158f",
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
        "description": "Decentralized academic credential platform eradicating diploma fraud through blockchain anchoring.",
        "founder": {
          "@type": "Person",
          "name": "Abdulganiyyu Mustapha Muhammad"
        },
        "sameAs": [
          "https://github.com/itzsoftwaredevops-sys/VeriCred",
          "https://vericred.web.app"
        ]
      },
      {
        "@type": "WebSite",
        "@id": "https://vericred.web.app/#website",
        "url": "https://vericred.web.app",
        "name": "VeriCred",
        "description": "Decentralized academic credential issuance and zero-PII public verification anchored to Ethereum blockchain.",
        "publisher": {
          "@id": "https://vericred.web.app/#organization"
        },
        "potentialAction": {
          "@type": "SearchAction",
          "target": "https://vericred.web.app/verify/{search_term_string}",
          "query-input": "required name=search_term_string"
        }
      },
      {
        "@type": "SoftwareApplication",
        "@id": "https://vericred.web.app/#software",
        "name": "VeriCred Academic Verification Platform",
        "operatingSystem": "All Web Browsers",
        "applicationCategory": "EducationalApplication",
        "url": "https://vericred.web.app",
        "offers": {
          "@type": "Offer",
          "price": "0",
          "priceCurrency": "USD"
        },
        "featureList": [
          "Zero-PII On-Chain Commitment",
          "RFC 8785 Deterministic Canonicalization",
          "Ethereum Sepolia Smart Contract Anchoring",
          "Instant Public QR Verification",
          "Accredited Registrar Portal"
        ]
      }
    ]
  };

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" type="image/png" href="/favicon.png" sizes="512x512" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <meta name="google-site-verification" content="googlec4f8a539da09158f" />
        <meta name="google-site-verification" content="c4f8a539da09158f" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var saved = localStorage.getItem('vericred_theme');
                  var supportDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
                  if (saved === 'dark' || (!saved && supportDark)) {
                    document.documentElement.classList.add('dark');
                    document.documentElement.style.colorScheme = 'dark';
                  } else {
                    document.documentElement.classList.remove('dark');
                    document.documentElement.style.colorScheme = 'light';
                  }
                } catch (e) {}
              })();
            `,
          }}
        />
      </head>
      <body className={`${inter.className} bg-[#F8FAFC] dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100 min-h-screen antialiased selection:bg-blue-600 selection:text-white transition-colors duration-200`}>
        <ThemeProvider>
          <Web3Provider>
            <AuthProvider>
              <div className="min-h-screen flex flex-col">
                {children}
              </div>
            </AuthProvider>
          </Web3Provider>
        </ThemeProvider>
      </body>
    </html>
  );
}
