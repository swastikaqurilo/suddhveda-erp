
"use client";

import { useMemo, useState } from "react";
import {
  Warehouse,
  Package,
  Boxes,
  MapPin,
  Plus,
  Search,
  X,
  ArrowRightLeft,
  CheckCircle2,
} from "lucide-react";

type Stock = {
  id: number;
  batchNo: string;
  product: string;
  size: string;
  warehouse: string;
  rack: string;
  quantity: number;
  date: string;
};

type Rack = {
  id: number;
  name: string;
  warehouse: string;
  capacity: number;
};

const initialRacks: Rack[] = [
  { id: 1, name: "A-01", warehouse: "Main Warehouse", capacity: 1500 },
  { id: 2, name: "A-02", warehouse: "Main Warehouse", capacity: 1200 },
  { id: 3, name: "B-01", warehouse: "Main Warehouse", capacity: 1000 },
  { id: 4, name: "C-01", warehouse: "Secondary Warehouse", capacity: 800 },
];

const initialStock: Stock[] = [
  {
    id: 1,
    batchNo: "PRD-2026-001",
    product: "ShuddhVeda Pure Honey",
    size: "500g",
    warehouse: "Main Warehouse",
    rack: "A-01",
    quantity: 490,
    date: "14 Dec 2026",
  },
  {
    id: 2,
    batchNo: "PRD-2026-002",
    product: "ShuddhVeda Pure Honey",
    size: "250g",
    warehouse: "Main Warehouse",
    rack: "A-02",
    quantity: 400,
    date: "14 Dec 2026",
  },
  {
    id: 3,
    batchNo: "PRD-2026-003",
    product: "ShuddhVeda Forest Honey",
    size: "500g",
    warehouse: "Main Warehouse",
    rack: "B-01",
    quantity: 300,
    date: "12 Dec 2026",
  },
  {
    id: 4,
    batchNo: "PRD-2026-004",
    product: "ShuddhVeda Mustard Honey",
    size: "1kg",
    warehouse: "Secondary Warehouse",
    rack: "C-01",
    quantity: 180,
    date: "11 Dec 2026",
  },
];

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-amber-500";

const emptyAllocation = {
  batchNo: "",
  product: "ShuddhVeda Pure Honey",
  size: "500g",
  warehouse: "Main Warehouse",
  rack: "A-01",
  quantity: "",
  date: new Date().toISOString().slice(0, 10),
};

