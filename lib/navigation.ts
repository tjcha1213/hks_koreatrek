/** Align section starts with the bottom edge of the sticky header. */
export function scrollToNavigationTarget(hash: string): boolean {
  const headerHeight =
    document.querySelector<HTMLElement>(".site-header")?.getBoundingClientRect()
      .height ?? 0;
  let id: string;
  try {
    id = decodeURIComponent(hash.replace(/^#/, ""));
  } catch {
    return false;
  }
  const target = id
    ? document.getElementById(id)
    : document.querySelector<HTMLElement>("main");
  if (id && !target) return false;
  const top =
    id && target
      ? Math.max(
          0,
          window.scrollY + target.getBoundingClientRect().top - headerHeight,
        )
      : 0;
  // Explicit instant scrolling also overrides the site's smooth anchor behavior.
  window.scrollTo({ top, left: 0, behavior: "instant" });
  if (target) {
    if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
  }
  return true;
}
