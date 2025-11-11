// src/app/layout.tsx
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Navbar from "@/components/layout/Navbar";
import "@/app/globals.css";
import Web3ModalProvider from "@/components/modals/Web3ModalProvider";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "TokenVest",
  description: "No-code management of multi-chain vesting with NFT proofs",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr">
      <body
        className={`${inter.className} bg-gradient-to-br from-gray-50 to-blue-50 min-h-screen`}
      >
        <Web3ModalProvider>
          <Navbar />
          <main className="max-w-7xl mx-auto px-6 py-4">{children}</main>
        </Web3ModalProvider>
      </body>
    </html>
  );
}
