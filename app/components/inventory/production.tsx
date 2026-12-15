
"use client";

import { useMemo, useState } from "react";
import {
  Factory,
  Package,
  Boxes,
  CheckCircle2,
  Clock3,
  Plus,
  Search,
  X,
  CalendarDays,
  ClipboardList,
} from "lucide-react";

type Batch = {
  id: number;
  batchNo: string;
  product: string;
  jarSize: string;
  planned: number;
  produced: number;
  rejected: number;
  honeyUsed: number;
  jarsUsed: number;
  date: string;
  status: "Completed" | "In Progress";
};

const initialBatches: Batch[] = [
  {
    id: 1,
    batchNo: "PRD-2026-001",
    product: "ShuddhVeda Pure Honey",
    jarSize: "500g",
    planned: 500,
    produced: 490,
    rejected: 10,
    honeyUsed: 250,
    jarsUsed: 500,
    date: "14 Dec 2026",
    status: "Completed",
  },
  {
    id: 2,
    batchNo: "PRD-2026-002",
    product: "ShuddhVeda Pure Honey",
    jarSize: "250g",
    planned: 800,
    produced: 400,
    rejected: 0,
    honeyUsed: 100,
    jarsUsed: 400,
    date: "14 Dec 2026",
    status: "In Progress",
  },
  {
    id: 3,
    batchNo: "PRD-2026-003",
    product: "ShuddhVeda Forest Honey",
    jarSize: "500g",
    planned: 300,
    produced: 300,
    rejected: 0,
    honeyUsed: 150,
    jarsUsed: 300,
    date: "12 Dec 2026",
    status: "Completed",
  },
];

const emptyForm = {
  product: "ShuddhVeda Pure Honey",
  jarSize: "500g",
  planned: "",
  honeyUsed: "",
  jarsUsed: "",
  lidsUsed: "",
  labelsUsed: "",
  produced: "",
  rejected: "0",
  date: new Date().toISOString().slice(0, 10),
  status: "In Progress" as Batch["status"],
};

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-amber-500";

