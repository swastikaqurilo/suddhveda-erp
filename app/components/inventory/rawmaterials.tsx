
"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowDownToLine,
  Boxes,
  Plus,
  Search,
  X,
  Package,
  CalendarDays,
} from "lucide-react";

type Material = {
  id: number;
  name: string;
  sku: string;
  category: string;
  quantity: number;
  unit: string;
  minimum: number;
  supplier: string;
  lastReceived: string;
};

const initialMaterials: Material[] = [
  {
    id: 1,
    name: "Bulk Honey",
    sku: "RM-HNY-001",
    category: "Raw Material",
    quantity: 1280,
    unit: "kg",
    minimum: 300,
    supplier: "ShuddhVeda Honey Supply",
    lastReceived: "14 Dec 2026",
  },
  {
    id: 2,
    name: "Glass Jar - 500g",
    sku: "PK-JAR-500",
    category: "Packaging",
    quantity: 2450,
    unit: "pcs",
    minimum: 1000,
    supplier: "Prime Glass Packaging",
    lastReceived: "12 Dec 2026",
  },
  {
    id: 3,
    name: "Jar Lids",
    sku: "PK-LID-001",
    category: "Packaging",
    quantity: 860,
    unit: "pcs",
    minimum: 1000,
    supplier: "Prime Glass Packaging",
    lastReceived: "10 Dec 2026",
  },
  {
    id: 4,
    name: "Product Labels - 500g",
    sku: "PK-LBL-500",
    category: "Packaging",
    quantity: 1120,
    unit: "pcs",
    minimum: 1500,
    supplier: "PrintWorks",
    lastReceived: "08 Dec 2026",
  },
  {
    id: 5,
    name: "Shipping Cartons",
    sku: "PK-BOX-012",
    category: "Packaging",
    quantity: 540,
    unit: "pcs",
    minimum: 200,
    supplier: "SafePack Industries",
    lastReceived: "06 Dec 2026",
  },
];

const emptyForm = {
  name: "",
  sku: "",
  category: "Packaging",
  quantity: "",
  unit: "pcs",
  minimum: "",
  supplier: "",
  date: new Date().toISOString().slice(0, 10),
};

