import Link from "next/link";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col justify-between">
      <header className="border-b border-zinc-800/80 px-6 py-4 flex items-center justify-between">
        <span className="font-mono font-bold text-emerald-400">viii</span>
        <Link
          href="/admin"
          className="text-xs px-3 py-1.5 rounded-md bg-zinc-800 hover:bg-zinc-700 text-zinc-200 transition font-medium"
        >
          Admin
        </Link>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-4 text-center max-w-md mx-auto py-16">
        <h1 className="text-4xl font-bold tracking-tight text-white font-mono">
          viii
        </h1>
        <p className="mt-3 text-zinc-400 text-sm leading-relaxed">
          Simple personal endpoints for quick redirects, plain text, and JSON.
        </p>
        <div className="mt-6">
          <Link
            href="/admin"
            className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-sm transition"
          >
            Go to Admin
          </Link>
        </div>

      </main>

      <footer className="border-t border-zinc-800/80 py-4 px-6 text-center text-xs text-zinc-600 font-mono">
        viii
      </footer>
    </div>
  );
}
