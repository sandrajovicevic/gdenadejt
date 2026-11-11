import type { ReactNode } from "react";
import Link from "next/link";
import { Icon } from "@/components/Icons";
import type { Dict, Lang } from "@/lib/i18n";
import { localePath } from "@/lib/site";

/** Shell of the calm text pages (about, how we choose, privacy): back link, one optional sticker, readable measure. */
export function TextPage({ lang, dict, title, sticker, children }: { lang: Lang; dict: Dict; title: string; sticker?: ReactNode; children: ReactNode }) {
  return (
    <main id="sadrzaj" tabIndex={-1}>
      <div className="wrap prose-wrap">
        <Link className="back" href={localePath(lang)}>
          <Icon name="back" />
          {dict.navHome}
        </Link>
        <article className="prose">
          <h1>
            {title}
            {sticker && (
              <span className="prose-sticker" aria-hidden="true">
                {sticker}
              </span>
            )}
          </h1>
          {children}
        </article>
      </div>
    </main>
  );
}
