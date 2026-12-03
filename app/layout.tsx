
import "./globals.css";
import TvEffect from "./TvEffect";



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
