"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { AdminNav } from "@/components/admin-nav";
import { StatCards } from "@/components/stat-cards";
import { EndpointList } from "@/components/endpoint-list";
import { EndpointModal, EndpointData } from "@/components/endpoint-modal";

interface DashboardStats {
  total: number;
  enabledCount: number;
  disabledCount: number;
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const [endpoints, setEndpoints] = useState<EndpointData[]>([]);
  const [stats, setStats] = useState<DashboardStats>({ total: 0, enabledCount: 0, disabledCount: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedEndpoint, setSelectedEndpoint] = useState<EndpointData | null>(null);

  const loadData = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/endpoints");
      if (!res.ok) {
        if (res.status === 401) {
          router.push("/admin/login");
          return;
        }
        throw new Error("Failed to load endpoints");
      }
      const data = await res.json();
      setEndpoints(data.endpoints || []);
      setStats(data.stats || { total: 0, enabledCount: 0, disabledCount: 0 });
      setError(null);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error connecting to server";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    let active = true;

    async function init() {
      try {
        const res = await fetch("/api/admin/endpoints");
        if (!active) return;
        if (!res.ok) {
          if (res.status === 401) {
            router.push("/admin/login");
            return;
          }
          throw new Error("Failed to load endpoints");
        }
        const data = await res.json();
        if (!active) return;
        setEndpoints(data.endpoints || []);
        setStats(data.stats || { total: 0, enabledCount: 0, disabledCount: 0 });
      } catch (err: unknown) {
        if (!active) return;
        const msg = err instanceof Error ? err.message : "Error connecting to server";
        setError(msg);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    init();

    return () => {
      active = false;
    };
  }, [router]);

  function handleOpenCreate() {
    setSelectedEndpoint(null);
    setModalOpen(true);
  }

  function handleOpenEdit(endpoint: EndpointData) {
    setSelectedEndpoint(endpoint);
    setModalOpen(true);
  }

  async function handleSave(data: EndpointData): Promise<{ success: boolean; error?: string }> {
    try {
      const isEdit = Boolean(data._id);
      const url = isEdit ? `/api/admin/endpoints/${data._id}` : "/api/admin/endpoints";
      const method = isEdit ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const resData = await res.json();

      if (!res.ok) {
        return { success: false, error: resData.error || "Failed to save endpoint" };
      }

      await loadData();
      return { success: true };
    } catch {
      return { success: false, error: "Network error occurred while saving." };
    }
  }

  async function handleDelete(id: string) {
    try {
      const res = await fetch(`/api/admin/endpoints/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json();
        alert(data.error || "Failed to delete endpoint");
        return;
      }
      await loadData();
    } catch {
      alert("Failed to delete endpoint due to network error.");
    }
  }

  async function handleToggleEnabled(id: string, currentEnabled: boolean) {
    try {
      const res = await fetch(`/api/admin/endpoints/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enabled: !currentEnabled }),
      });
      if (!res.ok) {
        const data = await res.json();
        alert(data.error || "Failed to update endpoint state");
        return;
      }
      await loadData();
    } catch {
      alert("Failed to update status due to network error.");
    }
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col font-sans">
      <AdminNav onNewEndpoint={handleOpenCreate} />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-center justify-between">
            <span>{error}</span>
            <button
              onClick={loadData}
              className="underline font-mono ml-4 hover:text-red-300"
            >
              Retry
            </button>
          </div>
        )}

        <StatCards
          total={stats.total}
          enabled={stats.enabledCount}
          disabled={stats.disabledCount}
        />

        <div className="mt-8">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-base font-semibold tracking-tight text-white">
              Configured Endpoints
            </h1>
            <span className="text-xs text-zinc-500 font-mono">
              Live updates enabled
            </span>
          </div>

          {loading ? (
            <div className="p-16 text-center text-zinc-500 text-xs font-mono">
              Loading endpoints...
            </div>
          ) : (
            <EndpointList
              endpoints={endpoints}
              onEdit={handleOpenEdit}
              onDelete={handleDelete}
              onToggleEnabled={handleToggleEnabled}
            />
          )}
        </div>
      </main>

      <EndpointModal
        isOpen={modalOpen}
        endpoint={selectedEndpoint}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
      />
    </div>
  );
}
