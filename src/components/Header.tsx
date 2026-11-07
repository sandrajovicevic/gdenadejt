import type { Dict, Lang } from "@/lib/i18n";
import { LANGS } from "@/lib/i18n";
import { Heart } from "@/components/Stickers";

export function Header({ lang, dict }: { lang: Lang; dict: Dict }) {
  return (
    <header className="header">
      <div className="wrap header-in">
        <a className="logo" href={`/${lang}`}>
          <Heart size={34} />
          <span>{dict.siteName}</span>
        </a>
        <nav className="nav" aria-label={dict.navLabel}>
          <a href="#mesta">{dict.navPlaces}</a>
          <a href="#mapa">{dict.navMap}</a>
          <a href="#o-nama">{dict.navAbout}</a>
          <span className="lang" role="group" aria-label={dict.langLabel}>
            {LANGS.map((l) => (
              <a key={l} href={`/${l}`} lang={l} aria-current={l === lang ? "true" : undefined}>
                {l.toUpperCase()}
              </a>
            ))}
          </span>
        </nav>
      </div>
    </header>
  );
}
