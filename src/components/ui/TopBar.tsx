"use client";

import Link from "next/link";
import { actions, useWorld } from "@/lib/store";

export function TopBar({ onHome }: { onHome: () => void }) {
  const focusedId = useWorld((s) => s.focusedId);
  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-30 flex items-center justify-between gap-4 px-4 py-4 md:px-7 md:py-5">
      <button
        type="button"
        className="pointer-events-auto whitespace-nowrap font-mono text-sm tracking-wide text-slate-300 transition-colors hover:text-white"
        onClick={() => (focusedId ? actions.unfocus() : onHome())}
      >
        <span className="text-cyan-300">~/</span>mansi-aher
        <span className="ml-3 hidden text-slate-500 sm:inline">Mansi Aher</span>
        <span className="sr-only">{focusedId ? ", back to overview" : ", back to the top of the 3D workspace"}</span>
      </button>
      <nav aria-label="Workspace" className="pointer-events-auto flex items-center gap-1">
        <Link href="/" className="btn btn--small btn--primary">
          <span aria-hidden>←</span> Portfolio
        </Link>
        <button type="button" className="btn btn--small ml-2 whitespace-nowrap" onClick={() => actions.openQuickView()}>
          Quick View
        </button>
      </nav>
    </header>
  );
}
