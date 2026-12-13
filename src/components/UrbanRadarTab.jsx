import { useEffect, useMemo, useState } from 'react';
import {
  CITIZEN_CATEGORY_TABS,
  CITIZEN_EXTRA_DEMO_ARTICLES,
  PROVINCES_63,
  QUICK_PROVINCES,
  formatDisplayLocation,
  formatRelativeTime,
  matchesProvince,
  resolveCitizenCategory,
  shouldShowRiskBadge,
} from '../data/citizenNewsData';
import { useScrollReplay } from '../hooks/useScrollReplay';
import { SyncStatusBadge } from './SyncStatusBadge';

const SAVED_PROVINCE_KEY = 'nhom7_citizen_province';
const TELEGRAM_GROUP_URL = 'https://t.me/+kCfbIT2dT5wxYjJl';

function getInitialProvince() {
  try {
    const saved = localStorage.getItem(SAVED_PROVINCE_KEY);
    if (saved && (saved === 'Toàn quốc' || PROVINCES_63.includes(saved))) {
      return saved;
    }
  } catch {
    // Ignore storage read failure
  }
  return 'TP.HCM';
}

function getScoreBadgeClasses(score) {
  if (Number(score) >= 8.5) {
    return 'bg-[#C18652]/20 text-[#123458] border border-[#C18652]/45';
  }
  return 'bg-[#4E8D9C]/15 text-[#123458] border border-[#4E8D9C]/35';
}

