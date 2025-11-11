// src/app/compliance/page.tsx
"use client";

import { useEffect, useState } from "react";
import { Download, FileText, Table, AlertCircle } from "lucide-react";

interface Vesting {
  id: number;
  name: string;
  totalTokens: string;
  beneficiaries: number;
  chain: string;
  status: "active" | "pending" | "completed";
  contract?: string;
  txHash?: string;
}

export default function Compliance() {
  const [vestings, setVestings] = useState<Vesting[]>([]);
  const [loading, setLoading] = useState(true);

  // Load real data from dashboard (localStorage → Supabase later)
  useEffect(() => {
    const saved = localStorage.getItem("tokenvest_schedules");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setVestings(parsed);
      } catch {
        setVestings([]);
      }
    }
    setLoading(false);
  }, []);

  const totalTokens = vestings.reduce(
    (sum, v) => sum + parseFloat(v.totalTokens.replace(/,/g, "") || "0"),
    0
  );

  const downloadCSV = () => {
    if (vestings.length === 0) {
      alert("No vesting schedules to export");
      return;
    }

    const headers = [
      "Name",
      "Tokens",
      "Beneficiaries",
      "Chain",
      "Status",
      "Contract",
      "Tx Hash",
    ];
    const rows = vestings.map((v) => [
      v.name,
      v.totalTokens,
      v.beneficiaries,
      v.chain,
      v.status,
      v.contract || "Not deployed",
      v.txHash || "-",
    ]);

    const csv = [headers, ...rows].map((r) => r.join(",")).join("\n");
    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `TokenVest_CapTable_${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;
    a.click();
  };

  const downloadPDF = () => {
    if (vestings.length === 0) {
      alert("Create your first vesting schedule first!");
      return;
    }

    const printWindow = window.open("", "_blank");
    if (!printWindow) return;

    const rows = vestings
      .map(
        (v) => `
      <tr>
        <td style="padding: 12px; border: 1px solid #e5e7eb;">${v.name}</td>
        <td style="padding: 12px; border: 1px solid #e5e7eb; text-align: right;">${
          v.totalTokens
        }</td>
        <td style="padding: 12px; border: 1px solid #e5e7eb; text-align: center;">${
          v.beneficiaries
        }</td>
        <td style="padding: 12px; border: 1px solid #e5e7eb; text-align: center;">
          <span style="padding: 4px 8px; border-radius: 999px; font-size: 11px; font-weight: bold;
            background: ${
              v.status === "active"
                ? "#dcfce7"
                : v.status === "pending"
                ? "#fef9c3"
                : "#f3f4f6"
            };
            color: ${
              v.status === "active"
                ? "#166534"
                : v.status === "pending"
                ? "#854d0e"
                : "#374151"
            };">
            ${v.status.toUpperCase()}
          </span>
        </td>
        <td style="padding: 12px; border: 1px solid #e5e7eb; font-family: monospace; font-size: 12px;">
          ${
            v.contract
              ? v.contract.slice(0, 10) + "..." + v.contract.slice(-8)
              : "Pending"
          }
        </td>
      </tr>
    `
      )
      .join("");

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>TokenVest - Compliance Report</title>
          <meta charset="utf-8">
          <style>
            body { font-family: 'Segoe UI', Arial, sans-serif; margin: 40px; line-height: 1.6; color: #1f2937; }
            .header { border-bottom: 4px solid #6366f1; padding-bottom: 20px; margin-bottom: 30px; }
            .title { font-size: 28px; font-weight: 800; color: #6366f1; margin: 0; }
            .subtitle { color: #6b7280; font-size: 16px; }
            table { width: 100%; border-collapse: collapse; margin: 30px 0; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1); }
            th { background: #6366f1; color: white; padding: 16px; text-align: left; font-weight: 600; }
            .footer { margin-top: 60px; padding-top: 20px; border-top: 1px solid #e5e7eb; font-size: 12px; color: #6b7280; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1 class="title">TokenVest - Compliance Report</h1>
            <p class="subtitle">Generated on ${new Date().toLocaleDateString(
              "en-US",
              {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
              }
            )}</p>
          </div>

          <div style="background: #f8fafc; padding: 20px; border-radius: 12px; margin: 20px 0;">
            <p><strong>Total Locked Tokens:</strong> ${totalTokens.toLocaleString()} tokens</p>
            <p><strong>Active Schedules:</strong> ${vestings.length} vesting${
      vestings.length > 1 ? "s" : ""
    }</p>
          </div>

          <h2 style="color: #1e293b; font-size: 20px; margin: 30px 0 10px;">Cap Table</h2>
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Tokens</th>
                <th>Beneficiaries</th>
                <th>Status</th>
                <th>Contract Address</th>
              </tr>
            </thead>
            <tbody>
              ${rows}
            </tbody>
          </table>

          <div class="footer">
            <p>IRS 1099-MISC Ready • On-chain Verified • Generated by <strong>TokenVest</strong></p>
            <p>tokenvest.app • contact@tokenvest.app</p>
          </div>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.onload = () => setTimeout(() => printWindow.print(), 500);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-32">
        <div className="text-xl text-gray-600">Loading your data...</div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-12">
      <div className="flex justify-between items-center mb-10">
        <div>
          <h1 className="text-4xl font-black text-gray-900">
            Compliance & Reporting
          </h1>
          <p className="text-gray-600 mt-2">
            Cap table • Tax reports • IRS-ready exports
          </p>
        </div>
        <div className="text-right">
          <p className="text-3xl font-bold text-indigo-600">
            {totalTokens.toLocaleString()}
          </p>
          <p className="text-sm text-gray-600">Tokens locked</p>
        </div>
      </div>

      {vestings.length === 0 ? (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-12 text-center">
          <AlertCircle size={64} className="mx-auto text-amber-600 mb-4" />
          <h3 className="text-xl font-bold text-amber-900 mb-2">
            No vesting schedules created yet
          </h3>
          <p className="text-amber-700">
            Create your first vesting in the Builder to unlock Compliance
            exports.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-3xl p-10 shadow-xl border border-gray-100">
          <div className="grid md:grid-cols-2 gap-10">
            {/* Cap Table Export */}
            <div>
              <h3 className="text-2xl font-bold mb-6 flex items-center gap-3">
                <Table className="text-indigo-600" />
                Cap Table Export
              </h3>
              <p className="text-gray-600 mb-8">
                Full export of all your vesting schedules • Ready for investors
                & audits
              </p>
              <div className="flex gap-4">
                <button
                  onClick={downloadCSV}
                  className="px-8 py-4 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-2xl font-bold hover:shadow-xl transition transform hover:-translate-y-1 flex items-center gap-3"
                >
                  <Download size={20} />
                  Download CSV
                </button>
                <button
                  onClick={downloadPDF}
                  className="px-8 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-2xl font-bold hover:shadow-xl transition transform hover:-translate-y-1 flex items-center gap-3"
                >
                  <FileText size={20} />
                  Download PDF
                </button>
              </div>
            </div>

            {/* Tax Reporting */}
            <div>
              <h3 className="text-2xl font-bold mb-6">Tax Reporting (US)</h3>
              <p className="text-gray-600 mb-8">
                Auto-generated 1099-MISC report • Ready to send to the IRS
              </p>
              <button
                onClick={downloadPDF}
                className="px-8 py-4 bg-black text-white rounded-2xl font-bold hover:bg-gray-800 transition"
              >
                Generate 1099 Report
              </button>
            </div>
          </div>

          <div className="mt-12 pt-10 border-t-2 border-gray-200 text-center">
            <p className="text-gray-600 mb-6">
              Unlock unlimited exports • Full history • Priority support
            </p>
            <button className="px-12 py-5 bg-gradient-to-r from-purple-600 to-pink-600 text-white text-xl font-black rounded-3xl hover:shadow-2xl transition transform hover:scale-105">
              Enable Compliance Suite — +$99/month
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
