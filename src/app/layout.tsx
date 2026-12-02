import type { Metadata } from "next";
import { Poppins, Arvo, Permanent_Marker, Kalam } from "next/font/google";
import "./globals.css";
import { themeScript } from "@/lib/theme";
import AlphaScrollBar from "@/frontend/shared/controls/AlphaScrollBar";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
  display: "swap",
});

const arvo = Arvo({
  variable: "--font-arvo",
  subsets: ["latin"],
  weight: ["400", "700"],
  display: "swap",
});

const permanentMarker = Permanent_Marker({
  variable: "--font-permanent-marker",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

const kalam = Kalam({
  variable: "--font-kalam",
  subsets: ["latin"],
  weight: ["300", "400", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://cordinity.com"),

  title: "Cordinity · Standing United for JUSTICE",

  description: "Cordinity is a student-led initiative uniting students from private engineering colleges across West Bengal against post-admission fee hikes. Built on coordination and unity, Cordinity brings students together for collective support, student welfare, and legal action through Students Educational and Welfare Association (SEWA).",

  keywords: [
    "Cordinity",
    "Post-Admission Fee Hike",
    "Private Engineering Colleges West Bengal",
    "West Bengal Engineering Students",
    "Student Unity West Bengal",
    "College Fee Hike",
    "Student Welfare",
    "Students Educational and Welfare Association",
    "SEWA",
    "Vakalatnama",
    "Legal Support for Students",
    "College Fee Increase After Admission",
  ],

  authors: { name: "Students Educational and Welfare Association (SEWA)" },

  creator: "@akaorynth",

  publisher: "Students Educational and Welfare Association (SEWA)",

  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '48x48' },
      { url: '/pwa-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icon.svg', type: 'image/svg+xml', sizes: 'any' },
    ],
    apple: '/apple-icon.png',
  },

  openGraph: {
    type: "website",
    siteName: "Cordinity",
    title: "Cordinity · Standing United for JUSTICE",
    description: "Student-led initiative uniting West Bengal private engineering college students against post-admission fee hikes through collective legal action by SEWA.",
    url: "https://cordinity.com",
    images: [
      {
        url: "/OpenGraph.png",
        width: 1200,
        height: 630,
        type: "image/png",
        alt: "Cordinity - Coordination and Unity",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "Cordinity · Standing United for JUSTICE",
    description: "Student-led initiative uniting West Bengal private engineering college students against post-admission fee hikes through collective legal action by SEWA.",
    images: ["/OpenGraph.png"],
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1
    }
  }
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${poppins.variable} ${arvo.variable} ${permanentMarker.variable} ${kalam.variable} h-full antialiased dark`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <link
          rel="preconnect"
          href="https://fonts.googleapis.com"
        />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200&display=swap"
        />
      </head>
      <body>
        {children}
        <AlphaScrollBar />
      </body>
    </html>
  );
}
