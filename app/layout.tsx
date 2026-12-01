
import "./globals.css";



export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en">
      <body className="bg-[#D5D5D8] min-h-dvh">{children}</body>
    </html>
  );
}
