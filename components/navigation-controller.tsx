"use client";
import { useEffect, useLayoutEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { scrollToNavigationTarget } from "@/lib/navigation";

/** Shared scroll behavior for header tabs, page tabs, and the navigation dial. */
export function NavigationController() {
  const pathname = usePathname(),
    router = useRouter();
  const pending = useRef<URL | null>(null),
    frame = useRef(0);
  const route = useRef(pathname);
  route.current = pathname;
  function land(url: URL) {
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      if (url.pathname !== window.location.pathname) return;
      scrollToNavigationTarget(url.hash);
      pending.current = null;
      window.dispatchEvent(new Event("trek:navigated"));
    });
  }
  useLayoutEffect(() => {
    const destination = pending.current;
    if (destination?.pathname === pathname) land(destination);
  }, [pathname]);
  useEffect(() => {
    function click(event: MouseEvent) {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      )
        return;
      const element =
        event.target instanceof Element
          ? event.target.closest<HTMLAnchorElement>("a[href]")
          : null;
      if (
        !element ||
        !element.closest(
          ".site-header, .guide-back, .guide-subnav, .navigation-dial, .organizer-access, .site-footer .brand",
        ) ||
        element.hasAttribute("download") ||
        (element.target && element.target !== "_self")
      )
        return;
      const destination = new URL(element.href, window.location.href);
      if (destination.origin !== window.location.origin) return;
      event.preventDefault();
      pending.current = destination;
      router.push(
        destination.pathname + destination.search + destination.hash,
        { scroll: false },
      );
      // A repeated click on the current page/anchor does not produce a route change.
      if (destination.pathname === route.current) land(destination);
    }
    document.addEventListener("click", click, true);
    return () => {
      document.removeEventListener("click", click, true);
      cancelAnimationFrame(frame.current);
    };
  }, [router]);
  return null;
}
