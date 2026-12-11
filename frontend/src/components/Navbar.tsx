import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { CurrencyToggle } from "@/components/CurrencyToggle";
import vilaasaLogo from "@/assets/vilaasa-logo.svg";

export const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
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
  }, [location.pathname]);

  useEffect(() => {
    if (!isMobileMenuOpen) return;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [isMobileMenuOpen]);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsMobileMenuOpen(false);
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, []);

  const primaryNavLinks = [
    { label: "Asset Management", href: "/asset-management" },
    { label: "Property Management", href: "/property-management" },
    { label: "Hotel Management", href: "/hotel-management" },
    { label: "Wealth Projector", href: "/wealth-projector" },
  ];

  const secondaryNavLinks = [
    { label: "Franchise Opportunities", href: "/domestic/franchise" },
    { label: "Domestic Properties", href: "/domestic/real-estate" },
    { label: "International Properties", href: "/international" },
    { label: "About Us", href: "/about" },
  ];

  const isActivePath = (href: string) =>
    location.pathname === href || location.pathname.startsWith(`${href}/`);

  const renderDesktopLink = (link: { label: string; href: string }) => {
    const active = isActivePath(link.href);
    return (
      <Link
        key={link.label}
        to={link.href}
        className={`relative whitespace-nowrap text-[11px] 2xl:text-xs font-medium uppercase tracking-[0.08em] transition-colors py-1 ${
          active
            ? "text-primary font-semibold after:content-[''] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-[2px] after:bg-primary"
            : "text-foreground/80 hover:text-foreground"
        }`}
      >
        {link.label}
      </Link>
    );
  };

  return (
    <>
      <motion.nav
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          isScrolled
            ? "bg-background/90 py-2.5 backdrop-blur-md xl:py-3"
            : "bg-gradient-to-b from-black/85 via-black/55 to-transparent pb-5 pt-2.5 xl:pb-6 xl:pt-3"
        }`}
      >
        <div className="flex justify-center px-4 md:px-8 xl:px-10">
          <div
            className={`flex w-full max-w-[1440px] 2xl:max-w-[1600px] items-center justify-between border-b pb-2.5 transition-colors xl:pb-3 ${
              isScrolled ? "border-border/20" : "border-foreground/10"
            }`}
          >
            {/* Logo */}
            <Link to="/home" className="flex shrink-0 items-center mr-4 xl:mr-8">
              <img
                src={vilaasaLogo}
                alt="Vilaasa Estates"
                className="h-6 w-auto shrink-0 sm:h-7 md:h-8"
              />
            </Link>

            {/* Desktop Two-Row Nav (xl+ to prevent cramping at 1024px) */}
            <nav
              aria-label="Primary Navigation"
              className="hidden xl:flex flex-col items-center justify-center flex-1 min-w-0 px-4"
            >
              {/* Row 1 – Primary Navigation */}
              <div className="flex items-center justify-center gap-4 2xl:gap-6 pb-1.5">
                {primaryNavLinks.map((link, idx) => (
                  <div key={link.label} className="flex items-center gap-4 2xl:gap-6">
                    {renderDesktopLink(link)}
                    {idx < primaryNavLinks.length - 1 && (
                      <span
                        aria-hidden="true"
                        className="text-foreground/20 text-[10px] select-none"
                      >
                        |
                      </span>
                    )}
                  </div>
                ))}
              </div>

              {/* Subtle Horizontal Divider */}
              <div
                aria-hidden="true"
                className={`w-full max-w-[680px] 2xl:max-w-[760px] h-px transition-colors ${
                  isScrolled ? "bg-border/30" : "bg-foreground/10"
                }`}
              />

              {/* Row 2 – Secondary Navigation */}
              <div className="flex items-center justify-center gap-4 2xl:gap-6 pt-1.5">
                {secondaryNavLinks.map((link, idx) => (
                  <div key={link.label} className="flex items-center gap-4 2xl:gap-6">
                    {renderDesktopLink(link)}
                    {idx < secondaryNavLinks.length - 1 && (
                      <span
                        aria-hidden="true"
                        className="text-foreground/20 text-[10px] select-none"
                      >
                        |
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </nav>

            {/* Actions */}
            <div className="flex items-center gap-2 md:gap-3 xl:gap-3.5 shrink-0 ml-4 xl:ml-8">
              {/* Currency Toggle - Desktop & Tablet */}
              <div className="hidden md:block">
                <CurrencyToggle />
              </div>

              <Link to="/contact">
                <Button
                  variant="ghost"
                  size="sm"
                  className="hidden sm:flex gap-2 rounded-full border border-foreground/15 bg-background/30 hover:bg-background/60 hover:border-primary/40 text-xs uppercase tracking-wider font-semibold px-4"
                >
                  <span className="material-symbols-outlined text-base">
                    mail
                  </span>
                  <span>Contact</span>
                </Button>
              </Link>

              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
                aria-expanded={isMobileMenuOpen}
                aria-controls="mobile-menu"
                className="p-2 -mr-2 text-foreground transition-colors hover:text-primary xl:hidden"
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
            <div className="max-h-[calc(100vh-76px)] overflow-y-auto px-4 py-6 md:px-6">
              {/* Mobile Currency Toggle */}
              <div className="flex items-center justify-between border-b border-border pb-5">
                <span className="text-sm font-medium text-muted-foreground">Currency</span>
                <CurrencyToggle />
              </div>

              {/* Group 1 – Primary Navigation */}
              <div className="mt-5 border-b border-border/60 pb-4">
                <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  Primary Navigation
                </p>
                <div className="flex flex-col gap-1">
                  {primaryNavLinks.map((link) => (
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

              {/* Group 2 – Secondary Navigation */}
              <div className="mt-4 pb-2">
                <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  Portfolios &amp; Franchises
                </p>
                <div className="flex flex-col gap-1">
                  {secondaryNavLinks.map((link) => (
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

              <Link to="/contact" onClick={() => setIsMobileMenuOpen(false)}>
                <Button variant="ghost" className="mt-4 w-full gap-2 border border-border/60">
                  <span className="material-symbols-outlined text-base">
                    mail
                  </span>
                  Contact
                </Button>
              </Link>
            </div>
          </motion.div>
        )}
      </motion.nav>
    </>
  );
};
