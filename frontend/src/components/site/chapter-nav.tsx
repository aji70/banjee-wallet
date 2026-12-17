"use client";

import { useEffect, useRef, useState } from "react";
import { chapters, type ChapterId } from "@/lib/site";
import { cn } from "@/lib/utils";

const navChapters = chapters.filter((c) => c.nav);

/** The tour's sticky chapter menu. Highlights the chapter being read. */
export function ChapterNav() {
  const [current, setCurrent] = useState<ChapterId | null>(null);
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const sections = chapters
      .map((c) => document.getElementById(c.id))
      .filter((el): el is HTMLElement => Boolean(el));
    const visible = new Set<string>();

    // A chapter is current while it crosses a band near the top of the viewport.
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) visible.add(e.target.id);
          else visible.delete(e.target.id);
        }
        const first = sections.find((s) => visible.has(s.id));
        const nav = first && navChapters.find((c) => c.id === first.id);
        // Unlisted chapters (Get started) keep the previous highlight.
        if (nav) setCurrent(nav.id);
        else if (!first) setCurrent(null);
      },
      { rootMargin: "-30% 0px -60% 0px" },
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  // Keep the current chapter in view on narrow screens, where the menu scrolls sideways.
  useEffect(() => {
    if (!current) return;
    const list = listRef.current;
    const link = list?.querySelector<HTMLElement>(`[href="#${current}"]`);
    if (!list || !link) return;
    // Scroll the menu only — scrollIntoView could also nudge the page mid-scroll.
    list.scrollTo({
      left: link.offsetLeft - (list.clientWidth - link.offsetWidth) / 2,
      behavior: "smooth",
    });
  }, [current]);

  return (
    <nav
      aria-label="Chapters"
      className="sticky top-[calc(4rem+env(safe-area-inset-top))] z-30 border-b border-border bg-bg/90 backdrop-blur-md"
    >
      <ul
        ref={listRef}
        className="relative mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 py-2 [scrollbar-width:none] sm:px-6"
      >
        {navChapters.map((c) => (
          <li key={c.id} className="shrink-0">
            <a
              href={`#${c.id}`}
              aria-current={current === c.id ? "location" : undefined}
              className={cn(
                "flex h-8 items-center rounded-full px-3 text-small font-medium transition-colors",
                current === c.id ? "bg-surface-2 text-fg" : "text-fg-muted hover:text-fg",
              )}
            >
              {c.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
