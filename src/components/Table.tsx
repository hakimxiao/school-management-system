import React from "react";

const Table = ({
  columns,
  renderRow,
  data,
}: {
  columns: { header: string; accessor: string; className?: string }[];
  renderRow: (item: any) => React.ReactNode;
  data: any[];
}) => {
  return (
    <div
      tabIndex={0}
      role="region"
      aria-label="Tabel daftar data"
      className="custom-scrollbar mt-5 overflow-x-auto rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.03)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40"
    >
      <table className="w-full border-collapse text-left">
        <thead>
          <tr className="border-b border-slate-200/80 bg-slate-50/90">
            {columns.map((col) => (
              <th
                key={col.accessor || col.header}
                scope="col"
                className={`whitespace-nowrap px-4 py-3.5 text-left text-[11px] font-bold uppercase tracking-wider text-slate-500 ${col.className ?? ""}`}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
          {data.length > 0 ? (
            data.map((item) => renderRow(item))
          ) : (
            <tr>
              <td
                colSpan={columns.length}
                className="px-6 py-14 text-center"
              >
                <div className="mx-auto flex max-w-sm flex-col items-center gap-2.5">
                  <div className="flex size-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 ring-4 ring-slate-50">
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      className="size-6"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z"
                      />
                    </svg>
                  </div>
                  <p className="text-sm font-semibold text-slate-800">
                    Belum ada data yang ditemukan
                  </p>
                  <p className="text-xs leading-relaxed text-slate-500">
                    Data belum tersedia atau tidak cocok dengan kata kunci
                    pencarian dan filter yang sedang aktif.
                  </p>
                </div>
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default Table;