export default function WarehousePage() {
  const [stock, setStock] = useState(initialStock);
  const [racks, setRacks] = useState(initialRacks);
  const [search, setSearch] = useState("");
  const [warehouseFilter, setWarehouseFilter] = useState("All");
  const [showAllocation, setShowAllocation] = useState(false);
  const [showTransfer, setShowTransfer] = useState(false);
  const [allocation, setAllocation] = useState(emptyAllocation);
  const [transfer, setTransfer] = useState({
    stockId: "",
    destinationRack: "A-02",
    quantity: "",
  });
  const [newRack, setNewRack] = useState({
    name: "",
    warehouse: "Main Warehouse",
    capacity: "",
  });
  const [showRackForm, setShowRackForm] = useState(false);

  const totalUnits = stock.reduce((sum, item) => sum + item.quantity, 0);

  const filteredStock = useMemo(() => {
    return stock.filter((item) => {
      const matchesSearch =
        item.batchNo.toLowerCase().includes(search.toLowerCase()) ||
        item.product.toLowerCase().includes(search.toLowerCase()) ||
        item.rack.toLowerCase().includes(search.toLowerCase());

      const matchesWarehouse =
        warehouseFilter === "All" || item.warehouse === warehouseFilter;

      return matchesSearch && matchesWarehouse;
    });
  }, [stock, search, warehouseFilter]);

  function getRackStock(rackName: string, warehouseName: string) {
    return stock
      .filter(
        (item) =>
          item.rack === rackName && item.warehouse === warehouseName
      )
      .reduce((sum, item) => sum + item.quantity, 0);
  }

  function handleAllocation(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const quantity = Number(allocation.quantity);
    const selectedRack = racks.find(
      (rack) =>
        rack.name === allocation.rack &&
        rack.warehouse === allocation.warehouse
    );

    if (
      !allocation.batchNo.trim() ||
      quantity <= 0 ||
      !selectedRack
    ) {
      return;
    }

    const occupied = getRackStock(selectedRack.name, selectedRack.warehouse);

    if (occupied + quantity > selectedRack.capacity) {
      alert("This rack does not have enough available capacity.");
      return;
    }

    setStock((current) => [
      {
        id: Date.now(),
        batchNo: allocation.batchNo.trim(),
        product: allocation.product,
        size: allocation.size,
        warehouse: allocation.warehouse,
        rack: allocation.rack,
        quantity,
        date: new Date(allocation.date).toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }),
      },
      ...current,
    ]);

    setAllocation(emptyAllocation);
    setShowAllocation(false);
  }

  function handleTransfer(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const stockId = Number(transfer.stockId);
    const quantity = Number(transfer.quantity);
    const source = stock.find((item) => item.id === stockId);

    if (!source || quantity <= 0 || quantity > source.quantity) {
      return;
    }

    if (source.rack === transfer.destinationRack) {
      alert("Choose a different destination rack.");
      return;
    }

    const destination = racks.find(
      (rack) =>
        rack.name === transfer.destinationRack &&
        rack.warehouse === source.warehouse
    );

    if (!destination) return;

    const occupied = getRackStock(destination.name, destination.warehouse);

    if (occupied + quantity > destination.capacity) {
      alert("The destination rack does not have enough capacity.");
      return;
    }

    setStock((current) => {
      const updated = current.map((item) =>
        item.id === source.id
          ? { ...item, quantity: item.quantity - quantity }
          : item
      );

      return [
        {
          ...source,
          id: Date.now(),
          rack: destination.name,
          quantity,
        },
        ...updated.filter((item) => item.quantity > 0),
      ];
    });

    setTransfer({
      stockId: "",
      destinationRack: "A-02",
      quantity: "",
    });
    setShowTransfer(false);
  }

  function handleAddRack(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const name = newRack.name.trim().toUpperCase();
    const capacity = Number(newRack.capacity);

    if (!name || capacity <= 0) return;

    const exists = racks.some(
      (rack) =>
        rack.name.toLowerCase() === name.toLowerCase() &&
        rack.warehouse === newRack.warehouse
    );

    if (exists) {
      alert("This rack already exists in the selected warehouse.");
      return;
    }

    setRacks((current) => [
      ...current,
      {
        id: Date.now(),
        name,
        warehouse: newRack.warehouse,
        capacity,
      },
    ]);

    setNewRack({
      name: "",
      warehouse: "Main Warehouse",
      capacity: "",
    });
    setShowRackForm(false);
  }

  const totalCapacity = racks.reduce((sum, rack) => sum + rack.capacity, 0);
  const utilization =
    totalCapacity > 0
      ? Math.round((totalUnits / totalCapacity) * 100)
      : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-amber-700">
            Inventory management / Warehouse
          </p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">
            Warehouse & Rack Stock
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Organize finished honey products by warehouse, rack and batch.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setShowRackForm(true)}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Add Rack
          </button>
          <button
            onClick={() => setShowTransfer(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <ArrowRightLeft size={16} />
            Transfer Stock
          </button>
          <button
            onClick={() => setShowAllocation(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-[#D97706] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#B45309]"
          >
            <Plus size={17} />
            Allocate Stock
          </button>
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          label="Total Finished Stock"
          value={totalUnits.toLocaleString("en-IN")}
          note="Units across all racks"
          icon={<Package size={20} />}
        />
        <SummaryCard
          label="Warehouses"
          value={String(new Set(racks.map((rack) => rack.warehouse)).size)}
          note="Active storage locations"
          icon={<Warehouse size={20} />}
        />
        <SummaryCard
          label="Total Racks"
          value={String(racks.length)}
          note="Configured storage racks"
          icon={<Boxes size={20} />}
        />
        <SummaryCard
          label="Storage Utilization"
          value={`${utilization}%`}
          note="Based on configured capacity"
          icon={<MapPin size={20} />}
        />
      </div>

      {/* Capacity */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="font-bold text-slate-900">Storage Capacity</h2>
            <p className="mt-1 text-xs text-slate-500">
              Combined capacity of all configured racks.
            </p>
          </div>
          <p className="text-sm font-bold text-slate-800">
            {totalUnits.toLocaleString("en-IN")} / {totalCapacity.toLocaleString("en-IN")} units
          </p>
        </div>

        <div className="mt-4 h-3 overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-amber-500 transition-all"
            style={{ width: `${Math.min(utilization, 100)}%` }}
          />
        </div>
        <p className="mt-2 text-xs text-slate-400">
          {Math.max(totalCapacity - totalUnits, 0).toLocaleString("en-IN")} units of configured capacity remaining
        </p>
      </section>

      {/* Rack cards */}
      <section className="space-y-3">
        <div>
          <h2 className="font-bold text-slate-900">Rack Overview</h2>
          <p className="mt-1 text-xs text-slate-500">
            Current stock and available capacity in each rack.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {racks.map((rack) => {
            const occupied = getRackStock(rack.name, rack.warehouse);
            const percent = Math.round((occupied / rack.capacity) * 100);

            return (
              <div
                key={rack.id}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
              >
                <div className="flex items-start justify-between">
                  <div className="rounded-xl bg-orange-50 p-3 text-orange-700">
                    <Boxes size={20} />
                  </div>
                  <span
                    className={`rounded-full px-2 py-1 text-[10px] font-semibold ${
                      percent >= 90
                        ? "bg-amber-50 text-amber-700"
                        : "bg-green-50 text-green-700"
                    }`}
                  >
                    {percent >= 90 ? "Near Capacity" : "Available"}
                  </span>
                </div>

                <h3 className="mt-4 text-lg font-bold text-slate-900">
                  Rack {rack.name}
                </h3>
                <p className="mt-1 text-xs text-slate-500">{rack.warehouse}</p>

                <div className="mt-4 flex items-center justify-between text-xs">
                  <span className="text-slate-500">Occupied</span>
                  <span className="font-bold text-slate-800">
                    {occupied.toLocaleString("en-IN")} / {rack.capacity.toLocaleString("en-IN")}
                  </span>
                </div>

                <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-amber-500"
                    style={{ width: `${Math.min(percent, 100)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Stock table */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="font-bold text-slate-900">Finished Goods Stock</h2>
            <p className="mt-1 text-xs text-slate-500">
              Batch-wise stock stored in your warehouses.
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
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search product, batch or rack"
                className={`${inputClass} pl-9 sm:w-64`}
              />
            </div>

            <select
              value={warehouseFilter}
              onChange={(e) => setWarehouseFilter(e.target.value)}
              className={inputClass}
            >
              <option value="All">All warehouses</option>
              {Array.from(new Set(racks.map((rack) => rack.warehouse))).map(
                (name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                )
              )}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[950px] text-left">
            <thead className="bg-slate-50">
              <tr className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                <th className="px-5 py-3.5">Batch Number</th>
                <th className="px-4 py-3.5">Product</th>
                <th className="px-4 py-3.5">Warehouse</th>
                <th className="px-4 py-3.5">Rack</th>
                <th className="px-4 py-3.5">Quantity</th>
                <th className="px-4 py-3.5">Production Date</th>
                <th className="px-5 py-3.5 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredStock.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-4 text-sm font-bold text-slate-800">
                    {item.batchNo}
                  </td>
                  <td className="px-4 py-4">
                    <p className="text-sm font-medium text-slate-800">
                      {item.product}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">{item.size} jar</p>
                  </td>
                  <td className="px-4 py-4 text-sm text-slate-600">
                    {item.warehouse}
                  </td>
                  <td className="px-4 py-4">
                    <span className="rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-700">
                      {item.rack}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-sm font-bold text-slate-800">
                    {item.quantity.toLocaleString("en-IN")} units
                  </td>
                  <td className="px-4 py-4 text-sm text-slate-500">
                    {item.date}
                  </td>
                  <td className="px-5 py-4 text-right">
                    <span className="rounded-full bg-green-50 px-2.5 py-1 text-[11px] font-semibold text-green-700">
                      In Stock
                    </span>
                  </td>
                </tr>
              ))}

              {filteredStock.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center">
                    <p className="text-sm font-semibold text-slate-700">
                      No stock records found
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      Try another search or warehouse.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-slate-100 px-5 py-3">
          <p className="text-xs text-slate-400">
            Showing {filteredStock.length} of {stock.length} stock records
          </p>
        </div>
      </section>

      {/* Allocation modal */}
      {showAllocation && (
        <Modal title="Allocate Finished Stock" onClose={() => setShowAllocation(false)}>
          <form onSubmit={handleAllocation} className="space-y-4">
            <FormField label="Production Batch Number">
              <input
                required
                value={allocation.batchNo}
                onChange={(e) => setAllocation({ ...allocation, batchNo: e.target.value })}
                placeholder="e.g. PRD-2026-005"
                className={inputClass}
              />
            </FormField>

            <div className="grid grid-cols-2 gap-3">
              <FormField label="Product">
                <select
                  value={allocation.product}
                  onChange={(e) => setAllocation({ ...allocation, product: e.target.value })}
                  className={inputClass}
                >
                  <option>ShuddhVeda Pure Honey</option>
                  <option>ShuddhVeda Forest Honey</option>
                  <option>ShuddhVeda Mustard Honey</option>
                </select>
              </FormField>

              <FormField label="Jar Size">
                <select
                  value={allocation.size}
                  onChange={(e) => setAllocation({ ...allocation, size: e.target.value })}
                  className={inputClass}
                >
                  <option>250g</option>
                  <option>500g</option>
                  <option>1kg</option>
                </select>
              </FormField>

              <FormField label="Warehouse">
                <select
                  value={allocation.warehouse}
                  onChange={(e) =>
                    setAllocation({
                      ...allocation,
                      warehouse: e.target.value,
                      rack:
                        racks.find((r) => r.warehouse === e.target.value)?.name || "",
                    })
                  }
                  className={inputClass}
                >
                  {Array.from(new Set(racks.map((rack) => rack.warehouse))).map(
                    (name) => (
                      <option key={name}>{name}</option>
                    )
                  )}
                </select>
              </FormField>

              <FormField label="Rack">
                <select
                  required
                  value={allocation.rack}
                  onChange={(e) => setAllocation({ ...allocation, rack: e.target.value })}
                  className={inputClass}
                >
                  {racks
                    .filter((rack) => rack.warehouse === allocation.warehouse)
                    .map((rack) => (
                      <option key={rack.id} value={rack.name}>
                        {rack.name}
                      </option>
                    ))}
                </select>
              </FormField>

              <FormField label="Quantity (units)">
                <input
                  required
                  type="number"
                  min="1"
                  value={allocation.quantity}
                  onChange={(e) => setAllocation({ ...allocation, quantity: e.target.value })}
                  placeholder="Enter quantity"
                  className={inputClass}
                />
              </FormField>

              <FormField label="Production Date">
                <input
                  required
                  type="date"
                  value={allocation.date}
                  onChange={(e) => setAllocation({ ...allocation, date: e.target.value })}
                  className={inputClass}
                />
              </FormField>
            </div>

            <ModalActions onCancel={() => setShowAllocation(false)} submitLabel="Allocate Stock" />
          </form>
        </Modal>
      )}

      {/* Transfer modal */}
      {showTransfer && (
        <Modal title="Transfer Stock Between Racks" onClose={() => setShowTransfer(false)}>
          <form onSubmit={handleTransfer} className="space-y-4">
            <FormField label="Select Stock Record">
              <select
                required
                value={transfer.stockId}
                onChange={(e) => {
                  const selected = stock.find((item) => item.id === Number(e.target.value));
                  setTransfer({
                    ...transfer,
                    stockId: e.target.value,
                    destinationRack:
                      racks.find(
                        (rack) =>
                          rack.warehouse === selected?.warehouse &&
                          rack.name !== selected?.rack
                      )?.name || "",
                  });
                }}
                className={inputClass}
              >
                <option value="">Choose batch and rack</option>
                {stock.filter((item) => item.quantity > 0).map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.batchNo} - {item.rack} ({item.quantity} units)
                  </option>
                ))}
              </select>
            </FormField>

            <FormField label="Destination Rack">
              <select
                required
                value={transfer.destinationRack}
                onChange={(e) => setTransfer({ ...transfer, destinationRack: e.target.value })}
                className={inputClass}
              >
                {racks
                  .filter((rack) => {
                    const source = stock.find((item) => item.id === Number(transfer.stockId));
                    return source && rack.warehouse === source.warehouse && rack.name !== source.rack;
                  })
                  .map((rack) => (
                    <option key={rack.id} value={rack.name}>
                      {rack.name} - {rack.warehouse}
                    </option>
                  ))}
              </select>
            </FormField>

            <FormField label="Transfer Quantity">
              <input
                required
                type="number"
                min="1"
                value={transfer.quantity}
                onChange={(e) => setTransfer({ ...transfer, quantity: e.target.value })}
                placeholder="Enter units to transfer"
                className={inputClass}
              />
            </FormField>

            <ModalActions onCancel={() => setShowTransfer(false)} submitLabel="Transfer Stock" />
          </form>
        </Modal>
      )}

      {/* Add rack modal */}
      {showRackForm && (
        <Modal title="Add New Rack" onClose={() => setShowRackForm(false)}>
          <form onSubmit={handleAddRack} className="space-y-4">
            <FormField label="Rack Name">
              <input
                required
                value={newRack.name}
                onChange={(e) => setNewRack({ ...newRack, name: e.target.value })}
                placeholder="e.g. D-01"
                className={inputClass}
              />
            </FormField>

            <FormField label="Warehouse">
              <select
                value={newRack.warehouse}
                onChange={(e) => setNewRack({ ...newRack, warehouse: e.target.value })}
                className={inputClass}
              >
                {Array.from(new Set(racks.map((rack) => rack.warehouse))).map(
                  (name) => (
                    <option key={name}>{name}</option>
                  )
                )}
              </select>
            </FormField>

            <FormField label="Capacity (units)">
              <input
                required
                min="1"
                type="number"
                value={newRack.capacity}
                onChange={(e) => setNewRack({ ...newRack, capacity: e.target.value })}
                placeholder="Maximum units"
                className={inputClass}
              />
            </FormField>

            <ModalActions onCancel={() => setShowRackForm(false)} submitLabel="Add Rack" />
          </form>
        </Modal>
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
        <div className="rounded-xl bg-orange-50 p-3 text-orange-700">{icon}</div>
      </div>
    </div>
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

function Modal({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/40 p-4">
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 p-5">
          <h2 className="text-lg font-bold text-slate-900">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
            aria-label="Close modal"
          >
            <X size={19} />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

function ModalActions({
  onCancel,
  submitLabel,
}: {
  onCancel: () => void;
  submitLabel: string;
}) {
  return (
    <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
      <button
        type="button"
        onClick={onCancel}
        className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
      >
        Cancel
      </button>
      <button
        type="submit"
        className="rounded-xl bg-[#D97706] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#B45309]"
      >
        {submitLabel}
      </button>
    </div>
  );
}
