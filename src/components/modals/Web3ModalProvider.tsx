// src/components/Web3ModalProvider.tsx
"use client";

import { WagmiProvider } from "wagmi"; // ← Import ici, pas dans wagmi.ts
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createWeb3Modal } from "@web3modal/wagmi/react";
import { config } from "@/lib/wagmi";

const queryClient = new QueryClient();

// Crée le modal une seule fois
createWeb3Modal({
  wagmiConfig: config,
  projectId: "7d6f7c2c7f8d8e9f0a1b2c3d4e5f6g7h",
  enableAnalytics: false,
  themeMode: "light",
});

export default function Web3ModalProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    </WagmiProvider>
  );
}
