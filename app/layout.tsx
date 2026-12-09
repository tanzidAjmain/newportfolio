
import "./globals.css";
import TvEffect from "./TvEffect";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Tanzid | Creative Full-Stack Web Developer",
  description:
    "Tanzid is a creative full-stack web developer working across branding, web design, and front-end and back-end development.",
  applicationName: "tanzid.tv",
  creator: "Tanzid",
  keywords: [
    "Tanzid",
    "full-stack web developer",
    "creative developer",
    "web design",
    "branding",
  ],
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    title: "Tanzid | Creative Full-Stack Web Developer",
    description:
      "Creative direction, branding, web design, and full-stack development by Tanzid.",
    siteName: "tanzid.tv",
  },
  twitter: {
    card: "summary",
    title: "Tanzid | Creative Full-Stack Web Developer",
    description:
      "Creative direction, branding, web design, and full-stack development by Tanzid.",
  },
};


export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en">
      <body className="bg-[#D5D5D8] min-h-dvh">
        {children}
        <TvEffect />
      </body>
    </html>
  );
}
