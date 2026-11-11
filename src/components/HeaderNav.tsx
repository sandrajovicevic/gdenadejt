"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LANGS, type Lang } from "@/lib/i18n";

interface Item {
  href: string;
  label: string;
  /** Marked as the current page when the path matches (page links only, not the home anchors). */
  page?: boolean;
}

/** Nav strip and language toggle. Client-side only because both depend on the current path. */
export function HeaderNav({
  lang,
  items,
  navLabel,
  langLabel,
  switchLabels,
}: {
  lang: Lang;
  items: Item[];
  navLabel: string;
  langLabel: string;
  switchLabels: Record<Lang, string>;
}) {
  const pathname = usePathname() || `/${lang}`;
  const router = useRouter();
  // "/sr/mesta/x" -> "/mesta/x": the same page in the other language is "/en" + rest.
  const rest = pathname.replace(/^\/[^/]+/, "").replace(/\/+$/, "");

  return (
    <>
      <nav className="nav" aria-label={navLabel}>
        {items.map((item) => (
          <Link key={item.href} href={item.href} aria-current={item.page && pathname === item.href ? "page" : undefined}>
            {item.label}
          </Link>
        ))}
      </nav>
      <div className="lang" role="group" aria-label={langLabel}>
        {LANGS.map((l) => (
          <Link
            key={l}
            href={`/${l}${rest}`}
            lang={l}
            hrefLang={l}
            aria-current={l === lang ? "true" : undefined}
            aria-label={switchLabels[l]}
            onClick={(event) => {
              // Keep the #anchor (the page is the same, only the language changes). Modified clicks open as usual.
              if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
              if (!window.location.hash) return;
              event.preventDefault();
              router.push(`/${l}${rest}${window.location.hash}`);
            }}
          >
            {l.toUpperCase()}
          </Link>
        ))}
      </div>
    </>
  );
}
