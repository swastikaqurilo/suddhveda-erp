"use client";

import { useMemo, useState } from "react";
import {
  Plus,
  Search,
  Download,
  PackageCheck,
  Clock3,
  AlertTriangle,
  ClipboardList,
  X,
  Eye,
  FileText,
  ChevronDown,
} from "lucide-react";

type QCStatus = "Accepted" | "Pending QC" | "Partially Accepted" | "Rejected";

type BucketQCStatus = "Pending QC" | "Accepted" | "Rejected";

type BucketInspection = {
  bucketId: string;
  weight: 28 | 30;
  qcStatus: BucketQCStatus;
  rejectionReason: string;
};

type GoodsReceipt = {
  id: string;
  grn: string;
  date: string;
  supplier: string;
  invoice: string;
  material: string;
  category: string;
  orderedQty: number;
  receivedQty: number;
  acceptedQty: number;
  rejectedQty: number;
  unit: string;
  orderedUnit?: string;
  buckets?: BucketInspection[];
  rate: number;
  batch: string;
  warehouse: string;
  location: string;
  qcStatus: QCStatus;
  notes: string;
};

const initialReceipts: GoodsReceipt[] = [
  {
    id: "1",
    grn: "GRN-2026-014",
    date: "2026-12-15",
    supplier: "Himalayan Apiaries",
    invoice: "HA/INV/2026/118",
    material: "Bulk Honey",
    category: "Honey",
    orderedQty: 17,
    receivedQty: 480,
    acceptedQty: 450,
    rejectedQty: 30,
    unit: "kg",
    orderedUnit: "buckets",
    buckets: Array.from({ length: 16 }, (_, index) => ({
      bucketId: `HB15-${String(index + 1).padStart(3, "0")}`,
      weight: 30 as 28 | 30,
      qcStatus: index === 15 ? "Rejected" as BucketQCStatus : "Accepted" as BucketQCStatus,
      rejectionReason: index === 15 ? "Quality check failed" : "",
    })) ,
    rate: 280,
    batch: "HB-2026-15",
    warehouse: "Main Warehouse",
    location: "Honey Storage Area",
    qcStatus: "Partially Accepted",
    notes: "15 buckets accepted; 1 complete bucket rejected during QC.",
  },
  {
    id: "2",
    grn: "GRN-2026-013",
    date: "2026-12-14",
    supplier: "GlassPack Industries",
    invoice: "GPI/4481",
    material: "Glass Jar 500g",
    category: "Packaging",
    orderedQty: 1200,
    receivedQty: 1200,
    acceptedQty: 1200,
    rejectedQty: 0,
    unit: "pcs",
    rate: 12,
    batch: "GJ-1214-A",
    warehouse: "Main Warehouse",
    location: "Rack P-02",
    qcStatus: "Accepted",
    notes: "All cartons checked.",
  },
  {
    id: "3",
    grn: "GRN-2026-012",
    date: "2026-12-13",
    supplier: "CapSeal Packaging",
    invoice: "CSP/2026/092",
    material: "Jar Lids",
    category: "Packaging",
    orderedQty: 2000,
    receivedQty: 1800,
    acceptedQty: 0,
    rejectedQty: 0,
    unit: "pcs",
    rate: 3.5,
    batch: "JL-2026-12",
    warehouse: "Main Warehouse",
    location: "QC Holding Area",
    qcStatus: "Pending QC",
    notes: "Awaiting sample inspection.",
  },
  {
    id: "4",
    grn: "GRN-2026-011",
    date: "2026-12-11",
    supplier: "PrintNest Labels",
    invoice: "PN/771",
    material: "Product Labels",
    category: "Packaging",
    orderedQty: 2500,
    receivedQty: 2500,
    acceptedQty: 2500,
    rejectedQty: 0,
    unit: "pcs",
    rate: 1.8,
    batch: "PL-DEC-11",
    warehouse: "Main Warehouse",
    location: "Rack P-04",
    qcStatus: "Accepted",
    notes: "Received in good condition.",
  },
  {
    id: "5",
    grn: "GRN-2026-010",
    date: "2026-12-09",
    supplier: "Himalayan Apiaries",
    invoice: "HA/INV/2026/112",
    material: "Bulk Honey",
    category: "Honey",
    orderedQty: 10,
    receivedQty: 300,
    acceptedQty: 0,
    rejectedQty: 300,
    unit: "kg",
    orderedUnit: "buckets",
    buckets: Array.from({ length: 10 }, (_, index) => ({
      bucketId: `HB09-${String(index + 1).padStart(3, "0")}`,
      weight: 30 as 28 | 30,
      qcStatus: "Rejected" as BucketQCStatus,
      rejectionReason: "Sample rejected during quality inspection",
    })) ,
    rate: 275,
    batch: "HB-2026-09",
    warehouse: "Main Warehouse",
    location: "QC Holding Area",
    qcStatus: "Rejected",
    notes: "Sample rejected during quality inspection.",
  },
];

