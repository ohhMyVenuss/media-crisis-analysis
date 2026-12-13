import { useState } from 'react';
import {
  BookOpen,
  Building2,
  ExternalLink,
  LogIn,
  LogOut,
  MapPin,
  Menu,
  Radar,
  Settings,
  ShieldCheck,
  X,
} from 'lucide-react';

export function Navbar({
  activeView,
  onSelectView,
  user,
  onOpenLogin,
  onLogout,
  dataMode,
  onlineNodesCount,
  dlqCount = 0,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { id: 'overview', label: 'About Us', icon: BookOpen, visible: true },
    { id: 'urban', label: 'Radar Đô thị', icon: MapPin, visible: true },
    { id: 'pr', label: 'Giám sát PR', icon: Building2, visible: true },
    { id: 'admin', label: 'Quản trị', icon: Settings, visible: user?.role === 'admin' },
  ].filter((item) => item.visible);

  const handleNavClick = (id) => {
    onSelectView(id);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 h-16 border-b border-white/10 bg-[#123458] text-white">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <button
          type="button"
          onClick={() => handleNavClick('overview')}
          className="flex cursor-pointer items-center gap-2.5 rounded-lg py-1 text-left transition-opacity duration-150 hover:opacity-90"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#C18652] text-white">
            <Radar className="h-4.5 w-4.5" strokeWidth={1.75} aria-hidden="true" />
          </span>
          <span className="whitespace-nowrap font-heading text-sm font-bold tracking-tight text-white sm:text-base">
            News Crisis Radar
          </span>
        </button>

        {/* Primary Desktop Navigation */}
        <nav aria-label="Điều hướng chính" className="hidden h-full items-center gap-1 md:flex">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isCurrent = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isCurrent ? 'page' : undefined}
                onClick={() => handleNavClick(item.id)}
                className={`relative flex h-full cursor-pointer items-center gap-2 px-3.5 text-sm font-medium transition-colors duration-150 ${
                  isCurrent
                    ? 'text-[#C18652]'
                    : 'text-slate-200 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                <span>{item.label}</span>
                {isCurrent && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-1 bottom-0 h-[2px] bg-[#C18652]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Status & Auth */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* LIVE / DEMO Pill with Hover & Focus Popover */}
          <div className="group relative hidden lg:block">
            <button
              type="button"
              aria-label="Trạng thái cụm 5 Node"
              className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1 font-mono text-xs tabular-nums transition-colors duration-150 ${
                dataMode === 'live'
                  ? 'border-[#85C79A]/40 bg-[#85C79A]/15 text-[#85C79A] hover:bg-[#85C79A]/20'
                  : 'border-[#C18652]/45 bg-[#C18652]/15 text-[#F1F5F9] hover:bg-[#C18652]/25'
              }`}
            >
              <span className="relative flex h-2 w-2" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#85C79A] opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#85C79A]" />
              </span>
              <span>
                {dataMode === 'live'
                  ? `LIVE · ${onlineNodesCount}/5 Nodes`
                  : dataMode === 'cached'
                    ? `CACHED · ${onlineNodesCount}/5 Nodes`
                    : 'DEMO · 5/5 Nodes'}
              </span>
            </button>

            <div className="invisible absolute right-0 top-full z-50 mt-2 w-64 rounded-xl border border-white/15 bg-[#123458] p-3.5 text-xs text-slate-200 opacity-0 shadow-xl transition-all duration-150 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
              <div className="mb-2 flex items-center justify-between border-b border-white/10 pb-2">
                <span className="font-semibold text-white">Tình trạng Hạ tầng</span>
                <span className="font-mono text-[#85C79A] tabular-nums">{onlineNodesCount}/5 Online</span>
              </div>
              <div className="space-y-1.5 font-mono text-[11px]">
                <div className="flex items-center justify-between">
                  <span className="text-slate-300">Hàng đợi lỗi:</span>
                  <span className="text-[#85C79A] tabular-nums">DLQ: {dlqCount} lỗi</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-300">Mạng nội bộ:</span>
                  <span className="text-white">Tailscale Mesh</span>
                </div>
                <div className="pt-1">
                  <a
                    href="https://ntfy.sh/nhom7_crisis_alert_2026"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[#C18652] hover:text-white hover:underline"
                  >
                    <span>ntfy.sh/nhom7_crisis_alert_2026</span>
                    <ExternalLink className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>
          </div>

          {user ? (
            <div className="hidden items-center gap-2 sm:flex">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-slate-100">
                <ShieldCheck className="h-3.5 w-3.5 text-[#85C79A]" strokeWidth={1.75} aria-hidden="true" />
                <span>{user.username}</span>
                <span className="rounded bg-[#4E8D9C] px-1.5 py-0.5 font-mono text-[10px] uppercase text-white">
                  {user.role}
                </span>
              </span>
              <button
                type="button"
                onClick={onLogout}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition-colors duration-150 hover:bg-white/10 hover:text-white"
              >
                <LogOut className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                <span>Thoát</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenLogin}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#C18652] px-3 py-1.5 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[#C18652]/90 sm:text-sm"
            >
              <LogIn className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span className="whitespace-nowrap sm:hidden">Đăng nhập</span>
              <span className="hidden whitespace-nowrap sm:inline">Đăng nhập PR/Admin</span>
            </button>
          )}

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            aria-label={mobileOpen ? 'Đóng menu điều hướng' : 'Mở menu điều hướng'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex cursor-pointer items-center justify-center rounded-lg border border-white/15 p-2 text-slate-200 hover:bg-white/10 md:hidden"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="border-b border-white/10 bg-[#123458] px-4 py-3 shadow-lg md:hidden">
          <nav aria-label="Điều hướng di động" className="flex flex-col gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isCurrent = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={isCurrent ? 'page' : undefined}
                  onClick={() => handleNavClick(item.id)}
                  className={`flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium ${
                    isCurrent
                      ? 'border-l-2 border-[#C18652] bg-white/10 text-[#C18652]'
                      : 'text-slate-200 hover:bg-white/5'
                  }`}
                >
                  <Icon className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
            {user && (
              <div className="mt-2 flex items-center justify-between border-t border-white/10 pt-2">
                <span className="text-xs text-slate-200">
                  Đang đăng nhập: <strong className="text-white">{user.username}</strong> ({user.role})
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onLogout();
                    setMobileOpen(false);
                  }}
                  className="cursor-pointer rounded-md bg-white/10 px-2.5 py-1 text-xs font-medium text-[#C18652]"
                >
                  Đăng xuất
                </button>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
