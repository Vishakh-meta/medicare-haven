import React, { useState } from 'react';
import {
  LayoutDashboard,
  Users,
  Pill,
  FileText,
  Clock,
  Bell,
  Moon,
  Bot,
  BarChart3,
  UserCog,
  Settings,
  Search,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { BrandLogo } from '../ui/Logo';
import Avatar from '../ui/Avatar';

const ALL_NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'residents', label: 'Residents', icon: Users },
  { id: 'medicines', label: 'Medicines', icon: Pill },
  { id: 'prescriptions', label: 'Prescriptions', icon: FileText },
  { id: 'tracking', label: 'Dose Tracking', icon: Clock },
  { id: 'alerts', label: 'Reminders & Alerts', icon: Bell },
  { id: 'behaviour', label: 'Behaviour Care', icon: Moon },
  { id: 'medibot', label: 'MediBot', icon: Bot },
  { id: 'reports', label: 'Reports', icon: BarChart3 },
  { id: 'staff', label: 'Staff', icon: UserCog, adminOnly: true },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function AppShell({ children }) {
  const {
    user,
    logout,
    activeView,
    setActiveView,
    globalSearch,
    setGlobalSearch,
    activeAlerts,
    permissions,
  } = useApp();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const navItems = ALL_NAV_ITEMS.filter((item) => !item.adminOnly || permissions.manageStaff);
  const criticalCount = activeAlerts.filter((a) => a.severity === 'critical').length;
  const activeNav = ALL_NAV_ITEMS.find((n) => n.id === activeView) || ALL_NAV_ITEMS[0];

  const handleSelect = (id) => {
    setActiveView(id);
    setDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSearchChange = (val) => {
    setGlobalSearch(val);
  };

  return (
    <div className="min-h-dvh w-full max-w-full overflow-x-clip flex bg-[#f4f8f8]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 xl:w-68 bg-white border-r border-[#dce8e7] sticky top-0 h-dvh shrink-0 no-print">
        <div className="px-5 py-5 border-b border-[#edf4f3]">
          <button
            type="button"
            onClick={() => handleSelect('dashboard')}
            className="text-left w-full cursor-pointer"
          >
            <BrandLogo size={34} />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Main navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#e6f5f4] text-[#0b7877] shadow-xs'
                    : 'text-[#4c6771] hover:bg-[#f2f7f7] hover:text-[#17323b]'
                }`}
              >
                <Icon className={`w-[18px] h-[18px] shrink-0 ${isActive ? 'text-[#0e9594]' : ''}`} />
                <span className="truncate">{item.label}</span>
                {item.id === 'alerts' && criticalCount > 0 && (
                  <span className="ml-auto px-2 py-0.5 rounded-full bg-[#c0392b] text-white text-[11px] font-bold">
                    {criticalCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-[#edf4f3]">
          <div className="flex items-center gap-2.5 p-2.5 rounded-2xl bg-[#f3f8f8] border border-[#e3eded]">
            <Avatar name={user?.name} size="sm" />
            <div className="min-w-0 flex-1">
              <div className="text-xs font-bold text-[#17323b] truncate">{user?.name}</div>
              <div className="text-[11px] font-medium text-[#0e9594] truncate">{user?.role}</div>
            </div>
            <button
              type="button"
              onClick={logout}
              title="Sign out"
              aria-label="Sign out"
              className="p-2 rounded-lg text-[#526c76] hover:bg-white hover:text-[#c0392b] transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Slide-Over Drawer (ALL sections reachable) */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex animate-fade-in"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div
            className="fixed inset-0 bg-[#0f2930]/50 backdrop-blur-[1px]"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] bg-white h-full flex flex-col shadow-2xl">
            <div className="flex items-center justify-between px-4 py-4 border-b border-[#edf4f3]">
              <BrandLogo size={30} showTagline={false} />
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close navigation menu"
                className="p-2 rounded-lg text-[#526c76] hover:bg-[#edf5f4] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeView === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelect(item.id)}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#e6f5f4] text-[#0b7877]'
                        : 'text-[#4c6771] hover:bg-[#f2f7f7]'
                    }`}
                  >
                    <Icon className="w-[18px] h-[18px] shrink-0" />
                    <span className="truncate">{item.label}</span>
                    {item.id === 'alerts' && criticalCount > 0 && (
                      <span className="ml-auto px-2 py-0.5 rounded-full bg-[#c0392b] text-white text-[11px] font-bold">
                        {criticalCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
            <div className="p-3 border-t border-[#edf4f3]">
              <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[#f3f8f8]">
                <Avatar name={user?.name} size="sm" />
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-bold text-[#17323b] truncate">{user?.name}</div>
                  <div className="text-[11px] font-medium text-[#0e9594]">{user?.role}</div>
                </div>
                <button
                  type="button"
                  onClick={logout}
                  aria-label="Sign out"
                  className="p-2 rounded-lg text-[#526c76] hover:bg-white hover:text-[#c0392b] cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-[#dce8e7] px-4 sm:px-6 lg:px-8 h-16 flex items-center gap-3 no-print">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open navigation menu"
            className="lg:hidden p-2 -ml-1 rounded-xl text-[#35505a] hover:bg-[#edf5f4] cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="min-w-0">
            <h1 className="font-display font-bold text-lg sm:text-xl text-[#17323b] truncate">
              {activeNav.label}
            </h1>
          </div>

          <div className="flex-1" />

          {/* Search bar */}
          <label className="hidden sm:flex items-center gap-2 bg-[#f3f8f8] border border-[#dce8e7] focus-within:border-[#0e9594] focus-within:bg-white rounded-xl px-3 h-10 w-52 md:w-68 transition-colors">
            <Search className="w-4 h-4 text-[#6b828c] shrink-0" />
            <input
              type="search"
              value={globalSearch}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Search residents, medicines…"
              className="w-full bg-transparent text-sm text-[#17323b] placeholder-[#789098] focus:outline-none"
            />
          </label>

          {/* Alerts Bell */}
          <button
            type="button"
            onClick={() => handleSelect('alerts')}
            aria-label={`Reminders and alerts (${criticalCount} critical)`}
            className="relative w-10 h-10 rounded-xl border border-[#dce8e7] bg-white hover:bg-[#edf5f4] flex items-center justify-center text-[#35505a] transition-colors shrink-0 cursor-pointer"
          >
            <Bell className="w-[18px] h-[18px]" />
            {activeAlerts.length > 0 && (
              <span
                className={`absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full border-2 border-white ${
                  criticalCount > 0 ? 'bg-[#c0392b]' : 'bg-[#d98c14]'
                }`}
              />
            )}
          </button>

          {/* Profile button */}
          <button
            type="button"
            onClick={() => handleSelect('settings')}
            className="hidden md:flex items-center gap-2.5 pl-1.5 pr-3 py-1 rounded-xl border border-[#dce8e7] hover:bg-[#f3f8f8] transition-colors shrink-0 cursor-pointer"
          >
            <Avatar name={user?.name} size="xs" />
            <div className="text-left leading-tight">
              <div className="text-xs font-bold text-[#17323b] max-w-[120px] truncate">
                {user?.name}
              </div>
              <div className="text-[10px] font-semibold text-[#0e9594]">{user?.role}</div>
            </div>
          </button>
        </header>

        {/* Mobile Search Bar */}
        <div className="sm:hidden px-4 pt-3 no-print">
          <label className="flex items-center gap-2 bg-white border border-[#dce8e7] focus-within:border-[#0e9594] rounded-xl px-3 h-10">
            <Search className="w-4 h-4 text-[#6b828c] shrink-0" />
            <input
              type="search"
              value={globalSearch}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Search residents, medicines…"
              className="w-full bg-transparent text-sm text-[#17323b] placeholder-[#789098] focus:outline-none"
            />
          </label>
        </div>

        {/* Main View Area */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 pb-24 lg:pb-10 max-w-[1440px] w-full mx-auto print-full">
          <div key={activeView} className="animate-fade-in">
            {children}
          </div>
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-[#dce8e7] flex justify-around items-center px-1 py-1.5 no-print"
        style={{ paddingBottom: 'max(0.375rem, env(safe-area-inset-bottom))' }}
        aria-label="Quick navigation"
      >
        {[
          { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
          { id: 'residents', label: 'Residents', icon: Users },
          { id: 'tracking', label: 'Doses', icon: Clock },
          { id: 'behaviour', label: 'Behaviour', icon: Moon },
          { id: 'menu', label: 'More', icon: Menu },
        ].map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => (item.id === 'menu' ? setDrawerOpen(true) : handleSelect(item.id))}
              className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl text-[10px] font-semibold transition-colors cursor-pointer ${
                isActive ? 'text-[#0e9594] bg-[#e6f5f4]' : 'text-[#526c76]'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
