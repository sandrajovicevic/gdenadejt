import Link from "next/link";
import type { Lang } from "@/lib/i18n";
import { localePath } from "@/lib/site";

export interface CrumbLink {
  name: string;
  /** Path inside the language, e.g. "" (home) or "#mesta" (a section of the home page). Omit for the current page. */
  to?: string;
}

/** Visible breadcrumb trail. The last item is the current page. */
export function Crumbs({ lang, label, items }: { lang: Lang; label: string; items: CrumbLink[] }) {
  return (
    <nav className="crumbs" aria-label={label}>
      <ol>
        {items.map((item, i) => (
          <li key={i} aria-current={item.to === undefined ? "page" : undefined}>
            {item.to === undefined ? item.name : <Link href={`${localePath(lang)}${item.to}`}>{item.name}</Link>}
          </li>
        ))}
      </ol>
    </nav>
  );
}
