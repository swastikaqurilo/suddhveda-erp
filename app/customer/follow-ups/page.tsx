"use client";

import { useState } from "react";
import Header from "@/app/components/Header";
import Sidebar from "@/app/components/sidebar";
import CustomerFollowUps from "@/app/components/customer/followups";

export default function CustomerFollowUpPage() {
  const [open, setOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-[#F8FAFC]">
      <Sidebar isOpen={open} onClose={() => setOpen(false)} />

      <div className="flex flex-1 flex-col">
        <Header onMenuClick={() => setOpen(true)} />
        
        {/* FIXED: Wrapped the component inside the main tag */}
        <main className="flex-1 p-6">
          <CustomerFollowUps />
        </main>
      </div>
    </div>
  );
}