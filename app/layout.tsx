import "./globals.css";
import "./info-pages.css";
import { Analytics } from "@vercel/analytics/next";

export const metadata = {
  metadataBase: new URL("https://naijalink-dun.vercel.app"),
  title: "NaijaLink | Nigerian Businesses, Services & Jobs",
  description:
    "Discover Nigerian businesses, local service providers and job opportunities on NaijaLink. Search by category and location, or publish a listing.",
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: [{ url: "/naijalink-mark.svg", type: "image/svg+xml" }],
    shortcut: "/naijalink-mark.svg",
    apple: "/naijalink-mark.svg",
  },
  openGraph: {
    type: "website",
    url: "https://naijalink-dun.vercel.app",
    siteName: "NaijaLink",
    title: "NaijaLink | Nigerian Businesses, Services & Jobs",
    description:
      "Discover Nigerian businesses, local service providers and job opportunities on NaijaLink. Search by category and location, or publish a listing.",
    locale: "en_NG",
  },
  other: {
    "biznaire-verify": "BZN-3B929BF1",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://images.unsplash.com" />
        <link rel="preload" as="image" href="https://images.unsplash.com/photo-1739298061679-eaca0f50c554?auto=format&fit=crop&w=720&q=60&fm=webp" />
      </head>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
