import Link from "next/link";
import type { ReactNode } from "react";
import { profile } from "@/data/profile";

/** Lightweight frame for the static, crawlable pages (no WebGL). */
export function StaticShell({ children }: { children: ReactNode }) {
  return (
    <div className="static-page min-h-dvh">
      <header className="mx-auto flex max-w-4xl items-center justify-between px-5 py-6">
        <Link href="/" className="font-mono text-sm text-slate-300 hover:text-white">
          <span className="text-cyan-300">~/</span>mansi-aher
        </Link>
        <nav aria-label="Pages" className="flex gap-4 text-sm text-slate-400">
          <Link className="hover:text-white" href="/#work">Projects</Link>
          <Link className="hover:text-white" href="/about">About</Link>
          <Link className="hidden hover:text-white sm:inline" href="/world" prefetch={false}>3D workspace</Link>
          {profile.resumeUrl && (
            <a className="text-cyan-300 hover:text-white" href={profile.resumeUrl} download>Résumé</a>
          )}
        </nav>
      </header>
      <main className="mx-auto max-w-4xl px-5 pb-20">{children}</main>
    </div>
  );
}
