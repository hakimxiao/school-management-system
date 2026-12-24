import type { ReactNode } from "react";
import Link from "next/link";
import TableSearch from "./TableSearch";

export function ListPageHeader({
  title,
  subtitle,
  count,
  countLabel = "data",
  createAction,
}: {
  title: string;
  subtitle: string;
  count: number;
  countLabel?: string;
  createAction?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 border-b border-slate-100 pb-5 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex flex-col gap-1">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
            {title}
          </h1>
          <span className="inline-flex items-center rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700 ring-1 ring-indigo-200/70">
            {new Intl.NumberFormat("id-ID").format(count)} {countLabel}
          </span>
        </div>
        <p className="text-xs text-slate-500">{subtitle}</p>
      </div>

      <div className="flex w-full flex-col items-stretch gap-2.5 sm:flex-row sm:items-center lg:w-auto">
        <TableSearch />
        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            aria-label="Saring data"
            title="Saring data"
            className="inline-flex size-9 items-center justify-center rounded-xl border border-slate-200/90 bg-white text-slate-600 shadow-2xs transition-all hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              fill="none"
              className="size-4"
            >
              <path
                d="M3.33331 5H16.6666M5.83331 10H14.1666M8.33331 15H11.6666"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
          <button
            type="button"
            aria-label="Urutkan data"
            title="Urutkan data"
            className="inline-flex size-9 items-center justify-center rounded-xl border border-slate-200/90 bg-white text-slate-600 shadow-2xs transition-all hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              fill="none"
              className="size-4"
            >
              <path
                d="M5.83331 3.33333V16.6667M5.83331 16.6667L2.49998 13.3333M5.83331 16.6667L9.16665 13.3333M14.1666 16.6667V3.33333M14.1666 3.33333L10.8333 6.66667M14.1666 3.33333L17.5 6.66667"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
          {createAction}
        </div>
      </div>
    </div>
  );
}

export function ViewDetailLink({
  href,
  label,
}: {
  href: string;
  label: string;
}) {
  return (
    <Link
      href={href}
      prefetch={false}
      aria-label={label}
      title={label}
      className="inline-flex size-8 items-center justify-center rounded-xl border border-indigo-200/80 bg-indigo-50/85 text-indigo-700 shadow-2xs transition-all duration-150 hover:border-indigo-300 hover:bg-indigo-100 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/35"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 20 20"
        fill="none"
        className="size-4"
      >
        <path
          d="M2.03555 10.2685C1.98815 10.0928 1.98815 9.9072 2.03555 9.73152C3.10275 5.77514 6.26071 3.33333 10 3.33333C13.7393 3.33333 16.8973 5.77514 17.9645 9.73152C18.0119 9.9072 18.0119 10.0928 17.9645 10.2685C16.8973 14.2249 13.7393 16.6667 10 16.6667C6.26071 16.6667 3.10275 14.2249 2.03555 10.2685Z"
          stroke="currentColor"
          strokeWidth="1.65"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M12.5 10C12.5 11.3807 11.3807 12.5 10 12.5C8.61929 12.5 7.5 11.3807 7.5 10C7.5 8.61929 8.61929 7.5 10 7.5C11.3807 7.5 12.5 8.61929 12.5 10Z"
          stroke="currentColor"
          strokeWidth="1.65"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </Link>
  );
}
