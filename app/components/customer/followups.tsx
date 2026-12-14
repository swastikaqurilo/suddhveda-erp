"use client";

import React, { useState } from "react";
import { 
  CheckCircle2, 
  Plus, 
  Phone, 
  Clock, 
  CalendarDays, 
  RefreshCw,
  ChevronDown,
  ClipboardList,
  ChevronRight
} from "lucide-react";

export default function FollowUpsDashboard() {
  const [activeTab, setActiveTab] = useState("Today");

  const tabs = [
    { name: "Today", count: 0 },
    { name: "Upcoming", count: 0 },
    { name: "Overdue", count: 0 },
    { name: "Completed", count: 0 },
  ];

  return (
    <div className="p-6 lg:p-8 max-w-[1600px] mx-auto space-y-6 font-sans text-slate-900 bg-[#F8FAFC]">
      
      {/* 1. Header Section */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Follow-ups</h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage customer calls, meetings and commercial follow-ups from one place.
          </p>
        </div>
        
        {/* Commitment Rate KPI Card */}
        <div className="flex items-center gap-4 bg-white px-5 py-4 rounded-3xl border border-slate-100 shadow-sm min-w-[240px]">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-500">
            <CheckCircle2 size={24} />
          </div>
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Commitment Rate</p>
            <p className="text-xl font-bold text-slate-900 leading-tight">0%</p>
          </div>
        </div>
      </div>

      {/* 2. Follow-up Summary (KPI Cards) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Calls & Meetings */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div className="p-3.5 bg-orange-50 text-orange-500 rounded-2xl">
              <Phone size={22} />
            </div>
            <div className="text-right">
              <p className="text-sm font-semibold text-slate-500">Calls & Meetings</p>
              <h3 className="text-2xl font-bold text-slate-900">0</h3>
            </div>
          </div>
          <div className="flex justify-between items-center mt-6">
            <p className="text-xs text-slate-400 font-medium">Pending scheduled</p>
            <button className="w-8 h-8 rounded-full bg-orange-50 text-orange-500 flex items-center justify-center hover:bg-orange-100 transition-colors">
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        {/* Pending Execution */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div className="p-3.5 bg-blue-50 text-blue-500 rounded-2xl">
              <Clock size={22} />
            </div>
            <div className="text-right">
              <p className="text-sm font-semibold text-slate-500">Pending Execution</p>
              <h3 className="text-2xl font-bold text-slate-900">0</h3>
            </div>
          </div>
          <div className="flex justify-between items-center mt-6">
            <p className="text-xs text-slate-400 font-medium">Activities awaiting action</p>
            <button className="w-8 h-8 rounded-full bg-blue-50 text-blue-500 flex items-center justify-center hover:bg-blue-100 transition-colors">
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        {/* Total Follow-ups */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div className="p-3.5 bg-purple-50 text-purple-500 rounded-2xl">
              <CalendarDays size={22} />
            </div>
            <div className="text-right">
              <p className="text-sm font-semibold text-slate-500">Total Follow-ups</p>
              <h3 className="text-2xl font-bold text-slate-900">0</h3>
            </div>
          </div>
          <div className="flex justify-between items-center mt-6">
            <p className="text-xs text-slate-400 font-medium">All recorded activities</p>
            <button className="w-8 h-8 rounded-full bg-purple-50 text-purple-500 flex items-center justify-center hover:bg-purple-100 transition-colors">
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* 3. Main Content Area (Full Width now that Quick Actions is removed) */}
      <div className="w-full space-y-6">
        
        {/* Main List Card */}
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden w-full">
          
          {/* Tabs Header */}
          <div className="p-2 border-b border-slate-100 bg-slate-50/50">
            <div className="flex w-full overflow-x-auto hide-scrollbar gap-1">
              {tabs.map((tab) => (
                <button
                  key={tab.name}
                  onClick={() => setActiveTab(tab.name)}
                  className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-5 rounded-2xl text-sm font-semibold transition-all whitespace-nowrap ${
                    activeTab === tab.name 
                      ? "bg-white text-slate-900 shadow-sm border border-slate-200/60" 
                      : "text-slate-500 hover:text-slate-700 hover:bg-slate-100/50"
                  }`}
                >
                  {tab.name}
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    activeTab === tab.name ? "bg-orange-100 text-orange-600" : "bg-slate-200 text-slate-500"
                  }`}>
                    {tab.count}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Filters */}
          <div className="p-4 flex flex-wrap gap-3 border-b border-slate-100">
            <div className="relative flex-1 min-w-[120px]">
            <select className="w-full appearance-none bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-medium text-slate-700 outline-none focus:border-slate-300 cursor-pointer">
                <option value="all">All Types</option>
                <option value="general">General Inquiry</option>
                <option value="order">Order & Shipping</option>
                <option value="bulk">Bulk / Wholesale</option>
                <option value="corporate">Corporate Gifting</option>
                <option value="feedback">Product Feedback</option>
            </select>
            <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            </div>
            <div className="relative flex-1 min-w-[120px]">
            <select className="w-full appearance-none bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-medium text-slate-700 outline-none focus:border-slate-300 cursor-pointer">
                <option value="all">All Priorities</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
            </select>
            <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            </div>
            <div className="relative flex-1 min-w-[120px]">
            <select className="w-full appearance-none bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-medium text-slate-700 outline-none focus:border-slate-300 cursor-pointer">
                <option value="all">All States</option>
                <option value="pending">Pending</option>
                <option value="in-progress">In Progress</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
                <option value="no-response">No Response</option>
            </select>
            <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            </div>
            <button className="w-[42px] h-[42px] flex items-center justify-center bg-white border border-slate-200 rounded-xl text-slate-500 hover:bg-slate-50 hover:text-slate-700 transition-colors shrink-0">
              <RefreshCw size={18} />
            </button>
          </div>

          {/* Empty State */}
          <div className="min-h-[400px] flex flex-col items-center justify-center p-8 text-center bg-slate-50/30">
            <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center text-slate-300 mb-4 border border-slate-100 shadow-sm">
              <ClipboardList size={32} />
            </div>
            <h3 className="text-base font-bold text-slate-900 mb-1">No follow-ups scheduled</h3>
            <p className="text-sm text-slate-500 max-w-sm mb-6">
              There are no follow-ups for the selected filters. Create a new follow-up to get started.
            </p>
            <button className="flex items-center gap-2 bg-[#E69A00] text-white px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-[#D97706] transition-colors shadow-sm">
              <Plus size={16} /> Schedule Follow-up
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}