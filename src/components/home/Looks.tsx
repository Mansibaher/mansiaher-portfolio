"use client";

import { useEffect, useRef, useState } from "react";

const LOOKS = [
  { id: "cyan", label: "Cyan", color: "#5ee7ff" },
  { id: "violet", label: "Violet", color: "#a78bfa" },
  { id: "amber", label: "Amber", color: "#fbbf24" },
  { id: "mint", label: "Mint", color: "#4ade80" },
] as const;

const GUIDES = [
  { id: "dot", label: "Dot" },
  { id: "bot", label: "Bot" },
  { id: "cat", label: "Cat" },
  { id: "ghost", label: "Ghost" },
] as const;

/** Sets html[data-look] / html[data-guide] (the pre-paint script in layout.tsx restores them on load). */
function apply(key: "look" | "guide", id: string, fallback: string) {
  const d = document.documentElement;
  if (id === fallback) delete d.dataset[key];
  else d.dataset[key] = id;
  try {
    if (id === fallback) localStorage.removeItem(key);
    else localStorage.setItem(key, id);
  } catch {}
}

/** A small control, bottom left: pick the site's accent colour and the guide character. */
export function Looks() {
  const [open, setOpen] = useState(false);
  const [look, setLook] = useState("cyan");
  const [guide, setGuide] = useState("dot");
  const [away, setAway] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setLook(document.documentElement.dataset.look ?? "cyan");
    setGuide(document.documentElement.dataset.guide ?? "dot");
  }, []);

  // Where there is no empty margin for it (see .l-looks[data-away] in home.css), the
  // control shows only over the opening screen and in its own space below the footer.
  useEffect(() => {
    const page = box.current?.closest(".h-root");
    if (!page) return;
    const update = () => {
      const opening = page.getBoundingClientRect().top > window.innerHeight - 16;
      const end = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 16;
      setAway(!opening && !end);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !box.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("pointerdown", close);
    window.addEventListener("keydown", close);
    return () => {
      window.removeEventListener("pointerdown", close);
      window.removeEventListener("keydown", close);
    };
  }, [open]);

  return (
    <div className="l-looks" ref={box} data-away={away && !open ? "" : undefined}>
      {open && (
        <div className="l-looks__panel" role="group" aria-label="Customize the site">
          <p className="l-looks__h">Color</p>
          <div className="l-looks__row">
            {LOOKS.map((l) => (
              <button
                key={l.id}
                type="button"
                className="l-looks__opt"
                aria-pressed={look === l.id}
                onClick={() => {
                  setLook(l.id);
                  apply("look", l.id, "cyan");
                }}
              >
                <span className="l-looks__dot" style={{ background: l.color }} aria-hidden />
                {l.label}
              </button>
            ))}
          </div>
          <p className="l-looks__h">Guide character</p>
          <div className="l-looks__row">
            {GUIDES.map((g) => (
              <button
                key={g.id}
                type="button"
                className="l-looks__opt"
                aria-pressed={guide === g.id}
                onClick={() => {
                  setGuide(g.id);
                  apply("guide", g.id, "dot");
                }}
              >
                {g.label}
              </button>
            ))}
          </div>
        </div>
      )}
      <button type="button" className="l-looks__btn" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <span className="l-looks__swatch" aria-hidden />
        <span className="l-looks__label">Looks</span>
      </button>
    </div>
  );
}
