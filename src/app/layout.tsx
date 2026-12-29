import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/lib/auth/AuthContext";
import { ToastProvider } from "@/components/feedback/Toast";
import { OfflineBanner } from "@/components/feedback/OfflineBanner";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: "NusaCare — Stronger Communities",
  description:
    "Super-app respons bencana nasional yang menghubungkan masyarakat, petugas penanganan, mitra organisasi, dan pengelola platform.",
  icons: {
    icon: "/docs/logo.png",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" className={`${plusJakarta.variable} ${plusJakarta.className} font-sans`}>
      <body className={`${plusJakarta.className} font-sans min-h-screen bg-nc-bg text-nc-navy antialiased selection:bg-nc-pink-500 selection:text-white`}>
        <AuthProvider>
          <ToastProvider>
            <OfflineBanner />
            {children}
          </ToastProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
