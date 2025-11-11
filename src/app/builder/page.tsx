// src/app/builder/page.tsx
"use client";

import { useState } from "react";
import { Plus, Trash2, ExternalLink, Check, AlertCircle } from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  useAccount,
  useChainId,
  useSwitchChain,
  useWriteContract,
  useWaitForTransactionReceipt,
} from "wagmi";
import { useWeb3Modal } from "@web3modal/wagmi/react";
import { parseUnits } from "viem";

interface Milestone {
  id: string;
  name: string;
  percentage: number;
  date: string;
}

const FACTORY_ADDRESS =
  "0xab22662a8548b8cf05d8603835a9cf41d101e373" as `0x${string}`;
const TEST_TOKEN =
  "0x1c7D4B196Cb0C7B01d743Fbc6116a902379C7238" as `0x${string}`;

const VESTING_FACTORY_ABI = [
  {
    inputs: [
      { internalType: "string", name: "name", type: "string" },
      { internalType: "address", name: "token", type: "address" },
      { internalType: "address[]", name: "beneficiaries", type: "address[]" },
      { internalType: "uint256[]", name: "amounts", type: "uint256[]" },
      { internalType: "uint256[]", name: "timestamps", type: "uint256[]" },
      { internalType: "uint256[]", name: "percentages", type: "uint256[]" },
    ],
    name: "deployVesting",
    outputs: [{ internalType: "address", name: "", type: "address" }],
    stateMutability: "nonpayable",
    type: "function",
  },
] as const;

const chainMap: Record<string, { id: number; name: string; explorer: string }> =
  {
    Ethereum: {
      id: 11155111,
      name: "Sepolia",
      explorer: "https://sepolia.etherscan.io",
    },
    Polygon: {
      id: 80001,
      name: "Mumbai",
      explorer: "https://mumbai.polygonscan.com",
    },
    Arbitrum: {
      id: 421613,
      name: "Arbitrum Goerli",
      explorer: "https://goerli.arbiscan.io",
    },
  };

