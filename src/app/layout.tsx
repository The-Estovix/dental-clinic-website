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
  let clinicName = "Diligent Dental Studio";
  try {
    const { settings } = await getSiteData();
    logoUrl = settings.logoUrl;
    clinicName = settings.clinicName;
  } catch {
    // A failed read must not break every page's metadata.
  }
  return {
    title: {
      default: clinicName,
      template: `%s | ${clinicName}`,
    },
    description: "Gentle, specialist dental care. Counting smiles ahead.",
    // Only public routes explicitly opt in; admin and unknown routes stay out of search.
    robots: { index: false, follow: false },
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
