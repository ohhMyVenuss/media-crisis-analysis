export function PrHeaderSection({
  user,
  totalKeywords,
  onOpenKeywords,
  dailyBriefs,
  selectedBriefFilename,
  onSelectBriefFilename,
  onOpenBrief,
}) {
  const currentBrief =
    dailyBriefs.find((b) => b.filename === selectedBriefFilename) || dailyBriefs[0];
  const roleLabel =
    user?.role === 'admin' ? 'Quản trị viên · Admin' : 'Chuyên viên · Analyst';

  return (
    <section className="mx-auto max-w-7xl px-6 pb-8 pt-10">
      {/* Top Heading Row */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#4E8D9C]">
            KHÔNG GIAN GIÁM SÁT TRUYỀN THÔNG
          </p>
          <h1 className="mt-1.5 font-heading text-2xl font-bold tracking-tight text-[#123458] md:text-3xl">
            Điều phối Rủi ro &amp; Phản hồi Thương hiệu
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-slate-200/80 bg-white px-3.5 py-1.5 text-xs text-slate-600">
            <span className="h-1.5 w-1.5 rounded-full bg-[#85C79A]" aria-hidden="true" />
            <span className="font-mono font-semibold text-[#123458]">{user?.username}</span>
            <span className="text-slate-300">|</span>
            <span>{roleLabel}</span>
          </div>

          <button
            type="button"
            onClick={onOpenKeywords}
            className="cursor-pointer rounded-full border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-[#123458] transition-colors hover:bg-slate-50"
          >
            Từ khóa giám sát ({totalKeywords}) →
          </button>
        </div>
      </div>

      {/* Daily Executive Brief Banner (UC-05) */}
      <div className="mt-6 flex flex-col justify-between gap-5 rounded-3xl bg-[#123458] p-5 text-white md:p-6 lg:flex-row lg:items-center">
        <div className="min-w-0 flex-1">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#85C79A]">
            DAILY EXECUTIVE BRIEF · 07:30
          </p>
          <h2 className="mt-1 font-heading text-lg font-bold text-white">
            Bản tin Tổng hợp Truyền thông 24h
          </h2>
          <p className="mt-1 line-clamp-2 text-xs text-slate-300 sm:line-clamp-1">
            {currentBrief?.summary ||
              'Tổng hợp diễn biến truyền thông, rủi ro thương hiệu và khuyến nghị hành động trong ngày.'}
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-3">
          <label htmlFor="daily-brief-select" className="sr-only">
            Chọn ngày báo cáo tổng hợp
          </label>
          <select
            id="daily-brief-select"
            value={selectedBriefFilename}
            onChange={(e) => onSelectBriefFilename(e.target.value)}
            className="cursor-pointer rounded-xl border border-white/15 bg-[#0D2642] px-3 py-2 font-mono text-xs text-white focus:border-[#4E8D9C] focus:outline-none"
          >
            {dailyBriefs.map((b) => (
              <option key={b.filename} value={b.filename}>
                {b.filename}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={onOpenBrief}
            className="cursor-pointer rounded-full bg-[#C18652] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#b07644]"
          >
            Đọc &amp; Sao chép Brief →
          </button>
        </div>
      </div>
    </section>
  );
}
