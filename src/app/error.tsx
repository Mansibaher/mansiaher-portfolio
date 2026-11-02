"use client";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="flex min-h-dvh items-center justify-center p-6 text-center">
      <div>
        <p className="font-mono text-sm text-amber-300">Something went wrong.</p>
        <div className="mt-4 flex justify-center gap-2">
          <button type="button" className="btn" onClick={reset}>
            Try again
          </button>
          <a className="btn" href="/about">
            Open the static profile
          </a>
        </div>
      </div>
    </div>
  );
}
