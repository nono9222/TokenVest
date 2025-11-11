// src/components/modals/EditScheduleModal.tsx
import { X } from "lucide-react";
import { chains } from "@/data/mockSchedules";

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
  isOpen: boolean;
  schedule: Schedule | null;
  onClose: () => void;
  onSave: (updated: Schedule) => void;
}

export default function EditScheduleModal({
  isOpen,
  schedule,
  onClose,
  onSave,
}: Props) {
  if (!isOpen || !schedule) return null;

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    onSave({
      ...schedule,
      name: formData.get("name") as string,
      totalTokens: formData.get("tokens") as string,
      beneficiaries: parseInt(formData.get("beneficiaries") as string) || 0,
      chain: formData.get("chain") as string,
    });
    onClose();
  };

  return (
    <>
      <div
        className="fixed inset-0 bg-black bg-opacity-60 z-40"
        onClick={onClose}
      />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
        <div className="bg-white rounded-2xl p-8 max-w-2xl w-full shadow-2xl my-8">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-2xl font-bold text-gray-900">Edit Schedule</h3>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg"
            >
              <X size={20} className="text-gray-600" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Name
              </label>
              <input
                name="name"
                defaultValue={schedule.name}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Total Tokens
                </label>
                <input
                  name="tokens"
                  defaultValue={schedule.totalTokens}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Beneficiaries
                </label>
                <input
                  name="beneficiaries"
                  type="number"
                  defaultValue={schedule.beneficiaries}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
            </div>
            <div>
              <label className="block text-sm Generation text-gray-700 mb-2">
                Blockchain
              </label>
              <select
                name="chain"
                defaultValue={schedule.chain}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                {chains.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.logo} {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex gap-4 mt-8">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-6 py-3 border border-gray-300 rounded-xl font-medium text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-xl font-medium hover:shadow-lg"
              >
                Save
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
