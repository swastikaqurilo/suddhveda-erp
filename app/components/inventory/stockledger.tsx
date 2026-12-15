
"use client";

import { useMemo, useState } from "react";
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  Download,
  FileSpreadsheet,
  Search,
  SlidersHorizontal,
} from "lucide-react";

type TransactionType =
  | "Raw Material Inward"
  | "Production Consumption"
  | "Production Output"
  | "Warehouse Transfer"
  | "Marketplace Dispatch"
  | "Marketplace Receipt"
  | "Marketplace Sale"
  | "Order Fulfilment"
  | "Stock Correction";

type LedgerEntry = {
  id: number;
  date: string;
  reference: string;
  type: TransactionType;
  module: string;
  item: string;
  sku: string;
  batch: string;
  location: string;
  inward: number;
  outward: number;
  balance: number;
  unit: string;
  note: string;
};

const initialEntries: LedgerEntry[] = [
  {
    id: 1,
    date: "2026-12-15",
    reference: "PRD-2026-005",
    type: "Production Output",
    module: "Production",
    item: "Pure Honey 500g",
    sku: "SV-PH-500",
    batch: "PRD-2026-005",
    location: "Main Warehouse / A-01",
    inward: 500,
    outward: 0,
    balance: 990,
    unit: "Units",
    note: "New production batch completed",
  },
  {
    id: 2,
    date: "2026-12-15",
    reference: "DSP-2026-005",
    type: "Marketplace Dispatch",
    module: "Marketplace Dispatch",
    item: "Pure Honey 500g",
    sku: "SV-PH-500",
    batch: "PRD-2026-001",
    location: "Main Warehouse / A-01",
    inward: 0,
    outward: 100,
    balance: 390,
    unit: "Units",
    note: "Dispatch to Blinkit",
  },
  {
    id: 3,
    date: "2026-12-14",
    reference: "MKT-RCV-002",
    type: "Marketplace Receipt",
    module: "Marketplace Inventory",
    item: "Pure Honey 250g",
    sku: "SV-PH-250",
    batch: "PRD-2026-002",
    location: "Zepto / Noida Hub",
    inward: 240,
    outward: 0,
    balance: 392,
    unit: "Units",
    note: "Marketplace warehouse receipt",
  },
  {
    id: 4,
    date: "2026-12-14",
    reference: "MKT-SALE-001",
    type: "Marketplace Sale",
    module: "Marketplace Inventory",
    item: "Pure Honey 500g",
    sku: "SV-PH-500",
    batch: "PRD-2026-001",
    location: "Blinkit / Delhi NCR",
    inward: 0,
    outward: 115,
    balance: 190,
    unit: "Units",
    note: "Marketplace sales report",
  },
  {
    id: 5,
    date: "2026-12-14",
    reference: "PRD-2026-002",
    type: "Production Consumption",
    module: "Production",
    item: "Bulk Honey",
    sku: "RM-HONEY-BULK",
    batch: "RM-2026-014",
    location: "Raw Material Store",
    inward: 0,
    outward: 100,
    balance: 1180,
    unit: "Kg",
    note: "Honey used for jar filling",
  },
  {
    id: 6,
    date: "2026-12-13",
    reference: "GRN-2026-014",
    type: "Raw Material Inward",
    module: "Raw Materials",
    item: "Bulk Honey",
    sku: "RM-HONEY-BULK",
    batch: "RM-2026-014",
    location: "Raw Material Store",
    inward: 300,
    outward: 0,
    balance: 1280,
    unit: "Kg",
    note: "Supplier material receipt",
  },
  {
    id: 7,
    date: "2026-12-13",
    reference: "TRF-2026-003",
    type: "Warehouse Transfer",
    module: "Warehouse",
    item: "Forest Honey 500g",
    sku: "SV-FH-500",
    batch: "PRD-2026-003",
    location: "Main Warehouse B-01 → Secondary C-01",
    inward: 0,
    outward: 50,
    balance: 250,
    unit: "Units",
    note: "Transfer out from source rack",
  },
  {
    id: 8,
    date: "2026-12-12",
    reference: "DSP-2026-004",
    type: "Marketplace Dispatch",
    module: "Marketplace Dispatch",
    item: "Mustard Honey 1kg",
    sku: "SV-MH-1K",
    batch: "PRD-2026-004",
    location: "Main Warehouse / C-01",
    inward: 0,
    outward: 80,
    balance: 100,
    unit: "Units",
    note: "Dispatch to Amazon",
  },
  {
    id: 9,
    date: "2026-12-11",
    reference: "ORD-2026-018",
    type: "Order Fulfilment",
    module: "Orders",
    item: "Pure Honey 500g",
    sku: "SV-PH-500",
    batch: "PRD-2026-001",
    location: "Main Warehouse / A-01",
    inward: 0,
    outward: 20,
    balance: 490,
    unit: "Units",
    note: "Stock issued against customer order",
  },
  {
    id: 10,
    date: "2026-12-10",
    reference: "GRN-2026-012",
    type: "Raw Material Inward",
    module: "Raw Materials",
    item: "Glass Jar 500g",
    sku: "RM-JAR-500",
    batch: "RM-2026-012",
    location: "Packaging Store",
    inward: 1000,
    outward: 0,
    balance: 2450,
    unit: "Pcs",
    note: "Packaging material received",
  },
];

