/** Themed thumbnail shown over a demo recording until it starts. */
export function DemoCover({ poster, onPlay }: { poster: string; onPlay: () => void }) {
  return (
    <button type="button" className="d-cover" onClick={onPlay} aria-label="Watch the demo">
      {/* eslint-disable-next-line @next/next/no-img-element -- the recording's own poster frame */}
      <img src={poster} alt="" decoding="async" loading="lazy" />
      <span className="d-cover__dot" aria-hidden>
        <i />
        <i />
      </span>
      <span className="d-cover__label" aria-hidden>
        watch the demo
      </span>
    </button>
  );
}
