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
  metadataBase: new URL("https://www.lockedandstocked.com"),
  title: {
    default: "Locked and Stocked: Unlocking potential. Stocking the future.",
    template: "%s · Locked and Stocked",
  },
  description:
    "Free tutoring, mentorship and resources that turn students from underrepresented communities into tomorrow's leaders. Hartford, New York City and Boston.",
  openGraph: {
    title: "Locked and Stocked",
    description: "Unlocking potential. Stocking the future.",
    url: "https://www.lockedandstocked.com",
    siteName: "Locked and Stocked",
    type: "website",
  },
};

// Tells Google who we are (name, logo, social profiles) so search results show our logo and details.
const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "NGO",
  name: "Locked and Stocked",
  alternateName: "Locked and Stocked: Empowering Scholars",
  url: "https://www.lockedandstocked.com",
  logo: "https://www.lockedandstocked.com/images/logo-square.png",
  image: "https://www.lockedandstocked.com/images/logo-hero.png",
  description:
    "Locked and Stocked is a nonprofit providing free tutoring, mentorship and boarding school support to students from underrepresented communities in Hartford, New York City and Boston.",
  email: "lockednstockedinquiries@gmail.com",
  founder: { "@type": "Person", name: "Marcus V. McGregor Jr." },
  areaServed: ["Hartford, CT", "New York, NY", "Boston, MA"],
  sameAs: ["https://www.instagram.com/lockedandstocked/"],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
        <Header />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
