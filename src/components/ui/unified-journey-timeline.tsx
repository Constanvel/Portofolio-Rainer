"use client";

import * as React from "react";
import type { JourneyCategory, JourneyMilestone } from "@/content";
import { certPath, certSlug } from "@/seo";
import { cn } from "@/lib/utils";

type FilterOption = "all" | JourneyCategory;

const FILTERS: { id: FilterOption; label: string }[] = [
  { id: "all", label: "Semua" },
  { id: "learning", label: "Jejak belajar" },
  { id: "achievement", label: "Pencapaian" },
];

const YEAR_ORDER: JourneyMilestone["year"][] = ["2025", "2026", "Berjalan"];

function formatCategoryLabel(categories: JourneyCategory[]): string {
  const hasLearning = categories.includes("learning");
  const hasAchievement = categories.includes("achievement");
  if (hasLearning && hasAchievement) return "Jejak belajar · Pencapaian";
  if (hasAchievement) return "Pencapaian";
  return "Jejak belajar";
}

function CategoryGlyph({ categories }: { categories: JourneyCategory[] }) {
  const isAchievementPrimary = categories.includes("achievement");
  if (isAchievementPrimary) {
    return (
      <svg
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="none"
        aria-hidden="true"
        className="text-[#0284C7]"
      >
        <circle cx="8" cy="6" r="4" stroke="currentColor" strokeWidth="1.45" />
        <path
          d="M5.75 9.4 5 14l3-1.45L11 14l-.75-4.6"
          stroke="currentColor"
          strokeWidth="1.45"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className="text-[#0369A1]"
    >
      <path
        d="M2.25 3.75A1.5 1.5 0 0 1 3.75 2.25H7.2v10.5H3.75a1.5 1.5 0 0 0-1.5 1.5V3.75Zm11.5 0A1.5 1.5 0 0 0 12.25 2.25H8.8v10.5h3.45a1.5 1.5 0 0 1 1.5 1.5V3.75Z"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Crisp Ordered Bayer 4x10 pixel signature block placed below each year heading */
function YearDitherMatrix({ seed = 0 }: { seed?: number }) {
  const cols = 10;
  const rows = 4;
  const bayer4 = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5,
  ];

  const cells: React.ReactNode[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      // Sparse density tapering smoothly right-and-down
      const falloff = (1 - c / cols) * 0.72 + (1 - r / rows) * 0.25;
      const thr = ((bayer4[((r + seed) & 3) * 4 + (c & 3)] + 0.5) / 16) * 0.92;
      if (falloff > thr) {
        const fill =
          c < 3 ? "#38BDF8" : c < 6 ? "#7DD3FC" : c < 8 ? "#BAE6FD" : "#CBD5E1";
        cells.push(
          <rect
            key={`${r}-${c}`}
            x={c * 5}
            y={r * 5}
            width="2.5"
            height="2.5"
            rx="0.4"
            fill={fill}
          />
        );
      }
    }
  }

  return (
    <svg
      width="50"
      height="20"
      viewBox="0 0 50 20"
      aria-hidden="true"
      className="mt-2 block shrink-0"
    >
      {cells}
    </svg>
  );
}

export interface UnifiedJourneyTimelineProps {
  id?: string;
  milestones: JourneyMilestone[];
  onOpenCert?: (href: string) => void;
  className?: string;
}

export default function UnifiedJourneyTimeline({
  id = "journey-title",
  milestones,
  onOpenCert,
  className,
}: UnifiedJourneyTimelineProps) {
  const [filter, setFilter] = React.useState<FilterOption>("all");
  const [expandedIds, setExpandedIds] = React.useState<Record<string, boolean>>({});
  const sectionRef = React.useRef<HTMLElement>(null);
  const [revealed, setRevealed] = React.useState(false);

  React.useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      setRevealed(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const filtered = React.useMemo(() => {
    if (filter === "all") return milestones;
    return milestones.filter((m) => m.categories.includes(filter));
  }, [filter, milestones]);

  const groupedByYear = React.useMemo(() => {
    return YEAR_ORDER.map((year, idx) => ({
      year,
      seed: idx,
      items: filtered.filter((m) => m.year === year),
    })).filter((g) => g.items.length > 0);
  }, [filtered]);

  const toggleDetail = (itemId: string) => {
    setExpandedIds((prev) => ({ ...prev, [itemId]: !prev[itemId] }));
  };

  return (
    <section
      ref={sectionRef}
      aria-labelledby={id}
      className={cn("journey", className)}
    >
      <header className="journey__head">
        <p className="eyebrow">Perjalanan &amp; Pencapaian</p>
        <h3 id={id} className="journey__title">
          Terus belajar, terus berkembang.
        </h3>
        <p className="journey__subtitle">
          Perjalanan, pengalaman, dan pencapaian yang membentuk kemampuan saya.
        </p>

        {/* Glass segmented filter control */}
        <div
          role="tablist"
          aria-label="Filter perjalanan dan pencapaian"
          className="journey__filters"
        >
          {FILTERS.map((opt) => {
            const active = filter === opt.id;
            const count =
              opt.id === "all"
                ? milestones.length
                : milestones.filter((m) => m.categories.includes(opt.id as JourneyCategory)).length;

            return (
              <button
                key={opt.id}
                type="button"
                role="tab"
                aria-selected={active}
                data-active={active || undefined}
                onClick={() => setFilter(opt.id)}
                className="journey__filter-btn"
              >
                <span>{opt.label}</span>
                <span className="journey__filter-count">{count}</span>
              </button>
            );
          })}
        </div>
      </header>

      <div
        key={filter}
        className={cn("journey__groups", revealed && "journey__groups--revealed")}
        role="tabpanel"
        aria-live="polite"
      >
        {groupedByYear.map((group) => (
          <div key={group.year} className="journey__year-block">
            <div className="journey__year-col">
              <span className="journey__year-label">{group.year}</span>
              <YearDitherMatrix seed={group.seed} />
            </div>

            <ol className="journey__list">
              {group.items.map((item, idx) => {
                const isLast = idx === group.items.length - 1;
                const isExpanded = Boolean(expandedIds[item.id]);

                return (
                  <li
                    key={item.id}
                    className={cn("journey__item", isLast && "journey__item--last")}
                    style={{ "--j-delay": `${Math.min(idx * 55, 280)}ms` } as React.CSSProperties}
                  >
                    <div className="journey__rail" aria-hidden="true">
                      <span className="journey__icon">
                        <CategoryGlyph categories={item.categories} />
                      </span>
                      {!isLast && <span className="journey__connector" />}
                    </div>

                    <div className="journey__body">
                      <p className="journey__meta">
                        <span className="journey__period">{item.period}</span>
                        <span aria-hidden="true">·</span>
                        <span className="journey__cat">{formatCategoryLabel(item.categories)}</span>
                      </p>

                      <h4 className="journey__item-title">{item.title}</h4>
                      <p className="journey__org">{item.org}</p>
                      <p className="journey__summary">{item.summary}</p>

                      {(item.detail || item.cert) && (
                        <div className="journey__actions">
                          {item.cert && (
                            <a
                              className="journey__cert"
                              href={certPath(item.cert.href)}
                              data-cert={certSlug(item.cert.href)}
                              onClick={(e) => {
                                if (
                                  !onOpenCert ||
                                  e.metaKey ||
                                  e.ctrlKey ||
                                  e.shiftKey ||
                                  e.altKey ||
                                  e.button !== 0
                                ) {
                                  return;
                                }
                                e.preventDefault();
                                onOpenCert(item.cert!.href);
                              }}
                            >
                              <span>{item.cert.label}</span>
                              <span aria-hidden="true">→</span>
                            </a>
                          )}

                          {item.detail && (
                            <button
                              type="button"
                              aria-expanded={isExpanded}
                              onClick={() => toggleDetail(item.id)}
                              className="journey__more-btn"
                            >
                              {isExpanded ? "Tutup ringkasan materi" : "Detail materi"}
                            </button>
                          )}
                        </div>
                      )}

                      {item.detail && isExpanded && (
                        <p className="journey__detail-note">{item.detail}</p>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        ))}
      </div>
    </section>
  );
}
