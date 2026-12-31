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
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
