import type { Metadata } from "next";
import { Bricolage_Grotesque, Geist, Noto_Nastaliq_Urdu } from "next/font/google";
import "./globals.css";

const display = Bricolage_Grotesque({ variable: "--font-display", subsets: ["latin"], weight: ["500", "700", "800"] });
const sans = Geist({ variable: "--font-sans", subsets: ["latin"] });
const urdu = Noto_Nastaliq_Urdu({ variable: "--font-urdu", subsets: ["arabic"], weight: ["500", "700"] });

export const metadata: Metadata = {
  title: "Reels Studio",
  description: "Turn a script into a finished vertical reel: voice, presenter, captions and music in one place.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${sans.variable} ${urdu.variable} antialiased`}
    >
      <body>{children}</body>
    </html>
  );
}
