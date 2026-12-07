import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Header from "@/components/public/header";
import Footer from "@/components/public/footer";
import { AuthProvider } from "@/components/auth/auth-provider";
import { Toaster } from "react-hot-toast";
import AuthModal from "@/components/auth/auth-modal";
import "./globals.css";

// Typographie unique et simple : Inter pour l'ensemble du site.
// La seule exception est le wordmark « AfriMakers » (Lazy Arie), voir components/public/brand-logo.tsx
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "AfriMakers — Découvrez les projets africains",
    template: "%s | AfriMakers",
  },
  description:
    "Découvrez les projets numériques africains, explorez les innovations et connectez-vous aux créateurs du continent.",
  applicationName: "AfriMakers",
  icons: {
    // app/favicon.ico est généré depuis le masque : il est injecté
    // automatiquement par Next.js à la racine du site.
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className={inter.variable}>
      <body>
        <AuthProvider>
          <Header />
          {children}
          <Footer />
          <AuthModal />
          <Toaster position="top-right" />
        </AuthProvider>
      </body>
    </html>
  );
}