export default function VestingBuilder() {
  const [name, setName] = useState("Founders Team");
  const [totalTokens, setTotalTokens] = useState("5,000,000");
  const [chain, setChain] = useState<"Ethereum" | "Polygon" | "Arbitrum">(
    "Ethereum"
  );
  const [beneficiaryAddresses, setBeneficiaryAddresses] = useState<string[]>([
    "",
  ]);
  const [milestones, setMilestones] = useState<Milestone[]>([
    { id: "1", name: "Cliff (6 months)", percentage: 0, date: "2026-05-01" },
    { id: "2", name: "First Unlock", percentage: 25, date: "2026-06-01" },
    { id: "3", name: "Monthly Unlock", percentage: 75, date: "2027-06-01" },
  ]);

  const [error, setError] = useState<string | null>(null);
  const [isDeploying, setIsDeploying] = useState(false);

  const { address, isConnected } = useAccount();
  const chainId = useChainId();
  const { switchChain } = useSwitchChain();
  const { writeContract, data: hash } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });
  const { open } = useWeb3Modal();

  const target = chainMap[chain];
  const isCorrectChain = chainId === target.id;
  const isEthereum = chain === "Ethereum";

  const totalPct = milestones.reduce((s, m) => s + m.percentage, 0);
  const validBeneficiaries = beneficiaryAddresses.filter(
    (a) => a.trim() !== "" && a.startsWith("0x") && a.length === 42
  );

  const chartData = milestones
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .map((m, i, arr) => ({
      date: new Date(m.date).toLocaleDateString("en", {
        month: "short",
        year: "numeric",
      }),
      unlocked: arr.slice(0, i + 1).reduce((s, x) => s + x.percentage, 0),
      locked: 100 - arr.slice(0, i + 1).reduce((s, x) => s + x.percentage, 0),
    }));

  const addBeneficiary = () =>
    setBeneficiaryAddresses([...beneficiaryAddresses, ""]);
  const updateBeneficiary = (i: number, val: string) => {
    const updated = [...beneficiaryAddresses];
    updated[i] = val;
    setBeneficiaryAddresses(updated);
  };
  const removeBeneficiary = (i: number) =>
    setBeneficiaryAddresses(beneficiaryAddresses.filter((_, idx) => idx !== i));

  const addMilestone = () => {
    setMilestones([
      ...milestones,
      {
        id: Date.now().toString(),
        name: "New Milestone",
        percentage: 0,
        date: new Date().toISOString().split("T")[0],
      },
    ]);
  };

  const updateMilestone = (
    id: string,
    field: keyof Milestone,
    value: string | number
  ) => {
    setMilestones(
      milestones.map((m) => (m.id === id ? { ...m, [field]: value } : m))
    );
  };

  const deleteMilestone = (id: string) =>
    setMilestones(milestones.filter((m) => m.id !== id));

  const handleDeploy = async () => {
    setError(null);
    setIsDeploying(true);

    if (!isConnected) {
      open();
      setIsDeploying(false);
      return;
    }
    if (!isEthereum) {
      setError("Only Ethereum (Sepolia) is supported");
      setIsDeploying(false);
      return;
    }
    if (!isCorrectChain) {
      switchChain({ chainId: target.id });
      setIsDeploying(false);
      return;
    }
    if (validBeneficiaries.length === 0) {
      setError("Add at least 1 valid beneficiary");
      setIsDeploying(false);
      return;
    }
    if (totalPct !== 100) {
      setError("Total percentage must be 100%");
      setIsDeploying(false);
      return;
    }

    try {
      const total = parseFloat(totalTokens.replace(/,/g, "")) || 0;
      const amountPer = parseUnits(
        String(total / validBeneficiaries.length),
        6
      );
      const amounts = validBeneficiaries.map(() => amountPer);

      const timestamps = milestones.map((m) =>
        BigInt(Math.floor(new Date(m.date).getTime() / 1000))
      );
      const percentages = milestones.map((m) => BigInt(m.percentage * 100));

      writeContract({
        address: FACTORY_ADDRESS,
        abi: VESTING_FACTORY_ABI,
        functionName: "deployVesting",
        args: [
          name,
          TEST_TOKEN,
          validBeneficiaries as `0x${string}`[],
          amounts,
          timestamps,
          percentages,
        ],
        gas: 10_000_000n,
      });
    } catch (err: any) {
      setError(err.shortMessage || err.message || "Deploy failed");
    } finally {
      setIsDeploying(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Vesting Builder</h1>
          <p className="text-gray-600">
            Build, preview, and deploy your vesting schedule
          </p>
        </div>

        <div className="flex flex-col items-end gap-3">
          {!isConnected ? (
            <button
              onClick={() => open()}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold shadow-lg hover:shadow-xl transition"
            >
              Connect Wallet
            </button>
          ) : !isEthereum ? (
            <div className="px-6 py-3 rounded-xl bg-gray-200 text-gray-600 font-semibold">
              Coming soon on {chain}
            </div>
          ) : !isCorrectChain ? (
            <button
              onClick={() => switchChain({ chainId: target.id })}
              className="px-6 py-3 rounded-xl bg-orange-600 text-white font-semibold shadow-lg hover:shadow-xl transition"
            >
              Switch to {target.name}
            </button>
          ) : (
            <button
              onClick={handleDeploy}
              disabled={
                isDeploying ||
                isConfirming ||
                totalPct !== 100 ||
                validBeneficiaries.length === 0
              }
              className={`px-6 py-3 rounded-xl flex items-center gap-2 text-white font-semibold transition-all shadow-lg ${
                isDeploying || isConfirming
                  ? "bg-gray-500"
                  : isSuccess
                  ? "bg-green-600"
                  : totalPct !== 100 || validBeneficiaries.length === 0
                  ? "bg-red-500"
                  : "bg-gradient-to-r from-blue-600 to-purple-600 hover:shadow-xl"
              }`}
            >
              {isDeploying || isConfirming ? (
                "Deploying..."
              ) : isSuccess ? (
                <>
                  Deployed <Check size={18} />
                </>
              ) : (
                "Deploy on Sepolia"
              )}
            </button>
          )}

          {isSuccess && hash && (
            <a
              href={`${target.explorer}/tx/${hash}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-blue-600 hover:underline flex items-center gap-1"
            >
              View transaction <ExternalLink size={14} />
            </a>
          )}
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-3">
          <AlertCircle size={20} className="text-red-600" />
          <p className="text-sm text-red-800">{error}</p>
        </div>
      )}

      {/* MAIN GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* LEFT COLUMN */}
        <div className="space-y-6">
          {/* Schedule Details */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <h3 className="text-lg font-semibold mb-4">Schedule Details</h3>
            <div className="space-y-4">
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Name"
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
              />
              <input
                value={totalTokens}
                onChange={(e) =>
                  setTotalTokens(e.target.value.replace(/[^0-9,]/g, ""))
                }
                placeholder="Total Tokens"
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
              />
              <select
                value={chain}
                onChange={(e) => setChain(e.target.value as any)}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option>Ethereum</option>
                <option>Polygon</option>
                <option>Arbitrum</option>
              </select>
            </div>
          </div>

          {/* Beneficiaries */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">Beneficiaries</h3>
              <button
                onClick={addBeneficiary}
                className="text-blue-600 hover:text-blue-700 flex items-center gap-1 text-sm"
              >
                <Plus size={16} /> Add
              </button>
            </div>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {beneficiaryAddresses.map((addr, i) => (
                <div key={i} className="flex gap-2">
                  <input
                    value={addr}
                    onChange={(e) => updateBeneficiary(i, e.target.value)}
                    placeholder="0x..."
                    className="flex-1 px-3 py-2 border rounded-lg text-sm"
                  />
                  {beneficiaryAddresses.length > 1 && (
                    <button
                      onClick={() => removeBeneficiary(i)}
                      className="text-red-500 hover:text-red-700"
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              ))}
            </div>
            <p className="text-xs text-gray-500 mt-2">
              Valid: {validBeneficiaries.length}
            </p>
          </div>

          {/* Milestones */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">Milestones</h3>
              <button
                onClick={addMilestone}
                className="text-blue-600 hover:text-blue-700 flex items-center gap-1 text-sm"
              >
                <Plus size={16} /> Add
              </button>
            </div>
            <div className="space-y-3">
              {milestones.map((m) => (
                <div
                  key={m.id}
                  className="grid grid-cols-[115px_47px_130px_40px] gap-2 text-sm"
                >
                  <input
                    value={m.name}
                    onChange={(e) =>
                      updateMilestone(m.id, "name", e.target.value)
                    }
                    className="px-3 py-2 border rounded-md text-xs"
                  />
                  <input
                    type="number"
                    value={m.percentage}
                    onChange={(e) =>
                      updateMilestone(
                        m.id,
                        "percentage",
                        parseInt(e.target.value) || 0
                      )
                    }
                    className="px-2 py-2 border rounded-md text-xs text-center"
                    min="0"
                    max="100"
                  />
                  <input
                    type="date"
                    value={m.date}
                    onChange={(e) =>
                      updateMilestone(m.id, "date", e.target.value)
                    }
                    className="px-2 py-2 border rounded-md text-xs"
                  />
                  <button
                    onClick={() => deleteMilestone(m.id)}
                    className="text-red-500 hover:text-red-700"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
            <div className="mt-4 pt-4 border-t text-sm font-medium">
              Total:{" "}
              <span
                className={totalPct === 100 ? "text-green-600" : "text-red-600"}
              >
                {totalPct}%
              </span>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN */}
        {/* RIGHT COLUMN */}
        <div className="lg:col-span-2 flex flex-col h-full space-y-8">
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex-grow">
            <h3 className="text-lg font-semibold mb-4">
              Vesting Curve Preview
            </h3>
            <div className="h-96">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis domain={[0, 100]} />
                  <Tooltip formatter={(v: number) => `${v}%`} />
                  <Line
                    type="monotone"
                    dataKey="unlocked"
                    stroke="#8b5cf6"
                    strokeWidth={3}
                    dot={{ r: 5 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="locked"
                    stroke="#e5e7eb"
                    strokeWidth={2}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Summary */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 border-t-4">
            <h3 className="text-lg font-semibold mb-4">Summary</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-sm">
              <div>
                <p className="text-gray-500">Total Tokens</p>
                <p className="font-bold text-lg">{totalTokens}</p>
              </div>
              <div>
                <p className="text-gray-500">Beneficiaries</p>
                <p className="font-bold text-lg">{validBeneficiaries.length}</p>
              </div>
              <div>
                <p className="text-gray-500">Duration</p>
                <p className="font-bold text-lg">
                  {milestones.length > 1
                    ? `${Math.round(
                        (new Date(
                          milestones[milestones.length - 1].date
                        ).getTime() -
                          new Date(milestones[0].date).getTime()) /
                          (1000 * 60 * 60 * 24 * 30)
                      )} months`
                    : "N/A"}
                </p>
              </div>
              <div>
                <p className="text-gray-500">Total %</p>
                <p
                  className={`font-bold text-lg ${
                    totalPct === 100 ? "text-green-600" : "text-red-600"
                  }`}
                >
                  {totalPct}%
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
