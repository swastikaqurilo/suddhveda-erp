
"use client";

import { useMemo, useState } from "react";
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  Boxes,
  Package,
  RotateCcw,
  Search,
  Store,
  Truck,
  X,
} from "lucide-react";

type Platform =
  | "Blinkit"
  | "Zepto"
  | "BigBasket"
  | "Amazon"
  | "Flipkart";

type StockStatus =
  | "Available"
  | "Low Stock"
  | "Reconciliation Needed";

type MarketplaceStock = {
  id: number;
  platform: Platform;
  warehouse: string;
  product: string;
  sku: string;
  batch: string;
  dispatched: number;
  received: number;
  sold: number;
  returned: number;
  available: number;
  lastUpdated: string;
};

const platforms: Platform[] = [
  "Blinkit",
  "Zepto",
  "BigBasket",
  "Amazon",
  "Flipkart",
];

const initialStock: MarketplaceStock[] = [
  {
    id: 1,
    platform: "Blinkit",
    warehouse: "Blinkit - Delhi NCR",
    product: "Pure Honey 500g",
    sku: "SV-PH-500",
    batch: "PRD-2026-001",
    dispatched: 300,
    received: 300,
    sold: 115,
    returned: 5,
    available: 190,
    lastUpdated: "14 Dec 2026",
  },
  {
    id: 2,
    platform: "Zepto",
    warehouse: "Zepto - Noida Hub",
    product: "Pure Honey 250g",
    sku: "SV-PH-250",
    batch: "PRD-2026-002",
    dispatched: 250,
    received: 240,
    sold: 90,
    returned: 2,
    available: 152,
    lastUpdated: "14 Dec 2026",
  },
  {
    id: 3,
    platform: "BigBasket",
    warehouse: "BigBasket - Gurgaon",
    product: "Forest Honey 500g",
    sku: "SV-FH-500",
    batch: "PRD-2026-003",
    dispatched: 150,
    received: 150,
    sold: 118,
    returned: 3,
    available: 35,
    lastUpdated: "13 Dec 2026",
  },
  {
    id: 4,
    platform: "Amazon",
    warehouse: "Amazon - Delhi FC",
    product: "Mustard Honey 1kg",
    sku: "SV-MH-1K",
    batch: "PRD-2026-004",
    dispatched: 80,
    received: 80,
    sold: 24,
    returned: 1,
    available: 57,
    lastUpdated: "12 Dec 2026",
  },
  {
    id: 5,
    platform: "Blinkit",
    warehouse: "Blinkit - Delhi NCR",
    product: "Forest Honey 500g",
    sku: "SV-FH-500",
    batch: "PRD-2026-003",
    dispatched: 100,
    received: 100,
    sold: 82,
    returned: 0,
    available: 18,
    lastUpdated: "14 Dec 2026",
  },
  {
    id: 6,
    platform: "Flipkart",
    warehouse: "Flipkart - Delhi Hub",
    product: "Pure Honey 500g",
    sku: "SV-PH-500",
    batch: "PRD-2026-001",
    dispatched: 120,
    received: 120,
    sold: 45,
    returned: 4,
    available: 79,
    lastUpdated: "11 Dec 2026",
  },
];

type ModalMode = "receipt" | "adjustment" | null;

