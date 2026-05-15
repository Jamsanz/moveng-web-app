import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Providers } from "@/components/providers";
import "./globals.css";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "MoveNG — Travel Smarter Across Nigeria",
    template: "%s | MoveNG",
  },
  description:
    "Compare prices across transport agencies, book seats in seconds, and get instant QR tickets. Send parcels interstate with live tracking. Your Bus Buddy for road travel in Nigeria.",
  keywords: [
    "MoveNG",
    "Nigeria bus booking",
    "interstate travel Nigeria",
    "QR ticket",
    "road travel",
    "bus travel Nigeria",
    "parcel delivery Nigeria",
    "Lagos to Abuja",
    "transport booking",
    "BusPadi Miles",
  ],
  authors: [{ name: "MoveNG" }],
  creator: "MoveNG",
  openGraph: {
    type: "website",
    locale: "en_NG",
    url: "https://moveng.ng",
    title: "MoveNG — Travel Smarter Across Nigeria",
    description:
      "Compare prices, book seats, get QR tickets. The future of road travel in Nigeria.",
    siteName: "MoveNG",
    images: [
      {
        url: "/logo-1024.png",
        width: 1024,
        height: 1024,
        alt: "MoveNG — Your Bus Buddy",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "MoveNG — Travel Smarter Across Nigeria",
    description:
      "Compare prices, book seats, get QR tickets. The future of road travel in Nigeria.",
    images: ["/logo-1024.png"],
  },
  icons: {
    icon: "/logo.png",
    apple: "/logo-1024.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                const saved = localStorage.getItem('moveng-theme');
                if (saved === 'dark' || (!saved && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
                  document.documentElement.classList.add('dark');
                }
              } catch {}
            `,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col font-sans">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
