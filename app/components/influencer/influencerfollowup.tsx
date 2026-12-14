"use client";

import React, { useState } from "react";
import { Search, Clock, CheckCircle2, AlertCircle, Phone, Mail, ChevronDown, MessageSquare } from "lucide-react";

interface FollowUpTask {
  id: string;
  customerName: string;
  contact: string;
  enquiryContext: string; // E.g., "Bulk order for 50 jars"
  nextAction: string; // E.g., "Send price list"
  dueDate: string;
  priority: "High" | "Medium" | "Low";
  status: "Pending" | "Overdue" | "Completed";
}

const INITIAL_TASKS: FollowUpTask[] = [
  {
    id: "1",
    customerName: "Aarav Sharma",
    contact: "+91 98765 43210",
    enquiryContext: "Custom Gift Sets (Corporate)",
    nextAction: "Call to discuss Diwali delivery timeline.",
    dueDate: "Today, 2:00 PM",
    priority: "High",
    status: "Pending",
  },
  {
    id: "2",
    customerName: "Meera Iyer",
    contact: "meera@cafe.com",
    enquiryContext: "Bulk & Wholesale Orders",
    nextAction: "Send wholesale catalog and MOQ details.",
    dueDate: "Yesterday",
    priority: "High",
    status: "Overdue",
  },
  {
    id: "3",
    customerName: "Rohit Verma",
    contact: "+91 90000 12345",
    enquiryContext: "General Inquiry",
    nextAction: "Follow up on sample jar feedback.",
    dueDate: "Tomorrow, 10:00 AM",
    priority: "Medium",
    status: "Pending",
  },
  {
    id: "4",
    customerName: "Sneha Patil",
    contact: "sneha@email.com",
    enquiryContext: "Order & Shipping",
    nextAction: "Confirm if replacement jar was delivered.",
    dueDate: "12 Dec 2026",
    priority: "Low",
    status: "Completed",
  }
];

