import { useState } from 'react';
import {
  Activity,
  BookOpen,
  Building2,
  LogIn,
  LogOut,
  MapPin,
  Menu,
  Radar,
  Settings,
  ShieldCheck,
  X,
} from 'lucide-react';

export function Navbar({ activeView, onSelectView, user, onOpenLogin, onLogout, dataMode, onlineNodesCount }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { id: 'overview', label: 'Tổng quan & Demo', icon: BookOpen, visible: true },
    { id: 'urban', label: 'Radar Đô thị', icon: MapPin, visible: true },
    { id: 'pr', label: 'Giám sát PR', icon: Building2, visible: true },
    { id: 'admin', label: 'Quản trị', icon: Settings, visible: user?.role === 'admin' },
  ].filter((item) => item.visible);

  const handleNavClick = (id) => {
    onSelectView(id);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 h-16 border-b border-slate-800 bg-slate-900 text-white shadow-sm">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <button
          type="button"
          onClick={() => handleNavClick('overview')}
          className="flex cursor-pointer items-center gap-2.5 rounded-lg py-1 text-left transition-opacity duration-150 hover:opacity-90"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-500 text-slate-950 shadow-xs">
            <Radar className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="leading-tight">
            <span className="block font-heading text-sm font-bold tracking-tight text-white sm:text-base">
              News Crisis Radar
            </span>
            <span className="block font-mono text-[11px] text-slate-300">
              Nhóm 7 · 5-Node AI Cluster
            </span>
          </div>
        </button>

        {/* Primary Desktop Navigation */}
        <nav aria-label="Điều hướng chính" className="hidden items-center gap-1 md:flex">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isCurrent = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isCurrent ? 'page' : undefined}
                onClick={() => handleNavClick(item.id)}
                className={`relative flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-150 ${
                  isCurrent
                    ? 'bg-slate-800 text-amber-400'
                    : 'text-slate-200 hover:bg-slate-800/70 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span>{item.label}</span>
                {isCurrent && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-2 -bottom-[13px] h-0.5 rounded-full bg-amber-400"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Status & Auth */}
        <div className="flex items-center gap-2 sm:gap-3">
          <span
            className={`hidden items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-xs lg:inline-flex ${
              dataMode === 'live'
                ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                : 'border-amber-500/40 bg-amber-500/15 text-amber-300'
            }`}
            title={dataMode === 'live' ? 'Đang kết nối dữ liệu thực từ Node 4' : 'Đang hiển thị dữ liệu Demo trực quan'}
          >
            <Activity className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{dataMode === 'live' ? `LIVE · ${onlineNodesCount}/5 Nodes` : 'DEMO · 5/5 Nodes'}</span>
          </span>

          {user ? (
            <div className="hidden items-center gap-2 sm:flex">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-800 px-3 py-1 text-xs font-medium text-slate-100">
                <ShieldCheck className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                <span>{user.username}</span>
                <span className="rounded bg-blue-600 px-1.5 py-0.5 font-mono text-[10px] uppercase text-white">
                  {user.role}
                </span>
              </span>
              <button
                type="button"
                onClick={onLogout}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition-colors duration-150 hover:bg-slate-800 hover:text-white"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Thoát</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenLogin}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-semibold text-slate-950 transition-colors duration-150 hover:bg-amber-400 sm:text-sm"
            >
              <LogIn className="h-4 w-4" aria-hidden="true" />
              <span>Đăng nhập PR/Admin</span>
            </button>
          )}

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            aria-label={mobileOpen ? 'Đóng menu điều hướng' : 'Mở menu điều hướng'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex cursor-pointer items-center justify-center rounded-lg border border-slate-700 p-2 text-slate-200 hover:bg-slate-800 md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="border-b border-slate-800 bg-slate-900 px-4 py-3 shadow-lg md:hidden">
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
                      ? 'bg-slate-800 text-amber-400 border-l-4 border-amber-400'
                      : 'text-slate-200 hover:bg-slate-800/70'
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
            {user && (
              <div className="mt-2 flex items-center justify-between border-t border-slate-800 pt-2">
                <span className="text-xs text-slate-300">
                  Đang đăng nhập: <strong className="text-white">{user.username}</strong> ({user.role})
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onLogout();
                    setMobileOpen(false);
                  }}
                  className="cursor-pointer rounded-md bg-slate-800 px-2.5 py-1 text-xs font-medium text-red-300"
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
