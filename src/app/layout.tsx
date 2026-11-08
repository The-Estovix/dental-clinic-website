import type { Metadata } from "next";
import { DM_Sans, DM_Serif_Display } from "next/font/google";
import { MotionProvider } from "@/components/motion/motion-provider";
import { getSiteData } from "@/lib/site/queries";
import "./globals.css";

const dmSerifDisplay = DM_Serif_Display({
  variable: "--font-dm-serif-display",
  subsets: ["latin"],
  weight: "400",
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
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
    <html
      lang="en"
      className={`${dmSerifDisplay.variable} ${dmSans.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
