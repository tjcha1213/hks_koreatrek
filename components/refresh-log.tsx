"use client";
import { useT } from "@/components/language-provider";
import { useEffect, useTransition } from "react";
import { useRouter } from "next/navigation";
export function RefreshLog() {
  const t = useT();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  useEffect(() => {
    const timer = setInterval(() => {
      if (document.visibilityState === "visible")
        startTransition(() => router.refresh());
    }, 60000);
    return () => clearInterval(timer);
  }, [router]);
  return (
    <button
      className="button secondary"
      disabled={pending}
      onClick={() => startTransition(() => router.refresh())}
    >
      {t(pending ? "Refreshing…" : "Refresh logs")}
    </button>
  );
}
