import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";

export function usePanelNavigation() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const sidebar = useRef<HTMLElement>(null);
  const { pathname } = useLocation();

  useEffect(() => { setMobileOpen(false); }, [pathname]);
  useEffect(() => {
    if (!mobileOpen || !sidebar.current) return;
    const panel = sidebar.current;
    const trigger = document.querySelector<HTMLElement>('[aria-controls="panel-navigation"]');
    const desktop = window.matchMedia("(min-width: 1024px)");
    const close = () => setMobileOpen(false);
    if (desktop.matches) {
      close();
      return;
    }
    const controls = () => Array.from(panel.querySelectorAll<HTMLElement>("a[href],button:enabled"))
      .filter(item => item.getClientRects().length);
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
      if (event.key !== "Tab") return;
      const links = controls();
      const first = links[0];
      const last = links[links.length - 1];
      if (document.activeElement === (event.shiftKey ? first : last)) {
        event.preventDefault();
        (event.shiftKey ? last : first)?.focus();
      }
    };
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panel.querySelector<HTMLElement>("[aria-label='Close navigation']")?.focus();
    document.addEventListener("keydown", handleKey);
    desktop.addEventListener("change", close);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", handleKey);
      desktop.removeEventListener("change", close);
      if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus({ preventScroll: true });
    };
  }, [mobileOpen]);

  return { mobileOpen, setMobileOpen, sidebar };
}
