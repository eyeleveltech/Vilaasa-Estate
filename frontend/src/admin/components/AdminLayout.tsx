import React, { useState } from "react";
import { usePanelNavigation } from "@/hooks/usePanelNavigation";
import { Link, useLocation, Outlet } from "react-router-dom";
import {
  LayoutDashboard,
  Building2,
  Store,
  Lock,
  Inbox,
  CalendarCheck,
  Users,
  LogOut,
  Menu,
  X,
  ShieldCheck,
  ExternalLink,
  Sparkles,
  Eye,
  Sun,
  Moon,
} from "lucide-react";
import { useAdminAuth } from "../hooks/useAdminAuth";
import vilaasaLogo from "@/assets/vilaasa-logo.svg";

import { ErrorBoundary } from "../../components/ErrorBoundary";
import {
  AdminDirtyFormProvider,
  useAdminDirtyForm,
} from "../contexts/AdminDirtyFormContext";
import { UnsavedChangesDialog } from "./UnsavedChangesDialog";

const AdminLayoutContent: React.FC = () => {
  const location = useLocation();
  const { user, logout } = useAdminAuth();
  const { isFormDirty, setIsFormDirty } = useAdminDirtyForm();
  const { mobileOpen, setMobileOpen, sidebar } = usePanelNavigation();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [adminTheme, setAdminTheme] = useState<"light" | "dark">(() => {
    try {
      const saved = localStorage.getItem("vilaasa-admin-theme");
      return saved === "dark" ? "dark" : "light";
    } catch {
      return "light";
    }
  });

  const isLight = adminTheme === "light";
  const toggleAdminTheme = () => {
    setAdminTheme((prev) => {
      const next = prev === "light" ? "dark" : "light";
      try {
        localStorage.setItem("vilaasa-admin-theme", next);
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const handleLogoutClick = () => {
    if (isFormDirty) {
      setShowLogoutConfirm(true);
    } else {
      logout();
    }
  };

  const allNavItems = [
    {
      label: "Dashboard",
      path: "/admin/dashboard",
      icon: LayoutDashboard,
    },
    {
      label: "Properties",
      path: "/admin/properties",
      icon: Building2,
    },
    {
      label: "Viewing Records",
      path: "/admin/viewing-records",
      icon: Eye,
    },
    {
      label: "Franchises",
      path: "/admin/franchises",
      icon: Store,
      superAdminOnly: true,
    },
    {
      label: "Inquiries",
      path: "/admin/inquiries",
      icon: Inbox,
    },
    {
      label: "Site Visits",
      path: "/admin/site-visits",
      icon: CalendarCheck,
    },
    {
      label: "Partners",
      path: "/admin/channel-partners",
      icon: Users,
      superAdminOnly: true,
    },
    {
      label: "Hero Highlights",
      path: "/admin/hero-highlights",
      icon: Sparkles,
      superAdminOnly: true,
    },
  ];

  const navItems = allNavItems.filter(
    (item) => !item.superAdminOnly || user?.role === "SUPER_ADMIN",
  );

  const getPageTitle = () => {
    const path = location.pathname;
    if (path.includes("/admin/franchises/new")) return "Add New Franchise";
    if (path.includes("/admin/franchises/") && path.includes("/edit")) return "Edit Franchise";
    if (path.startsWith("/admin/franchises/")) return "Franchise Opportunity Dossier";
    if (path === "/admin/franchises") return "Franchise Asset Management";
    if (path.includes("/admin/properties/new")) return "Add New Property";
    if (path.includes("/edit")) return "Edit Property";
    if (path.startsWith("/admin/properties/")) return "Property Details";
    if (path === "/admin/properties") return "Property Management";
    if (path === "/admin/viewing-records") return "Property Viewing Records & Access Logs";
    if (path === "/admin/inquiries") return "Client Inquiries Pipeline";
    if (path === "/admin/site-visits") return "Private Estate Site Inspections";
    if (path === "/admin/channel-partners") return "Channel Partner Directory & Onboarding";
    if (path === "/admin/hero-highlights") return "Homepage Hero Spotlight Customizer";
    return "Executive Dashboard";
  };

  return (
    <div
      className={`flex min-h-screen w-full max-w-full antialiased font-display transition-colors duration-200 ${
        isLight
          ? "admin-light bg-[#F4F7F5] text-[#0F2419]"
          : "admin-high-contrast bg-[#09110D] text-[#F2F7F4]"
      }`}
    >
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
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
        className={`fixed inset-y-0 left-0 z-50 flex overflow-y-auto overscroll-contain lg:visible w-[264px] flex-col justify-between transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isLight
            ? "border-r border-[#D4DFD9] bg-white shadow-lg shadow-black/5"
            : "border-r border-white/15 bg-[#101D16] shadow-2xl shadow-black/50"
        } ${mobileOpen ? "translate-x-0" : "invisible -translate-x-full"}`}
      >
        <div>
          {/* Logo Brand */}
          <div
            className={`flex h-20 items-center justify-between px-4 ${
              isLight ? "border-b border-[#D4DFD9]" : "border-b border-white/15"
            }`}
          >
            <Link
              to="/admin/dashboard"
              className="flex flex-col gap-1.5 min-w-0"
              onClick={() => setMobileOpen(false)}
            >
              <span
                className={
                  isLight
                    ? "inline-flex items-center rounded-md bg-[#0B1D14] px-2.5 py-1 w-fit"
                    : "inline-flex items-center w-fit"
                }
              >
                <img
                  src={vilaasaLogo}
                  alt="Vilaasa Estates"
                  className="h-5 w-auto max-w-[145px] object-contain shrink-0 brightness-110"
                />
              </span>
              <div className="flex items-center gap-1.5">
                <span
                  className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] shrink-0 flex items-center gap-1 border ${
                    isLight
                      ? "bg-[#0B8A43]/10 text-[#086B34] border-[#0B8A43]/35"
                      : "bg-[#12D363]/15 text-[#34F082] border-[#12D363]/45"
                  }`}
                >
                  <ShieldCheck className="h-3 w-3" />
                  Admin
                </span>
                <span
                  className={`text-[10px] font-medium uppercase tracking-wider ${
                    isLight ? "text-[#4D6659]" : "text-[#B4C8BE]"
                  }`}
                >
                  Executive Desk
                </span>
              </div>
            </Link>
            <button
              onClick={() => setMobileOpen(false)}
              className={`inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-md border p-2 lg:hidden ${
                isLight
                  ? "border-[#C5D5CC] bg-[#F4F7F5] text-[#0F2419] hover:bg-[#E6EFEA]"
                  : "border-white/20 bg-white/5 text-white hover:bg-white/15"
              }`}
              aria-label="Close navigation"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Navigation Items */}
          <nav className="space-y-1.5 p-3">
            <p
              className={`px-3 pt-2 pb-1 text-[11px] font-bold uppercase tracking-[0.2em] ${
                isLight ? "text-[#587264]" : "text-[#9AB3A6]"
              }`}
            >
              Management
            </p>
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                location.pathname === item.path ||
                (item.path !== "/admin/dashboard" &&
                  location.pathname.startsWith(item.path));

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  aria-current={isActive ? "page" : undefined}
                  onClick={() => setMobileOpen(false)}
                  className={`group relative flex items-center space-x-3 rounded-lg px-3.5 py-2.5 text-[13px] tracking-[0.04em] transition-all duration-200 ${
                    isActive
                      ? isLight
                        ? "border border-[#0B8A43]/35 bg-[#0B8A43]/10 text-[#086B34] font-semibold shadow-sm"
                        : "border border-[#12D363]/55 bg-[#12D363]/15 text-[#34F082] font-semibold shadow-sm"
                      : isLight
                      ? "border border-transparent text-[#233B2F] font-medium hover:bg-[#EAF1ED] hover:text-[#0B2217]"
                      : "border border-transparent text-[#D2E0D8] font-medium hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className={`absolute left-0 top-2 bottom-2 w-1 rounded-r-full ${
                        isLight ? "bg-[#0B8A43]" : "bg-[#12D363]"
                      }`}
                    />
                  )}
                  <Icon
                    className={`h-4 w-4 shrink-0 transition-colors ${
                      isActive
                        ? isLight
                          ? "text-[#0B8A43]"
                          : "text-[#34F082]"
                        : isLight
                        ? "text-[#4D685A] group-hover:text-[#0B2217]"
                        : "text-[#9CB5A8] group-hover:text-white"
                    }`}
                  />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom Actions & User Profile */}
        <div
          className={`p-3 space-y-2.5 ${
            isLight
              ? "border-t border-[#D4DFD9] bg-[#F8FBF9]"
              : "border-t border-white/15 bg-[#0D1812]"
          }`}
        >
          <Link
            to="/home"
            target="_blank"
            className={`flex items-center justify-between rounded-lg border px-3 py-2 text-xs font-semibold uppercase tracking-[0.08em] transition-colors ${
              isLight
                ? "border-[#CFDCD5] bg-white text-[#1E362A] hover:bg-[#EAF1ED] hover:text-[#0B2217]"
                : "border-white/10 bg-white/[0.04] text-[#D2E0D8] hover:bg-white/10 hover:text-white"
            }`}
          >
            <span className="flex items-center space-x-2">
              <ExternalLink
                className={`h-3.5 w-3.5 ${isLight ? "text-[#0B8A43]" : "text-[#34F082]"}`}
              />
              <span>Public Website</span>
            </span>
          </Link>

          <div
            className={`flex items-center justify-between rounded-lg p-2.5 border ${
              isLight
                ? "bg-[#EFF5F1] border-[#D4DFD9]"
                : "bg-[#16271E] border-white/15"
            }`}
          >
            <div className="flex items-center space-x-2.5 overflow-hidden">
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold border ${
                  isLight
                    ? "bg-[#0B8A43]/15 text-[#086B34] border-[#0B8A43]/35"
                    : "bg-[#12D363]/20 text-[#34F082] border-[#12D363]/40"
                }`}
              >
                {user?.name ? user.name.charAt(0).toUpperCase() : "A"}
              </div>
              <div className="overflow-hidden">
                <p
                  className={`truncate text-xs font-semibold ${
                    isLight ? "text-[#0F2419]" : "text-white"
                  }`}
                >
                  {user?.name || "Super Admin"}
                </p>
                <div
                  className={`flex items-center space-x-1 text-[10px] font-medium ${
                    isLight ? "text-[#086B34]" : "text-[#34F082]"
                  }`}
                >
                  <ShieldCheck className="h-3 w-3" />
                  <span>{user?.role || "SUPER_ADMIN"}</span>
                </div>
              </div>
            </div>
            <button
              onClick={handleLogoutClick}
              title="Logout"
              className={`transition-colors p-1.5 rounded-md cursor-pointer ${
                isLight
                  ? "text-[#3B5447] hover:text-red-600 hover:bg-red-100"
                  : "text-[#D2E0D8] hover:text-red-400 hover:bg-red-500/15"
              }`}
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col min-w-0 w-full lg:pl-[264px]">
        {/* Top Bar */}
        <header
          className={`sticky top-0 z-30 flex h-16 items-center justify-between px-3 sm:px-6 backdrop-blur-md transition-colors ${
            isLight
              ? "border-b border-[#D4DFD9] bg-white/95 shadow-sm shadow-black/5"
              : "border-b border-white/15 bg-[#101D16]/95 shadow-md shadow-black/30"
          }`}
        >
          <div className="flex items-center space-x-2.5 sm:space-x-4 min-w-0 flex-1 pr-2">
            <button
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
              aria-expanded={mobileOpen}
              aria-controls="panel-navigation"
              className={`inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-md border p-2 lg:hidden shrink-0 ${
                isLight
                  ? "border-[#C5D5CC] bg-[#F4F7F5] text-[#0F2419] hover:bg-[#E6EFEA]"
                  : "border-white/25 bg-white/5 text-white hover:bg-white/15"
              }`}
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
              <span
                className={`hidden sm:inline-block h-px w-6 shrink-0 ${
                  isLight ? "bg-[#0B8A43]" : "bg-[#12D363]"
                }`}
              />
              <h1
                className={`text-sm sm:text-lg font-semibold tracking-tight leading-tight break-words min-w-0 ${
                  isLight ? "text-[#0F2419]" : "text-white"
                }`}
              >
                {getPageTitle()}
              </h1>
            </div>
          </div>

          <div className="flex items-center space-x-2 sm:space-x-3 shrink-0">
            <button
              type="button"
              onClick={toggleAdminTheme}
              title={isLight ? "Switch to Dark Theme" : "Switch to Light Theme"}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                isLight
                  ? "border-[#C5D5CC] bg-[#F4F7F5] text-[#173124] hover:bg-[#E4EEE8]"
                  : "border-white/20 bg-white/10 text-[#F2F7F4] hover:bg-white/20"
              }`}
            >
              {isLight ? (
                <>
                  <Moon className="h-3.5 w-3.5 text-[#0B8A43]" />
                  <span className="hidden sm:inline">Dark</span>
                </>
              ) : (
                <>
                  <Sun className="h-3.5 w-3.5 text-[#DFAC2A]" />
                  <span className="hidden sm:inline">Light</span>
                </>
              )}
            </button>

            <div
              className={`hidden sm:flex items-center space-x-2 rounded-full border px-3 py-1 text-xs font-medium ${
                isLight
                  ? "border-emerald-600/35 bg-emerald-50 text-emerald-800"
                  : "border-emerald-400/40 bg-emerald-500/15 text-emerald-200"
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full animate-pulse ${
                  isLight ? "bg-emerald-600" : "bg-emerald-400"
                }`}
              />
              <span>Production Live</span>
            </div>
          </div>
        </header>

        {/* Page Content View */}
        <main className="flex-1 p-3 sm:p-5 lg:p-8 w-full max-w-[1600px] mx-auto min-w-0">
          <ErrorBoundary>
            <Outlet />
          </ErrorBoundary>
        </main>
      </div>

      <UnsavedChangesDialog
        isOpen={showLogoutConfirm}
        onClose={() => setShowLogoutConfirm(false)}
        onConfirmDiscard={() => {
          setShowLogoutConfirm(false);
          setIsFormDirty(false);
          logout();
        }}
        title="Discard Changes & Log Out?"
        description="You have unsaved changes in this form. If you log out now, your changes will be discarded."
        confirmLabel="Discard & Log Out"
        cancelLabel="Keep Editing"
      />
    </div>
  );
};

export const AdminLayout: React.FC = () => (
  <AdminDirtyFormProvider>
    <AdminLayoutContent />
  </AdminDirtyFormProvider>
);