export default function RawMaterialsPage() {
  const [materials, setMaterials] = useState(initialMaterials);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [showReceiptForm, setShowReceiptForm] = useState(false);
  const [form, setForm] = useState(emptyForm);

  const filteredMaterials = useMemo(() => {
    return materials.filter((item) => {
      const matchesSearch =
        item.name.toLowerCase().includes(search.toLowerCase()) ||
        item.sku.toLowerCase().includes(search.toLowerCase());

      const matchesCategory =
        category === "All" || item.category === category;

      return matchesSearch && matchesCategory;
    });
  }, [materials, search, category]);

  const lowStockCount = materials.filter(
    (item) => item.quantity <= item.minimum
  ).length;

  const totalHoney = materials
    .filter((item) => item.unit === "kg")
    .reduce((sum, item) => sum + item.quantity, 0);

  const totalPackagingItems = materials
    .filter((item) => item.category === "Packaging")
    .length;

  function handleReceiptSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const quantity = Number(form.quantity);
    const minimum = Number(form.minimum);

    if (!form.name.trim() || !form.sku.trim() || quantity <= 0 || minimum < 0) {
      return;
    }

    const existing = materials.find(
      (item) => item.sku.toLowerCase() === form.sku.trim().toLowerCase()
    );

    if (existing) {
      setMaterials((current) =>
        current.map((item) =>
          item.id === existing.id
            ? {
                ...item,
                quantity: item.quantity + quantity,
                minimum,
                supplier: form.supplier || item.supplier,
                lastReceived: new Date(form.date).toLocaleDateString("en-IN", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                }),
              }
            : item
        )
      );
    } else {
      setMaterials((current) => [
        {
          id: Date.now(),
          name: form.name.trim(),
          sku: form.sku.trim(),
          category: form.category,
          quantity,
          unit: form.unit,
          minimum,
          supplier: form.supplier || "Not specified",
          lastReceived: new Date(form.date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          }),
        },
        ...current,
      ]);
    }

    setForm(emptyForm);
    setShowReceiptForm(false);
  }

  return (
    <div className="space-y-6">
      {/* Heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-amber-700">
            Inventory management / Materials
          </p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">
            Raw Materials
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage bulk honey, packaging materials and incoming stock.
          </p>
        </div>

        <button
          onClick={() => setShowReceiptForm(true)}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#D97706] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#B45309]"
        >
          <Plus size={17} />
          Add Material Receipt
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          label="Total Material Types"
          value={String(materials.length)}
          note="Tracked materials"
          icon={<Boxes size={20} />}
        />
        <SummaryCard
          label="Bulk Honey Available"
          value={`${totalHoney.toLocaleString("en-IN")} kg`}
          note="Raw honey stock"
          icon={<Package size={20} />}
        />
        <SummaryCard
          label="Packaging Materials"
          value={String(totalPackagingItems)}
          note="Different material types"
          icon={<Package size={20} />}
        />
        <SummaryCard
          label="Low Stock Items"
          value={String(lowStockCount)}
          note="Require replenishment"
          icon={<AlertTriangle size={20} />}
          warning
        />
      </div>

      {/* Low stock alert */}
      {lowStockCount > 0 && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4">
          <AlertTriangle className="mt-0.5 shrink-0 text-amber-700" size={19} />
          <div>
            <p className="text-sm font-bold text-slate-900">
              {lowStockCount} materials need attention
            </p>
            <p className="mt-1 text-xs text-slate-600">
              Some materials are at or below their minimum stock level.
              Review the stock table before planning production.
            </p>
          </div>
        </div>
      )}

      {/* Table */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Material Stock
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Current available quantity for each material.
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search material or SKU"
                className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm outline-none transition focus:border-amber-500 sm:w-64"
              />
            </div>

            <select
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-amber-500"
            >
              <option value="All">All categories</option>
              <option value="Raw Material">Raw Material</option>
              <option value="Packaging">Packaging</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead className="bg-slate-50">
              <tr className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                <th className="px-5 py-3.5">Material</th>
                <th className="px-4 py-3.5">Category</th>
                <th className="px-4 py-3.5">Available Stock</th>
                <th className="px-4 py-3.5">Minimum Level</th>
                <th className="px-4 py-3.5">Last Received</th>
                <th className="px-5 py-3.5 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredMaterials.map((item) => {
                const isLow = item.quantity <= item.minimum;

                return (
                  <tr key={item.id} className="transition hover:bg-slate-50/70">
                    <td className="px-5 py-4">
                      <p className="text-sm font-semibold text-slate-800">
                        {item.name}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">{item.sku}</p>
                    </td>
                    <td className="px-4 py-4">
                      <span className="rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-medium text-slate-600">
                        {item.category}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <p className="text-sm font-bold text-slate-800">
                        {item.quantity.toLocaleString("en-IN")} {item.unit}
                      </p>
                    </td>
                    <td className="px-4 py-4 text-sm text-slate-600">
                      {item.minimum.toLocaleString("en-IN")} {item.unit}
                    </td>
                    <td className="px-4 py-4 text-sm text-slate-500">
                      {item.lastReceived}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <span
                        className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                          isLow
                            ? "bg-amber-50 text-amber-700"
                            : "bg-green-50 text-green-700"
                        }`}
                      >
                        {isLow ? "Low Stock" : "Healthy"}
                      </span>
                    </td>
                  </tr>
                );
              })}

              {filteredMaterials.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center">
                    <p className="text-sm font-semibold text-slate-700">
                      No materials found
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      Try another search or category.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-slate-100 px-5 py-3">
          <p className="text-xs text-slate-400">
            Showing {filteredMaterials.length} of {materials.length} materials
          </p>
        </div>
      </section>

      {/* Receipt modal */}
      {showReceiptForm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/40 p-4">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Add Material Receipt
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Record incoming material stock.
                </p>
              </div>
              <button
                onClick={() => setShowReceiptForm(false)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                aria-label="Close form"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleReceiptSubmit} className="space-y-4 p-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField label="Material Name">
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Glass Jar - 500g"
                    className={inputClass}
                  />
                </FormField>

                <FormField label="SKU">
                  <input
                    required
                    value={form.sku}
                    onChange={(e) => setForm({ ...form, sku: e.target.value })}
                    placeholder="e.g. PK-JAR-500"
                    className={inputClass}
                  />
                </FormField>

                <FormField label="Category">
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className={inputClass}
                  >
                    <option>Packaging</option>
                    <option>Raw Material</option>
                  </select>
                </FormField>

                <FormField label="Quantity Received">
                  <input
                    required
                    min="0.01"
                    step="any"
                    type="number"
                    value={form.quantity}
                    onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                    placeholder="Enter quantity"
                    className={inputClass}
                  />
                </FormField>

                <FormField label="Unit">
                  <select
                    value={form.unit}
                    onChange={(e) => setForm({ ...form, unit: e.target.value })}
                    className={inputClass}
                  >
                    <option value="pcs">Pieces (pcs)</option>
                    <option value="kg">Kilograms (kg)</option>
                    <option value="boxes">Boxes</option>
                  </select>
                </FormField>

                <FormField label="Minimum Stock Level">
                  <input
                    required
                    min="0"
                    type="number"
                    value={form.minimum}
                    onChange={(e) => setForm({ ...form, minimum: e.target.value })}
                    placeholder="Enter minimum level"
                    className={inputClass}
                  />
                </FormField>

                <FormField label="Supplier">
                  <input
                    value={form.supplier}
                    onChange={(e) => setForm({ ...form, supplier: e.target.value })}
                    placeholder="Supplier name"
                    className={inputClass}
                  />
                </FormField>

                <FormField label="Receipt Date">
                  <input
                    required
                    type="date"
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                    className={inputClass}
                  />
                </FormField>
              </div>

              <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setShowReceiptForm(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#D97706] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#B45309]"
                >
                  <ArrowDownToLine size={16} />
                  Add Receipt
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-amber-500";

function FormField({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="text-xs font-semibold text-slate-600">{label}</span>
      {children}
    </label>
  );
}

function SummaryCard({
  label,
  value,
  note,
  icon,
  warning = false,
}: {
  label: string;
  value: string;
  note: string;
  icon: React.ReactNode;
  warning?: boolean;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-3 text-2xl font-bold text-slate-900">{value}</p>
          <p className="mt-2 text-xs text-slate-400">{note}</p>
        </div>
        <div
          className={`rounded-xl p-3 ${
            warning
              ? "bg-amber-50 text-amber-700"
              : "bg-orange-50 text-orange-700"
          }`}
        >
          {icon}
        </div>
      </div>
    </div>
  );
}