const statusStyles: Record<QCStatus, string> = {
  Accepted: "bg-green-50 text-green-700",
  "Pending QC": "bg-amber-50 text-amber-700",
  "Partially Accepted": "bg-blue-50 text-blue-700",
  Rejected: "bg-red-50 text-red-700",
};

const money = (amount: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount);

export default function GoodsInward() {
  const [receipts, setReceipts] = useState(initialReceipts);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [selectedReceipt, setSelectedReceipt] = useState<GoodsReceipt | null>(null);

  const [form, setForm] = useState({
    supplier: "",
    date: new Date().toISOString().slice(0, 10),
    invoice: "",
    material: "",
    category: "Honey",
    orderedQty: "",
    receivedQty: "",
    acceptedQty: "",
    rejectedQty: "",
    unit: "kg",
    rate: "",
    batch: "",
    warehouse: "Main Warehouse",
    location: "",
    qcStatus: "Pending QC" as QCStatus,
    notes: "",
  });

  const [bucketRows, setBucketRows] = useState<BucketInspection[]>([]);
  const isBulkHoney = form.material.trim().toLowerCase() === "bulk honey";
  const bucketReceivedWeight = bucketRows.reduce((sum, bucket) => sum + bucket.weight, 0);
  const bucketAcceptedWeight = bucketRows.filter((bucket) => bucket.qcStatus === "Accepted").reduce((sum, bucket) => sum + bucket.weight, 0);
  const bucketRejectedWeight = bucketRows.filter((bucket) => bucket.qcStatus === "Rejected").reduce((sum, bucket) => sum + bucket.weight, 0);
  const bucketPendingCount = bucketRows.filter((bucket) => bucket.qcStatus === "Pending QC").length;

  const addBucket = () => setBucketRows((current) => [...current, {
    bucketId: `B-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
    weight: 30,
    qcStatus: "Pending QC",
    rejectionReason: "",
  }]);

  const updateBucket = (index: number, field: keyof BucketInspection, value: string | number) => {
    setBucketRows((current) => current.map((bucket, rowIndex) =>
      rowIndex === index ? { ...bucket, [field]: value } : bucket
    ));
  };

  const filteredReceipts = useMemo(() => {
    return receipts.filter((receipt) => {
      const term = search.toLowerCase();
      const matchesSearch =
        receipt.grn.toLowerCase().includes(term) ||
        receipt.supplier.toLowerCase().includes(term) ||
        receipt.material.toLowerCase().includes(term) ||
        receipt.invoice.toLowerCase().includes(term) ||
        receipt.batch.toLowerCase().includes(term);

      const matchesStatus =
        statusFilter === "All" || receipt.qcStatus === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [receipts, search, statusFilter]);

  const totalValue = receipts.reduce(
    (sum, item) => sum + item.acceptedQty * item.rate,
    0
  );
  const pendingCount = receipts.filter(
    (item) => item.qcStatus === "Pending QC"
  ).length;
  const acceptedCount = receipts.filter(
    (item) => item.qcStatus === "Accepted"
  ).length;
  const partialCount = receipts.filter(
    (item) => item.qcStatus === "Partially Accepted"
  ).length;

  const updateForm = (field: string, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const handleCreateGRN = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isBulkHoney && bucketRows.length === 0) {
      alert("Add at least one honey bucket before saving the GRN.");
      return;
    }
    if (isBulkHoney && bucketRows.length > Number(form.orderedQty)) {
      alert("Received bucket count cannot exceed the ordered bucket count.");
      return;
    }

    const received = isBulkHoney ? bucketReceivedWeight : Number(form.receivedQty);
    const accepted = isBulkHoney ? bucketAcceptedWeight : Number(form.acceptedQty || 0);
    const rejected = isBulkHoney ? bucketRejectedWeight : Number(form.rejectedQty || 0);

    if (!isBulkHoney && accepted + rejected > received) {
      alert("Accepted and rejected quantities cannot exceed received quantity.");
      return;
    }

    const derivedQCStatus: QCStatus = isBulkHoney
      ? bucketPendingCount > 0 ? "Pending QC"
        : accepted === received ? "Accepted"
        : rejected === received ? "Rejected" : "Partially Accepted"
      : form.qcStatus;

    const nextNumber = String(Math.max(14, ...receipts.map((receipt) =>
      Number(receipt.grn.split("-").pop()) || 0
    )) + 1).padStart(3, "0");

    const newReceipt: GoodsReceipt = {
      id: crypto.randomUUID(),
      grn: `GRN-2026-${nextNumber}`,
      date: form.date,
      supplier: form.supplier,
      invoice: form.invoice,
      material: form.material,
      category: form.category,
      orderedQty: Number(form.orderedQty),
      receivedQty: received,
      acceptedQty: accepted,
      rejectedQty: rejected,
      unit: isBulkHoney ? "kg" : form.unit,
      orderedUnit: isBulkHoney ? "buckets" : form.unit,
      ...(isBulkHoney ? { buckets: bucketRows } : {}),
      rate: Number(form.rate),
      batch: form.batch,
      warehouse: form.warehouse,
      location: form.location,
      qcStatus: derivedQCStatus,
      notes: form.notes,
    };

    setReceipts((current) => [newReceipt, ...current]);
    setShowForm(false);
    setBucketRows([]);
    setForm({
      supplier: "",
      date: new Date().toISOString().slice(0, 10),
      invoice: "",
      material: "",
      category: "Honey",
      orderedQty: "",
      receivedQty: "",
      acceptedQty: "",
      rejectedQty: "",
      unit: "kg",
      rate: "",
      batch: "",
      warehouse: "Main Warehouse",
      location: "",
      qcStatus: "Pending QC",
      notes: "",
    });
  };

  const exportCSV = () => {
    const headers = [
      "GRN",
      "Date",
      "Supplier",
      "Invoice",
      "Material",
      "Ordered Qty",
      "Ordered Unit",
      "Received Qty",
      "Accepted Qty",
      "Rejected Qty",
      "Unit",
      "Rate",
      "Batch",
      "Warehouse",
      "Location",
      "QC Status",
    ];

    const rows = filteredReceipts.map((item) => [
      item.grn,
      item.date,
      item.supplier,
      item.invoice,
      item.material,
      item.orderedQty,
      item.orderedUnit || item.unit,
      item.receivedQty,
      item.acceptedQty,
      item.rejectedQty,
      item.unit,
      item.rate,
      item.batch,
      item.warehouse,
      item.location,
      item.qcStatus,
    ]);

    const csv = [headers, ...rows]
      .map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(","))
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "goods-inward-register.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const inputClass =
    "w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-800 outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100";
  const labelClass = "mb-1.5 block text-xs font-medium text-gray-600";

  return (
    <div className="space-y-6 p-4 sm:p-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Goods Inward</h1>
          <p className="mt-1 text-sm text-gray-500">
            Record incoming materials, warehouse receipts and quality checks.
          </p>
        </div>
        <button
          onClick={() => { setBucketRows([]); setShowForm(true); }}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#D99A00] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#bd8500]"
        >
          <Plus size={17} /> Create GRN
        </button>
      </div>

      <div className="rounded-xl border border-blue-100 bg-blue-50/70 px-4 py-3 text-sm text-blue-800">
        <span className="font-semibold">Goods Inward Register</span>
        <span className="ml-1 text-blue-700">
          — Record each delivery against its supplier, invoice, material and warehouse location.
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Total GRNs</p>
            <ClipboardList className="text-blue-500" size={19} />
          </div>
          <p className="mt-3 text-2xl font-semibold text-gray-900">{receipts.length}</p>
          <p className="mt-1 text-xs text-gray-400">Recorded receipt entries</p>
        </div>
        <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Pending QC</p>
            <Clock3 className="text-amber-500" size={19} />
          </div>
          <p className="mt-3 text-2xl font-semibold text-gray-900">{pendingCount}</p>
          <p className="mt-1 text-xs text-gray-400">Awaiting quality inspection</p>
        </div>
        <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Accepted GRNs</p>
            <PackageCheck className="text-green-600" size={19} />
          </div>
          <p className="mt-3 text-2xl font-semibold text-gray-900">{acceptedCount}</p>
          <p className="mt-1 text-xs text-gray-400">Fully accepted receipts</p>
        </div>
        <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Accepted Material Value</p>
            <FileText className="text-orange-500" size={19} />
          </div>
          <p className="mt-3 text-2xl font-semibold text-gray-900">{money(totalValue)}</p>
          <p className="mt-1 text-xs text-gray-400">Based on accepted quantity</p>
        </div>
      </div>

      {partialCount > 0 && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-100 bg-amber-50 px-4 py-3">
          <AlertTriangle className="mt-0.5 text-amber-600" size={18} />
          <div>
            <p className="text-sm font-medium text-amber-800">
              {partialCount} partially accepted receipt{partialCount > 1 ? "s" : ""}
            </p>
            <p className="mt-0.5 text-xs text-amber-700">
              Review rejected or held quantities before closing these GRNs.
            </p>
          </div>
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-gray-100 p-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="font-semibold text-gray-900">Goods Receipt Register</h2>
            <p className="mt-1 text-xs text-gray-500">
              View and track every incoming warehouse delivery.
            </p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search GRN, supplier, material..."
                className="w-full rounded-lg border border-gray-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-orange-400 sm:w-64"
              />
            </div>
            <div className="relative">
              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                className="w-full appearance-none rounded-lg border border-gray-200 bg-white py-2.5 pl-3 pr-9 text-sm text-gray-700 outline-none focus:border-orange-400 sm:w-48"
              >
                <option value="All">All QC Status</option>
                <option value="Pending QC">Pending QC</option>
                <option value="Accepted">Accepted</option>
                <option value="Partially Accepted">Partially Accepted</option>
                <option value="Rejected">Rejected</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
            </div>
            <button
              onClick={exportCSV}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 px-3 py-2.5 text-sm text-gray-600 hover:bg-gray-50"
            >
              <Download size={16} /> Export
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1100px] text-left text-sm">
            <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
              <tr>
                <th className="px-5 py-3 font-medium">GRN / Date</th>
                <th className="px-5 py-3 font-medium">Supplier</th>
                <th className="px-5 py-3 font-medium">Material</th>
                <th className="px-5 py-3 font-medium">Received</th>
                <th className="px-5 py-3 font-medium">Accepted</th>
                <th className="px-5 py-3 font-medium">Rejected</th>
                <th className="px-5 py-3 font-medium">QC Status</th>
                <th className="px-5 py-3 font-medium">Warehouse</th>
                <th className="px-5 py-3 text-right font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredReceipts.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50/70">
                  <td className="px-5 py-4">
                    <p className="font-medium text-gray-900">{item.grn}</p>
                    <p className="mt-1 text-xs text-gray-400">{item.date}</p>
                  </td>
                  <td className="px-5 py-4">
                    <p className="font-medium text-gray-800">{item.supplier}</p>
                    <p className="mt-1 text-xs text-gray-400">{item.invoice}</p>
                  </td>
                  <td className="px-5 py-4">
                    <p className="font-medium text-gray-800">{item.material}</p>
                    <p className="mt-1 text-xs text-gray-400">{item.category} · {item.batch}</p>
                  </td>
                  <td className="px-5 py-4 font-medium text-gray-700">
                    {item.receivedQty.toLocaleString("en-IN")} {item.unit}
                  </td>
                  <td className="px-5 py-4 font-medium text-green-700">
                    {item.acceptedQty.toLocaleString("en-IN")} {item.unit}
                  </td>
                  <td className="px-5 py-4 font-medium text-red-600">
                    {item.rejectedQty.toLocaleString("en-IN")} {item.unit}
                  </td>
                  <td className="px-5 py-4">
                    <span className={`whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${statusStyles[item.qcStatus]}`}>
                      {item.qcStatus}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <p className="text-gray-700">{item.warehouse}</p>
                    <p className="mt-1 text-xs text-gray-400">{item.location}</p>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <button
                      onClick={() => setSelectedReceipt(item)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-2 text-xs font-medium text-gray-600 hover:border-orange-300 hover:text-orange-600"
                    >
                      <Eye size={14} /> View
                    </button>
                  </td>
                </tr>
              ))}
              {filteredReceipts.length === 0 && (
                <tr>
                  <td colSpan={9} className="px-5 py-12 text-center text-sm text-gray-400">
                    No goods receipt entries found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="border-t border-gray-100 px-5 py-3 text-xs text-gray-400">
          Showing {filteredReceipts.length} of {receipts.length} receipt entries
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-3 sm:p-6">
          <div className="max-h-[94vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white shadow-xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-100 bg-white px-5 py-4 sm:px-6">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Create Goods Receipt (GRN)</h2>
                <p className="mt-1 text-xs text-gray-500">Enter the delivery and inspection details.</p>
              </div>
              <button onClick={() => { setShowForm(false); setBucketRows([]); }} className="rounded-lg p-2 text-gray-400 hover:bg-gray-100">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateGRN} className="space-y-6 p-5 sm:p-6">
              <section>
                <h3 className="mb-3 text-sm font-semibold text-gray-800">Receipt Information</h3>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <label>
                    <span className={labelClass}>Supplier *</span>
                    <select required value={form.supplier} onChange={(e) => updateForm("supplier", e.target.value)} className={inputClass}>
                      <option value="">Select supplier</option>
                      <option>Himalayan Apiaries</option>
                      <option>GlassPack Industries</option>
                      <option>CapSeal Packaging</option>
                      <option>PrintNest Labels</option>
                      <option>EcoCartons</option>
                    </select>
                  </label>
                  <label>
                    <span className={labelClass}>Received Date *</span>
                    <input required type="date" value={form.date} onChange={(e) => updateForm("date", e.target.value)} className={inputClass} />
                  </label>
                  <label>
                    <span className={labelClass}>Supplier Invoice / Challan No. *</span>
                    <input required value={form.invoice} onChange={(e) => updateForm("invoice", e.target.value)} placeholder="Enter invoice number" className={inputClass} />
                  </label>
                </div>
              </section>

              <section className="border-t border-gray-100 pt-5">
                <h3 className="mb-3 text-sm font-semibold text-gray-800">Material Details</h3>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <label>
                    <span className={labelClass}>Material Name *</span>
                    <input required value={form.material} onChange={(e) => updateForm("material", e.target.value)} placeholder="e.g. Bulk Honey" className={inputClass} />
                  </label>
                  <label>
                    <span className={labelClass}>Category *</span>
                    <select value={form.category} onChange={(e) => updateForm("category", e.target.value)} className={inputClass}>
                      <option>Honey</option>
                      <option>Packaging</option>
                      <option>Other Raw Material</option>
                    </select>
                  </label>
                  <label>
                    <span className={labelClass}>Batch / Lot Number *</span>
                    <input required value={form.batch} onChange={(e) => updateForm("batch", e.target.value)} placeholder="Supplier batch number" className={inputClass} />
                  </label>
                  {isBulkHoney ? (
                    <>
                      <label>
                        <span className={labelClass}>Buckets Ordered *</span>
                        <input required min="1" step="1" type="number" value={form.orderedQty} onChange={(e) => updateForm("orderedQty", e.target.value)} placeholder="Number of buckets ordered" className={inputClass} />
                      </label>
                      <div className="rounded-lg border border-gray-200 bg-gray-50 p-3 sm:col-span-2">
                        <p className="text-xs font-medium text-gray-600">Received weight is calculated from individual bucket weights.</p>
                        <p className="mt-1 text-sm font-semibold text-gray-900">{bucketRows.length} buckets received · {bucketReceivedWeight} kg total</p>
                      </div>
                    </>
                  ) : (
                    <>
                      <label>
                        <span className={labelClass}>Quantity Ordered *</span>
                        <input required min="0" step="0.01" type="number" value={form.orderedQty} onChange={(e) => updateForm("orderedQty", e.target.value)} placeholder="0" className={inputClass} />
                      </label>
                      <label>
                        <span className={labelClass}>Quantity Received *</span>
                        <input required min="0.01" step="0.01" type="number" value={form.receivedQty} onChange={(e) => updateForm("receivedQty", e.target.value)} placeholder="0" className={inputClass} />
                      </label>
                      <label>
                        <span className={labelClass}>Unit *</span>
                        <select value={form.unit} onChange={(e) => updateForm("unit", e.target.value)} className={inputClass}>
                          <option value="kg">Kg</option>
                          <option value="pcs">Pieces</option>
                          <option value="box">Box</option>
                          <option value="litre">Litre</option>
                        </select>
                      </label>
                      <label>
                        <span className={labelClass}>Accepted Quantity</span>
                        <input min="0" step="0.01" type="number" value={form.acceptedQty} onChange={(e) => updateForm("acceptedQty", e.target.value)} placeholder="0" className={inputClass} />
                      </label>
                      <label>
                        <span className={labelClass}>Rejected Quantity</span>
                        <input min="0" step="0.01" type="number" value={form.rejectedQty} onChange={(e) => updateForm("rejectedQty", e.target.value)} placeholder="0" className={inputClass} />
                      </label>
                    </>
                  )}
                  <label>
                    <span className={labelClass}>Rate per Unit (₹) *</span>
                    <input required min="0" step="0.01" type="number" value={form.rate} onChange={(e) => updateForm("rate", e.target.value)} placeholder="0.00" className={inputClass} />
                  </label>
                </div>
              </section>

              {isBulkHoney && (
                <section className="border-t border-gray-100 pt-5">
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                      <h3 className="text-sm font-semibold text-gray-800">Individual Bucket Inspection</h3>
                      <p className="mt-1 text-xs text-gray-500">Each bucket is accepted or rejected as a whole. Weight must be 28 kg or 30 kg.</p>
                    </div>
                    <button type="button" onClick={addBucket} className="inline-flex items-center justify-center gap-2 rounded-lg border border-orange-200 px-3 py-2 text-sm font-medium text-orange-700 hover:bg-orange-50">
                      <Plus size={15} /> Add Bucket
                    </button>
                  </div>
                  {bucketRows.length === 0 ? (
                    <div className="mt-3 rounded-lg border border-dashed border-gray-300 px-4 py-8 text-center text-sm text-gray-500">No buckets added yet. Select Add Bucket to enter the received honey buckets.</div>
                  ) : (
                    <div className="mt-4 overflow-x-auto rounded-xl border border-gray-200">
                      <table className="w-full min-w-[720px] text-left text-sm">
                        <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                          <tr>
                            <th className="px-3 py-3 font-medium">Bucket ID</th>
                            <th className="px-3 py-3 font-medium">Weight</th>
                            <th className="px-3 py-3 font-medium">QC Result</th>
                            <th className="px-3 py-3 font-medium">Rejection Reason</th>
                            <th className="px-3 py-3 text-right font-medium">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                          {bucketRows.map((bucket, index) => (
                            <tr key={`${bucket.bucketId}-${index}`}>
                              <td className="px-3 py-2.5"><input value={bucket.bucketId} onChange={(e) => updateBucket(index, "bucketId", e.target.value)} className="w-28 rounded-md border border-gray-200 px-2 py-2 text-sm" aria-label={`Bucket ${index + 1} ID`} /></td>
                              <td className="px-3 py-2.5">
                                <select value={bucket.weight} onChange={(e) => updateBucket(index, "weight", Number(e.target.value))} className="rounded-md border border-gray-200 bg-white px-2 py-2 text-sm">
                                  <option value={28}>28 kg</option><option value={30}>30 kg</option>
                                </select>
                              </td>
                              <td className="px-3 py-2.5">
                                <select value={bucket.qcStatus} onChange={(e) => updateBucket(index, "qcStatus", e.target.value)} className="rounded-md border border-gray-200 bg-white px-2 py-2 text-sm">
                                  <option value="Pending QC">Pending QC</option><option value="Accepted">Accepted</option><option value="Rejected">Rejected</option>
                                </select>
                              </td>
                              <td className="px-3 py-2.5"><input value={bucket.rejectionReason} disabled={bucket.qcStatus !== "Rejected"} onChange={(e) => updateBucket(index, "rejectionReason", e.target.value)} placeholder="Reason if rejected" className="w-48 rounded-md border border-gray-200 px-2 py-2 text-sm disabled:bg-gray-50 disabled:text-gray-400" /></td>
                              <td className="px-3 py-2.5 text-right"><button type="button" onClick={() => setBucketRows((current) => current.filter((_, rowIndex) => rowIndex !== index))} className="rounded-md px-2 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50">Remove</button></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                  <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <div className="rounded-lg border border-gray-100 p-3"><p className="text-xs text-gray-500">Buckets received</p><p className="mt-1 text-lg font-semibold text-gray-900">{bucketRows.length}</p></div>
                    <div className="rounded-lg border border-green-100 bg-green-50/50 p-3"><p className="text-xs text-green-700">Accepted</p><p className="mt-1 text-lg font-semibold text-green-700">{bucketRows.filter((bucket) => bucket.qcStatus === "Accepted").length} · {bucketAcceptedWeight} kg</p></div>
                    <div className="rounded-lg border border-red-100 bg-red-50/50 p-3"><p className="text-xs text-red-700">Rejected</p><p className="mt-1 text-lg font-semibold text-red-700">{bucketRows.filter((bucket) => bucket.qcStatus === "Rejected").length} · {bucketRejectedWeight} kg</p></div>
                    <div className="rounded-lg border border-amber-100 bg-amber-50/50 p-3"><p className="text-xs text-amber-700">Pending QC</p><p className="mt-1 text-lg font-semibold text-amber-700">{bucketPendingCount} buckets</p></div>
                  </div>
                </section>
              )}

              <section className="border-t border-gray-100 pt-5">
                <h3 className="mb-3 text-sm font-semibold text-gray-800">Quality Check & Storage</h3>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {!isBulkHoney && (
                    <label>
                      <span className={labelClass}>QC Status *</span>
                      <select value={form.qcStatus} onChange={(e) => updateForm("qcStatus", e.target.value)} className={inputClass}>
                        <option value="Pending QC">Pending QC</option>
                        <option value="Accepted">Accepted</option>
                        <option value="Partially Accepted">Partially Accepted</option>
                        <option value="Rejected">Rejected</option>
                      </select>
                    </label>
                  )}
                  <label>
                    <span className={labelClass}>Warehouse *</span>
                    <select value={form.warehouse} onChange={(e) => updateForm("warehouse", e.target.value)} className={inputClass}>
                      <option>Main Warehouse</option>
                      <option>Secondary Warehouse</option>
                    </select>
                  </label>
                  <label>
                    <span className={labelClass}>Storage Location</span>
                    <input value={form.location} onChange={(e) => updateForm("location", e.target.value)} placeholder="e.g. Rack A-01 / QC Area" className={inputClass} />
                  </label>
                </div>
                <label className="mt-4 block">
                  <span className={labelClass}>Inspection / Receipt Notes</span>
                  <textarea rows={3} value={form.notes} onChange={(e) => updateForm("notes", e.target.value)} placeholder="Mention shortages, damaged goods or QC observations..." className={inputClass} />
                </label>
              </section>

              <div className="flex flex-col-reverse justify-end gap-2 border-t border-gray-100 pt-4 sm:flex-row">
                <button type="button" onClick={() => { setShowForm(false); setBucketRows([]); }} className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50">
                  Cancel
                </button>
                <button type="submit" className="rounded-lg bg-[#D99A00] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#bd8500]">
                  Save Goods Receipt
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedReceipt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-3 sm:p-6">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
              <div>
                <p className="text-xs text-gray-400">Goods Receipt Note</p>
                <h2 className="text-lg font-semibold text-gray-900">{selectedReceipt.grn}</h2>
              </div>
              <button onClick={() => setSelectedReceipt(null)} className="rounded-lg p-2 text-gray-400 hover:bg-gray-100">
                <X size={20} />
              </button>
            </div>
            <div className="space-y-5 p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className={`rounded-full px-3 py-1 text-xs font-medium ${statusStyles[selectedReceipt.qcStatus]}`}>
                  {selectedReceipt.qcStatus}
                </span>
                <span className="text-sm text-gray-500">{selectedReceipt.date}</span>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {[
                  ["Supplier", selectedReceipt.supplier],
                  ["Invoice / Challan", selectedReceipt.invoice],
                  ["Material", selectedReceipt.material],
                  ["Category", selectedReceipt.category],
                  ["Batch / Lot", selectedReceipt.batch],
                  ["Rate per Unit", money(selectedReceipt.rate)],
                  ["Quantity Ordered", `${selectedReceipt.orderedQty} ${selectedReceipt.orderedUnit || selectedReceipt.unit}`],
                  ["Quantity Received", `${selectedReceipt.receivedQty} ${selectedReceipt.unit}`],
                  ["Accepted Quantity", `${selectedReceipt.acceptedQty} ${selectedReceipt.unit}`],
                  ["Rejected Quantity", `${selectedReceipt.rejectedQty} ${selectedReceipt.unit}`],
                  ["Warehouse", selectedReceipt.warehouse],
                  ["Storage Location", selectedReceipt.location || "Not assigned"],
                ].map(([label, value]) => (
                  <div key={label} className="rounded-lg bg-gray-50 p-3">
                    <p className="text-xs text-gray-400">{label}</p>
                    <p className="mt-1 text-sm font-medium text-gray-800">{value}</p>
                  </div>
                ))}
              </div>
              {selectedReceipt.buckets && selectedReceipt.buckets.length > 0 && (
                <div className="overflow-hidden rounded-xl border border-gray-100">
                  <div className="border-b border-gray-100 px-4 py-3"><p className="text-sm font-semibold text-gray-800">Bucket-wise QC Details</p></div>
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[520px] text-left text-sm">
                      <thead className="bg-gray-50 text-xs text-gray-500"><tr><th className="px-4 py-2.5 font-medium">Bucket ID</th><th className="px-4 py-2.5 font-medium">Weight</th><th className="px-4 py-2.5 font-medium">QC Result</th><th className="px-4 py-2.5 font-medium">Reason</th></tr></thead>
                      <tbody className="divide-y divide-gray-100">
                        {selectedReceipt.buckets.map((bucket, index) => (
                            <tr key={`${bucket.bucketId}-${index}`}>
                            <td className="px-4 py-2.5 font-medium text-gray-800">{bucket.bucketId}</td><td className="px-4 py-2.5">{bucket.weight} kg</td><td className="px-4 py-2.5">{bucket.qcStatus}</td><td className="px-4 py-2.5 text-gray-500">{bucket.rejectionReason || "—"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
              <div className="rounded-lg border border-gray-100 p-4">
                <p className="text-xs text-gray-400">Accepted Material Value</p>
                <p className="mt-1 text-xl font-semibold text-gray-900">
                  {money(selectedReceipt.acceptedQty * selectedReceipt.rate)}
                </p>
                <p className="mt-1 text-xs text-gray-400">Accepted quantity × rate per unit</p>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-500">Notes</p>
                <p className="mt-1 text-sm text-gray-700">{selectedReceipt.notes || "No notes added."}</p>
              </div>
            </div>
            <div className="border-t border-gray-100 px-5 py-3 text-right">
              <button onClick={() => setSelectedReceipt(null)} className="rounded-lg border border-gray-200 px-4 py-2 text-sm text-gray-600 hover:bg-gray-50">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
