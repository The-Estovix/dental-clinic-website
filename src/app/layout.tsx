import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { MotionProvider } from "@/components/motion/motion-provider";
import { getSiteData } from "@/lib/site/queries";
import "./globals.css";

const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
  display: "swap",
});

// The tab icon is the logo uploaded in dashboard Settings. Without one, the tab shows the browser default.
export async function generateMetadata(): Promise<Metadata> {
  let logoUrl: string | null = null;
  try {
    logoUrl = (await getSiteData()).settings.logoUrl;
  } catch {
    // A failed read must not break every page's metadata.
  }
  return {
    title: {
      default: "Diligent Dental Studio",
      template: "%s | Diligent Dental Studio",
    },
    description: "Gentle, specialist dental care. Counting smiles ahead.",
    ...(logoUrl && { icons: { icon: logoUrl, apple: logoUrl } }),
  };
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geist.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
