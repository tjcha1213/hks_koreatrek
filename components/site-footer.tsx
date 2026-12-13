import Link from "next/link";
import { Globe2 } from "lucide-react";
import { exploreSections } from "@/content/explore";
export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div>
        <Link className="brand" href="/">
          <Globe2 size={22} />
          <span>
            HKS <b>KOREA TREK</b>
          </span>
        </Link>
        <p>A student-led trek. Not an official Harvard University website.</p>
      </div>
      <nav aria-label="Footer navigation">
        {exploreSections.map((section) => (
          <Link key={section.slug} href={section.href}>
            {section.short}
          </Link>
        ))}
        <Link href="/#contacts">Contact the team</Link>
        <Link href="/photo-credits">Photo credits</Link>
      </nav>
      <a href="#">Back to top ↑</a>
    </footer>
  );
}
