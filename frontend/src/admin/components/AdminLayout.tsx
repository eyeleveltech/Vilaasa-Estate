import React, { useState } from "react";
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
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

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
    <div className="admin-high-contrast flex min-h-screen w-full max-w-full overflow-x-hidden bg-[#09110D] text-[#F2F7F4] antialiased font-display">
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/80 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[264px] flex-col justify-between border-r border-white/15 bg-[#101D16] shadow-2xl shadow-black/50 transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div>
          {/* Logo Brand */}
          <div className="flex h-20 items-center justify-between border-b border-white/15 px-4">
            <Link
              to="/admin/dashboard"
              className="flex flex-col gap-1.5 min-w-0"
              onClick={() => setMobileOpen(false)}
            >
              <img
                src={vilaasaLogo}
                alt="Vilaasa Estates"
                className="h-6 w-auto max-w-[155px] object-contain shrink-0 brightness-110"
              />
              <div className="flex items-center gap-1.5">
                <span className="rounded-md bg-[#12D363]/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[#34F082] border border-[#12D363]/45 shrink-0 flex items-center gap-1">
                  <ShieldCheck className="h-3 w-3" />
                  Admin
                </span>
                <span className="text-[10px] font-medium uppercase tracking-wider text-[#B4C8BE]">
                  Executive Desk
                </span>
              </div>
            </Link>
            <button
              onClick={() => setMobileOpen(false)}
              className="rounded-md border border-white/20 bg-white/5 text-white hover:bg-white/15 lg:hidden p-1.5"
              aria-label="Close navigation"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Navigation Items */}
          <nav className="space-y-1.5 p-3">
            <p className="px-3 pt-2 pb-1 text-[11px] font-bold uppercase tracking-[0.2em] text-[#9AB3A6]">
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
                  onClick={() => setMobileOpen(false)}
                  className={`group relative flex items-center space-x-3 rounded-lg px-3.5 py-2.5 text-[13px] tracking-[0.04em] transition-all duration-200 ${
                    isActive
                      ? "border border-[#12D363]/55 bg-[#12D363]/15 text-[#34F082] font-semibold shadow-sm"
                      : "border border-transparent text-[#D2E0D8] font-medium hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[#12D363]"
                    />
                  )}
                  <Icon
                    className={`h-4 w-4 shrink-0 transition-colors ${
                      isActive
                        ? "text-[#34F082]"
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
        <div className="border-t border-white/15 p-3 space-y-2.5 bg-[#0D1812]">
          <Link
            to="/home"
            target="_blank"
            className="flex items-center justify-between rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-semibold uppercase tracking-[0.08em] text-[#D2E0D8] hover:bg-white/10 hover:text-white transition-colors"
          >
            <span className="flex items-center space-x-2">
              <ExternalLink className="h-3.5 w-3.5 text-[#34F082]" />
              <span>Public Website</span>
            </span>
          </Link>

          <div className="flex items-center justify-between rounded-lg bg-[#16271E] p-2.5 border border-white/15">
            <div className="flex items-center space-x-2.5 overflow-hidden">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#12D363]/20 text-xs font-bold text-[#34F082] border border-[#12D363]/40">
                {user?.name ? user.name.charAt(0).toUpperCase() : "A"}
              </div>
              <div className="overflow-hidden">
                <p className="truncate text-xs font-semibold text-white">
                  {user?.name || "Super Admin"}
                </p>
                <div className="flex items-center space-x-1 text-[10px] font-medium text-[#34F082]">
                  <ShieldCheck className="h-3 w-3" />
                  <span>{user?.role || "SUPER_ADMIN"}</span>
                </div>
              </div>
            </div>
            <button
              onClick={handleLogoutClick}
              title="Logout"
              className="text-[#D2E0D8] hover:text-red-400 transition-colors p-1.5 rounded-md hover:bg-red-500/15 cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col min-w-0 w-full lg:pl-[264px]">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-white/15 bg-[#101D16]/95 px-3 sm:px-6 backdrop-blur-md shadow-md shadow-black/30">
          <div className="flex items-center space-x-2.5 sm:space-x-4 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
              className="rounded-md border border-white/25 bg-white/5 p-1.5 text-white hover:bg-white/15 lg:hidden shrink-0"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
              <span className="hidden sm:inline-block h-px w-6 bg-[#12D363] shrink-0" />
              <h1 className="text-sm sm:text-lg font-semibold tracking-tight text-white truncate max-w-[180px] sm:max-w-xs md:max-w-none">
                {getPageTitle()}
              </h1>
            </div>
          </div>

          <div className="flex items-center space-x-2 sm:space-x-3 shrink-0">
            <div className="hidden sm:flex items-center space-x-2 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-3 py-1 text-xs font-medium text-emerald-200">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Production Live</span>
            </div>
          </div>
        </header>

        {/* Page Content View */}
        <main className="flex-1 p-3 sm:p-5 lg:p-8 w-full max-w-[1600px] mx-auto min-w-0 overflow-x-hidden">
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

