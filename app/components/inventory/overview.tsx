
"use client";

import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  Boxes,
  Factory,
  Package,
  ShoppingBasket,
  Truck,
  Warehouse,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const summaryCards = [
  {
    title: "Finished Goods",
    value: "4,850",
    unit: "units",
    note: "Across all products",
    icon: Package,
    trend: "+8.2%",
    positive: true,
    iconBg: "bg-amber-50",
    iconColor: "text-amber-700",
  },
  {
    title: "Raw Materials",
    value: "1,280",
    unit: "kg",
    note: "Honey available",
    icon: Boxes,
    trend: "In stock",
    positive: true,
    iconBg: "bg-orange-50",
    iconColor: "text-orange-700",
  },
  {
    title: "In Production",
    value: "620",
    unit: "units",
    note: "Currently being packed",
    icon: Factory,
    trend: "3 batches",
    positive: true,
    iconBg: "bg-blue-50",
    iconColor: "text-blue-700",
  },
  {
    title: "Marketplace Stock",
    value: "2,140",
    unit: "units",
    note: "At external warehouses",
    icon: ShoppingBasket,
    trend: "+4.5%",
    positive: true,
    iconBg: "bg-green-50",
    iconColor: "text-green-700",
  },
];

const stockMovement = [
  { day: "Mon", inward: 420, outward: 280 },
  { day: "Tue", inward: 360, outward: 310 },
  { day: "Wed", inward: 520, outward: 390 },
  { day: "Thu", inward: 300, outward: 250 },
  { day: "Fri", inward: 610, outward: 430 },
  { day: "Sat", inward: 470, outward: 350 },
  { day: "Sun", inward: 540, outward: 400 },
];

const rawMaterials = [
  { name: "Bulk Honey", category: "Raw material", stock: "1,280 kg", status: "Healthy", percent: 78 },
  { name: "Glass Jars (500g)", category: "Packaging", stock: "2,450 pcs", status: "Healthy", percent: 68 },
  { name: "Jar Lids", category: "Packaging", stock: "860 pcs", status: "Low stock", percent: 24 },
  { name: "Product Labels", category: "Packaging", stock: "1,120 pcs", status: "Low stock", percent: 32 },
];

const marketplaces = [
  { name: "Blinkit", stock: "780 units", inTransit: "120 units", color: "bg-yellow-400" },
  { name: "Zepto", stock: "560 units", inTransit: "80 units", color: "bg-purple-500" },
  { name: "BigBasket", stock: "430 units", inTransit: "0 units", color: "bg-green-600" },
  { name: "Amazon", stock: "370 units", inTransit: "60 units", color: "bg-orange-500" },
];

const recentActivity = [
  { title: "Finished goods dispatched", detail: "120 units sent to Blinkit warehouse", time: "Today, 11:40 AM", type: "out" },
  { title: "Raw honey received", detail: "250 kg added to raw material stock", time: "Today, 10:15 AM", type: "in" },
  { title: "Production batch completed", detail: "Batch PR-026 · 300 units produced", time: "Yesterday, 4:30 PM", type: "production" },
  { title: "Stock transferred", detail: "80 units moved to Warehouse Rack B2", time: "Yesterday, 1:20 PM", type: "in" },
];

