"use client";

import { Fragment, useEffect, useMemo, useState } from "react";

interface FullscreenEditorModalProps {
  isOpen: boolean;
  value: string;
  type: "text" | "json";
  onChange: (value: string) => void;
  onClose: () => void;
}

type ViewMode = "edit" | "split" | "preview";

const URL_REGEX = /(https?:\/\/[^\s"'<>]+)/g;

function renderTextWithLinks(text: string) {
  if (!text) {
    return <span className="text-zinc-600 italic">Nothing to preview yet.</span>;
  }

  const parts = text.split(URL_REGEX);
  return parts.map((part, index) => {
    if (part.startsWith("http://") || part.startsWith("https://")) {
      return (
        <a
          key={index}
          href={part}
          target="_blank"
          rel="noopener noreferrer"
          className="text-emerald-400 underline underline-offset-2 hover:text-emerald-300 break-all"
        >
          {part}
        </a>
      );
    }
    return <Fragment key={index}>{part}</Fragment>;
  });
}

export function FullscreenEditorModal({
  isOpen,
  value,
  type,
  onChange,
  onClose,
}: FullscreenEditorModalProps) {
  const [viewMode, setViewMode] = useState<ViewMode>("split");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
      }
    }

    window.addEventListener("keydown", handleKeyDown, true);
    return () => window.removeEventListener("keydown", handleKeyDown, true);
  }, [isOpen, onClose]);

  const jsonState = useMemo(() => {
    if (type !== "json") return null;
    if (!value.trim()) {
      return { valid: false, formatted: "", error: "Empty JSON body" };
    }
    try {
      const parsed = JSON.parse(value);
      return { valid: true, formatted: JSON.stringify(parsed, null, 2), error: null };
    } catch (err) {
      return {
        valid: false,
        formatted: "",
        error: err instanceof Error ? err.message : "Invalid JSON syntax",
      };
    }
  }, [type, value]);

  const stats = useMemo(() => {
    const lines = value ? value.split("\n").length : 0;
    return { chars: value.length, lines };
  }, [value]);

  if (!isOpen) return null;

  function handleFormatJson() {
    if (jsonState?.valid) {
      onChange(jsonState.formatted);
    }
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  }

  function handleTextareaKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Tab") {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const next = value.slice(0, start) + "  " + value.slice(end);
      onChange(next);
      requestAnimationFrame(() => {
        target.selectionStart = target.selectionEnd = start + 2;
      });
    }
  }

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="fixed inset-0 z-[60] flex flex-col bg-zinc-950/95 backdrop-blur-xs"
    >
      <header className="px-4 sm:px-6 py-3 border-b border-zinc-800 bg-zinc-900/90 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h2 className="text-sm font-semibold text-white">
            {type === "json" ? "JSON Editor" : "Plain Text Editor"}
          </h2>

          <span className="text-[11px] font-mono text-zinc-400 bg-zinc-800/80 px-2 py-0.5 rounded">
            {stats.lines} {stats.lines === 1 ? "line" : "lines"} · {stats.chars} chars
          </span>

          {type === "json" && jsonState && (
            <span
              className={`text-[11px] font-mono px-2 py-0.5 rounded border ${
                jsonState.valid
                  ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                  : "bg-red-500/10 border-red-500/30 text-red-400"
              }`}
            >
              {jsonState.valid ? "Valid JSON" : "Invalid JSON"}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-lg bg-zinc-950 border border-zinc-800 p-0.5">
            {(["edit", "split", "preview"] as ViewMode[]).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setViewMode(mode)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium capitalize transition ${
                  viewMode === mode
                    ? "bg-zinc-800 text-white"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                {mode}
              </button>
            ))}
          </div>

          {type === "json" && (
            <button
              type="button"
              onClick={handleFormatJson}
              disabled={!jsonState?.valid}
              className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-emerald-400 text-xs font-mono transition disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Format JSON
            </button>
          )}

          <button
            type="button"
            onClick={handleCopy}
            className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-medium transition"
          >
            {copied ? "Copied" : "Copy"}
          </button>

          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-semibold transition flex items-center gap-1.5"
          >
            <span>Done</span>
          </button>
        </div>
      </header>

      <div className="flex-1 min-h-0 flex flex-col md:flex-row divide-y md:divide-y-0 md:divide-x divide-zinc-800">
        {viewMode !== "preview" && (
          <div className="flex-1 min-h-0 flex flex-col">
            <div className="px-4 py-1.5 border-b border-zinc-800/70 bg-zinc-900/40 text-[11px] font-mono uppercase tracking-wider text-zinc-500">
              Editor
            </div>

            <textarea
              value={value}
              onChange={(e) => onChange(e.target.value)}
              onKeyDown={handleTextareaKeyDown}
              spellCheck={false}
              autoFocus
              placeholder={
                type === "json"
                  ? '{\n  "version": "1.0.0",\n  "status": "healthy"\n}'
                  : "Enter plain text or links here..."
              }
              className="flex-1 w-full p-4 sm:p-6 bg-zinc-950 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none font-mono leading-relaxed resize-none"
            />
          </div>
        )}

        {viewMode !== "edit" && (
          <div className="flex-1 min-h-0 flex flex-col bg-zinc-950/60">
            <div className="px-4 py-1.5 border-b border-zinc-800/70 bg-zinc-900/40 text-[11px] font-mono uppercase tracking-wider text-zinc-500">
              Preview
            </div>

            <div className="flex-1 overflow-auto p-4 sm:p-6">
              {type === "json" ? (
                jsonState?.valid ? (
                  <pre className="text-sm font-mono text-zinc-100 leading-relaxed whitespace-pre-wrap break-words">
                    {renderTextWithLinks(jsonState.formatted)}
                  </pre>
                ) : (
                  <div className="space-y-4">
                    <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-mono">
                      {jsonState?.error}
                    </div>

                    <pre className="text-sm font-mono text-zinc-400 leading-relaxed whitespace-pre-wrap break-words">
                      {renderTextWithLinks(value)}
                    </pre>
                  </div>
                )
              ) : (
                <div className="text-sm font-mono text-zinc-100 leading-relaxed whitespace-pre-wrap break-words">
                  {renderTextWithLinks(value)}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
