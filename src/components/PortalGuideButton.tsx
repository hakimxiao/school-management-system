import Link from "next/link";

export default function PortalGuideButton() {
  return (
    <Link
      href="/qna"
      prefetch={false}
      aria-label="Buka panduan Q&A portal"
      title="Panduan dan tanya jawab portal"
      className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl border border-indigo-200/80 bg-indigo-50/70 px-2.5 text-xs font-semibold text-indigo-700 shadow-2xs transition-all hover:border-indigo-300 hover:bg-indigo-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 sm:px-3"
    >
      <span
        aria-hidden="true"
        className="flex size-4 items-center justify-center rounded-full bg-indigo-600 text-[10px] font-bold leading-none text-white"
      >
        ?
      </span>
      <span>Q&amp;A</span>
    </Link>
  );
}
