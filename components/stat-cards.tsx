interface StatCardsProps {
  total: number;
  enabled: number;
  disabled: number;
}

export function StatCards({ total, enabled, disabled }: StatCardsProps) {
  return (
    <div className="grid grid-cols-3 gap-3 sm:gap-4 mb-6">
      <div className="p-4 rounded-xl bg-zinc-900/80 border border-zinc-800">
        <span className="text-[11px] font-mono uppercase tracking-wider text-zinc-400 block mb-1">
          Total Endpoints
        </span>
        <div className="text-2xl sm:text-3xl font-extrabold text-white font-mono">
          {total}
        </div>
      </div>

      <div className="p-4 rounded-xl bg-zinc-900/80 border border-zinc-800">
        <span className="text-[11px] font-mono uppercase tracking-wider text-emerald-400 block mb-1">
          Active / Enabled
        </span>
        <div className="text-2xl sm:text-3xl font-extrabold text-emerald-400 font-mono">
          {enabled}
        </div>
      </div>

      <div className="p-4 rounded-xl bg-zinc-900/80 border border-zinc-800">
        <span className="text-[11px] font-mono uppercase tracking-wider text-zinc-400 block mb-1">
          Disabled
        </span>
        <div className="text-2xl sm:text-3xl font-extrabold text-zinc-400 font-mono">
          {disabled}
        </div>
      </div>
    </div>
  );
}
