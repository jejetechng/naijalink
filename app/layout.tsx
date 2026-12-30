import "./globals.css";
import { Analytics } from "@vercel/analytics/react";

export const metadata = {
  title: "NaijaLink",
  description: "Find local services and job opportunities across Nigeria.",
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
