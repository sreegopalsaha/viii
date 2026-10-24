"use client";

import { useState } from "react";
import { EndpointData } from "./endpoint-modal";
import { EndpointType } from "@/models/endpoint";

interface EndpointListProps {
  endpoints: EndpointData[];
  onEdit: (endpoint: EndpointData) => void;
  onDelete: (id: string) => Promise<void>;
  onToggleEnabled: (id: string, currentEnabled: boolean) => Promise<void>;
}

export function EndpointList({
  endpoints,
  onEdit,
  onDelete,
  onToggleEnabled,
}: EndpointListProps) {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | EndpointType>("all");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const filtered = endpoints.filter((item) => {
    const matchesType = typeFilter === "all" || item.type === typeFilter;
    const term = search.toLowerCase();
    const matchesSearch =
      !term ||
      item.path.toLowerCase().includes(term) ||
      (item.destination && item.destination.toLowerCase().includes(term)) ||
      (item.body && item.body.toLowerCase().includes(term));
    return matchesType && matchesSearch;
  });

  async function handleCopy(item: EndpointData) {
    if (!item._id) return;
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const url = `${origin}${item.path}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(item._id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Fallback
      prompt("Copy endpoint URL:", url);
    }
  }

  async function handleDelete(id: string, path: string) {
    if (!confirm(`Are you sure you want to delete endpoint '${path}'?`)) {
      return;
    }
    setDeletingId(id);
    try {
      await onDelete(id);
    } finally {
      setDeletingId(null);
    }
  }

  async function handleToggle(id: string, currentEnabled: boolean) {
    setTogglingId(id);
    try {
      await onToggleEnabled(id, currentEnabled);
    } finally {
      setTogglingId(null);
    }
  }

  return (
    <div className="space-y-4">
      {/* Controls: Search and Type Filter */}
      <div className="flex flex-col sm:flex-row gap-2.5 sm:items-center justify-between">
        <div className="relative flex-1 max-w-sm">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search path or content..."
            className="w-full pl-8 pr-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-emerald-500 font-mono"
          />
          <svg
            className="w-4 h-4 text-zinc-500 absolute left-2.5 top-2.5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
        </div>

        <div className="flex items-center gap-1.5 self-start sm:self-auto overflow-x-auto pb-1 sm:pb-0">
          {(["all", "redirect", "text", "json"] as const).map((filter) => (
            <button
              key={filter}
              onClick={() => setTypeFilter(filter)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium capitalize transition whitespace-nowrap ${
                typeFilter === filter
                  ? "bg-zinc-800 text-white border border-zinc-700"
                  : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/60"
              }`}
            >
              {filter === "all" ? "All Types" : filter === "text" ? "Plain Text" : filter}
            </button>
          ))}
        </div>
      </div>

      {/* Endpoints Table / Cards */}
      {filtered.length === 0 ? (
        <div className="p-12 text-center rounded-xl bg-zinc-900/50 border border-zinc-800">
          <p className="text-sm text-zinc-400">
            {endpoints.length === 0
              ? "No endpoints configured yet. Click 'New Endpoint' to create your first one."
              : "No endpoints match your current filter."}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-zinc-800 bg-zinc-900/80 shadow">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-zinc-800 text-[11px] font-mono uppercase text-zinc-400 bg-zinc-950/40">
                <th className="py-3 px-4">Path</th>
                <th className="py-3 px-3">Type</th>
                <th className="py-3 px-4 hidden md:table-cell">Target / Content</th>
                <th className="py-3 px-3 text-center">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60 text-xs">
              {filtered.map((item) => {
                const id = item._id || "";
                const isCopied = copiedId === id;
                const isToggling = togglingId === id;
                const isDeleting = deletingId === id;

                return (
                  <tr key={id} className="hover:bg-zinc-800/30 transition">
                    <td className="py-3.5 px-4 font-mono font-medium text-zinc-100">
                      <div className="flex items-center gap-2">
                        <a
                          href={item.path}
                          target="_blank"
                          rel="noreferrer"
                          className="hover:text-emerald-400 transition hover:underline inline-flex items-center gap-1"
                        >
                          {item.path}
                          <svg className="w-3 h-3 text-zinc-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                          </svg>
                        </a>
                      </div>
                    </td>

                    <td className="py-3.5 px-3">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[10px] font-mono font-medium uppercase ${
                          item.type === "redirect"
                            ? "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                            : item.type === "json"
                            ? "bg-purple-500/10 text-purple-400 border border-purple-500/20"
                            : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                        }`}
                      >
                        {item.type}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-zinc-400 font-mono text-[11px] max-w-xs truncate hidden md:table-cell">
                      {item.type === "redirect" ? (
                        <span className="truncate block" title={item.destination}>
                          &rarr; {item.destination}
                        </span>
                      ) : (
                        <span className="truncate block" title={item.body}>
                          {item.body}
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-3 text-center">
                      <button
                        onClick={() => handleToggle(id, item.enabled)}
                        disabled={isToggling}
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold transition ${
                          item.enabled
                            ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20"
                            : "bg-zinc-800 text-zinc-400 border border-zinc-700 hover:bg-zinc-700"
                        }`}
                        title="Click to toggle status"
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
                            item.enabled ? "bg-emerald-400" : "bg-zinc-500"
                          }`}
                        />
                        {item.enabled ? "Active" : "Disabled"}
                      </button>
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {/* Copy URL */}
                        <button
                          onClick={() => handleCopy(item)}
                          className="p-1.5 rounded-md hover:bg-zinc-800 text-zinc-400 hover:text-white transition"
                          title="Copy public URL"
                        >
                          {isCopied ? (
                            <span className="text-[10px] text-emerald-400 font-mono font-medium px-1">
                              Copied!
                            </span>
                          ) : (
                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                            </svg>
                          )}
                        </button>

                        {/* Edit */}
                        <button
                          onClick={() => onEdit(item)}
                          className="p-1.5 rounded-md hover:bg-zinc-800 text-zinc-400 hover:text-white transition"
                          title="Edit endpoint"
                        >
                          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </button>

                        {/* Delete */}
                        <button
                          onClick={() => handleDelete(id, item.path)}
                          disabled={isDeleting}
                          className="p-1.5 rounded-md hover:bg-red-500/10 text-zinc-400 hover:text-red-400 transition disabled:opacity-50"
                          title="Delete endpoint"
                        >
                          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
