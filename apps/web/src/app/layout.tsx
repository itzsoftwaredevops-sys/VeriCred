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
    default: "VeriCred — Decentralized Academic Credential Verification Platform",
    template: "%s | VeriCred",
  },
  description:
    "VeriCred is a decentralized academic credential platform engineered to eradicate diploma fraud globally. Powered by RFC 8785 deterministic canonicalization, Zero-PII student privacy, and Ethereum Sepolia smart contract anchoring.",
  applicationName: "VeriCred",
  authors: [{ name: "Abdulganiyyu Mustapha Muhammad", url: "https://github.com/itzsoftwaredevops-sys" }],
  creator: "Abdulganiyyu Mustapha Muhammad",
  publisher: "VeriCred Global Academic Infrastructure",
  category: "Educational Technology & Blockchain Security",
  classification: "Academic Credential Authentication & Fraud Prevention System",
  referrer: "origin-when-cross-origin",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  alternates: {
    canonical: "https://vericred.web.app",
    languages: {
      "en-US": "https://vericred.web.app",
      "en-GB": "https://vericred.web.app",
    },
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
    "Diploma Authenticity",
    "Cryptographic Degree Audit",
    "Online University Degree Verifier",
    "Tamper-proof Academic Transcripts",
    "W3C Verifiable Credentials v2.0",
    "JSON-LD Academic Schema",
    "UNESCO Higher Education Convention",
    "Section 84 Evidence Act 2023 Digital Admissibility",
    "Multi-Sig Senate Degree Issuance",
    "Abdulganiyyu Mustapha Muhammad",
    "University Degree Fraud Prevention",
    "Instant Background Check Education",
    "Academic Consortium Node",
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
    title: "VeriCred — Decentralized Academic Credential Verification Platform",
    description:
      "Decentralized academic credential platform. Instant zero-auth degree verification powered by RFC 8785 deterministic canonicalization, Zero-Knowledge student privacy, and Ethereum Sepolia smart contract anchoring.",
    images: [
      {
        url: "/logo-full.png",
        width: 1200,
        height: 630,
        alt: "VeriCred — Decentralized Academic Credential Verification Platform",
      },
      {
        url: "/logo-icon.png",
        width: 512,
        height: 512,
        alt: "VeriCred 3D Hex Cryptographic Shield Icon",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    site: "@VeriCredOrg",
    creator: "@itzsoftwaredev",
    title: "VeriCred — Decentralized Academic Credential Verification Platform",
    description:
      "Decentralized academic credential platform. Instant zero-auth degree verification powered by RFC 8785 canonicalization and Ethereum Sepolia smart contract anchoring.",
    images: ["/logo-full.png"],
  },
  verification: {
    google: "googlec4f8a539da09158f",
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
        "legalName": "VeriCred Global Academic Infrastructure",
        "url": "https://vericred.web.app",
        "logo": {
          "@type": "ImageObject",
          "url": "https://vericred.web.app/logo-full.png",
          "width": 1200,
          "height": 630,
          "caption": "VeriCred Logo"
        },
        "description": "Decentralized academic credential infrastructure engineered to eradicate diploma forgery globally through cryptographic canonicalization and blockchain anchoring.",
        "founder": {
          "@type": "Person",
          "name": "Abdulganiyyu Mustapha Muhammad",
          "jobTitle": "Lead Architect & Founder",
          "url": "https://github.com/itzsoftwaredevops-sys"
        },
        "knowsAbout": [
          "Academic Credential Verification",
          "Zero-PII Student Privacy",
          "RFC 8785 Canonicalization",
          "Ethereum Sepolia Smart Contracts",
          "W3C Verifiable Credentials v2.0",
          "Diploma Fraud Prevention"
        ],
        "contactPoint": {
          "@type": "ContactPoint",
          "contactType": "Consortium Technical Desk",
          "email": "security@vericred.org",
          "availableLanguage": ["English", "Hausa"]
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
        "description": "Decentralized academic credential issuance and zero-PII public verification anchored to Ethereum Sepolia blockchain.",
        "publisher": {
          "@id": "https://vericred.web.app/#organization"
        },
        "inLanguage": "en-US",
        "potentialAction": {
          "@type": "SearchAction",
          "target": {
            "@type": "EntryPoint",
            "urlTemplate": "https://vericred.web.app/verify/{search_term_string}"
          },
          "query-input": "required name=search_term_string"
        }
      },
      {
        "@type": "SoftwareApplication",
        "@id": "https://vericred.web.app/#software",
        "name": "VeriCred Academic Verification Platform",
        "operatingSystem": "All Web Browsers, iOS, Android, Linux, macOS, Windows",
        "applicationCategory": "EducationalApplication",
        "applicationSubCategory": "SecurityApplication",
        "url": "https://vericred.web.app",
        "author": {
          "@id": "https://vericred.web.app/#organization"
        },
        "offers": {
          "@type": "Offer",
          "price": "0",
          "priceCurrency": "USD",
          "availability": "https://schema.org/InStock",
          "description": "Free public degree verification for employers, embassies, and academic registrars worldwide."
        },
        "featureList": [
          "Zero-PII On-Chain Cryptographic Commitment",
          "RFC 8785 Deterministic Canonicalization Engine",
          "Ethereum Sepolia Smart Contract Immutability",
          "Sub-second Instant Public QR Verification",
          "Cryptographic SVG & PDF Diploma Export",
          "Multi-Sig Senate Ceremony Simulator",
          "Accredited Registrar Consortium Network"
        ]
      },
      {
        "@type": "FAQPage",
        "@id": "https://vericred.web.app/#faq",
        "mainEntity": [
          {
            "@type": "Question",
            "name": "How does VeriCred verify university degrees without exposing student personal information?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "VeriCred utilizes RFC 8785 deterministic JSON canonicalization paired with SHA-256 cryptographic hashing. Only mathematical digest proofs (fingerprints) are anchored on-chain. Zero personally identifiable information (PII) such as student names, dates of birth, or grades ever touches the public blockchain."
            }
          },
          {
            "@type": "Question",
            "name": "What blockchain ledger does VeriCred anchor credential hashes to?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "VeriCred anchors cryptographic diploma commitments directly to the Ethereum Sepolia network via gasless EIP-712 meta-transactions and audited smart contracts."
            }
          },
          {
            "@type": "Question",
            "name": "Is VeriCred legally admissible for official qualification verification?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Yes. VeriCred complies with Section 84 of the Evidence Act 2023 for digital admissibility, adheres to the UNESCO Global Convention on the Recognition of Higher Education Qualifications, and generates W3C Verifiable Credentials v2.0 JSON-LD schemas."
            }
          },
          {
            "@type": "Question",
            "name": "How fast is a degree verification on VeriCred?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Public verification is instantaneous (under 800 milliseconds) with zero authentication or login required for employers, background check agencies, and embassies worldwide."
            }
          }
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
