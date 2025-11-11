// src/app/dashboard/page.tsx
"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import CreateScheduleModal from "@/components/modals/CreateScheduleModal";
import EditScheduleModal from "@/components/modals/EditScheduleModal";
import ScheduleCard from "@/components/vesting/ScheduleCard";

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

interface Activity {
  id: number;
  message: string;
  type: "add" | "remove" | "update";
  timestamp: string;
}

export default function DashboardPage() {
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editSchedule, setEditSchedule] = useState<Schedule | null>(null);
  const [isEditOpen, setIsEditOpen] = useState(false);

  const addActivity = (message: string, type: Activity["type"]) => {
    setActivities((prev) => [
      {
        id: Date.now(),
        message,
        type,
        timestamp: new Date().toLocaleTimeString(),
      },
      ...prev,
    ]);
  };

  const handleCreate = (data: any) => {
    const newSchedule: Schedule = {
      id: Date.now(),
      name: data.name || "New Schedule",
      beneficiaries: parseInt(data.beneficiaries) || 0,
      totalTokens: data.tokens || "0",
      chain: data.chain || "Ethereum",
      status: "pending",
      nextUnlock: "To be defined",
      progress: 0,
    };
    setSchedules((prev) => [...prev, newSchedule]);
    setIsCreateOpen(false);

    // Activité création seulement
    addActivity(`Created vesting schedule ${newSchedule.name}`, "add");
  };

  const handleEdit = (schedule: Schedule) => {
    setEditSchedule(schedule);
    setIsEditOpen(true);
  };

  const handleSave = (updated: Schedule) => {
    const original = schedules.find((s) => s.id === updated.id);
    setSchedules((prev) =>
      prev.map((s) => (s.id === updated.id ? updated : s))
    );
    setIsEditOpen(false);
    setEditSchedule(null);

    if (!original) return;

    if (original.name !== updated.name) {
      addActivity(
        `Renamed vesting schedule ${original.name} → ${updated.name}`,
        "update"
      );
    }

    const diffBeneficiaries = updated.beneficiaries - original.beneficiaries;
    if (diffBeneficiaries > 0) {
      addActivity(
        `Added ${diffBeneficiaries} beneficiaries to ${updated.name}`,
        "add"
      );
    } else if (diffBeneficiaries < 0) {
      addActivity(
        `Removed ${-diffBeneficiaries} beneficiaries from ${updated.name}`,
        "remove"
      );
    }

    if (original.totalTokens !== updated.totalTokens) {
      addActivity(
        `Updated total tokens to ${updated.totalTokens} in ${updated.name}`,
        "update"
      );
    }

    if (original.chain !== updated.chain) {
      addActivity(
        `Changed chain to ${updated.chain} for ${updated.name}`,
        "update"
      );
    }
  };

  const handleDelete = (id: number) => {
    const deleted = schedules.find((s) => s.id === id);
    setSchedules((prev) => prev.filter((s) => s.id !== id));

    if (deleted)
      addActivity(`Deleted vesting schedule ${deleted.name}`, "remove");
  };

  const totalSchedules = schedules.length;
  const totalTokens = schedules.reduce(
    (sum, s) => sum + parseFloat(s.totalTokens.replace(/,/g, "")),
    0
  );
  const totalBeneficiaries = schedules.reduce(
    (sum, s) => sum + s.beneficiaries,
    0
  );
  const totalProofs = schedules.filter((s) => s.status !== "pending").length;

  const getActivityColor = (type: Activity["type"]) => {
    switch (type) {
      case "add":
        return "bg-green-50 border-green-200 text-green-800";
      case "remove":
        return "bg-red-50 border-red-200 text-red-800";
      case "update":
      default:
        return "bg-blue-50 border-blue-200 text-blue-800";
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Dashboard</h2>
          <p className="text-gray-600 mt-1">
            Overview of your vesting schedules
          </p>
        </div>
        <button
          onClick={() => setIsCreateOpen(true)}
          className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-xl flex items-center gap-2 hover:shadow-lg transition-all"
        >
          <Plus size={20} /> Create a Schedule
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-6">
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div className="text-3xl font-bold text-gray-900">
            {totalSchedules}
          </div>
          <div className="text-sm text-gray-600">Active Schedules</div>
          <div className="text-xs text-green-600">
            +{totalSchedules} this month
          </div>
        </div>
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div className="text-3xl font-bold text-gray-900">
            {totalTokens.toLocaleString()}
          </div>
          <div className="text-sm text-gray-600">Locked Tokens</div>
          <div className="text-xs text-green-600">100% of total</div>
        </div>
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div className="text-3xl font-bold text-gray-900">
            {totalBeneficiaries}
          </div>
          <div className="text-sm text-gray-600">Beneficiaries</div>
          <div className="text-xs text-green-600">
            +{totalBeneficiaries} this week
          </div>
        </div>
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div className="text-3xl font-bold text-gray-900">{totalProofs}</div>
          <div className="text-sm text-gray-600">NFT Proofs</div>
          <div className="text-xs text-green-600">100% on-chain</div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-3 gap-6">
        {/* Vesting Schedules */}
        <div className="col-span-2 bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-xl font-bold text-gray-900 mb-4">
            Vesting Schedules
          </h3>
          <div className="space-y-4">
            {schedules.length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                <p className="mb-4">No schedules created yet.</p>
                <button
                  onClick={() => setIsCreateOpen(true)}
                  className="text-blue-600 hover:underline"
                >
                  Create your first vesting
                </button>
              </div>
            ) : (
              schedules.map((schedule) => (
                <ScheduleCard
                  key={schedule.id}
                  schedule={schedule}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                />
              ))
            )}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 overflow-y-auto max-h-[600px]">
          <h3 className="text-xl font-bold text-gray-900 mb-4">Activity</h3>
          <div className="space-y-2">
            {activities.length === 0 ? (
              <p className="text-gray-500 text-center py-12">
                No activity yet.
              </p>
            ) : (
              activities.map((act) => (
                <div
                  key={act.id}
                  className={`p-3 rounded-xl border ${getActivityColor(
                    act.type
                  )} text-sm flex justify-between`}
                >
                  <span>{act.message}</span>
                  <span className="text-gray-500 text-xs">{act.timestamp}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Modals */}
      <CreateScheduleModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onCreate={handleCreate}
      />
      <EditScheduleModal
        isOpen={isEditOpen}
        schedule={editSchedule}
        onClose={() => {
          setIsEditOpen(false);
          setEditSchedule(null);
        }}
        onSave={handleSave}
      />
    </div>
  );
}
