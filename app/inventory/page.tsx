
"use client";

import { useState } from "react";
import Sidebar from "@/app/components/sidebar";
import Header from "@/app/components/Header";
import InventoryOverview from "@/app/components/inventory/overview";

export default function Inventory() {
  const [open, setOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-[#F8FAFC]">
      <Sidebar
        isOpen={open}
        onClose={() => setOpen(false)}
      />

      <div className="flex flex-1 flex-col min-w-0">
        <Header onMenuClick={() => setOpen(true)} />

        <main className="flex-1 p-4 sm:p-6">
          <InventoryOverview />
        </main>
      </div>
    </div>
  );
}
