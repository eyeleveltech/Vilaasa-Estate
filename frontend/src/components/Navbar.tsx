import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link, useLocation } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CurrencyToggle } from "@/components/CurrencyToggle";
import vilaasaLogo from "@/assets/vilaasa-logo.svg";

interface NavSubItem {
  label: string;
  href: string;
  description?: string;
}

interface NavGroupItem {
  id: string;
  label: string;
  children: NavSubItem[];
}

export const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const hoverOpened = useRef(false);
  const closeTimerRef = useRef<number | null>(null);
  const navRef = useRef<HTMLElement | null>(null);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setIsMobileMenuOpen(false);
    setOpenDropdown(null);
  }, [location.pathname]);

  useEffect(() => {
    if (!isMobileMenuOpen) return;

    const originalOverflow = document.body.style.overflow;
    const desktop = window.matchMedia("(min-width: 1280px)");
    const openedAt = window.innerWidth;
    const closeMenu = () => {
      // WebKit may reserve scrollbar width before updating the media query.
      if (desktop.matches || (openedAt < 1280 && window.innerWidth >= 1280)) {
        setIsMobileMenuOpen(false);
      }
    };
    closeMenu();
    desktop.addEventListener("change", closeMenu);
    window.addEventListener("resize", closeMenu);
    document.body.style.overflow = "hidden";
    return () => {
      desktop.removeEventListener("change", closeMenu);
      window.removeEventListener("resize", closeMenu);
      document.body.style.overflow = originalOverflow;
    };
  }, [isMobileMenuOpen]);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        navRef.current?.querySelector<HTMLButtonElement>('button[aria-expanded="true"]')?.focus();
        setIsMobileMenuOpen(false);
        setOpenDropdown(null);
      }
    };
    const handleOutsideClick = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    };
    window.addEventListener("keydown", handleEscape);
    document.addEventListener("mousedown", handleOutsideClick);
    return () => {
      window.removeEventListener("keydown", handleEscape);
      document.removeEventListener("mousedown", handleOutsideClick);
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    };
  }, []);

  const managementItems: NavSubItem[] = [
    { label: "Asset Management", href: "/asset-management" },
    { label: "Property Management", href: "/property-management" },
    { label: "Hotel Management", href: "/hotel-management" },
  ];

  const propertyItems: NavSubItem[] = [
    { label: "Domestic Properties", href: "/domestic/real-estate" },
    { label: "International Properties", href: "/international" },
  ];

  const dropdownGroups: NavGroupItem[] = [
    { id: "management", label: "Management", children: managementItems },
    { id: "properties", label: "Properties", children: propertyItems },
  ];

  const directLinks: NavSubItem[] = [
    { label: "Franchise Opportunities", href: "/domestic/franchise" },
    { label: "Wealth Projector", href: "/wealth-projector" },
    { label: "About Us", href: "/about" },
  ];

  const isActivePath = (href: string) => {
    if (
      href === "/domestic/franchise" &&
      (location.pathname === "/franchise" || location.pathname.startsWith("/franchise/"))
    ) {
      return true;
    }
    return location.pathname === href || location.pathname.startsWith(`${href}/`);
  };

  const handleDropdownEnter = (id: string) => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    hoverOpened.current = true;
    setOpenDropdown(id);
  };

  const handleDropdownLeave = () => {
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = window.setTimeout(() => {
      setOpenDropdown(null);
    }, 120);
  };

  const renderDesktopLink = (link: NavSubItem) => {
    const active = isActivePath(link.href);
    return (
      <Link
        key={link.label}
        to={link.href}
        className={`relative whitespace-nowrap text-[11px] xl:text-xs font-medium uppercase tracking-[0.09em] transition-colors py-1.5 ${
          active
            ? "text-primary font-semibold after:content-[''] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-[2px] after:bg-primary"
            : "text-foreground/85 hover:text-foreground"
        }`}
      >
        {link.label}
      </Link>
    );
  };

  const renderDropdownGroup = (group: NavGroupItem) => {
    const isOpen = openDropdown === group.id;
    const hasActiveChild = group.children.some((c) => isActivePath(c.href));

    return (
      <div
        key={group.id}
        className="relative"
        onPointerEnter={(event) => { if (event.pointerType === "mouse") handleDropdownEnter(group.id); }}
        onPointerLeave={(event) => { if (event.pointerType === "mouse") handleDropdownLeave(); }}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setOpenDropdown(null);
        }}
      >
        <button
          type="button"
          onClick={(event) => {
            const fromHover = event.detail > 0 && hoverOpened.current;
            hoverOpened.current = false;
            setOpenDropdown(isOpen && !fromHover ? null : group.id);
          }}
          aria-expanded={isOpen}
          aria-haspopup="menu"
          className={`relative inline-flex items-center gap-1 whitespace-nowrap text-[11px] xl:text-xs font-medium uppercase tracking-[0.09em] transition-colors py-1.5 ${
            hasActiveChild
              ? "text-primary font-semibold after:content-[''] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-[2px] after:bg-primary"
              : "text-foreground/85 hover:text-foreground"
          }`}
        >
          <span>{group.label}</span>
          <ChevronDown
            className={`h-3.5 w-3.5 transition-transform duration-200 ${
              isOpen ? "rotate-180 text-primary" : "opacity-75"
            }`}
          />
        </button>

        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              transition={{ duration: 0.16, ease: "easeOut" }}
              role="menu"
              className="absolute left-0 top-full pt-2.5 z-50"
            >
              <div className="min-w-[235px] rounded-xl border border-primary/25 bg-[#0B130F]/95 p-1.5 shadow-2xl backdrop-blur-xl">
                {group.children.map((item) => {
                  const childActive = isActivePath(item.href);
                  return (
                    <Link
                      key={item.href}
                      to={item.href}
                      role="menuitem"
                      onClick={() => setOpenDropdown(null)}
                      className={`flex items-center justify-between rounded-lg px-3.5 py-2.5 text-[11px] font-medium uppercase tracking-[0.08em] transition-colors whitespace-nowrap ${
                        childActive
                          ? "bg-primary/15 text-primary font-semibold"
                          : "text-foreground/85 hover:bg-white/[0.05] hover:text-primary"
                      }`}
                    >
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  };

  return (
    <>
      <motion.nav
        ref={navRef}
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className={`site-nav fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          isScrolled
            ? "bg-background/90 py-3 backdrop-blur-md xl:py-3.5"
            : "bg-gradient-to-b from-black/85 via-black/55 to-transparent pb-5 pt-3 xl:pb-6 xl:pt-3.5"
        }`}
      >
        <div className="flex justify-center px-4 md:px-8 xl:px-10">
          <div
            className={`flex w-full max-w-[1440px] 2xl:max-w-[1600px] items-center justify-between border-b pb-3 transition-colors ${
              isScrolled ? "border-border/20" : "border-foreground/10"
            }`}
          >
            {/* Logo */}
            <Link to="/home" className="flex shrink-0 items-center mr-4 2xl:mr-8">
              <img
                src={vilaasaLogo}
                alt="Vilaasa Estates"
                className="h-6 w-auto max-w-[calc(100vw-9rem)] object-contain shrink-0 sm:h-7 md:h-8"
              />
            </Link>

            {/* Single-Line Desktop Nav (xl+ to prevent collision below 1280px) */}
            <nav
              aria-label="Primary Navigation"
              className="hidden xl:flex items-center justify-center gap-4 min-[1366px]:gap-6 2xl:gap-8 flex-1 px-2"
            >
              {renderDropdownGroup(dropdownGroups[0])}
              {renderDropdownGroup(dropdownGroups[1])}
              {directLinks.map((link) => renderDesktopLink(link))}
            </nav>

            {/* Actions */}
            <div className="flex items-center gap-2 md:gap-3 xl:gap-3.5 shrink-0 ml-4 2xl:ml-8">
              {/* Currency Toggle - Desktop & Tablet */}
              <div className="hidden md:block">
                <CurrencyToggle />
              </div>

              <Button
                asChild
                variant="ghost"
                size="sm"
                className="hidden sm:flex gap-2 rounded-full border border-foreground/15 bg-background/30 hover:bg-background/60 hover:text-foreground hover:border-primary/40 focus-visible:text-foreground text-xs uppercase tracking-wider font-semibold px-4"
              >
                <Link to="/contact">
                  <span aria-hidden="true" className="material-symbols-outlined text-base">
                    mail
                  </span>
                  <span>Contact</span>
                </Link>
              </Button>

              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
                aria-expanded={isMobileMenuOpen}
                aria-controls="mobile-menu"
                className="p-2 text-foreground transition-colors hover:text-primary xl:hidden"
              >
                <span className="material-symbols-outlined text-[28px]">
                  {isMobileMenuOpen ? "close" : "menu"}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Mobile & Tablet Menu (< xl) */}
        {isMobileMenuOpen && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="border-t border-border bg-background/95 backdrop-blur-md xl:hidden"
          >
            <div className="max-h-[calc(100dvh-76px)] overscroll-contain overflow-y-auto px-4 py-6 md:px-6">
              {/* Mobile Currency Toggle */}
              <div className="flex items-center justify-between border-b border-border pb-5">
                <span className="text-sm font-medium text-muted-foreground">Currency</span>
                <CurrencyToggle />
              </div>

              {/* Group 1 – Management */}
              <div className="mt-5 border-b border-border/60 pb-4">
                <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  Management
                </p>
                <div className="flex flex-col gap-1">
                  {managementItems.map((link) => (
                    <Link
                      key={link.label}
                      to={link.href}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={`py-2.5 text-sm font-medium uppercase tracking-[0.1em] transition-colors ${
                        isActivePath(link.href)
                          ? "text-primary font-semibold"
                          : "text-foreground/80 hover:text-foreground"
                      }`}
                    >
                      {link.label}
                    </Link>
                  ))}
                </div>
              </div>

              {/* Group 2 – Properties & Franchises */}
              <div className="mt-4 pb-2">
                <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  Properties &amp; Explore
                </p>
                <div className="flex flex-col gap-1">
                  {[...propertyItems, ...directLinks].map((link) => (
                    <Link
                      key={link.label}
                      to={link.href}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={`py-2.5 text-sm font-medium uppercase tracking-[0.1em] transition-colors ${
                        isActivePath(link.href)
                          ? "text-primary font-semibold"
                          : "text-foreground/80 hover:text-foreground"
                      }`}
                    >
                      {link.label}
                    </Link>
                  ))}
                </div>
              </div>

              <Button asChild variant="ghost" className="mt-4 w-full gap-2 border border-border/60 hover:border-primary/40 hover:bg-background/60 hover:text-foreground">
                <Link to="/contact" onClick={() => setIsMobileMenuOpen(false)}>
                  <span aria-hidden="true" className="material-symbols-outlined text-base">
                    mail
                  </span>
                  Contact
                </Link>
              </Button>
            </div>
          </motion.div>
        )}
      </motion.nav>
    </>
  );
};
