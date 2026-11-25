import Link from "next/link";
import { StaticShell } from "@/components/sections/StaticShell";

export default function NotFound() {
  return (
    <StaticShell>
      <p className="font-mono text-sm text-cyan-300">404</p>
      <h1 className="mt-2 text-2xl font-semibold text-white">Nothing is listening on this route.</h1>
      <p className="mt-3 text-slate-400">
        <Link className="link" href="/">Back to the portfolio</Link>
      </p>
    </StaticShell>
  );
}
