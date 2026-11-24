import type { Metadata } from "next";
import "@fontsource/cinzel/400.css";
import "@fontsource/cinzel/700.css";
import "@fontsource/work-sans/400.css";
import "@fontsource/work-sans/500.css";
import "@fontsource/work-sans/700.css";
import "@fontsource/source-sans-3/400.css";
import "@fontsource/source-sans-3/600.css";
import "@fontsource/source-sans-3/700.css";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  metadataBase: new URL("https://lockedandstocked.com"),
  title: {
    default: "Locked and Stocked: Unlocking potential. Stocking the future.",
    template: "%s · Locked and Stocked",
  },
  description:
    "Free tutoring, mentorship and resources that turn students from underrepresented communities into tomorrow's leaders. Hartford, New York City and Boston.",
  openGraph: {
    title: "Locked and Stocked",
    description: "Unlocking potential. Stocking the future.",
    url: "https://lockedandstocked.com",
    siteName: "Locked and Stocked",
    type: "website",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">
        <Header />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
