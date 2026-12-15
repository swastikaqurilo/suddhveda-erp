
"use client";

import { useState } from "react";
import Sidebar from "@/app/components/sidebar";
import Header from "@/app/components/Header";
import MarketplaceStockPage from "@/app/components/inventory/good-inward";
import GoodsInwardPage from "@/app/components/inventory/good-inward";

export default function MarketplaceStock() {
  const [open, setOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-[#F8FAFC]">
      <Sidebar
        isOpen={open}
        onClose={() => setOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header onMenuClick={() => setOpen(true)} />

        <main className="flex-1 p-4 sm:p-6">
          <GoodsInwardPage />
        </main>
      </div>
    </div>
  );
}
