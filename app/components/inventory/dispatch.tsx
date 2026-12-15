
"use client";

import { useMemo, useState } from "react";
import {
  Truck,
  Package,
  CheckCircle2,
  Clock3,
  Plus,
  Search,
  X,
  MapPin,
  ClipboardList,
} from "lucide-react";

type Dispatch = {
  id: number;
  dispatchNo: string;
  platform: string;
  product: string;
  batch: string;
  warehouse: string;
  quantity: number;
  date: string;
  expected: string;
  reference: string;
  status: "Draft" | "Ready" | "Dispatched" | "In Transit" | "Delivered";
};

const initialDispatches: Dispatch[] = [
  {
    id: 1,
    dispatchNo: "DSP-2026-001",
    platform: "Blinkit",
    product: "ShuddhVeda Pure Honey - 500g",
    batch: "PRD-2026-001",
    warehouse: "Main Warehouse",
    quantity: 300,
    date: "14 Dec 2026",
    expected: "15 Dec 2026",
    reference: "TRN-1001",
    status: "Delivered",
  },
  {
    id: 2,
    dispatchNo: "DSP-2026-002",
    platform: "Zepto",
    product: "ShuddhVeda Pure Honey - 250g",
    batch: "PRD-2026-002",
    warehouse: "Main Warehouse",
    quantity: 250,
    date: "14 Dec 2026",
    expected: "15 Dec 2026",
    reference: "TRN-1002",
    status: "In Transit",
  },
  {
    id: 3,
    dispatchNo: "DSP-2026-003",
    platform: "BigBasket",
    product: "ShuddhVeda Forest Honey - 500g",
    batch: "PRD-2026-003",
    warehouse: "Main Warehouse",
    quantity: 150,
    date: "13 Dec 2026",
    expected: "16 Dec 2026",
    reference: "TRN-1003",
    status: "Dispatched",
  },
  {
    id: 4,
    dispatchNo: "DSP-2026-004",
    platform: "Amazon",
    product: "ShuddhVeda Mustard Honey - 1kg",
    batch: "PRD-2026-004",
    warehouse: "Secondary Warehouse",
    quantity: 80,
    date: "12 Dec 2026",
    expected: "15 Dec 2026",
    reference: "TRN-1004",
    status: "Ready",
  },
];

const platforms = ["Blinkit", "Zepto", "BigBasket", "Amazon", "Flipkart"];

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-amber-500";

const emptyForm = {
  platform: "Blinkit",
  product: "ShuddhVeda Pure Honey - 500g",
  batch: "",
  warehouse: "Main Warehouse",
  quantity: "",
  date: new Date().toISOString().slice(0, 10),
  expected: "",
  reference: "",
  status: "Draft" as Dispatch["status"],
};

