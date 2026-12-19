import React from "react";
import { usePanelNavigation } from "@/hooks/usePanelNavigation";
import { Link, useLocation, Outlet } from "react-router-dom";
import {
  LayoutDashboard,
  Building2,
  Inbox,
  CalendarCheck,
  LogOut,
  Menu,
  X,
  Award,
  ExternalLink,
  PlusCircle,
} from "lucide-react";
import { useAdminAuth } from "../../admin/hooks/useAdminAuth";
import vilaasaLogo from "@/assets/vilaasa-logo.svg";

export const PartnerLayout: React.FC = () => {
  const location = useLocation();
  const { user, logout } = useAdminAuth();
  const { mobileOpen, setMobileOpen, sidebar } = usePanelNavigation();

  const navItems = [
    {
      label: "Dashboard",
      path: "/partner/dashboard",
      icon: LayoutDashboard,
    },
    {
      label: "Portfolio Assets",
      path: "/partner/inventory",
      icon: Building2,
    },
    {
      label: "Client Inquiries",
      path: "/partner/leads",
      icon: Inbox,
    },
    {
      label: "Site Inspections",
      path: "/partner/site-visits",
      icon: CalendarCheck,
    },
  ];

  const getPageTitle = () => {
    const path = location.pathname;
    if (path === "/partner/inventory") return "Luxury Portfolio Inventory";
    if (path === "/partner/leads") return "Registered Client Pipeline";
    if (path === "/partner/site-visits") return "Private Site Inspections";
    return "Partner Concierge Dashboard";
  };

  return (
    <div className="flex min-h-screen bg-background text-foreground antialiased font-display">
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/80 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        ref={sidebar}
        id="panel-navigation"
        role={mobileOpen ? "dialog" : undefined}
        aria-modal={mobileOpen || undefined}
        aria-label="Portal navigation"
        className={`fixed inset-y-0 left-0 z-50 flex overflow-y-auto overscroll-contain lg:visible w-[260px] flex-col justify-between border-r border-border bg-card transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "invisible -translate-x-full"
        }`}
      >
        <div>
          {/* Logo Brand */}
          <div className="flex h-20 items-center justify-between border-b border-border px-4">
            <Link
              to="/partner/dashboard"
              className="flex flex-col gap-1 min-w-0"
              onClick={() => setMobileOpen(false)}
            >
              <img
                src={vilaasaLogo}
                alt="Vilaasa Estates"
                className="h-[18px] w-auto max-w-[140px] object-contain shrink-0"
              />
              <div className="flex items-center gap-1.5">
                <span className="rounded-md bg-emerald-500/10 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.15em] text-emerald-400 border border-emerald-500/30 shrink-0 flex items-center gap-1">
                  <Building2 className="h-2.5 w-2.5" />
                  Partner
                </span>
                <span className="text-[9px] uppercase tracking-wider text-muted-foreground">Broker Concierge</span>
              </div>
            </Link>
            <button
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation"
              className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center text-muted-foreground hover:text-foreground lg:hidden p-2 rounded-md border border-border"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Navigation Items */}
          <nav className="space-y-1 p-3">
            <p className="px-3 pt-2 pb-1 text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground/70">
              Broker Concierge
            </p>
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  aria-current={isActive ? "page" : undefined}
                  onClick={() => setMobileOpen(false)}
                  className={`group flex items-center space-x-3 rounded-md px-3.5 py-2.5 text-xs uppercase tracking-[0.1em] font-medium transition-all duration-200 ${
                    isActive
                      ? "border border-primary/30 bg-primary/10 text-primary shadow-sm font-semibold"
                      : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 transition-colors ${
                      isActive
                        ? "text-primary"
                        : "text-muted-foreground group-hover:text-foreground"
                    }`}
                  />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom Actions & User Profile */}
        <div className="border-t border-border p-3 space-y-2.5">
          <Link
            to="/home"
            target="_blank"
            className="flex items-center justify-between rounded-md px-3 py-2 text-xs font-medium uppercase tracking-[0.08em] text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
          >
            <span className="flex items-center space-x-2">
              <ExternalLink className="h-3.5 w-3.5 text-primary" />
              <span>Public Website</span>
            </span>
          </Link>

          <div className="flex items-center justify-between rounded-lg bg-secondary/50 p-2.5 border border-border">
            <div className="flex items-center space-x-2.5 overflow-hidden">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-500/10 text-xs font-bold text-emerald-400 border border-emerald-500/30">
                {user?.name ? user.name.charAt(0).toUpperCase() : "P"}
              </div>
              <div className="overflow-hidden">
                <p className="truncate text-xs font-semibold text-foreground">
                  {user?.name || "Channel Partner"}
                </p>
                <div className="flex items-center space-x-1 text-[10px] text-emerald-400 font-medium">
                  <Award className="h-3 w-3" />
                  <span>Authorized Broker</span>
                </div>
              </div>
            </div>
            <button
              onClick={logout}
              title="Logout"
              aria-label="Logout"
              className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center text-muted-foreground hover:text-destructive transition-colors p-2 rounded hover:bg-secondary"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col min-w-0 w-full lg:pl-[260px]">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-background/90 px-3 sm:px-6 backdrop-blur-md">
          <div className="flex items-center space-x-3 sm:space-x-4 min-w-0 flex-1 pr-2">
            <button
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
              aria-expanded={mobileOpen}
              aria-controls="panel-navigation"
              className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-md border border-border p-2 text-muted-foreground hover:bg-secondary hover:text-foreground lg:hidden shrink-0"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
              <span className="hidden sm:inline-block h-px w-6 bg-primary/60 shrink-0" />
              <h1 className="text-sm sm:text-lg font-light tracking-tight text-foreground leading-tight break-words min-w-0">
                {getPageTitle()}
              </h1>
            </div>
          </div>

          <div className="flex items-center space-x-3 shrink-0">
            <div className="hidden sm:flex items-center space-x-2 rounded-full border border-border bg-secondary/40 px-3.5 py-1 text-[11px] text-muted-foreground">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Broker Network Live</span>
            </div>
          </div>
        </header>

        {/* Page Content View */}
        <main className="flex-1 p-3 sm:p-6 lg:p-8 w-full max-w-[1600px] mx-auto min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
