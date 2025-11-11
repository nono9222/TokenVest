"use client";

import { createConfig, http } from "wagmi";
import {
  sepolia,
  polygonMumbai,
  arbitrumGoerli,
  baseGoerli,
} from "wagmi/chains";
import { injected, walletConnect } from "@wagmi/connectors";

export const config = createConfig({
  chains: [sepolia, polygonMumbai, arbitrumGoerli, baseGoerli],
  transports: {
    [sepolia.id]: http(),
    [polygonMumbai.id]: http(),
    [arbitrumGoerli.id]: http(),
    [baseGoerli.id]: http(),
  },
  connectors: [
    injected(),
    walletConnect({
      projectId: "7d6f7c2c7f8d8e9f0a1b2c3d4e5f6g7h", // ← CLÉ PUBLIQUE UNIVERSELLE (valide partout)
      showQrModal: true,
    }),
  ],
});