export default function DispatchPage() {
  const [dispatches, setDispatches] = useState(initialDispatches);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [platformFilter, setPlatformFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [selected, setSelected] = useState<Dispatch | null>(null);
  const [form, setForm] = useState(emptyForm);

  const totalDispatched = dispatches
    .filter((item) => ["Dispatched", "In Transit", "Delivered"].includes(item.status))
    .reduce((sum, item) => sum + item.quantity, 0);

  const delivered = dispatches.filter(
    (item) => item.status === "Delivered"
  ).length;

  const pending = dispatches.filter(
    (item) => ["Draft", "Ready"].includes(item.status)
  ).length;

  const filtered = useMemo(() => {
    return dispatches.filter((item) => {
      const term = search.toLowerCase();

      const matchesSearch =
        item.dispatchNo.toLowerCase().includes(term) ||
        item.platform.toLowerCase().includes(term) ||
        item.product.toLowerCase().includes(term) ||
        item.batch.toLowerCase().includes(term);

      const matchesStatus =
        statusFilter === "All" || item.status === statusFilter;

      const matchesPlatform =
        platformFilter === "All" || item.platform === platformFilter;

      return matchesSearch && matchesStatus && matchesPlatform;
    });
  }, [dispatches, search, statusFilter, platformFilter]);

  function handleCreate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const quantity = Number(form.quantity);

    if (
      !form.batch.trim() ||
      !form.reference.trim() ||
      !form.expected ||
      quantity <= 0
    ) {
      return;
    }

    const newDispatch: Dispatch = {
      id: Date.now(),
      dispatchNo: `DSP-2026-${String(dispatches.length + 1).padStart(3, "0")}`,
      platform: form.platform,
      product: form.product,
      batch: form.batch.trim(),
      warehouse: form.warehouse,
      quantity,
      date: new Date(form.date).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
      expected: new Date(form.expected).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
      reference: form.reference.trim(),
      status: form.status,
    };

    setDispatches((current) => [newDispatch, ...current]);
    setForm(emptyForm);
    setShowForm(false);
  }

  function changeStatus(id: number, status: Dispatch["status"]) {
    setDispatches((current) =>
      current.map((item) => item.id === id ? { ...item, status } : item)
    );
    setSelected((current) =>
      current?.id === id ? { ...current, status } : current
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-amber-700">
            Inventory management / Marketplace dispatch
          </p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">
            Marketplace Dispatch
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage finished stock shipments to marketplace warehouses.
          </p>
        </div>

        <button
          onClick={() => setShowForm(true)}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#D97706] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#B45309]"
        >
          <Plus size={17} />
          Create Dispatch
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          label="Total Dispatches"
          value={String(dispatches.length)}
          note="Shipment records"
          icon={<ClipboardList size={20} />}
        />
        <SummaryCard
          label="Units Dispatched"
          value={totalDispatched.toLocaleString("en-IN")}
          note="Excludes draft and ready"
          icon={<Truck size={20} />}
        />
        <SummaryCard
          label="Delivered Shipments"
          value={String(delivered)}
          note="Completed deliveries"
          icon={<CheckCircle2 size={20} />}
        />
        <SummaryCard
          label="Pending Dispatches"
          value={String(pending)}
          note="Draft or ready to ship"
          icon={<Clock3 size={20} />}
        />
      </div>

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {platforms.map((platform) => {
          const quantity = dispatches
            .filter((item) => item.platform === platform &&
              ["Dispatched", "In Transit", "Delivered"].includes(item.status))
            .reduce((sum, item) => sum + item.quantity, 0);

          return (
            <button
              key={platform}
              onClick={() => setPlatformFilter(
                platformFilter === platform ? "All" : platform
              )}
              className={`rounded-2xl border bg-white p-4 text-left transition ${
                platformFilter === platform
                  ? "border-amber-500 ring-2 ring-amber-100"
                  : "border-slate-200 hover:border-slate-300"
              }`}
            >
              <p className="text-sm font-semibold text-slate-700">{platform}</p>
              <p className="mt-2 text-xl font-bold text-slate-900">
                {quantity.toLocaleString("en-IN")}
              </p>
              <p className="mt-1 text-xs text-slate-400">Units dispatched</p>
            </button>
          );
        })}
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="font-bold text-slate-900">Dispatch History</h2>
            <p className="mt-1 text-xs text-slate-500">
              Track outgoing shipments and delivery status.
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search dispatch or batch"
                className={`${inputClass} pl-9 sm:w-56`}
              />
            </div>

            <select value={platformFilter} onChange={(e) => setPlatformFilter(e.target.value)} className={inputClass}>
              <option value="All">All platforms</option>
              {platforms.map((platform) => <option key={platform}>{platform}</option>)}
            </select>

            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className={inputClass}>
              <option value="All">All statuses</option>
              {["Draft", "Ready", "Dispatched", "In Transit", "Delivered"].map((status) => (
                <option key={status}>{status}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1050px] text-left">
            <thead className="bg-slate-50">
              <tr className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                <th className="px-5 py-3.5">Dispatch No.</th>
                <th className="px-4 py-3.5">Platform</th>
                <th className="px-4 py-3.5">Product / Batch</th>
                <th className="px-4 py-3.5">Warehouse</th>
                <th className="px-4 py-3.5">Quantity</th>
                <th className="px-4 py-3.5">Dispatch Date</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-4 text-sm font-bold text-slate-800">
                    {item.dispatchNo}
                  </td>
                  <td className="px-4 py-4 text-sm font-semibold text-slate-700">
                    {item.platform}
                  </td>
                  <td className="px-4 py-4">
                    <p className="text-sm font-medium text-slate-800">{item.product}</p>
                    <p className="mt-1 text-xs text-slate-400">{item.batch}</p>
                  </td>
                  <td className="px-4 py-4 text-sm text-slate-600">{item.warehouse}</td>
                  <td className="px-4 py-4 text-sm font-bold text-slate-800">
                    {item.quantity.toLocaleString("en-IN")} units
                  </td>
                  <td className="px-4 py-4 text-sm text-slate-500">{item.date}</td>
                  <td className="px-4 py-4"><StatusBadge status={item.status} /></td>
                  <td className="px-5 py-4 text-right">
                    <button onClick={() => setSelected(item)} className="text-xs font-semibold text-amber-700 hover:text-amber-900">
                      View details
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-5 py-12 text-center text-sm text-slate-500">
                    No dispatch records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="border-t border-slate-100 px-5 py-3">
          <p className="text-xs text-slate-400">
            Showing {filtered.length} of {dispatches.length} dispatches
          </p>
        </div>
      </section>

      {showForm && (
        <Modal title="Create Marketplace Dispatch" onClose={() => setShowForm(false)}>
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField label="Marketplace">
                <select value={form.platform} onChange={(e) => setForm({ ...form, platform: e.target.value })} className={inputClass}>
                  {platforms.map((platform) => <option key={platform}>{platform}</option>)}
                </select>
              </FormField>
              <FormField label="Product">
                <select value={form.product} onChange={(e) => setForm({ ...form, product: e.target.value })} className={inputClass}>
                  <option>ShuddhVeda Pure Honey - 250g</option>
                  <option>ShuddhVeda Pure Honey - 500g</option>
                  <option>ShuddhVeda Forest Honey - 500g</option>
                  <option>ShuddhVeda Mustard Honey - 1kg</option>
                </select>
              </FormField>
              <FormField label="Production Batch">
                <input required value={form.batch} onChange={(e) => setForm({ ...form, batch: e.target.value })} placeholder="PRD-2026-001" className={inputClass} />
              </FormField>
              <FormField label="Source Warehouse">
                <select value={form.warehouse} onChange={(e) => setForm({ ...form, warehouse: e.target.value })} className={inputClass}>
                  <option>Main Warehouse</option>
                  <option>Secondary Warehouse</option>
                </select>
              </FormField>
              <FormField label="Dispatch Quantity (units)">
                <input required type="number" min="1" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} placeholder="Enter units" className={inputClass} />
              </FormField>
              <FormField label="Transport / Reference ID">
                <input required value={form.reference} onChange={(e) => setForm({ ...form, reference: e.target.value })} placeholder="Vehicle or shipment reference" className={inputClass} />
              </FormField>
              <FormField label="Dispatch Date">
                <input required type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className={inputClass} />
              </FormField>
              <FormField label="Expected Delivery">
                <input required type="date" value={form.expected} onChange={(e) => setForm({ ...form, expected: e.target.value })} className={inputClass} />
              </FormField>
              <FormField label="Initial Status">
                <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as Dispatch["status"] })} className={inputClass}>
                  <option>Draft</option>
                  <option>Ready</option>
                  <option>Dispatched</option>
                </select>
              </FormField>
            </div>
            <ModalActions onCancel={() => setShowForm(false)} submitLabel="Save Dispatch" />
          </form>
        </Modal>
      )}

      {selected && (
        <Modal title="Dispatch Details" onClose={() => setSelected(null)}>
          <div className="space-y-4">
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-xs text-slate-500">Dispatch Number</p>
              <p className="mt-1 text-lg font-bold text-slate-900">{selected.dispatchNo}</p>
              <div className="mt-2"><StatusBadge status={selected.status} /></div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Detail label="Marketplace" value={selected.platform} />
              <Detail label="Quantity" value={`${selected.quantity} units`} />
              <Detail label="Batch" value={selected.batch} />
              <Detail label="Warehouse" value={selected.warehouse} />
              <Detail label="Dispatch Date" value={selected.date} />
              <Detail label="Expected Delivery" value={selected.expected} />
              <Detail label="Transport Reference" value={selected.reference} />
            </div>

            <FormField label="Update Dispatch Status">
              <select
                value={selected.status}
                onChange={(e) => changeStatus(selected.id, e.target.value as Dispatch["status"])}
                className={inputClass}
              >
                {["Draft", "Ready", "Dispatched", "In Transit", "Delivered"].map((status) => (
                  <option key={status}>{status}</option>
                ))}
              </select>
            </FormField>
          </div>
        </Modal>
      )}
    </div>
  );
}

