"use client";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { Lock, Bell } from "lucide-react";

export default function Navbar() {
  const pathname = usePathname();

  const isActive = (path: string) => pathname === path;

  return (
    <nav className="sticky top-0 z-30 bg-white border-b border-gray-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center">
              <Lock size={24} className="text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                TokenVest
              </h1>
              <p className="text-xs text-gray-600">
                The Stripe of blockchain vesting
              </p>
            </div>
          </Link>

          {/* Menu */}
          <div className="flex items-center gap-6">
            <Link
              href="/dashboard"
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                isActive("/dashboard")
                  ? "bg-blue-100 text-blue-700"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              Dashboard
            </Link>
            <Link
              href="/builder"
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                isActive("/builder")
                  ? "bg-blue-100 text-blue-700"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              Builder
            </Link>
            <Link
              href="/proofs"
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                isActive("/proofs")
                  ? "bg-blue-100 text-blue-700"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              NFT Proofs
            </Link>
            <Link
              href="/compliance"
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                isActive("/compliance")
                  ? "bg-blue-100 text-blue-700"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              Compliance
            </Link>

            {/* Icônes droite */}
            <div className="flex items-center gap-3 pl-6 border-l border-gray-200">
              <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                <Bell size={20} className="text-gray-600" />
              </button>
              <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                A
              </div>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
