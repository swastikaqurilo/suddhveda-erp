"use client";

import React, { useState, useEffect } from "react";
import { Search, Eye, ChevronLeft, ChevronRight, ArrowLeft, FileText, Info, Mail, Phone } from "lucide-react";
import { API_BASE_URL } from "@/lib/auth";

interface EnquiryItem {
  id: string;
  name: string;
  email: string;
  mobile: string;
  subject: string;
  message: string;
  submittedOn: string;
  status: "New" | "Viewed";
  rawDate: string;
}

type ApiRecord = Record<string, unknown>;

function asRecord(value: unknown): ApiRecord {
  return value && typeof value === "object" ? (value as ApiRecord) : {};
}

function asString(value: unknown): string {
  return typeof value === "string" || typeof value === "number" ? String(value) : "";
}

function formatDate(value: string): string {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }) + ", " + date.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true });
}

export default function CustomerQueries() {
  const [enquiries, setEnquiries] = useState<EnquiryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchQuery] = useState("");
  
  // View Single Enquiry Detail State
  const [selectedEnquiry, setSelectedEnquiry] = useState<EnquiryItem | null>(null);

  // Pagination (Strictly 5 items per page)
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const fetchEnquiries = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/enquiry/all-enquiry`, {
        method: "GET",
        credentials: "include",
      });
      const json = await res.json().catch(() => ({}));
      const rawData = Array.isArray(json.data) ? json.data : (Array.isArray(json.enquiries) ? json.enquiries : []);

      const formatted: EnquiryItem[] = rawData.map((item: unknown) => {
        const raw = asRecord(item);
        const isRead = raw.is_read === true || raw.status === "Viewed" || raw.isSeen === true || raw.seen === true;
        const createdAtStr = asString(raw.createdAt) || new Date().toISOString();
        return {
          id: asString(raw.id) || asString(raw._id),
          name: asString(raw.name) || asString(raw.fullName) || "Customer",
          email: asString(raw.email) || asString(raw.businessEmail) || "",
          mobile: asString(raw.mobile) || asString(raw.phone) || "",
          subject: asString(raw.subject) || "General Inquiry",
          message: asString(raw.message) || "",
          submittedOn: formatDate(createdAtStr),
          status: isRead ? "Viewed" : "New",
          rawDate: createdAtStr,
        };
      });

      setEnquiries(formatted);
    } catch (error) {
      console.error("Error fetching enquiries:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchEnquiries();
  }, []);

  // Handle View Click
  const handleViewEnquiry = async (item: EnquiryItem) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/enquiry/seen-enquiry/${item.id}`, {
        method: "PUT",
        credentials: "include",
      });
      
      const json = await res.json().catch(() => ({}));
      const updatedData = json.data || {};

      setEnquiries((prev) =>
        prev.map((enq) => (enq.id === item.id ? { ...enq, status: "Viewed" } : enq))
      );

      setSelectedEnquiry({
        ...item,
        status: "Viewed",
        name: asString(updatedData.name) || item.name,
        email: asString(updatedData.email) || item.email,
        mobile: asString(updatedData.mobile) || item.mobile,
        subject: asString(updatedData.subject) || item.subject,
        message: asString(updatedData.message) || item.message,
      });
    } catch (error) {
      console.error("Error marking enquiry as seen:", error);
      setSelectedEnquiry({ ...item, status: "Viewed" });
    }
  };

  // Search Filter & Sorting Logic (New items on top)
  const filteredEnquiries = enquiries
    .filter((item) => {
      return (
        item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.subject.toLowerCase().includes(searchTerm.toLowerCase())
      );
    })
    .sort((a, b) => {
      if (a.status === "New" && b.status !== "New") return -1;
      if (a.status !== "New" && b.status === "New") return 1;
      return new Date(b.rawDate).getTime() - new Date(a.rawDate).getTime();
    });

  const totalPages = Math.ceil(filteredEnquiries.length / itemsPerPage) || 1;
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentItems = filteredEnquiries.slice(startIndex, startIndex + itemsPerPage);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  // 🔍 VIEW DETAIL PAGE SCREEN
  if (selectedEnquiry) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] p-6 lg:p-8 text-slate-900 font-sans">
        <div className="max-w-[1000px] mx-auto space-y-6">
          
          <div className="flex justify-between items-center mb-2">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">Query Details</h1>
              <p className="text-sm text-slate-500 mt-1">View the details of the query submitted from the website.</p>
            </div>
            <button
              onClick={() => setSelectedEnquiry(null)}
              className="px-5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-sm font-semibold text-slate-700 transition-colors flex items-center gap-2 shadow-sm"
            >
              <ArrowLeft size={16} /> Back to List
            </button>
          </div>

          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 sm:p-8 space-y-8">
            
            {/* Header info */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-6">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-orange-50 text-orange-500 flex items-center justify-center font-bold">
                  <FileText size={24} />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-900">{selectedEnquiry.name}</h2>
                  <p className="text-sm text-slate-500">{selectedEnquiry.email || selectedEnquiry.mobile}</p>
                </div>
              </div>
              <span className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold ${
                selectedEnquiry.status === "New" ? "bg-emerald-50 text-emerald-700 border border-emerald-100" : "bg-amber-50 text-amber-700 border border-amber-100"
              }`}>
                <span className={`w-2 h-2 rounded-full ${selectedEnquiry.status === "New" ? "bg-emerald-500" : "bg-amber-500"}`} />
                {selectedEnquiry.status}
              </span>
            </div>

            {/* Grid content */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-6">
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Contact Info</p>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 text-sm">
                      <Mail size={16} className="text-slate-400" />
                      <span className="font-medium text-slate-700">{selectedEnquiry.email || "N/A"}</span>
                    </div>
                    <div className="flex items-center gap-3 text-sm">
                      <Phone size={16} className="text-slate-400" />
                      <span className="font-medium text-slate-700">{selectedEnquiry.mobile || "N/A"}</span>
                    </div>
                  </div>
                </div>

                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Subject</p>
                  <span className="inline-block bg-slate-50 border border-slate-200 text-slate-700 px-3 py-1 rounded-lg text-sm font-semibold">
                    {selectedEnquiry.subject}
                  </span>
                </div>

                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Submitted On</p>
                  <p className="text-sm font-semibold text-slate-700">{selectedEnquiry.submittedOn}</p>
                </div>
              </div>

              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Message</p>
                <div className="bg-slate-50/80 border border-slate-100 p-5 rounded-2xl text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                  {selectedEnquiry.message}
                </div>
              </div>
            </div>

            {/* Footer info */}
            <div className="pt-4 border-t border-slate-100">
              <div className="p-4 rounded-2xl bg-blue-50/50 border border-blue-100 flex items-center gap-3 text-sm font-medium text-blue-800">
                <Info size={18} className="text-blue-500 shrink-0" />
                This query was submitted through the "Hear From You" contact form on the website.
              </div>
            </div>

          </div>
        </div>
      </div>
    );
  }

  // 📋 ENQUIRY LIST TABLE UI (5 items per page)
  return (
    <div className="p-6 lg:p-8 bg-[#F8FAFC] min-h-screen font-sans text-slate-900">
      <div className="max-w-[1400px] mx-auto space-y-6">

        {/* Header Section */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Customer Queries</h1>
            <p className="text-sm text-slate-500 mt-1">View all customer messages and queries received from the website.</p>
          </div>
        </div>

        {/* Search Bar (Modernised) */}
        <div className="bg-white p-2 rounded-2xl border border-slate-100 shadow-sm flex items-center">
          <div className="relative w-full sm:w-96">
            <input
              type="text"
              placeholder="Search by name, email, or subject..."
              value={searchTerm}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-transparent bg-slate-50 text-sm font-medium text-slate-700 focus:outline-none focus:border-[#F59E0B] focus:bg-white transition-all"
            />
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          </div>
        </div>

        {/* Table Section */}
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[850px]">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  <th className="py-4 px-6 w-16">#</th>
                  <th className="py-4 px-6">Customer</th>
                  <th className="py-4 px-6">Contact</th>
                  <th className="py-4 px-6">Subject</th>
                  <th className="py-4 px-6">Submitted On</th>
                  <th className="py-4 px-6">Status</th>
                  <th className="py-4 px-6 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="text-center py-16 text-slate-400 font-medium">Loading queries...</td>
                  </tr>
                ) : currentItems.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center py-16 text-slate-400 font-medium">No queries found matching your search.</td>
                  </tr>
                ) : (
                  currentItems.map((item, index) => (
                    <tr key={item.id} className="hover:bg-slate-50/50 transition-colors group">
                      <td className="py-4 px-6 text-slate-400 font-semibold">{startIndex + index + 1}</td>
                      <td className="py-4 px-6 font-bold text-slate-800">{item.name}</td>
                      <td className="py-4 px-6 text-slate-500 font-medium">
                        <div className="flex flex-col">
                          <span>{item.email || "No email"}</span>
                          {item.mobile && <span className="text-xs text-slate-400 mt-0.5">{item.mobile}</span>}
                        </div>
                      </td>
                      <td className="py-4 px-6 font-semibold text-slate-700 max-w-[200px] truncate" title={item.subject}>
                        {item.subject}
                      </td>
                      <td className="py-4 px-6 text-slate-500 font-medium">{item.submittedOn}</td>
                      <td className="py-4 px-6">
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold border ${
                          item.status === "New" 
                            ? "bg-emerald-50 text-emerald-700 border-emerald-100" 
                            : "bg-amber-50 text-amber-700 border-amber-100"
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${item.status === "New" ? "bg-emerald-500" : "bg-amber-500"}`} />
                          {item.status}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-center">
                        <button
                          onClick={() => handleViewEnquiry(item)}
                          className="w-8 h-8 rounded-xl border border-slate-200 bg-white hover:border-orange-200 hover:bg-orange-50 text-slate-400 hover:text-orange-500 transition-all inline-flex items-center justify-center shadow-sm"
                          title="View Query"
                        >
                          <Eye size={16} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          <div className="py-4 px-6 border-t border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-4 text-sm font-medium text-slate-500">
            <span>
              Showing {filteredEnquiries.length > 0 ? startIndex + 1 : 0} to {Math.min(startIndex + itemsPerPage, filteredEnquiries.length)} of {filteredEnquiries.length} queries
            </span>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="p-2 border border-slate-200 rounded-xl hover:bg-slate-50 cursor-pointer disabled:opacity-40 transition-colors"
              >
                <ChevronLeft size={16} />
              </button>

              {Array.from({ length: totalPages }, (_, index) => {
                const pageNum = index + 1;
                return (
                  <button
                    key={pageNum}
                    onClick={() => setCurrentPage(pageNum)}
                    className={`w-9 h-9 rounded-xl font-bold cursor-pointer transition-colors ${
                      currentPage === pageNum
                        ? "bg-[#F59E0B] text-white shadow-sm"
                        : "hover:bg-slate-100 text-slate-600"
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}

              <button
                onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="p-2 border border-slate-200 rounded-xl hover:bg-slate-50 cursor-pointer disabled:opacity-40 transition-colors"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}