const transactionTypes: TransactionType[] = [
  "Raw Material Inward",
  "Production Consumption",
  "Production Output",
  "Warehouse Transfer",
  "Marketplace Dispatch",
  "Marketplace Receipt",
  "Marketplace Sale",
  "Order Fulfilment",
  "Stock Correction",
];

export default function StockLedgerPage() {
  const [entries] = useState(initialEntries);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [moduleFilter, setModuleFilter] = useState("All");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const filteredEntries = useMemo(() => {
    return entries.filter((entry) => {
      const query = search.toLowerCase();

      const matchesSearch =
        entry.reference.toLowerCase().includes(query) ||
        entry.item.toLowerCase().includes(query) ||
        entry.sku.toLowerCase().includes(query) ||
        entry.batch.toLowerCase().includes(query) ||
        entry.location.toLowerCase().includes(query);

      const matchesType =
        typeFilter === "All" || entry.type === typeFilter;

      const matchesModule =
        moduleFilter === "All" || entry.module === moduleFilter;

      const matchesFrom = !fromDate || entry.date >= fromDate;
      const matchesTo = !toDate || entry.date <= toDate;

      return (
        matchesSearch &&
        matchesType &&
        matchesModule &&
        matchesFrom &&
        matchesTo
      );
    });
  }, [entries, search, typeFilter, moduleFilter, fromDate, toDate]);

  const totalInward = filteredEntries.filter(
  (entry) => entry.inward > 0
).length;

const totalOutward = filteredEntries.filter(
  (entry) => entry.outward > 0
).length;

  const exportCSV = () => {
    const headers = [
      "Date",
      "Reference",
      "Transaction Type",
      "Module",
      "Item",
      "SKU",
      "Batch",
      "Location",
      "Inward",
      "Outward",
      "Balance",
      "Unit",
      "Note",
    ];

    const rows = filteredEntries.map((entry) => [
      entry.date,
      entry.reference,
      entry.type,
      entry.module,
      entry.item,
      entry.sku,
      entry.batch,
      entry.location,
      entry.inward,
      entry.outward,
      entry.balance,
      entry.unit,
      entry.note,
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row
          .map((value) => `"${String(value).replace(/"/g, '""')}"`)
          .join(",")
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "shuddhveda-stock-ledger.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const resetFilters = () => {
    setSearch("");
    setTypeFilter("All");
    setModuleFilter("All");
    setFromDate("");
    setToDate("");
  };

  return (
    <div className="space-y-6 text-[#172033]">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Stock Ledger</h1>
          <p className="mt-1 text-sm text-gray-500">
            Complete movement history of raw materials and finished goods.
          </p>
        </div>

        <button
          onClick={exportCSV}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#002244] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#00345f]"
        >
          <Download size={16} />
          Export CSV
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <SummaryCard
          title="Total Transactions"
          value={filteredEntries.length.toString()}
          description="Based on selected filters"
          icon={<FileSpreadsheet size={19} />}
        />
        <SummaryCard
          title="Total Stock Inward"
          value={totalInward.toLocaleString("en-IN")}
          description="Units / material quantity"
          icon={<ArrowDownToLine size={19} />}
        />
        <SummaryCard
          title="Total Stock Outward"
          value={totalOutward.toLocaleString("en-IN")}
          description="Units / material quantity"
          icon={<ArrowUpFromLine size={19} />}
        />
      </div>

      <section className="rounded-xl border border-gray-200 bg-white p-5">
        <div className="mb-4 flex items-center gap-2">
          <SlidersHorizontal size={17} className="text-gray-500" />
          <h2 className="font-semibold">Filter transactions</h2>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-5">
          <div className="relative xl:col-span-2">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search item, SKU, batch or reference..."
              className="ledger-input pl-9"
            />
          </div>

          <select
            value={typeFilter}
            onChange={(event) => setTypeFilter(event.target.value)}
            className="ledger-input"
          >
            <option value="All">All transaction types</option>
            {transactionTypes.map((type) => (
              <option key={type}>{type}</option>
            ))}
          </select>

          <select
            value={moduleFilter}
            onChange={(event) => setModuleFilter(event.target.value)}
            className="ledger-input"
          >
            <option value="All">All modules</option>
            <option>Raw Materials</option>
            <option>Production</option>
            <option>Warehouse</option>
            <option>Marketplace Dispatch</option>
            <option>Marketplace Inventory</option>
            <option>Orders</option>
          </select>

          <button
            onClick={resetFilters}
            className="rounded-lg border border-gray-200 px-3 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50"
          >
            Clear filters
          </button>
        </div>

        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="space-y-1">
            <span className="text-xs font-medium text-gray-500">From date</span>
            <input
              type="date"
              value={fromDate}
              onChange={(event) => setFromDate(event.target.value)}
              className="ledger-input"
            />
          </label>
          <label className="space-y-1">
            <span className="text-xs font-medium text-gray-500">To date</span>
            <input
              type="date"
              value={toDate}
              min={fromDate || undefined}
              onChange={(event) => setToDate(event.target.value)}
              className="ledger-input"
            />
          </label>
        </div>
      </section>

      <section className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="flex flex-col justify-between gap-2 border-b border-gray-100 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-semibold">Inventory transaction history</h2>
            <p className="mt-1 text-xs text-gray-500">
              Each row represents a stock movement recorded by a module.
            </p>
          </div>
          <span className="text-xs text-gray-500">
            {filteredEntries.length} transactions
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1250px] text-left text-sm">
            <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
              <tr>
                <th className="px-5 py-3 font-medium">Date / Reference</th>
                <th className="px-5 py-3 font-medium">Transaction</th>
                <th className="px-5 py-3 font-medium">Item / Batch</th>
                <th className="px-5 py-3 font-medium">Location</th>
                <th className="px-5 py-3 text-right font-medium">Inward</th>
                <th className="px-5 py-3 text-right font-medium">Outward</th>
                <th className="px-5 py-3 text-right font-medium">Balance</th>
                <th className="px-5 py-3 font-medium">Module</th>
                <th className="px-5 py-3 font-medium">Note</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {filteredEntries.map((entry) => (
                <tr key={entry.id} className="hover:bg-gray-50/70">
                  <td className="px-5 py-4">
                    <p className="whitespace-nowrap font-medium">
                      {new Date(entry.date + "T00:00:00").toLocaleDateString(
                        "en-IN",
                        { day: "2-digit", month: "short", year: "numeric" }
                      )}
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      {entry.reference}
                    </p>
                  </td>

                  <td className="px-5 py-4">
                    <TransactionBadge type={entry.type} />
                  </td>

                  <td className="px-5 py-4">
                    <p className="whitespace-nowrap font-medium">
                      {entry.item}
                    </p>
                    <p className="mt-1 whitespace-nowrap text-xs text-gray-500">
                      {entry.sku} · {entry.batch}
                    </p>
                  </td>

                  <td className="px-5 py-4 text-xs text-gray-600">
                    {entry.location}
                  </td>

                  <td className="px-5 py-4 text-right font-medium tabular-nums text-green-700">
                    {entry.inward > 0
                      ? `+${entry.inward.toLocaleString("en-IN")} ${entry.unit}`
                      : "—"}
                  </td>

                  <td className="px-5 py-4 text-right font-medium tabular-nums text-red-600">
                    {entry.outward > 0
                      ? `-${entry.outward.toLocaleString("en-IN")} ${entry.unit}`
                      : "—"}
                  </td>

                  <td className="px-5 py-4 text-right font-semibold tabular-nums">
                    {entry.balance.toLocaleString("en-IN")} {entry.unit}
                  </td>

                  <td className="px-5 py-4">
                    <span className="whitespace-nowrap rounded-md bg-gray-100 px-2 py-1 text-xs text-gray-600">
                      {entry.module}
                    </span>
                  </td>

                  <td className="max-w-[220px] px-5 py-4 text-xs text-gray-500">
                    {entry.note}
                  </td>
                </tr>
              ))}

              {filteredEntries.length === 0 && (
                <tr>
                  <td
                    colSpan={9}
                    className="px-5 py-14 text-center text-sm text-gray-500"
                  >
                    No transactions match your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col gap-1 border-t border-gray-100 px-5 py-3 text-xs text-gray-500 sm:flex-row sm:justify-between">
          <span>Showing {filteredEntries.length} transactions</span>
          <span>Sample ledger data · 10 records</span>
        </div>
      </section>

      <div className="rounded-xl border border-blue-100 bg-blue-50/60 p-4">
        <p className="text-sm font-medium text-[#002244]">
          About the stock ledger
        </p>
        <p className="mt-1 text-sm leading-6 text-gray-600">
          This is a read-only transaction history. Stock movements should
          originate from their respective modules, such as Raw Materials,
          Production, Warehouse, Marketplace Inventory and Orders. The ledger
          should not independently change stock quantities.
        </p>
      </div>

      <style jsx>{`
        .ledger-input {
          width: 100%;
          min-width: 0;
          border: 1px solid #e5e7eb;
          border-radius: 8px;
          padding: 10px 12px;
          font-size: 13px;
          outline: none;
          background: white;
        }
        .ledger-input:focus {
          border-color: #002244;
        }
      `}</style>
    </div>
  );
}

function SummaryCard({
  title,
  value,
  description,
  icon,
}: {
  title: string;
  value: string;
  description: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">{title}</p>
        <span className="rounded-lg bg-gray-100 p-2 text-gray-600">
          {icon}
        </span>
      </div>
      <p className="mt-3 text-2xl font-semibold tabular-nums">{value}</p>
      <p className="mt-1 text-xs text-gray-500">{description}</p>
    </div>
  );
}

function TransactionBadge({ type }: { type: TransactionType }) {
  const isInward = [
    "Raw Material Inward",
    "Production Output",
    "Marketplace Receipt",
  ].includes(type);

  const isOutward = [
    "Production Consumption",
    "Marketplace Dispatch",
    "Marketplace Sale",
    "Order Fulfilment",
  ].includes(type);

  const style = isInward
    ? "bg-green-50 text-green-700"
    : isOutward
      ? "bg-blue-50 text-blue-700"
      : "bg-amber-50 text-amber-700";

  return (
    <span className={`whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${style}`}>
      {type}
    </span>
  );
}