export default function MarketplaceStockPage() {
  const [stock, setStock] = useState(initialStock);
  const [selectedPlatform, setSelectedPlatform] = useState("All");
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState<ModalMode>(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const [form, setForm] = useState({
    platform: "Blinkit" as Platform,
    warehouse: "",
    product: "Pure Honey 500g",
    sku: "SV-PH-500",
    batch: "PRD-2026-001",
    quantity: "",
    date: "2026-12-15",
    adjustmentType: "Sale",
    reference: "",
  });

  const totalReceived = stock.reduce((sum, item) => sum + item.received, 0);
  const totalSold = stock.reduce((sum, item) => sum + item.sold, 0);
  const totalAvailable = stock.reduce((sum, item) => sum + item.available, 0);
  const totalReturned = stock.reduce((sum, item) => sum + item.returned, 0);
  const totalDispatched = stock.reduce((sum, item) => sum + item.dispatched, 0);

  const filteredStock = useMemo(() => {
    return stock.filter((item) => {
      const matchesPlatform =
        selectedPlatform === "All" || item.platform === selectedPlatform;

      const searchText = search.toLowerCase();
      const matchesSearch =
        item.product.toLowerCase().includes(searchText) ||
        item.sku.toLowerCase().includes(searchText) ||
        item.batch.toLowerCase().includes(searchText) ||
        item.warehouse.toLowerCase().includes(searchText);

      return matchesPlatform && matchesSearch;
    });
  }, [stock, selectedPlatform, search]);

  const getStatus = (quantity: number): StockStatus => {
    if (quantity <= 25) return "Low Stock";
    return "Available";
  };

  const openModal = (mode: ModalMode, item?: MarketplaceStock) => {
    setModal(mode);
    setSelectedId(item?.id ?? null);

    if (item) {
      setForm({
        platform: item.platform,
        warehouse: item.warehouse,
        product: item.product,
        sku: item.sku,
        batch: item.batch,
        quantity: "",
        date: "2026-12-15",
        adjustmentType: "Sale",
        reference: "",
      });
    } else {
      setForm({
        platform: "Blinkit",
        warehouse: "",
        product: "Pure Honey 500g",
        sku: "SV-PH-500",
        batch: "PRD-2026-001",
        quantity: "",
        date: "2026-12-15",
        adjustmentType: "Sale",
        reference: "",
      });
    }
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const quantity = Number(form.quantity);
    if (!quantity || quantity <= 0) return;

    if (modal === "receipt") {
      const existing = stock.find(
        (item) =>
          item.platform === form.platform &&
          item.batch === form.batch &&
          item.warehouse === form.warehouse
      );

      if (existing) {
        setStock((current) =>
          current.map((item) =>
            item.id === existing.id
              ? {
                  ...item,
                  received: item.received + quantity,
                  available: item.available + quantity,
                  lastUpdated: "15 Dec 2026",
                }
              : item
          )
        );
      } else {
        setStock((current) => [
          ...current,
          {
            id: Date.now(),
            platform: form.platform,
            warehouse: form.warehouse || `${form.platform} Warehouse`,
            product: form.product,
            sku: form.sku,
            batch: form.batch,
            dispatched: quantity,
            received: quantity,
            sold: 0,
            returned: 0,
            available: quantity,
            lastUpdated: "15 Dec 2026",
          },
        ]);
      }
    }

    if (modal === "adjustment" && selectedId !== null) {
      setStock((current) =>
        current.map((item) => {
          if (item.id !== selectedId) return item;

          if (form.adjustmentType === "Sale") {
            const adjusted = Math.min(quantity, item.available);
            return {
              ...item,
              sold: item.sold + adjusted,
              available: item.available - adjusted,
              lastUpdated: "15 Dec 2026",
            };
          }

          if (form.adjustmentType === "Return") {
            return {
              ...item,
              returned: item.returned + quantity,
              available: item.available + quantity,
              lastUpdated: "15 Dec 2026",
            };
          }

          if (form.adjustmentType === "Stock Correction") {
            return {
              ...item,
              available: Math.max(0, item.available + quantity),
              lastUpdated: "15 Dec 2026",
            };
          }

          return item;
        })
      );
    }

    setModal(null);
    setSelectedId(null);
  };

  const selectedItem = stock.find((item) => item.id === selectedId);

  return (
    <div className="space-y-6 text-[#172033]">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Marketplace Inventory
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Monitor finished stock stored at marketplace warehouses and dark
            stores.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => openModal("adjustment")}
            className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium hover:bg-gray-50"
          >
            <RotateCcw size={16} />
            Record Adjustment
          </button>
          <button
            onClick={() => openModal("receipt")}
            className="inline-flex items-center gap-2 rounded-lg bg-[#002244] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#00345f]"
          >
            <ArrowDownToLine size={16} />
            Record Receipt
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <SummaryCard
          title="Stock Dispatched"
          value={totalDispatched.toLocaleString("en-IN")}
          subtitle="Units sent to platforms"
          icon={<Truck size={19} />}
        />
        <SummaryCard
          title="Stock Received"
          value={totalReceived.toLocaleString("en-IN")}
          subtitle="Units accepted by platforms"
          icon={<ArrowDownToLine size={19} />}
        />
        <SummaryCard
          title="Available Stock"
          value={totalAvailable.toLocaleString("en-IN")}
          subtitle="Units at platform locations"
          icon={<Boxes size={19} />}
        />
        <SummaryCard
          title="Units Sold"
          value={totalSold.toLocaleString("en-IN")}
          subtitle="Illustrative sales data"
          icon={<ArrowUpFromLine size={19} />}
        />
        <SummaryCard
          title="Units Returned"
          value={totalReturned.toLocaleString("en-IN")}
          subtitle="Recorded marketplace returns"
          icon={<RotateCcw size={19} />}
        />
      </div>

      <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
        <p className="text-sm text-amber-900">
          <span className="font-semibold">Stock tracking note:</span> Dispatched
          quantities are not counted as available marketplace stock until the
          receiving quantity is recorded.
        </p>
      </div>

      <section className="rounded-xl border border-gray-200 bg-white p-5">
        <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-semibold">Marketplace locations</h2>
            <p className="mt-1 text-xs text-gray-500">
              Select a platform to view its warehouse stock.
            </p>
          </div>
          <button
            onClick={() => setSelectedPlatform("All")}
            className="text-sm font-medium text-[#00529b] hover:underline"
          >
            View all platforms
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
          {platforms.map((platform) => {
            const platformUnits = stock
              .filter((item) => item.platform === platform)
              .reduce((sum, item) => sum + item.available, 0);

            const active = selectedPlatform === platform;

            return (
              <button
                key={platform}
                onClick={() =>
                  setSelectedPlatform(active ? "All" : platform)
                }
                className={`rounded-xl border p-4 text-left transition ${
                  active
                    ? "border-[#002244] bg-blue-50"
                    : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                }`}
              >
                <div className="flex items-center justify-between">
                  <Store size={18} className="text-gray-500" />
                  {active && (
                    <span className="h-2 w-2 rounded-full bg-[#002244]" />
                  )}
                </div>
                <p className="mt-3 text-sm font-semibold">{platform}</p>
                <p className="mt-1 text-xl font-semibold tabular-nums">
                  {platformUnits.toLocaleString("en-IN")}
                </p>
                <p className="text-xs text-gray-500">Available units</p>
              </button>
            );
          })}
        </div>
      </section>

      <section className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="flex flex-col justify-between gap-3 border-b border-gray-100 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-semibold">Marketplace stock details</h2>
            <p className="mt-1 text-xs text-gray-500">
              Stock by platform, warehouse, product and production batch.
            </p>
          </div>

          <div className="relative w-full sm:max-w-xs">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search product, SKU or batch..."
              className="w-full rounded-lg border border-gray-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-[#002244]"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1050px] text-left text-sm">
            <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
              <tr>
                <th className="px-5 py-3 font-medium">Platform / Location</th>
                <th className="px-5 py-3 font-medium">Product / Batch</th>
                <th className="px-5 py-3 text-right font-medium">Dispatched</th>
                <th className="px-5 py-3 text-right font-medium">Received</th>
                <th className="px-5 py-3 text-right font-medium">Sold</th>
                <th className="px-5 py-3 text-right font-medium">Returned</th>
                <th className="px-5 py-3 text-right font-medium">Available</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {filteredStock.map((item) => {
                const status = getStatus(item.available);

                return (
                  <tr key={item.id} className="hover:bg-gray-50/70">
                    <td className="px-5 py-4">
                      <p className="font-medium">{item.platform}</p>
                      <p className="mt-1 text-xs text-gray-500">
                        {item.warehouse}
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-medium">{item.product}</p>
                      <p className="mt-1 text-xs text-gray-500">
                        {item.sku} · {item.batch}
                      </p>
                    </td>
                    <td className="px-5 py-4 text-right tabular-nums">
                      {item.dispatched}
                    </td>
                    <td className="px-5 py-4 text-right tabular-nums">
                      {item.received}
                    </td>
                    <td className="px-5 py-4 text-right tabular-nums">
                      {item.sold}
                    </td>
                    <td className="px-5 py-4 text-right tabular-nums">
                      {item.returned}
                    </td>
                    <td className="px-5 py-4 text-right font-semibold tabular-nums">
                      {item.available}
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={status} />
                    </td>
                    <td className="px-5 py-4">
                      <button
                        onClick={() => openModal("adjustment", item)}
                        className="whitespace-nowrap text-sm font-medium text-[#00529b] hover:underline"
                      >
                        Adjust stock
                      </button>
                    </td>
                  </tr>
                );
              })}

              {filteredStock.length === 0 && (
                <tr>
                  <td
                    colSpan={9}
                    className="px-5 py-12 text-center text-sm text-gray-500"
                  >
                    No marketplace stock records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col gap-1 border-t border-gray-100 px-5 py-3 text-xs text-gray-500 sm:flex-row sm:justify-between">
          <span>
            Showing {filteredStock.length} of {stock.length} stock records
          </span>
          <span>Last updated: 15 Dec 2026</span>
        </div>
      </section>

      <section className="rounded-xl border border-gray-200 bg-white p-5">
        <div className="mb-4 flex items-center gap-2">
          <Package size={18} className="text-gray-500" />
          <h2 className="font-semibold">Stock movement summary</h2>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <MovementItem
            title="In transit"
            description="Dispatched but not yet received"
            value={Math.max(totalDispatched - totalReceived, 0)}
            icon={<Truck size={18} />}
          />
          <MovementItem
            title="At marketplace"
            description="Currently available at platform locations"
            value={totalAvailable}
            icon={<Store size={18} />}
          />
          <MovementItem
            title="Returned"
            description="Returns recorded from marketplaces"
            value={totalReturned}
            icon={<RotateCcw size={18} />}
          />
        </div>
      </section>

      <p className="text-xs text-gray-400">
        Demo interface: all records and updates are stored only in this
        screen's local React state. Marketplace sales and stock figures are
        illustrative, not live platform data.
      </p>

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-100 p-5">
              <div>
                <h2 className="font-semibold">
                  {modal === "receipt"
                    ? "Record Marketplace Receipt"
                    : "Record Stock Adjustment"}
                </h2>
                <p className="mt-1 text-xs text-gray-500">
                  {modal === "receipt"
                    ? "Enter the quantity accepted at the platform warehouse."
                    : "Record a sale, return or stock correction."}
                </p>
              </div>
              <button
                onClick={() => setModal(null)}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 p-5">
              {modal === "receipt" && (
                <>
                  <FormField label="Marketplace">
                    <select
                      value={form.platform}
                      onChange={(event) =>
                        setForm({
                          ...form,
                          platform: event.target.value as Platform,
                        })
                      }
                      className="form-input"
                    >
                      {platforms.map((platform) => (
                        <option key={platform}>{platform}</option>
                      ))}
                    </select>
                  </FormField>

                  <FormField label="Warehouse / Dark Store">
                    <input
                      required
                      value={form.warehouse}
                      onChange={(event) =>
                        setForm({ ...form, warehouse: event.target.value })
                      }
                      placeholder="e.g. Blinkit - Delhi NCR"
                      className="form-input"
                    />
                  </FormField>

                  <FormField label="Product">
                    <select
                      value={form.product}
                      onChange={(event) => {
                        const products: Record<
                          string,
                          { sku: string; batch: string }
                        > = {
                          "Pure Honey 500g": {
                            sku: "SV-PH-500",
                            batch: "PRD-2026-001",
                          },
                          "Pure Honey 250g": {
                            sku: "SV-PH-250",
                            batch: "PRD-2026-002",
                          },
                          "Forest Honey 500g": {
                            sku: "SV-FH-500",
                            batch: "PRD-2026-003",
                          },
                          "Mustard Honey 1kg": {
                            sku: "SV-MH-1K",
                            batch: "PRD-2026-004",
                          },
                        };
                        const product = event.target.value;
                        setForm({
                          ...form,
                          product,
                          sku: products[product].sku,
                          batch: products[product].batch,
                        });
                      }}
                      className="form-input"
                    >
                      <option>Pure Honey 500g</option>
                      <option>Pure Honey 250g</option>
                      <option>Forest Honey 500g</option>
                      <option>Mustard Honey 1kg</option>
                    </select>
                  </FormField>

                  <FormField label="Production Batch">
                    <input
                      readOnly
                      value={form.batch}
                      className="form-input bg-gray-50"
                    />
                  </FormField>
                </>
              )}

              {modal === "adjustment" && (
                <>
                  <FormField label="Stock record">
                    <select
                      value={selectedId ?? ""}
                      onChange={(event) => {
                        const item = stock.find(
                          (entry) => entry.id === Number(event.target.value)
                        );
                        if (item) {
                          setSelectedId(item.id);
                          setForm({
                            ...form,
                            platform: item.platform,
                            warehouse: item.warehouse,
                            product: item.product,
                            sku: item.sku,
                            batch: item.batch,
                          });
                        }
                      }}
                      className="form-input"
                    >
                      <option value="">Select stock record</option>
                      {stock.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.platform} — {item.product} ({item.batch})
                        </option>
                      ))}
                    </select>
                  </FormField>

                  {selectedItem && (
                    <div className="rounded-lg bg-gray-50 p-3 text-sm">
                      <p className="font-medium">{selectedItem.product}</p>
                      <p className="mt-1 text-xs text-gray-500">
                        {selectedItem.platform} · {selectedItem.warehouse}
                      </p>
                      <p className="mt-2 text-xs text-gray-600">
                        Current available stock:{" "}
                        <strong>{selectedItem.available} units</strong>
                      </p>
                    </div>
                  )}

                  <FormField label="Adjustment type">
                    <select
                      value={form.adjustmentType}
                      onChange={(event) =>
                        setForm({
                          ...form,
                          adjustmentType: event.target.value,
                        })
                      }
                      className="form-input"
                    >
                      <option>Sale</option>
                      <option>Return</option>
                      <option>Stock Correction</option>
                    </select>
                  </FormField>
                </>
              )}

              <FormField
                label={
                  modal === "receipt"
                    ? "Accepted quantity"
                    : "Adjustment quantity"
                }
              >
                <input
                  required
                  type="number"
                  min="1"
                  value={form.quantity}
                  onChange={(event) =>
                    setForm({ ...form, quantity: event.target.value })
                  }
                  placeholder="Enter units"
                  className="form-input"
                />
              </FormField>

              <FormField label="Date">
                <input
                  required
                  type="date"
                  value={form.date}
                  onChange={(event) =>
                    setForm({ ...form, date: event.target.value })
                  }
                  className="form-input"
                />
              </FormField>

              <FormField label="Reference / Note (optional)">
                <input
                  value={form.reference}
                  onChange={(event) =>
                    setForm({ ...form, reference: event.target.value })
                  }
                  placeholder="Enter reference number or note"
                  className="form-input"
                />
              </FormField>

              <div className="flex justify-end gap-2 border-t border-gray-100 pt-4">
                <button
                  type="button"
                  onClick={() => setModal(null)}
                  className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={
                    !form.quantity ||
                    Number(form.quantity) <= 0 ||
                    (modal === "adjustment" && selectedId === null)
                  }
                  className="rounded-lg bg-[#002244] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#00345f] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Save Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style jsx>{`
        .form-input {
          width: 100%;
          border: 1px solid #e5e7eb;
          border-radius: 8px;
          padding: 10px 12px;
          font-size: 14px;
          outline: none;
          background: white;
        }
        .form-input:focus {
          border-color: #002244;
        }
      `}</style>
    </div>
  );
}

function SummaryCard({
  title,
  value,
  subtitle,
  icon,
}: {
  title: string;
  value: string;
  subtitle: string;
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
      <p className="mt-1 text-xs text-gray-500">{subtitle}</p>
    </div>
  );
}

function StatusBadge({ status }: { status: StockStatus }) {
  const styles =
    status === "Available"
      ? "bg-green-50 text-green-700"
      : status === "Low Stock"
        ? "bg-amber-50 text-amber-700"
        : "bg-red-50 text-red-700";

  return (
    <span className={`whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${styles}`}>
      {status}
    </span>
  );
}

function MovementItem({
  title,
  description,
  value,
  icon,
}: {
  title: string;
  description: string;
  value: number;
  icon: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-3 rounded-lg border border-gray-100 p-4">
      <span className="rounded-lg bg-gray-100 p-3 text-gray-600">{icon}</span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium">{title}</p>
        <p className="mt-1 text-xs text-gray-500">{description}</p>
      </div>
      <p className="text-lg font-semibold tabular-nums">
        {value.toLocaleString("en-IN")}
      </p>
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
      <span className="text-sm font-medium text-gray-700">{label}</span>
      {children}
    </label>
  );
}
