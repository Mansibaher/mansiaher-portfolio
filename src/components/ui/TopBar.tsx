"use client";

import Link from "next/link";
import { actions, useWorld } from "@/lib/store";

const NAV = [
  { label: "About", section: "about" },
  { label: "Research", section: "research" },
  { label: "Workbench", section: "workbench" },
  { label: "Contact", section: "contact" },
] as const;

export function TopBar({ onHome, embedded = false }: { onHome?: () => void; embedded?: boolean }) {
  const focusedId = useWorld((s) => s.focusedId);
  // The homepage has its own <header>; a second banner landmark would be ambiguous.
  const Bar = embedded ? "div" : "header";
  return (
    <Bar className="pointer-events-none fixed inset-x-0 top-0 z-30 flex items-center justify-between gap-4 px-4 py-4 md:px-7 md:py-5">
      <button
        type="button"
        className="pointer-events-auto whitespace-nowrap font-mono text-sm tracking-wide text-slate-300 transition-colors hover:text-white"
        onClick={() => (focusedId ? actions.unfocus() : onHome?.())}
      >
        <span className="text-cyan-300">~/</span>mansi-aher
        <span className="ml-3 hidden text-slate-500 sm:inline">Mansi Aher</span>
        <span className="sr-only">{focusedId ? ", back to overview" : ", back to the top of the 3D workspace"}</span>
      </button>
      <nav aria-label="Sections" className="pointer-events-auto flex items-center gap-1">
        {NAV.map((n) => (
          <button key={n.label} type="button" className="nav-link hidden lg:inline-flex" onClick={() => actions.openQuickView(n.section)}>
            {n.label}
          </button>
        ))}
        {embedded ? (
          <a href="#work" className="btn btn--small btn--primary ml-2">
            Projects <span aria-hidden>↓</span>
          </a>
        ) : (
          <Link href="/" className="btn btn--small btn--primary ml-2">
            <span aria-hidden>←</span> Portfolio
          </Link>
        )}
        <Link href="/tour" className="btn btn--small ml-2 hidden sm:inline-flex max-sm:hidden!">
          Take a Tour
        </Link>
        <button type="button" className="btn btn--small ml-2 whitespace-nowrap" onClick={() => actions.openQuickView()}>
          Quick View
        </button>
      </nav>
    </Bar>
  );
}
