import { AppProviders } from "@/components/providers/app-providers";
import {
  DEFAULT_SITE_ORIGIN,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_OG_IMAGE_ALT,
  SITE_OG_IMAGE_HEIGHT,
  SITE_OG_IMAGE_PATH,
  SITE_OG_IMAGE_WIDTH,
  SITE_TITLE
} from "@/lib/public-env";
import type { Metadata } from "next";
import { Lora } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

const headingFont = Lora({
  variable: "--font-heading",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const bodyFont = Lora({
  variable: "--font-body",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(DEFAULT_SITE_ORIGIN),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  icons: {
    icon: "/logo-icon.png",
    apple: "/logo-icon.png",
  },
  openGraph: {
    type: "website",
    locale: "vi_VN",
    url: DEFAULT_SITE_ORIGIN,
    siteName: SITE_NAME,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [
      {
        url: SITE_OG_IMAGE_PATH,
        alt: SITE_OG_IMAGE_ALT,
        type: "image/png",
        width: SITE_OG_IMAGE_WIDTH,
        height: SITE_OG_IMAGE_HEIGHT,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [
      {
        url: SITE_OG_IMAGE_PATH,
        alt: SITE_OG_IMAGE_ALT,
        width: SITE_OG_IMAGE_WIDTH,
        height: SITE_OG_IMAGE_HEIGHT,
      },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className={`${headingFont.variable} ${bodyFont.variable}`} suppressHydrationWarning>
      <body className="font-body antialiased bg-stone-50 text-stone-900 min-h-screen overflow-x-hidden">
        <AppProviders>{children}</AppProviders>
        <Toaster
          closeButton
          position="top-right"
          theme="light"
          richColors
          expand
          duration={3000}
        />
      </body>
    </html>
  );
}
