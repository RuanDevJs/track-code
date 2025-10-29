import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import { PrimeReactProvider } from "primereact/api"

import "./globals.css";
import QueryClientProvider from "./QueryClientProvider";

const fontPoppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"]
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
      <body className={`${fontPoppins.className} antialiased`}>
        <QueryClientProvider>
          <PrimeReactProvider>
            {children}
          </PrimeReactProvider>
        </QueryClientProvider>
      </body>
    </html>
  );
}
