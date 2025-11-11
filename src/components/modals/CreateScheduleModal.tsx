// src/components/modals/CreateScheduleModal.tsx
"use client";
import { useState } from "react";
import { X } from "lucide-react";
import { chains } from "@/data/mockSchedules";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (schedule: any) => void;
}

export default function CreateScheduleModal({
  isOpen,
  onClose,
  onCreate,
}: Props) {
  const [form, setForm] = useState({
    name: "",
    tokens: "",
    beneficiaries: "",
    chain: "Ethereum",
    cliff: "6",
    duration: "24",
  });

  const handleSubmit = () => {
    onCreate({
      name: form.name,
      tokens: form.tokens,
      beneficiaries: form.beneficiaries,
      chain: form.chain,
    });
    setForm({
      name: "",
      tokens: "",
      beneficiaries: "",
      chain: "Ethereum",
      cliff: "6",
      duration: "24",
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <>
      <div
        className="fixed inset-0 bg-black bg-opacity-60 z-40"
        onClick={onClose}
      />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
        <div className="bg-white rounded-2xl p-8 max-w-2xl w-full shadow-2xl my-8">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-2xl font-bold text-gray-900">
              Create New Schedule
            </h3>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg"
            >
              <X size={20} className="text-gray-600" />
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Name
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="Ex: Founders Team"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Total Tokens
                </label>
                <input
                  type="text"
                  value={form.tokens}
                  onChange={(e) => setForm({ ...form, tokens: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="1,000,000"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Beneficiaries
                </label>
                <input
                  type="number"
                  value={form.beneficiaries}
                  onChange={(e) =>
                    setForm({ ...form, beneficiaries: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="5"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Blockchain
              </label>
              <select
                value={form.chain}
                onChange={(e) => setForm({ ...form, chain: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                {chains.map((chain) => (
                  <option key={chain.name} value={chain.name}>
                    {chain.logo} {chain.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Cliff (months)
                </label>
                <input
                  type="number"
                  value={form.cliff}
                  onChange={(e) => setForm({ ...form, cliff: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Duration (months)
                </label>
                <input
                  type="number"
                  value={form.duration}
                  onChange={(e) =>
                    setForm({ ...form, duration: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          <div className="flex gap-4 mt-8">
            <button
              onClick={onClose}
              className="flex-1 px-6 py-3 border border-gray-300 rounded-xl font-medium text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-xl font-medium hover:shadow-lg"
            >
              Create
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