function SectionHeading({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  return (
    <div>
      <h2 className="text-base font-bold text-slate-900">{title}</h2>
      {subtitle && <p className="mt-1 text-xs text-slate-500">{subtitle}</p>}
    </div>
  );
}

export default function InventoryOverview() {
  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-amber-700">Inventory management</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Inventory Overview
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Monitor raw materials, production, warehouse and marketplace stock.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600">
            Sample dashboard data
          </span>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {summaryCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.title}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">{card.title}</p>
                  <div className="mt-3 flex items-baseline gap-1.5">
                    <span className="text-2xl font-bold tracking-tight text-slate-900">
                      {card.value}
                    </span>
                    <span className="text-xs font-medium text-slate-500">{card.unit}</span>
                  </div>
                </div>
                <div className={`rounded-xl p-3 ${card.iconBg}`}>
                  <Icon size={20} className={card.iconColor} />
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between gap-2">
                <span className="text-xs text-slate-500">{card.note}</span>
                <span className={`text-xs font-semibold ${card.positive ? "text-green-700" : "text-red-600"}`}>
                  {card.trend}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Alerts */}
      <div className="flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="rounded-lg bg-amber-100 p-2 text-amber-700">
            <AlertTriangle size={19} />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-900">Stock needs attention</p>
            <p className="mt-1 text-xs text-slate-600">
              Jar lids and product labels are below their suggested stock levels.
            </p>
          </div>
        </div>
        <span className="w-fit rounded-lg border border-amber-200 bg-white px-3 py-2 text-xs font-semibold text-amber-800">
          2 low-stock items
        </span>
      </div>

      {/* Movement chart and stock flow */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 xl:col-span-2">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <SectionHeading
              title="Stock Movement"
              subtitle="Illustrative inward and outward movement for this week"
            />
            <div className="flex items-center gap-4 text-xs text-slate-500">
              <span className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
                Inward
              </span>
              <span className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-slate-400" />
                Outward
              </span>
            </div>
          </div>

          <div className="mt-5 h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stockMovement} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="inwardFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#D97706" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#D97706" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="outwardFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#94A3B8" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#94A3B8" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#E2E8F0" strokeDasharray="4 4" vertical={false} />
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: "#94A3B8", fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: "#94A3B8", fontSize: 12 }} />
                <Tooltip
                  contentStyle={{ borderRadius: 12, border: "1px solid #E2E8F0", fontSize: 12 }}
                />
                <Area type="monotone" dataKey="inward" name="Inward" stroke="#D97706" strokeWidth={2.5} fill="url(#inwardFill)" />
                <Area type="monotone" dataKey="outward" name="Outward" stroke="#94A3B8" strokeWidth={2.5} fill="url(#outwardFill)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <SectionHeading
            title="Inventory Flow"
            subtitle="How stock moves through your business"
          />
          <div className="mt-5 space-y-3">
            {[
              { label: "Raw Materials", value: "1,280 kg", icon: Boxes, color: "bg-orange-50 text-orange-700" },
              { label: "Production", value: "620 units", icon: Factory, color: "bg-blue-50 text-blue-700" },
              { label: "Warehouse Stock", value: "2,710 units", icon: Warehouse, color: "bg-slate-100 text-slate-700" },
              { label: "Marketplace Stock", value: "2,140 units", icon: Truck, color: "bg-green-50 text-green-700" },
            ].map((item, index, arr) => {
              const Icon = item.icon;
              return (
                <div key={item.label}>
                  <div className="flex items-center gap-3 rounded-xl border border-slate-100 p-3">
                    <div className={`rounded-lg p-2 ${item.color}`}>
                      <Icon size={18} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium text-slate-500">{item.label}</p>
                      <p className="mt-0.5 text-sm font-bold text-slate-900">{item.value}</p>
                    </div>
                  </div>
                  {index < arr.length - 1 && (
                    <div className="ml-6 h-3 border-l border-dashed border-slate-300" />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Raw materials and marketplace stock */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="flex items-center justify-between border-b border-slate-100 p-5">
            <SectionHeading title="Raw Material Stock" subtitle="Current material availability" />
            <span className="rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-600">
              4 items
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[420px] text-left">
              <thead className="bg-slate-50">
                <tr className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  <th className="px-5 py-3">Material</th>
                  <th className="px-3 py-3">Available</th>
                  <th className="px-5 py-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rawMaterials.map((item) => (
                  <tr key={item.name}>
                    <td className="px-5 py-3.5">
                      <p className="text-sm font-semibold text-slate-800">{item.name}</p>
                      <p className="mt-0.5 text-xs text-slate-400">{item.category}</p>
                    </td>
                    <td className="px-3 py-3.5 text-sm font-medium text-slate-700">{item.stock}</td>
                    <td className="px-5 py-3.5 text-right">
                      <span className={`whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                        item.status === "Healthy"
                          ? "bg-green-50 text-green-700"
                          : "bg-amber-50 text-amber-700"
                      }`}>
                        {item.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="flex items-center justify-between border-b border-slate-100 p-5">
            <SectionHeading title="Marketplace Stock" subtitle="Finished goods at external warehouses" />
            <span className="rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-600">
              4 platforms
            </span>
          </div>
          <div className="divide-y divide-slate-100">
            {marketplaces.map((marketplace) => (
              <div key={marketplace.name} className="flex items-center gap-3 px-5 py-4">
                <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${marketplace.color}`} />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-slate-800">{marketplace.name}</p>
                  <p className="mt-0.5 text-xs text-slate-400">
                    In transit: {marketplace.inTransit}
                  </p>
                </div>
                <p className="whitespace-nowrap text-sm font-bold text-slate-800">
                  {marketplace.stock}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent activity */}
      <div className="rounded-2xl border border-slate-200 bg-white">
        <div className="border-b border-slate-100 p-5">
          <SectionHeading title="Recent Inventory Activity" subtitle="Latest stock movements and production updates" />
        </div>
        <div className="divide-y divide-slate-100">
          {recentActivity.map((activity, index) => (
            <div key={index} className="flex items-center gap-3 px-5 py-4">
              <div className={`rounded-xl p-2.5 ${
                activity.type === "out"
                  ? "bg-orange-50 text-orange-700"
                  : activity.type === "production"
                    ? "bg-blue-50 text-blue-700"
                    : "bg-green-50 text-green-700"
              }`}>
                {activity.type === "out" ? (
                  <ArrowUpRight size={18} />
                ) : activity.type === "production" ? (
                  <Factory size={18} />
                ) : (
                  <ArrowDownRight size={18} />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-slate-800">{activity.title}</p>
                <p className="mt-0.5 text-xs text-slate-500">{activity.detail}</p>
              </div>
              <p className="whitespace-nowrap text-[11px] text-slate-400">{activity.time}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