export default function FollowUpTracker() {
  const [tasks, setTasks] = useState<FollowUpTask[]>(INITIAL_TASKS);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState<"All" | "Pending" | "Overdue" | "Completed">("All");

  const markCompleted = (id: string) => {
    setTasks(prev => prev.map(t => 
      t.id === id ? { ...t, status: "Completed", priority: "Low" } : t
    ));
  };

  const filteredTasks = tasks.filter(t => {
    const matchesSearch = t.customerName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          t.enquiryContext.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesTab = activeTab === "All" || t.status === activeTab;
    return matchesSearch && matchesTab;
  });

  return (
    <div className="p-6 lg:p-8 max-w-[1400px] mx-auto space-y-6 font-sans text-slate-900 bg-[#F8FAFC] min-h-screen">
      
      {/* 1. Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Follow-up Action Center</h1>
        <p className="text-sm text-slate-500 mt-1">Manage your daily calls, quotes, and customer touchpoints.</p>
      </div>

      {/* 2. Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-3">
          <div className="p-2.5 bg-orange-50 text-orange-500 rounded-xl"><Clock size={20} /></div>
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase">Due Today</p>
            <p className="text-lg font-bold">{tasks.filter(t => t.status === "Pending").length}</p>
          </div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-3">
          <div className="p-2.5 bg-red-50 text-red-500 rounded-xl"><AlertCircle size={20} /></div>
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase">Overdue</p>
            <p className="text-lg font-bold">{tasks.filter(t => t.status === "Overdue").length}</p>
          </div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-3">
          <div className="p-2.5 bg-emerald-50 text-emerald-500 rounded-xl"><CheckCircle2 size={20} /></div>
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase">Completed</p>
            <p className="text-lg font-bold">{tasks.filter(t => t.status === "Completed").length}</p>
          </div>
        </div>
      </div>

      {/* 3. Toolbar */}
      <div className="bg-white p-2 rounded-2xl border border-slate-100 shadow-sm flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="flex w-full sm:w-auto overflow-x-auto hide-scrollbar gap-1">
          {["All", "Pending", "Overdue", "Completed"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as any)}
              className={`flex-1 sm:flex-none py-2 px-5 rounded-xl text-sm font-semibold transition-all whitespace-nowrap ${
                activeTab === tab 
                  ? "bg-[#F59E0B] text-white shadow-sm" 
                  : "text-slate-500 hover:text-slate-700 hover:bg-slate-50"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-72">
          <input
            type="text"
            placeholder="Search customer or context..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm font-medium focus:outline-none focus:border-[#F59E0B] focus:bg-white transition-all"
          />
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
        </div>
      </div>

      {/* 4. Task List */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[900px]">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <th className="py-4 px-6">Customer & Contact</th>
                <th className="py-4 px-6">Context</th>
                <th className="py-4 px-6">Next Action</th>
                <th className="py-4 px-6">Due</th>
                <th className="py-4 px-6">Status</th>
                <th className="py-4 px-6 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filteredTasks.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-slate-400 font-medium">No tasks found.</td>
                </tr>
              ) : (
                filteredTasks.map((task) => (
                  <tr key={task.id} className={`hover:bg-slate-50/50 transition-colors ${task.status === "Completed" ? "opacity-60 bg-slate-50/30" : ""}`}>
                    
                    {/* Customer Info */}
                    <td className="py-4 px-6">
                      <p className="font-bold text-slate-800">{task.customerName}</p>
                      <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1">
                        {task.contact.includes("@") ? <Mail size={12}/> : <Phone size={12}/>} 
                        {task.contact}
                      </p>
                    </td>

                    {/* Context */}
                    <td className="py-4 px-6">
                      <span className="inline-block bg-slate-100 text-slate-600 px-2.5 py-1 rounded-md text-xs font-semibold">
                        {task.enquiryContext}
                      </span>
                    </td>

                    {/* Next Action */}
                    <td className={`py-4 px-6 font-medium ${task.status === "Completed" ? "line-through text-slate-400" : "text-slate-700"}`}>
                      {task.nextAction}
                    </td>

                    {/* Due Date & Priority */}
                    <td className="py-4 px-6">
                      <div className="flex flex-col gap-1">
                        <span className={`text-xs font-bold ${
                          task.status === "Overdue" ? "text-red-600" : 
                          task.dueDate.includes("Today") ? "text-orange-600" : "text-slate-600"
                        }`}>
                          {task.dueDate}
                        </span>
                        <span className={`text-[10px] font-bold uppercase tracking-wider ${
                          task.priority === "High" ? "text-red-500" :
                          task.priority === "Medium" ? "text-orange-500" : "text-blue-500"
                        }`}>{task.priority} Priority</span>
                      </div>
                    </td>

                    {/* Status Badge */}
                    <td className="py-4 px-6">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                        task.status === "Completed" ? "bg-emerald-50 text-emerald-700 border-emerald-100" :
                        task.status === "Overdue" ? "bg-red-50 text-red-700 border-red-100" :
                        "bg-orange-50 text-orange-700 border-orange-100"
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${
                          task.status === "Completed" ? "bg-emerald-500" :
                          task.status === "Overdue" ? "bg-red-500" : "bg-orange-500"
                        }`} />
                        {task.status}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="py-4 px-6 text-right">
                      {task.status !== "Completed" ? (
                        <div className="flex justify-end gap-2">
                           <button className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="Log Note">
                             <MessageSquare size={16} />
                           </button>
                           <button 
                             onClick={() => markCompleted(task.id)}
                             className="text-xs font-bold px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-100 transition-colors"
                           >
                             Mark Done
                           </button>
                        </div>
                      ) : (
                        <button 
                          onClick={() => setTasks(prev => prev.map(t => t.id === task.id ? {...t, status: "Pending"} : t))}
                          className="text-xs font-bold px-3 py-1.5 rounded-lg bg-slate-100 text-slate-500 hover:bg-slate-200 transition-colors"
                        >
                          Undo
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}