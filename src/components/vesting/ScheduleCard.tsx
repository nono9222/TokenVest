// src/components/vesting/ScheduleCard.tsx
"use client";

import { Edit2, ExternalLink, Trash2 } from "lucide-react";

interface Schedule {
  id: number;
  name: string;
  beneficiaries: number;
  totalTokens: string;
  chain: string;
  status: "active" | "pending" | "completed";
  nextUnlock: string;
  progress: number;
}

interface Props {
  schedule: Schedule;
  onEdit: (schedule: Schedule) => void;
  onDelete?: (id: number) => void; // <-- callback pour supprimer
}

// Retourne l'URL correspondante pour chaque blockchain
const getChainUrl = (chain: string) => {
  switch (chain.toLowerCase()) {
    case "ethereum":
      return "https://etherscan.io/";
    case "polygon":
      return "https://polygonscan.com/";
    case "bsc":
      return "https://bscscan.com/";
    default:
      return "#";
  }
};

export default function ScheduleCard({ schedule, onEdit, onDelete }: Props) {
  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-blue-500 rounded-lg flex items-center justify-center text-white font-bold">
            {schedule.name.charAt(0)}
          </div>
          <div>
            <h4 className="font-bold text-gray-900">{schedule.name}</h4>
            <p className="text-sm text-gray-600">
              {schedule.beneficiaries} beneficiaries • {schedule.totalTokens}{" "}
              tokens
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`px-3 py-1 rounded-full text-xs font-medium ${
              schedule.status === "active"
                ? "bg-green-100 text-green-700"
                : schedule.status === "pending"
                ? "bg-yellow-100 text-yellow-700"
                : "bg-gray-100 text-gray-700"
            }`}
          >
            {schedule.status.charAt(0).toUpperCase() + schedule.status.slice(1)}
          </span>

          {/* Edit button */}
          <button
            onClick={() => onEdit(schedule)}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            title="Edit"
          >
            <Edit2 size={16} className="text-gray-600" />
          </button>

          {/* Delete button */}
          {onDelete && (
            <button
              onClick={() => onDelete(schedule.id)}
              className="p-2 hover:bg-red-100 rounded-lg transition-colors"
              title="Delete"
            >
              <Trash2 size={16} className="text-red-500" />
            </button>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="space-y-3">
        {/* Progress */}
        <div>
          <div className="flex justify-between text-sm mb-1">
            <span className="text-gray-600">Progress</span>
            <span className="font-medium text-gray-900">
              {schedule.progress}%
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-gradient-to-r from-blue-600 to-purple-600 h-2 rounded-full transition-all"
              style={{ width: `${schedule.progress}%` }}
            />
          </div>
        </div>

        {/* Next unlock + chain */}
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-600">
            Next unlock: {schedule.nextUnlock}
          </span>
          <div className="flex items-center gap-1 text-gray-700 font-medium">
            <ExternalLink size={14} />
            <a
              href={getChainUrl(schedule.chain)}
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-blue-600"
            >
              {schedule.chain}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
