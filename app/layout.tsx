import "./globals.css";
import { Analytics } from "@vercel/analytics/next";

export const metadata = {
  title: "NaijaLink",
  description: "Find local services and job opportunities across Nigeria.",
  other: {
    "biznaire-verify": "BZN-60C2609B",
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
