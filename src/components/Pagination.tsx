"use client";

import { ITEM_PER_PAGE } from "@/lib/settings";
import { useDashboardNavigation } from "@/components/DashboardNavigation";
import React from "react";

type PageToken = number | "ellipsis-start" | "ellipsis-end";

function getPageTokens(currentPage: number, totalPages: number): PageToken[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const tokens: PageToken[] = [1];
  const windowStart = Math.max(2, currentPage - 1);
  const windowEnd = Math.min(totalPages - 1, currentPage + 1);

  if (windowStart > 2) {
    tokens.push("ellipsis-start");
  }

  for (let p = windowStart; p <= windowEnd; p += 1) {
    tokens.push(p);
  }

  if (windowEnd < totalPages - 1) {
    tokens.push("ellipsis-end");
  }

  tokens.push(totalPages);
  return tokens;
}

const Pagination = ({ page, count }: { page: number; count: number }) => {
  const { isNavigating, navigate } = useDashboardNavigation();

  const totalPages = Math.max(1, Math.ceil(count / ITEM_PER_PAGE));
  const hasPrev = ITEM_PER_PAGE * (page - 1) > 0;
  const hasNext = ITEM_PER_PAGE * (page - 1) + ITEM_PER_PAGE < count;

  const startItem = count === 0 ? 0 : (page - 1) * ITEM_PER_PAGE + 1;
  const endItem = Math.min(page * ITEM_PER_PAGE, count);

  const changePage = (newPage: number) => {
    if (isNavigating || newPage < 1 || newPage > totalPages) return;

    const params = new URLSearchParams(window.location.search);
    params.set("page", newPage.toString());

    navigate(`${window.location.pathname}?${params}`);
  };

  const pageTokens = getPageTokens(page, totalPages);

  return (
    <div className="mt-4 flex flex-col items-center justify-between gap-3 border-t border-slate-100 px-1 pt-4 text-xs text-slate-500 sm:flex-row">
      <p className="text-xs text-slate-500">
        {count > 0 ? (
          <>
            Menampilkan{" "}
            <span className="font-semibold text-slate-800">
              {startItem}–{endItem}
            </span>{" "}
            dari <span className="font-semibold text-slate-800">{count}</span>{" "}
            data
          </>
        ) : (
          "Tidak ada data untuk ditampilkan"
        )}
      </p>

      <nav
        aria-label="Navigasi halaman tabel"
        className="flex items-center gap-1.5"
      >
        <button
          type="button"
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/90 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs transition-all hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
          onClick={() => changePage(page - 1)}
          disabled={!hasPrev || isNavigating}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            fill="none"
            className="size-3.5"
          >
            <path
              d="M10 12L6 8L10 4"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className="hidden sm:inline">Sebelumnya</span>
        </button>

        {count > 0 && (
          <div className="flex items-center gap-1">
            {pageTokens.map((token) => {
              if (token === "ellipsis-start" || token === "ellipsis-end") {
                return (
                  <span
                    key={token}
                    aria-hidden="true"
                    className="px-1.5 text-xs font-medium text-slate-400"
                  >
                    …
                  </span>
                );
              }

              const isCurrent = page === token;

              return (
                <button
                  key={token}
                  type="button"
                  aria-current={isCurrent ? "page" : undefined}
                  aria-label={`Halaman ${token}`}
                  className={`flex h-8 min-w-8 items-center justify-center rounded-xl px-2.5 text-xs font-semibold transition-all ${
                    isCurrent
                      ? "bg-gradient-to-r from-indigo-600 to-sky-600 text-white shadow-sm shadow-indigo-600/20"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                  disabled={isNavigating || isCurrent}
                  onClick={() => changePage(token)}
                >
                  {token}
                </button>
              );
            })}
          </div>
        )}

        <button
          type="button"
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/90 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs transition-all hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
          onClick={() => changePage(page + 1)}
          disabled={!hasNext || isNavigating}
        >
          <span className="hidden sm:inline">Berikutnya</span>
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            fill="none"
            className="size-3.5"
          >
            <path
              d="M6 4L10 8L6 12"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </nav>
    </div>
  );
};

export default Pagination;
