"use client";

import { useState } from "react";
import { EndpointType } from "@/models/endpoint";

export interface EndpointData {
  _id?: string;
  path: string;
  type: EndpointType;
  destination?: string;
  body?: string;
  enabled: boolean;
}

interface EndpointModalProps {
  isOpen: boolean;
  endpoint: EndpointData | null;
  onClose: () => void;
  onSave: (data: EndpointData) => Promise<{ success: boolean; error?: string }>;
}

interface ModalFormProps {
  endpoint: EndpointData | null;
  onClose: () => void;
  onSave: (data: EndpointData) => Promise<{ success: boolean; error?: string }>;
}

function ModalForm({ endpoint, onClose, onSave }: ModalFormProps) {
  const isEditing = Boolean(endpoint?._id);

  const [path, setPath] = useState(endpoint?.path || "");
  const [type, setType] = useState<EndpointType>(endpoint?.type || "redirect");
  const [destination, setDestination] = useState(endpoint?.destination || "");
  const [body, setBody] = useState(endpoint?.body || "");
  const [enabled, setEnabled] = useState(endpoint ? endpoint.enabled : true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function handleFormatJson() {
    try {
      const parsed = JSON.parse(body);
      setBody(JSON.stringify(parsed, null, 2));
      setError(null);
    } catch {
      setError("Cannot format: Content is not valid JSON.");
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    let cleanPath = path.trim();
    if (!cleanPath) {
      setError("Path is required.");
      return;
    }
    if (!cleanPath.startsWith("/")) {
      cleanPath = "/" + cleanPath;
    }

    if (type === "redirect") {
      if (!destination.trim()) {
        setError("Destination URL is required.");
        return;
      }
      try {
        const u = new URL(destination.trim());
        if (!["http:", "https:"].includes(u.protocol)) {
          setError("Destination URL must start with http:// or https://");
          return;
        }
      } catch {
        setError("Invalid destination URL format.");
        return;
      }
    } else if (type === "json") {
      if (!body.trim()) {
        setError("JSON body is required.");
        return;
      }
      try {
        JSON.parse(body.trim());
      } catch {
        setError("Body contains invalid JSON syntax.");
        return;
      }
    }

    setSaving(true);
    const result = await onSave({
      _id: endpoint?._id,
      path: cleanPath,
      type,
      destination: type === "redirect" ? destination.trim() : "",
      body: type !== "redirect" ? body : "",
      enabled,
    });

    setSaving(false);
    if (!result.success) {
      setError(result.error || "Failed to save endpoint.");
    } else {
      onClose();
    }
  }

  return (
    <div
      className="w-full max-w-lg bg-zinc-900 border border-zinc-800 rounded-xl shadow-2xl overflow-hidden"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="px-6 py-4 border-b border-zinc-800 flex items-center justify-between">
        <h2 className="font-semibold text-sm text-white">
          {isEditing ? "Edit Endpoint" : "Create New Endpoint"}
        </h2>
        <button
          onClick={onClose}
          className="text-zinc-400 hover:text-white transition p-1 rounded-lg hover:bg-zinc-800"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="p-6 space-y-4">
        {error && (
          <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs">
            {error}
          </div>
        )}

        {/* Type Selector */}
        <div>
          <label className="block text-xs font-medium text-zinc-300 mb-1.5">
            Endpoint Type
          </label>
          <div className="grid grid-cols-3 gap-2">
            {(["redirect", "text", "json"] as EndpointType[]).map((t) => (
              <button
                type="button"
                key={t}
                onClick={() => setType(t)}
                className={`py-2 px-3 rounded-lg text-xs font-medium border capitalize transition flex items-center justify-center gap-1.5 ${
                  type === t
                    ? "bg-emerald-500/10 border-emerald-500 text-emerald-400"
                    : "bg-zinc-950/60 border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200"
                }`}
              >
                {t === "redirect" && (
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                  </svg>
                )}
                {t === "text" && (
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h7" />
                  </svg>
                )}
                {t === "json" && (
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                  </svg>
                )}
                <span>{t === "text" ? "Plain Text" : t}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Path Input */}
        <div>
          <label htmlFor="path-input" className="block text-xs font-medium text-zinc-300 mb-1.5">
            Path
          </label>
          <div className="flex rounded-lg border border-zinc-800 bg-zinc-950 focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-500/20">
            <span className="inline-flex items-center px-3 text-zinc-500 font-mono text-xs select-none border-r border-zinc-800/80">
              /
            </span>
            <input
              id="path-input"
              type="text"
              value={path.startsWith("/") ? path.slice(1) : path}
              onChange={(e) => setPath("/" + e.target.value.replace(/^\/+/, ""))}
              placeholder="my-app or t/version"
              className="w-full px-3 py-2 bg-transparent text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none font-mono"
              required
            />
          </div>
          <p className="text-[11px] text-zinc-500 mt-1 font-mono">
            Final URL: {path ? (path.startsWith("/") ? path : `/${path}`) : "/your-path"}
          </p>
        </div>

        {/* Conditional Destination for Redirect */}
        {type === "redirect" && (
          <div>
            <label htmlFor="destination-input" className="block text-xs font-medium text-zinc-300 mb-1.5">
              Destination URL
            </label>
            <input
              id="destination-input"
              type="url"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              placeholder="https://example.com/target-page"
              className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-emerald-500 font-mono"
              required
            />
          </div>
        )}

        {/* Conditional Body for Text or JSON */}
        {type !== "redirect" && (
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="body-input" className="text-xs font-medium text-zinc-300">
                {type === "json" ? "JSON Response Body" : "Plain-Text Content"}
              </label>
              {type === "json" && (
                <button
                  type="button"
                  onClick={handleFormatJson}
                  className="text-[11px] font-mono text-emerald-400 hover:text-emerald-300 transition"
                >
                  Format JSON
                </button>
              )}
            </div>
            <textarea
              id="body-input"
              rows={5}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder={
                type === "json"
                  ? '{\n  "version": "1.0.0",\n  "status": "healthy"\n}'
                  : "Plain text response goes here..."
              }
              className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-xs text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-emerald-500 font-mono leading-relaxed resize-y"
              required
            />
          </div>
        )}

        {/* Enabled Checkbox */}
        <div className="flex items-center gap-2 pt-1">
          <input
            id="enabled-toggle"
            type="checkbox"
            checked={enabled}
            onChange={(e) => setEnabled(e.target.checked)}
            className="w-4 h-4 rounded border-zinc-700 bg-zinc-950 text-emerald-500 focus:ring-emerald-500/20 focus:ring-offset-0"
          />
          <label htmlFor="enabled-toggle" className="text-xs text-zinc-300 font-medium cursor-pointer">
            Enable this endpoint immediately
          </label>
        </div>

        <div className="pt-3 border-t border-zinc-800 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="px-4 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-medium transition"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-semibold transition disabled:opacity-50"
          >
            {saving ? "Saving..." : isEditing ? "Update Endpoint" : "Create Endpoint"}
          </button>
        </div>
      </form>
    </div>
  );
}

export function EndpointModal({ isOpen, endpoint, onClose, onSave }: EndpointModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in">
      <ModalForm
        key={endpoint?._id || "new-endpoint"}
        endpoint={endpoint}
        onClose={onClose}
        onSave={onSave}
      />
    </div>
  );
}