export function UrbanRadarTab({
  articles = [],
  loading = false,
  isInitialError = false,
  syncStatus = 'live',
  lastUpdatedAt = null,
  isRefreshing = false,
  onRefresh,
  onSelectArticle,
}) {
  const [selectedProvince, setSelectedProvince] = useState(getInitialProvince);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('Tất cả');
  const [visibleCategoryCount, setVisibleCategoryCount] = useState(6);

  const tier1Replay = useScrollReplay(0.08);
  const tier2Replay = useScrollReplay(0.08);
  const tier3Replay = useScrollReplay(0.08);

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_PROVINCE_KEY, selectedProvince);
    } catch {
      // Ignore storage write failure
    }
  }, [selectedProvince]);

  const handleSelectProvince = (province) => {
    setSelectedProvince(province);
  };

  // Chỉ bổ sung dữ liệu mẫu khi bật VITE_ENABLE_MOCK=true và chưa có dữ liệu thật
  const normalizedPool = useMemo(() => {
    const base = Array.isArray(articles) ? articles : [];
    const allowMock = import.meta.env.VITE_ENABLE_MOCK === 'true';
    const combined =
      allowMock && base.length === 0
        ? [...CITIZEN_EXTRA_DEMO_ARTICLES]
        : base;

    return [...combined].sort((a, b) => {
      const ta = new Date(a.collected_at || 0).getTime() || 0;
      const tb = new Date(b.collected_at || 0).getTime() || 0;
      return tb - ta;
    });
  }, [articles]);

  // Lọc theo từ khóa tìm kiếm nếu người dân nhập ở Tầng 1
  const searchFilteredPool = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return normalizedPool;
    return normalizedPool.filter((a) => {
      const hay = `${a.title || ''} ${a.summary || ''} ${a.location || ''} ${a.source_name || ''} ${a.category || ''}`.toLowerCase();
      return hay.includes(q);
    });
  }, [normalizedPool, searchQuery]);

  // Tầng 2 — Cột trái: Tin mới tại địa phương (tối đa 5 tin, tự bổ sung tin toàn quốc nếu địa phương < 3 tin)
  const { localFeed, hasNationalFallbackNote } = useMemo(() => {
    if (selectedProvince === 'Toàn quốc') {
      return {
        localFeed: searchFilteredPool.slice(0, 5),
        hasNationalFallbackNote: false,
      };
    }

    const exactMatches = searchFilteredPool.filter((a) => matchesProvince(a, selectedProvince));
    if (exactMatches.length >= 3) {
      return {
        localFeed: exactMatches.slice(0, 5),
        hasNationalFallbackNote: false,
      };
    }

    const matchedIds = new Set(exactMatches.map((a) => a.id));
    const supplements = searchFilteredPool
      .filter((a) => !matchedIds.has(a.id))
      .slice(0, Math.max(0, 5 - exactMatches.length));

    return {
      localFeed: [...exactMatches, ...supplements],
      hasNationalFallbackNote: supplements.length > 0,
    };
  }, [searchFilteredPool, selectedProvince]);

  // Tầng 2 — Cột phải: Top 5 tin nóng nhất trên cả nước
  const nationalHotAlerts = useMemo(() => {
    return [...searchFilteredPool]
      .sort((a, b) => {
        const diffScore = Number(b.crisis_score || 0) - Number(a.crisis_score || 0);
        if (diffScore !== 0) return diffScore;
        const ta = new Date(a.collected_at || 0).getTime() || 0;
        const tb = new Date(b.collected_at || 0).getTime() || 0;
        return tb - ta;
      })
      .slice(0, 5);
  }, [searchFilteredPool]);

  // Tầng 3 — Đếm số tin theo từng lĩnh vực
  const categoryCounts = useMemo(() => {
    const counts = {
      'Tất cả': searchFilteredPool.length,
      'Xã hội': 0,
      'Kinh tế': 0,
      'Đô thị & Giao thông': 0,
      'Pháp luật': 0,
      'Giải trí': 0,
    };
    for (const item of searchFilteredPool) {
      const cat = resolveCitizenCategory(item);
      counts[cat] = (counts[cat] || 0) + 1;
    }
    return counts;
  }, [searchFilteredPool]);

  const categoryArticles = useMemo(() => {
    if (activeCategory === 'Tất cả') return searchFilteredPool;
    return searchFilteredPool.filter((a) => resolveCitizenCategory(a) === activeCategory);
  }, [searchFilteredPool, activeCategory]);

  const visibleCategoryArticles = useMemo(
    () => categoryArticles.slice(0, visibleCategoryCount),
    [categoryArticles, visibleCategoryCount]
  );

  const handleSelectCategory = (tab) => {
    setActiveCategory(tab);
    setVisibleCategoryCount(6);
  };

  return (
    <div className="bg-[#F8FAFC] text-[#123458]">
      {/* TẦNG 1 — Header Biên tập, Bộ chọn Địa phương & Hướng dẫn Kênh Telegram */}
      <section
        ref={tier1Replay.ref}
        className={`mx-auto max-w-6xl px-6 pt-12 pb-10 transition-all ${
          tier1Replay.isVisible
            ? 'translate-y-0 opacity-100 duration-500 ease-out'
            : 'translate-y-4 opacity-0 duration-0'
        }`}
      >
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#4E8D9C]">
              CỔNG THÔNG TIN CỘNG ĐỒNG
            </p>
            <h1 className="mt-2 font-heading text-3xl font-bold tracking-tight text-[#123458] md:text-4xl">
              Tin tức Địa phương &amp; Điểm nóng Đáng chú ý
            </h1>
            <p className="mt-2 max-w-2xl text-slate-600">
              Tổng hợp và tóm tắt nhanh diễn biến tại khu vực bạn sinh sống cùng các tin nóng toàn quốc
              từ báo chí chính thống.
            </p>
          </div>
          <div className="shrink-0">
            <SyncStatusBadge
              syncStatus={syncStatus}
              lastUpdatedAt={lastUpdatedAt}
              isRefreshing={isRefreshing}
              onRetry={onRefresh}
            />
          </div>
        </div>

        {isInitialError && normalizedPool.length === 0 && !loading && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#C18652]/45 bg-[#C18652]/[0.14] px-4 py-3 text-xs text-[#123458]">
            <span>Không thể kết nối tới cụm máy chủ. Hệ thống đang tự động thử lại...</span>
            {onRefresh && (
              <button
                type="button"
                onClick={onRefresh}
                className="cursor-pointer rounded-lg bg-[#123458] px-3.5 py-1.5 text-xs font-semibold text-[#FFFFFF] transition-colors hover:bg-[#4E8D9C]"
              >
                Thử lại ngay
              </button>
            )}
          </div>
        )}

        {/* Khối Điều hướng 2 cột */}
        <div className="mt-8 grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
          {/* Cột trái (7 cột) — Bộ chọn Địa phương sinh sống */}
          <div className="flex flex-col justify-between rounded-3xl border border-slate-200/80 bg-white p-6 lg:col-span-7">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                  KHU VỰC ĐANG THEO DÕI
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs text-[#4E8D9C]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#85C79A]" aria-hidden="true" />
                  Tự động ghi nhớ lựa chọn
                </span>
              </div>

              <div className="mt-3 flex flex-col gap-3 sm:flex-row">
                <label className="sr-only" htmlFor="citizen-search-input">
                  Tìm kiếm từ khóa hoặc tuyến đường
                </label>
                <input
                  id="citizen-search-input"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm từ khóa, tuyến đường, sự kiện..."
                  className="flex-1 rounded-xl border border-slate-200 bg-[#F8FAFC] px-4 py-2.5 text-sm text-[#123458] placeholder:text-slate-400 focus:border-[#4E8D9C] focus:outline-none"
                />

                <label className="sr-only" htmlFor="citizen-province-select">
                  Chọn Tỉnh hoặc Thành phố
                </label>
                <select
                  id="citizen-province-select"
                  value={selectedProvince}
                  onChange={(e) => handleSelectProvince(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-[#F8FAFC] px-4 py-2.5 text-sm font-semibold text-[#123458] focus:border-[#4E8D9C] focus:outline-none sm:w-56"
                >
                  <option value="Toàn quốc">Toàn quốc (63 tỉnh thành)</option>
                  {PROVINCES_63.map((province) => (
                    <option key={province} value={province}>
                      {province}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-slate-400">Chọn nhanh:</span>
              {QUICK_PROVINCES.map((province) => {
                const isActive = selectedProvince === province;
                return (
                  <button
                    key={province}
                    type="button"
                    onClick={() => handleSelectProvince(province)}
                    className={`cursor-pointer rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                      isActive
                        ? 'bg-[#123458] text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                    }`}
                  >
                    {province}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Cột phải (5 cột) — Hướng dẫn tham gia Nhóm Telegram nhận tin mới */}
          <div className="flex flex-col justify-between rounded-3xl border border-[#C18652]/35 bg-gradient-to-br from-[#C18652]/[0.11] via-white to-[#4E8D9C]/[0.07] p-6 lg:col-span-5">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C18652]">
                CẬP NHẬT TỨC THỜI QUA TELEGRAM
              </p>
              <h2 className="mt-1.5 font-heading text-lg font-bold text-[#123458]">
                Nhận tin nóng ngay khi vừa xuất bản
              </h2>

              <ol className="mt-3 space-y-1.5 text-xs leading-relaxed text-slate-600">
                <li>
                  <span className="font-mono font-bold text-[#123458]">01.</span> Bấm nút tham gia
                  bên dưới để mở kênh cộng đồng trên ứng dụng Telegram.
                </li>
                <li>
                  <span className="font-mono font-bold text-[#123458]">02.</span> Chọn{' '}
                  <strong className="font-semibold text-[#123458]">
                    Join Group (Tham gia nhóm)
                  </strong>{' '}
                  để kích hoạt nhận thông báo tự động.
                </li>
                <li>
                  <span className="font-mono font-bold text-[#123458]">03.</span> Theo dõi bản tin
                  tóm tắt ngắn gọn kèm link bài gốc mỗi khi có diễn biến mới.
                </li>
              </ol>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <a
                href={TELEGRAM_GROUP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center rounded-full bg-[#123458] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#4E8D9C]"
              >
                Tham gia nhóm Telegram →
              </a>
              <span className="text-xs font-medium text-slate-500">Miễn phí · Tin chọn lọc</span>
            </div>
          </div>
        </div>
      </section>

      {/* TẦNG 2 — Bố cục 2 cột: Tin mới tại Địa phương & Tin nóng nhất Cả nước */}
      <section
        ref={tier2Replay.ref}
        className={`mx-auto grid max-w-6xl grid-cols-1 items-start gap-8 border-t border-slate-200/70 px-6 py-12 transition-all lg:grid-cols-12 ${
          tier2Replay.isVisible
            ? 'translate-y-0 opacity-100 duration-500 ease-out'
            : 'translate-y-4 opacity-0 duration-0'
        }`}
      >
        {/* Cột trái (7 cột) — Tin mới tại địa phương */}
        <div className="lg:col-span-7">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C18652]">
            CẬP NHẬT ĐỊA PHƯƠNG
          </p>
          <h2 className="mt-1 font-heading text-2xl font-bold text-[#123458]">
            {selectedProvince === 'Toàn quốc'
              ? 'Tin mới nhất trên toàn quốc'
              : `Tin mới nhất tại ${selectedProvince}`}
          </h2>

          {hasNationalFallbackNote && (
            <p className="mt-2 rounded-xl border border-slate-200/80 bg-white px-3.5 py-2 text-xs text-slate-500">
              Hiển thị thêm tin đáng chú ý toàn quốc do địa phương chưa có nhiều biến động mới.
            </p>
          )}

          {loading ? (
            <div className="mt-6 space-y-4">
              {[0, 1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className="h-36 animate-pulse rounded-2xl border border-slate-200/80 bg-slate-200/70"
                />
              ))}
            </div>
          ) : localFeed.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-slate-200/80 bg-white p-6 text-sm text-slate-600">
              Không tìm thấy bài viết khớp với từ khóa hiện tại. Bạn có thể xóa từ khóa tìm kiếm để
              xem lại toàn bộ bản tin mới.
            </div>
          ) : (
            <div className="mt-6 space-y-4">
              {localFeed.map((article) => {
                const categoryLabel = resolveCitizenCategory(article);
                const showRisk = shouldShowRiskBadge(article);
                const displayLoc = formatDisplayLocation(article.location);

                return (
                  <article
                    key={article.id}
                    onClick={() => onSelectArticle?.(article)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectArticle?.(article);
                      }
                    }}
                    tabIndex={0}
                    role="button"
                    className="group cursor-pointer rounded-2xl border border-slate-200/80 bg-white p-5 transition-all hover:border-[#4E8D9C]/60"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-[#C18652]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#123458]">
                          {displayLoc}
                        </span>
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
                          {categoryLabel}
                        </span>
                        {showRisk && (
                          <span
                            className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] font-bold tabular-nums ${getScoreBadgeClasses(
                              article.crisis_score
                            )}`}
                          >
                            {Number(article.crisis_score).toFixed(1)}/10
                          </span>
                        )}
                      </div>

                      <span className="font-mono text-xs tabular-nums text-slate-400">
                        {formatRelativeTime(article.collected_at)}
                      </span>
                    </div>

                    <h3 className="mt-2.5 text-base font-bold leading-snug text-[#123458] transition-colors group-hover:text-[#4E8D9C] md:text-lg">
                      {article.title}
                    </h3>

                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-600">
                      {article.summary}
                    </p>

                    <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                      <span className="text-slate-400">{article.source_name}</span>
                      <span className="font-semibold text-[#123458] transition-colors group-hover:text-[#4E8D9C]">
                        Xem tóm tắt AI →
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* Cột phải (5 cột) — Tin nóng nhất Cả nước */}
        <div className="lg:col-span-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#4E8D9C]">
            TÂM ĐIỂM TOÀN QUỐC
          </p>
          <h2 className="mt-1 font-heading text-2xl font-bold text-[#123458]">
            Tin nóng nhất trên cả nước
          </h2>

          <div className="mt-6 overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_12px_32px_-12px_rgba(18,52,88,0.06)] divide-y divide-slate-200/70">
            {loading ? (
              <div className="space-y-4 p-5">
                {[0, 1, 2, 3, 4].map((idx) => (
                  <div key={idx} className="h-16 animate-pulse rounded-xl bg-slate-200/70" />
                ))}
              </div>
            ) : nationalHotAlerts.length === 0 ? (
              <div className="p-6 text-sm text-slate-500">
                Chưa có tin nóng nổi bật khớp với từ khóa tìm kiếm.
              </div>
            ) : (
              nationalHotAlerts.map((article, idx) => {
                const rank = String(idx + 1).padStart(2, '0');
                const showRisk = shouldShowRiskBadge(article);
                const categoryLabel = resolveCitizenCategory(article);
                const displayLoc = formatDisplayLocation(article.location);

                return (
                  <div
                    key={article.id}
                    onClick={() => onSelectArticle?.(article)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectArticle?.(article);
                      }
                    }}
                    tabIndex={0}
                    role="button"
                    className="group flex cursor-pointer items-start gap-3.5 p-5 transition-colors hover:bg-slate-50/90"
                  >
                    <span className="pt-0.5 font-mono text-sm font-bold tabular-nums text-[#C18652]">
                      {rank}
                    </span>

                    <div className="min-w-0 flex-1">
                      <h3 className="line-clamp-2 text-sm font-bold leading-snug text-[#123458] transition-colors group-hover:text-[#4E8D9C]">
                        {article.title}
                      </h3>

                      <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                        {showRisk ? (
                          <span
                            className={`rounded-full px-2 py-0.5 font-mono font-bold tabular-nums ${getScoreBadgeClasses(
                              article.crisis_score
                            )}`}
                          >
                            {Number(article.crisis_score).toFixed(1)}/10
                          </span>
                        ) : (
                          <span className="rounded-full bg-slate-100 px-2 py-0.5 font-medium text-slate-600">
                            {categoryLabel}
                          </span>
                        )}
                        <span>{displayLoc}</span>
                        <span aria-hidden="true">·</span>
                        <span>{article.source_name}</span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </section>

      {/* TẦNG 3 — Khám phá Tin tức theo Lĩnh vực */}
      <section
        ref={tier3Replay.ref}
        className={`border-t border-slate-200/70 bg-white py-16 transition-all ${
          tier3Replay.isVisible
            ? 'translate-y-0 opacity-100 duration-500 ease-out'
            : 'translate-y-4 opacity-0 duration-0'
        }`}
      >
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="font-heading text-2xl font-bold tracking-tight text-[#123458] md:text-3xl">
            Khám phá theo lĩnh vực quan tâm
          </h2>

          {/* Thanh Tab Lĩnh vực */}
          <div className="mt-5 flex flex-wrap gap-2" role="tablist" aria-label="Lọc tin theo lĩnh vực">
            {CITIZEN_CATEGORY_TABS.map((tab) => {
              const isActive = activeCategory === tab;
              const count = categoryCounts[tab] ?? 0;

              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleSelectCategory(tab)}
                  className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                    isActive
                      ? 'bg-[#123458] text-white'
                      : 'border border-slate-200/80 bg-[#F8FAFC] text-slate-600 hover:border-slate-300'
                  }`}
                >
                  <span>{tab}</span>
                  <span
                    className={`font-mono text-[11px] tabular-nums ${
                      isActive ? 'text-slate-300' : 'text-slate-400'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Lưới thẻ bài viết */}
          {loading ? (
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2, 3, 4, 5].map((idx) => (
                <div
                  key={idx}
                  className="h-52 animate-pulse rounded-2xl border border-slate-200/80 bg-slate-200/70"
                />
              ))}
            </div>
          ) : visibleCategoryArticles.length === 0 ? (
            <div className="mt-8 rounded-2xl border border-slate-200/80 bg-[#F8FAFC] p-8 text-center text-sm text-slate-500">
              Chưa có bài viết nào trong lĩnh vực này khớp với bộ lọc tìm kiếm hiện tại.
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {visibleCategoryArticles.map((article) => {
                const categoryLabel = resolveCitizenCategory(article);
                const showRisk = shouldShowRiskBadge(article);
                const displayLoc = formatDisplayLocation(article.location);

                return (
                  <article
                    key={article.id}
                    onClick={() => onSelectArticle?.(article)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectArticle?.(article);
                      }
                    }}
                    tabIndex={0}
                    role="button"
                    className="group flex cursor-pointer flex-col justify-between rounded-2xl border border-slate-200/80 bg-[#F8FAFC]/60 p-5 transition-all hover:border-[#4E8D9C]/55 hover:bg-white"
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
                            {categoryLabel}
                          </span>
                          {displayLoc !== 'Toàn quốc' && (
                            <span className="rounded-full bg-[#C18652]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#123458]">
                              {displayLoc}
                            </span>
                          )}
                          {showRisk && (
                            <span
                              className={`rounded-full px-2 py-0.5 font-mono text-[11px] font-bold tabular-nums ${getScoreBadgeClasses(
                                article.crisis_score
                              )}`}
                            >
                              {Number(article.crisis_score).toFixed(1)}/10
                            </span>
                          )}
                        </div>
                        <span className="font-mono text-[11px] tabular-nums text-slate-400">
                          {formatRelativeTime(article.collected_at)}
                        </span>
                      </div>

                      <h3 className="mt-3 line-clamp-2 text-base font-bold leading-snug text-[#123458] transition-colors group-hover:text-[#4E8D9C]">
                        {article.title}
                      </h3>

                      <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-slate-600">
                        {article.summary}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-slate-200/60 pt-3 text-xs">
                      <span className="text-slate-500">{article.source_name}</span>
                      <span className="font-semibold text-[#123458] transition-colors group-hover:text-[#4E8D9C]">
                        Đọc phân tích →
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {visibleCategoryCount < categoryArticles.length && (
            <div className="mt-10 flex justify-center">
              <button
                type="button"
                onClick={() => setVisibleCategoryCount((prev) => prev + 6)}
                className="cursor-pointer rounded-full border border-slate-300 bg-white px-6 py-2.5 text-sm font-semibold text-[#123458] transition-colors hover:bg-slate-50"
              >
                Xem thêm tin khác
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
