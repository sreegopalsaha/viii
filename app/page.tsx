import Link from "next/link";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col justify-between">
      <header className="border-b border-zinc-800/80 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center font-mono font-bold text-emerald-400">
            viii
          </div>
          <span className="font-semibold tracking-tight text-zinc-200">Personal Endpoints</span>
        </div>
        <Link
          href="/admin"
          className="text-xs px-3.5 py-1.5 rounded-md bg-zinc-800 hover:bg-zinc-700 text-zinc-200 transition font-medium"
        >
          Admin Console &rarr;
        </Link>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-4 text-center max-w-xl mx-auto py-16">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-mono mb-6">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          Active Endpoint Router
        </div>
        <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl text-white">
          viii
        </h1>
        <p className="mt-4 text-zinc-400 text-base leading-relaxed">
          A lightweight, on-demand personal endpoint management platform. Create custom redirects, plain-text responses, and JSON API mocks without code changes.
        </p>
        <div className="mt-8 flex flex-wrap gap-3 justify-center">
          <Link
            href="/admin"
            className="px-5 py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-sm transition shadow-sm"
          >
            Open Admin Dashboard
          </Link>
        </div>
      </main>

      <footer className="border-t border-zinc-800/80 py-4 px-6 text-center text-xs text-zinc-500 font-mono">
        viii personal endpoint manager
      </footer>
    </div>
  );
}