function SummaryCard({ label, value, note, icon }: {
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
        <div className="rounded-xl bg-orange-50 p-3 text-orange-700">{icon}</div>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: Dispatch["status"] }) {
  const styles: Record<Dispatch["status"], string> = {
    Draft: "bg-slate-100 text-slate-600",
    Ready: "bg-amber-50 text-amber-700",
    Dispatched: "bg-blue-50 text-blue-700",
    "In Transit": "bg-indigo-50 text-indigo-700",
    Delivered: "bg-green-50 text-green-700",
  };

  return (
    <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${styles[status]}`}>
      {status}
    </span>
  );
}

function FormField({ label, children }: {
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

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-slate-100 p-3">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-1 text-sm font-bold text-slate-800">{value}</p>
    </div>
  );
}

function Modal({ title, onClose, children }: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/40 p-4">
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 p-5">
          <h2 className="text-lg font-bold text-slate-900">{title}</h2>
          <button type="button" onClick={onClose} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100" aria-label="Close modal">
            <X size={19} />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

function ModalActions({ onCancel, submitLabel }: {
  onCancel: () => void;
  submitLabel: string;
}) {
  return (
    <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
      <button type="button" onClick={onCancel} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50">
        Cancel
      </button>
      <button type="submit" className="rounded-xl bg-[#D97706] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#B45309]">
        {submitLabel}
      </button>
    </div>
  );
}
