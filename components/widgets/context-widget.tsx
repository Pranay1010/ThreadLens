"use client";

import { useEffect, useState } from "react";

import type { WidgetData } from "@/lib/analysis/schema";

type ContextWidgetData = Exclude<WidgetData, { type: "market" | "none" }>;

const widgetMeta = {
  software: { label: "Project pulse", accent: "bg-violet-500", icon: "↗" },
  travel: { label: "Trip pulse", accent: "bg-sky-500", icon: "✦" },
  job: { label: "Career pulse", accent: "bg-rose-500", icon: "↗" },
} as const;

function CompactList({ label, items }: { label: string; items: string[] }) {
  return (
    <div className="min-w-0">
      <p className="text-[8px] font-semibold uppercase tracking-[0.1em] text-neutral-400 dark:text-neutral-500">
        {label}
      </p>
      <p className="mt-1 truncate text-[10px] font-medium text-neutral-700 dark:text-neutral-200">
        {items[0] ?? "None"}
      </p>
    </div>
  );
}

function FlightCountdown({ departureAt, fallback }: { departureAt: string | null; fallback: string }) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!departureAt) return;
    const interval = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(interval);
  }, [departureAt]);

  if (!departureAt) return <>{fallback}</>;
  const remainingMs = new Date(departureAt).getTime() - now;
  if (!Number.isFinite(remainingMs)) return <>{fallback}</>;
  if (remainingMs <= 0) return <>Departed</>;

  const totalMinutes = Math.floor(remainingMs / 60_000);
  const days = Math.floor(totalMinutes / 1_440);
  const hours = Math.floor((totalMinutes % 1_440) / 60);
  const minutes = totalMinutes % 60;
  return <>{days ? `${days}d ` : ""}{hours}h {minutes}m to depart</>;
}

export function ContextWidget({ data }: { data: ContextWidgetData }) {
  const meta = widgetMeta[data.type];

  if (data.type === "software") {
    return (
      <section aria-label="Software project context" className="h-[5.5rem] overflow-hidden rounded-2xl border border-black/[0.08] bg-white shadow-[0_10px_35px_rgba(48,38,20,0.055)] dark:border-white/[0.09] dark:bg-[#222]">
        <div className="grid h-full grid-cols-[minmax(8rem,1.2fr)_5rem_minmax(7rem,1fr)] items-center gap-4 px-4 sm:px-5">
          <div className="min-w-0">
            <p className="text-[9px] font-semibold uppercase tracking-[0.1em] text-violet-600 dark:text-violet-400">{meta.label}</p>
            <p className="mt-1 truncate text-sm font-semibold text-neutral-900 dark:text-white">{data.milestone}</p>
            <p className="mt-1 text-[10px] text-neutral-500 dark:text-neutral-400">{data.progress}% complete</p>
          </div>
          <div className="text-center">
            <div className="mx-auto grid size-9 place-items-center rounded-full bg-violet-500/10 text-sm font-bold text-violet-700 dark:text-violet-300">{meta.icon}</div>
            <p className="mt-1 text-[9px] font-medium text-neutral-500 dark:text-neutral-400">Milestone</p>
          </div>
          <div className="grid gap-2">
            <CompactList label="Blocker" items={data.blockers} />
            <CompactList label="Decision" items={data.recentDecisions} />
          </div>
        </div>
      </section>
    );
  }

  if (data.type === "travel") {
    return (
      <section aria-label="Travel context" className="h-[5.5rem] overflow-hidden rounded-2xl border border-black/[0.08] bg-white shadow-[0_10px_35px_rgba(48,38,20,0.055)] dark:border-white/[0.09] dark:bg-[#222]">
        <div className="grid h-full grid-cols-[minmax(8rem,1.2fr)_5rem_minmax(7rem,1fr)] items-center gap-4 px-4 sm:px-5">
          <div className="min-w-0">
            <p className="text-[9px] font-semibold uppercase tracking-[0.1em] text-sky-600 dark:text-sky-400">{meta.label}</p>
            <p className="mt-1 truncate text-sm font-semibold text-neutral-900 dark:text-white">{data.destination}</p>
            <p className="mt-1 truncate text-[10px] text-neutral-500 dark:text-neutral-400">
              <FlightCountdown departureAt={data.departureAt} fallback={data.tripCountdown} />
            </p>
          </div>
          <div className="text-center">
            <div className="mx-auto grid size-9 place-items-center rounded-full bg-sky-500/10 text-sm font-bold text-sky-700 dark:text-sky-300">{meta.icon}</div>
            <p className="mt-1 truncate text-[9px] font-medium text-neutral-500 dark:text-neutral-400">{data.weather}</p>
          </div>
          <div className="grid gap-2">
            <CompactList label="Flight" items={[data.flightStatus]} />
            <CompactList label="Hotel" items={[data.hotel]} />
          </div>
        </div>
      </section>
    );
  }

  return (
    <section aria-label="Job search context" className="h-[5.5rem] overflow-hidden rounded-2xl border border-black/[0.08] bg-white shadow-[0_10px_35px_rgba(48,38,20,0.055)] dark:border-white/[0.09] dark:bg-[#222]">
      <div className="grid h-full grid-cols-[minmax(8rem,1.2fr)_5rem_minmax(7rem,1fr)] items-center gap-4 px-4 sm:px-5">
        <div className="min-w-0">
          <p className="text-[9px] font-semibold uppercase tracking-[0.1em] text-rose-600 dark:text-rose-400">{meta.label}</p>
          <p className="mt-1 truncate text-sm font-semibold text-neutral-900 dark:text-white">{data.stage}</p>
          <p className="mt-1 truncate text-[10px] text-neutral-500 dark:text-neutral-400">{data.resumeVersion}</p>
        </div>
        <div className="text-center">
          <div className="mx-auto grid size-9 place-items-center rounded-full bg-rose-500/10 text-sm font-bold text-rose-700 dark:text-rose-300">{meta.icon}</div>
          <p className="mt-1 text-[9px] font-medium text-neutral-500 dark:text-neutral-400">Interview</p>
        </div>
        <div className="grid gap-2">
          <CompactList label="Next" items={[data.upcomingInterview]} />
          <CompactList label="Action" items={data.actionItems} />
        </div>
      </div>
    </section>
  );
}
