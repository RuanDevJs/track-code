import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { PrimeReactProvider } from "primereact/api"

import "./globals.css";
import QueryClientProvider from "./QueryClientProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Trackcode | Registro e Rastreamento de Vendas com QR Code",
  description: "Registre e acompanhe suas vendas de forma inteligente com o Trackcode. Gere QRCodes exclusivos para cada produto e mantenha o controle completo das transações.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <QueryClientProvider>
          <PrimeReactProvider>
            {children}
          </PrimeReactProvider>
        </QueryClientProvider>
      </body>
    </html>
  );
}
