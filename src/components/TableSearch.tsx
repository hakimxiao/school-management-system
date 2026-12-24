"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { useDashboardNavigation } from "@/components/DashboardNavigation";

function TableSearchForm({ initialQuery }: { initialQuery: string }) {
  const { isNavigating, navigate } = useDashboardNavigation();
  const [query, setQuery] = useState(initialQuery);

  const applySearch = (rawValue: string) => {
    if (isNavigating) return;

    const value = rawValue.trim();
    const params = new URLSearchParams(window.location.search);
    params.delete("page");

    if (value) {
      params.set("search", value);
    } else {
      params.delete("search");
    }

    const nextQuery = params.toString();
    navigate(
      nextQuery
        ? `${window.location.pathname}?${nextQuery}`
        : window.location.pathname,
    );
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    applySearch(query);
  };

  const handleClear = () => {
    setQuery("");
    if (initialQuery) {
      applySearch("");
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="group flex w-full items-center gap-2.5 rounded-xl border border-slate-200/90 bg-slate-50/85 px-3.5 py-2 text-xs text-slate-700 shadow-2xs transition-all duration-150 focus-within:border-indigo-400 focus-within:bg-white focus-within:shadow-sm focus-within:ring-4 focus-within:ring-indigo-500/10 md:w-[250px] lg:w-[280px]"
    >
      {isNavigating ? (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          className="size-4 shrink-0 animate-spin text-indigo-600"
        >
          <circle
            cx="12"
            cy="12"
            r="9"
            stroke="currentColor"
            strokeWidth="2.25"
            className="opacity-25"
          />
          <path
            d="M21 12a9 9 0 0 0-9-9"
            stroke="currentColor"
            strokeWidth="2.25"
            strokeLinecap="round"
          />
        </svg>
      ) : (
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          fill="none"
          className="size-4 shrink-0 text-slate-400 transition-colors group-focus-within:text-indigo-500"
        >
          <path
            d="M17.5 17.5L13.875 13.875M15.8333 9.16667C15.8333 12.8486 12.8486 15.8333 9.16667 15.8333C5.48477 15.8333 2.5 12.8486 2.5 9.16667C2.5 5.48477 5.48477 2.5 9.16667 2.5C12.8486 2.5 15.8333 5.48477 15.8333 9.16667Z"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Cari data..."
        className="w-full min-w-0 bg-transparent text-xs font-medium text-slate-700 placeholder:font-normal placeholder:text-slate-400 outline-none disabled:opacity-60"
        disabled={isNavigating}
        aria-label="Cari data pada daftar ini"
      />
      {query && (
        <button
          type="button"
          onClick={handleClear}
          disabled={isNavigating}
          aria-label="Bersihkan kata kunci pencarian"
          title="Bersihkan pencarian"
          className="flex size-5 shrink-0 items-center justify-center rounded-full bg-slate-200/80 text-slate-500 transition-colors hover:bg-slate-300 hover:text-slate-800"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            fill="currentColor"
            className="size-3"
          >
            <path d="M5.28 4.22a.75.75 0 0 0-1.06 1.06L6.94 8l-2.72 2.72a.75.75 0 1 0 1.06 1.06L8 9.06l2.72 2.72a.75.75 0 1 0 1.06-1.06L9.06 8l2.72-2.72a.75.75 0 0 0-1.06-1.06L8 6.94 5.28 4.22Z" />
          </svg>
        </button>
      )}
    </form>
  );
}

const TableSearch = () => {
  const searchParams = useSearchParams();
  const currentSearch = searchParams.get("search") ?? "";

  return (
    <search className="w-full md:w-auto" aria-label="Pencarian daftar">
      <TableSearchForm key={currentSearch} initialQuery={currentSearch} />
    </search>
  );
};

export default TableSearch;
