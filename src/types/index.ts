import { Calendar, Lock, Users, Shield } from "lucide-react";

export type Chain = "Ethereum" | "Polygon" | "Arbitrum" | "Solana";

export interface VestingSchedule {
  id: number;
  name: string;
  beneficiaries: number;
  totalTokens: string;
  chain: Chain;
  status: "active" | "pending";
  nextUnlock: string;
  progress: number;
}

export interface Stat {
  label: string;
  value: string;
  icon: any;
  change: string;
  color: string;
}
