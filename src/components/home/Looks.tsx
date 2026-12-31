"use client";

import { useEffect, useRef, useState } from "react";
import { actions } from "@/lib/store";

const LOOKS = [
  { id: "cyan", label: "Cyan", color: "#5ee7ff" },
  { id: "violet", label: "Violet", color: "#a78bfa" },
  { id: "amber", label: "Amber", color: "#fbbf24" },
  { id: "mint", label: "Mint", color: "#4ade80" },
] as const;

/** Four swatches, bottom left, that change the page's accent color. */
export function Looks() {
  const [look, setLook] = useState("cyan");
  const [away, setAway] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  // The script in layout.tsx restores the saved color before first paint.
  useEffect(() => setLook(document.documentElement.dataset.look ?? "cyan"), []);

  // Below 1280px there is no margin for the swatches (see .l-looks[data-away]), so
  // they show only over the opening screen and in their own space below the footer.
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

  const pick = (id: string) => {
    setLook(id);
    actions.look(id);
    const { dataset } = document.documentElement;
    if (id === "cyan") delete dataset.look;
    else dataset.look = id;
    try {
      localStorage.setItem("look", id);
    } catch {}
  };

  return (
    <div className="l-looks" ref={box} role="group" aria-label="Accent color" data-away={away || undefined}>
      {LOOKS.map((l) => (
        <button key={l.id} type="button" className="l-looks__btn" aria-label={l.label} aria-pressed={look === l.id} onClick={() => pick(l.id)}>
          <span style={{ background: l.color }} />
        </button>
      ))}
    </div>
  );
}
