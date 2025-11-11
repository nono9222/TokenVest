import {
  Calendar,
  Lock,
  Users,
  Shield,
  CheckCircle,
  FileText,
} from "lucide-react";

export const mockSchedules = [
  {
    id: 1,
    name: "Équipe Fondateurs",
    beneficiaries: 4,
    totalTokens: "5,000,000",
    chain: "Ethereum",
    status: "active" as const,
    nextUnlock: "15 Déc 2025",
    progress: 35,
  },
  {
    id: 2,
    name: "Investisseurs Seed",
    beneficiaries: 12,
    totalTokens: "3,500,000",
    chain: "Polygon",
    status: "active" as const,
    nextUnlock: "20 Nov 2025",
    progress: 60,
  },
  {
    id: 3,
    name: "Advisors",
    beneficiaries: 8,
    totalTokens: "1,200,000",
    chain: "Arbitrum",
    status: "pending" as const,
    nextUnlock: "10 Jan 2026",
    progress: 0,
  },
];

export const stats = [
  {
    label: "Schedules Actifs",
    value: "3",
    icon: Calendar,
    change: "+2 ce mois",
    color: "blue",
  },
  {
    label: "Tokens Verrouillés",
    value: "9.7M",
    icon: Lock,
    change: "65% du total",
    color: "purple",
  },
  {
    label: "Bénéficiaires",
    value: "24",
    icon: Users,
    change: "+5 cette semaine",
    color: "green",
  },
  {
    label: "Preuves NFT",
    value: "156",
    icon: Shield,
    change: "100% on-chain",
    color: "orange",
  },
];

export const chains = [
  {
    name: "Ethereum",
    logo: "ETH",
    color: "bg-blue-500",
  },
  {
    name: "Polygon",
    logo: "POL",
    color: "bg-purple-500",
  },
  {
    name: "Arbitrum",
    logo: "ARB",
    color: "bg-cyan-500",
  },
  {
    name: "Solana",
    logo: "SOL",
    color: "bg-green-500",
  },
];

export const recentActivity = [
  {
    action: "Unlock automatique",
    detail: "250,000 tokens débloqués",
    time: "Il y a 2h",
    type: "success",
  },
  {
    action: "NFT Proof généré",
    detail: "Preuve #157 créée",
    time: "Il y a 5h",
    type: "info",
  },
  {
    action: "Nouveau bénéficiaire",
    detail: "Alice ajoutée au schedule",
    time: "Il y a 1j",
    type: "new",
  },
  {
    action: "Rapport téléchargé",
    detail: "Compliance Q4 2025",
    time: "Il y a 2j",
    type: "report",
  },
];