export default function ProductionPage() {
  const [batches, setBatches] = useState(initialBatches);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [selectedBatch, setSelectedBatch] = useState<Batch | null>(null);
  const [form, setForm] = useState(emptyForm);

  const completed = batches.filter(
    (batch) => batch.status === "Completed"
  ).length;

  const inProgress = batches.filter(
    (batch) => batch.status === "In Progress"
  ).length;

  const totalProduced = batches.reduce(
    (sum, batch) => sum + batch.produced,
    0
  );

  const filteredBatches = useMemo(() => {
    return batches.filter((batch) => {
      const matchesSearch =
        batch.batchNo.toLowerCase().includes(search.toLowerCase()) ||
        batch.product.toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "All" || batch.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [batches, search, statusFilter]);

  function handleCreateBatch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const planned = Number(form.planned);
    const produced = Number(form.produced);
    const rejected = Number(form.rejected);
    const honeyUsed = Number(form.honeyUsed);
    const jarsUsed = Number(form.jarsUsed);
    const lidsUsed = Number(form.lidsUsed);
    const labelsUsed = Number(form.labelsUsed);

    if (
      planned <= 0 ||
      produced < 0 ||
      rejected < 0 ||
      produced + rejected > planned ||
      honeyUsed <= 0 ||
      jarsUsed <= 0 ||
      lidsUsed < 0 ||
      labelsUsed < 0
    ) {
      return;
    }

    const batchNumber = `PRD-${new Date(form.date).getFullYear()}-${String(
      batches.length + 1
    ).padStart(3, "0")}`;

    const newBatch: Batch = {
      id: Date.now(),
      batchNo: batchNumber,
      product: form.product,
      jarSize: form.jarSize,
      planned,
      produced,
      rejected,
      honeyUsed,
      jarsUsed,
      date: new Date(form.date).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
      status: form.status,
    };

    setBatches((current) => [newBatch, ...current]);
    setForm(emptyForm);
    setShowForm(false);
  }

  function updateStatus(batchId: number, status: Batch["status"]) {
    setBatches((current) =>
      current.map((batch) =>
        batch.id === batchId ? { ...batch, status } : batch
      )
    );

    setSelectedBatch((current) =>
      current?.id === batchId ? { ...current, status } : current
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-amber-700">
            Inventory management / Production
          </p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">
            Production & Jar Filling
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage honey filling, material consumption and finished batches.
          </p>
        </div>

        <button
          onClick={() => setShowForm(true)}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#D97706] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#B45309]"
        >
          <Plus size={17} />
          Create Production Batch
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          label="Total Batches"
          value={String(batches.length)}
          note="Production records"
          icon={<ClipboardList size={20} />}
        />
        <SummaryCard
          label="Units Produced"
          value={totalProduced.toLocaleString("en-IN")}
          note="Total packed units"
          icon={<Package size={20} />}
        />
        <SummaryCard
          label="Completed Batches"
          value={String(completed)}
          note="Finished production"
          icon={<CheckCircle2 size={20} />}
        />
        <SummaryCard
          label="In Progress"
          value={String(inProgress)}
          note="Ongoing production"
          icon={<Clock3 size={20} />}
        />
      </div>

      {/* Production process */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4">
          <h2 className="font-bold text-slate-900">Production Process</h2>
          <p className="mt-1 text-xs text-slate-500">
            Material consumption is recorded against each production batch.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <ProcessStep
            number="01"
            title="Material Issue"
            description="Bulk honey and packaging materials"
            icon={<Boxes size={20} />}
          />
          <ProcessStep
            number="02"
            title="Jar Filling"
            description="Filling, sealing and labelling"
            icon={<Factory size={20} />}
          />
          <ProcessStep
            number="03"
            title="Finished Goods"
            description="Accepted units ready for storage"
            icon={<Package size={20} />}
          />
        </div>
      </section>

      {/* Batch history */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="font-bold text-slate-900">Production History</h2>
            <p className="mt-1 text-xs text-slate-500">
              View and manage production batch records.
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
                placeholder="Search batch or product"
                className={`${inputClass} pl-9 sm:w-64`}
              />
            </div>

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className={inputClass}
            >
              <option value="All">All statuses</option>
              <option value="Completed">Completed</option>
              <option value="In Progress">In Progress</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[950px] text-left">
            <thead className="bg-slate-50">
              <tr className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                <th className="px-5 py-3.5">Batch Number</th>
                <th className="px-4 py-3.5">Product</th>
                <th className="px-4 py-3.5">Planned</th>
                <th className="px-4 py-3.5">Produced</th>
                <th className="px-4 py-3.5">Rejected</th>
                <th className="px-4 py-3.5">Production Date</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredBatches.map((batch) => (
                <tr key={batch.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-4">
                    <p className="text-sm font-bold text-slate-800">
                      {batch.batchNo}
                    </p>
                  </td>
                  <td className="px-4 py-4">
                    <p className="text-sm font-medium text-slate-800">
                      {batch.product}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      {batch.jarSize} jar
                    </p>
                  </td>
                  <td className="px-4 py-4 text-sm text-slate-600">
                    {batch.planned.toLocaleString("en-IN")}
                  </td>
                  <td className="px-4 py-4 text-sm font-semibold text-slate-800">
                    {batch.produced.toLocaleString("en-IN")}
                  </td>
                  <td className="px-4 py-4 text-sm text-slate-600">
                    {batch.rejected}
                  </td>
                  <td className="px-4 py-4 text-sm text-slate-500">
                    {batch.date}
                  </td>
                  <td className="px-4 py-4">
                    <StatusBadge status={batch.status} />
                  </td>
                  <td className="px-5 py-4 text-right">
                    <button
                      onClick={() => setSelectedBatch(batch)}
                      className="text-xs font-semibold text-amber-700 hover:text-amber-900"
                    >
                      View details
                    </button>
                  </td>
                </tr>
              ))}

              {filteredBatches.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-5 py-12 text-center">
                    <p className="text-sm font-semibold text-slate-700">
                      No production batches found
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      Try changing your search or filter.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-slate-100 px-5 py-3">
          <p className="text-xs text-slate-400">
            Showing {filteredBatches.length} of {batches.length} batches
          </p>
        </div>
      </section>

      {/* Create batch modal */}
      {showForm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/40 p-4">
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Create Production Batch
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Enter the production plan and material consumption.
                </p>
              </div>
              <button
                onClick={() => setShowForm(false)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                aria-label="Close form"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleCreateBatch} className="space-y-5 p-5">
              <div>
                <h3 className="mb-3 text-sm font-bold text-slate-800">
                  Product Details
                </h3>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FormField label="Product">
                    <select
                      value={form.product}
                      onChange={(e) => setForm({ ...form, product: e.target.value })}
                      className={inputClass}
                    >
                      <option>ShuddhVeda Pure Honey</option>
                      <option>ShuddhVeda Forest Honey</option>
                      <option>ShuddhVeda Mustard Honey</option>
                    </select>
                  </FormField>

                  <FormField label="Jar Size">
                    <select
                      value={form.jarSize}
                      onChange={(e) => setForm({ ...form, jarSize: e.target.value })}
                      className={inputClass}
                    >
                      <option>250g</option>
                      <option>500g</option>
                      <option>1kg</option>
                    </select>
                  </FormField>

                  <FormField label="Planned Units">
                    <input
                      required
                      type="number"
                      min="1"
                      value={form.planned}
                      onChange={(e) => setForm({ ...form, planned: e.target.value })}
                      placeholder="Enter planned units"
                      className={inputClass}
                    />
                  </FormField>

                  <FormField label="Production Date">
                    <input
                      required
                      type="date"
                      value={form.date}
                      onChange={(e) => setForm({ ...form, date: e.target.value })}
                      className={inputClass}
                    />
                  </FormField>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-4">
                <h3 className="mb-1 text-sm font-bold text-slate-800">
                  Material Consumption
                </h3>
                <p className="mb-3 text-xs text-slate-500">
                  Record the actual quantity used for this batch.
                </p>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FormField label="Bulk Honey Used (kg)">
                    <input
                      required
                      type="number"
                      min="0.01"
                      step="any"
                      value={form.honeyUsed}
                      onChange={(e) => setForm({ ...form, honeyUsed: e.target.value })}
                      placeholder="Honey in kg"
                      className={inputClass}
                    />
                  </FormField>

                  <FormField label="Jars Used (pcs)">
                    <input
                      required
                      type="number"
                      min="1"
                      value={form.jarsUsed}
                      onChange={(e) => setForm({ ...form, jarsUsed: e.target.value })}
                      placeholder="Jars used"
                      className={inputClass}
                    />
                  </FormField>

                  <FormField label="Lids Used (pcs)">
                    <input
                      required
                      type="number"
                      min="0"
                      value={form.lidsUsed}
                      onChange={(e) => setForm({ ...form, lidsUsed: e.target.value })}
                      placeholder="Lids used"
                      className={inputClass}
                    />
                  </FormField>

                  <FormField label="Labels Used (pcs)">
                    <input
                      required
                      type="number"
                      min="0"
                      value={form.labelsUsed}
                      onChange={(e) => setForm({ ...form, labelsUsed: e.target.value })}
                      placeholder="Labels used"
                      className={inputClass}
                    />
                  </FormField>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-4">
                <h3 className="mb-3 text-sm font-bold text-slate-800">
                  Production Output
                </h3>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <FormField label="Accepted Units">
                    <input
                      required
                      type="number"
                      min="0"
                      value={form.produced}
                      onChange={(e) => setForm({ ...form, produced: e.target.value })}
                      placeholder="Good units"
                      className={inputClass}
                    />
                  </FormField>

                  <FormField label="Rejected Units">
                    <input
                      required
                      type="number"
                      min="0"
                      value={form.rejected}
                      onChange={(e) => setForm({ ...form, rejected: e.target.value })}
                      placeholder="Rejected units"
                      className={inputClass}
                    />
                  </FormField>

                  <FormField label="Batch Status">
                    <select
                      value={form.status}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          status: e.target.value as Batch["status"],
                        })
                      }
                      className={inputClass}
                    >
                      <option>In Progress</option>
                      <option>Completed</option>
                    </select>
                  </FormField>
                </div>
              </div>

              <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#D97706] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#B45309]"
                >
                  Save Production Batch
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Batch details */}
      {selectedBatch && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/40 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Batch Details
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  {selectedBatch.batchNo}
                </p>
              </div>
              <button
                onClick={() => setSelectedBatch(null)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                aria-label="Close details"
              >
                <X size={19} />
              </button>
            </div>

            <div className="space-y-4 p-5">
              <div>
                <p className="text-xs text-slate-500">Product</p>
                <p className="mt-1 font-semibold text-slate-900">
                  {selectedBatch.product} - {selectedBatch.jarSize}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <DetailValue label="Planned Units" value={selectedBatch.planned} />
                <DetailValue label="Accepted Units" value={selectedBatch.produced} />
                <DetailValue label="Rejected Units" value={selectedBatch.rejected} />
                <DetailValue label="Honey Used" value={`${selectedBatch.honeyUsed} kg`} />
                <DetailValue label="Jars Used" value={selectedBatch.jarsUsed} />
                <DetailValue label="Production Date" value={selectedBatch.date} />
              </div>

              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-xs text-slate-500">Current Status</p>
                <div className="mt-2">
                  <StatusBadge status={selectedBatch.status} />
                </div>
              </div>

              {selectedBatch.status === "In Progress" && (
                <button
                  onClick={() => updateStatus(selectedBatch.id, "Completed")}
                  className="w-full rounded-xl bg-[#D97706] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#B45309]"
                >
                  Mark Batch as Completed
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function SummaryCard({
  label,
  value,
  note,
  icon,
}: {
  label: string;
  value: string;
  note: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-3 text-2xl font-bold text-slate-900">{value}</p>
          <p className="mt-2 text-xs text-slate-400">{note}</p>
        </div>
        <div className="rounded-xl bg-orange-50 p-3 text-orange-700">
          {icon}
        </div>
      </div>
    </div>
  );
}

function ProcessStep({
  number,
  title,
  description,
  icon,
}: {
  number: string;
  title: string;
  description: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-slate-200 p-4">
      <div className="rounded-xl bg-orange-50 p-3 text-orange-700">
        {icon}
      </div>
      <div>
        <p className="text-[11px] font-semibold text-amber-700">{number}</p>
        <p className="mt-1 text-sm font-bold text-slate-800">{title}</p>
        <p className="mt-1 text-xs text-slate-500">{description}</p>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: Batch["status"] }) {
  return (
    <span
      className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
        status === "Completed"
          ? "bg-green-50 text-green-700"
          : "bg-blue-50 text-blue-700"
      }`}
    >
      {status}
    </span>
  );
}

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

function DetailValue({
  label,
  value,
}: {
  label: string;
  value: string | number;
}) {
  return (
    <div className="rounded-xl border border-slate-100 p-3">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-1 text-sm font-bold text-slate-800">{value}</p>
    </div>
  );
}
