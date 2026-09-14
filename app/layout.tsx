import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
const valley = localFont({
  src: "../public/fonts/valley-sans-latin-wght-normal.woff2",
  variable: "--font-valley",
  display: "swap",
});
export const metadata: Metadata = {
  metadataBase: new URL("https://ping.jsmalls.net"),
  title: "Ping: Make hello last",
  description:
    "A little QR code. A new connection. Your personal introduction, ready to send.",
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={valley.variable}>{children}</body>
    </html>
  );
}
