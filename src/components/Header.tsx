import Link from "next/link";
import { HeaderNav } from "@/components/HeaderNav";
import { Heart } from "@/components/Icons";
import type { Dict, Lang } from "@/lib/i18n";
import { localePath, paths } from "@/lib/site";

export function Header({ lang, dict }: { lang: Lang; dict: Dict }) {
  const home = localePath(lang);
  return (
    <header className="header">
      <div className="wrap header-in">
        <Link className="logo" href={home} aria-label={dict.homeLinkLabel}>
          <Heart size={34} />
          <span>{dict.siteName}</span>
        </Link>
        <HeaderNav
          lang={lang}
          navLabel={dict.navLabel}
          langLabel={dict.langLabel}
          switchLabels={{ sr: dict.langSwitchSr, en: dict.langSwitchEn }}
          items={[
            { href: `${home}#mapa`, label: dict.navMap },
            { href: `${home}#rute`, label: dict.navRoutes },
            { href: `${home}#mesta`, label: dict.navPlaces },
            { href: localePath(lang, paths.page("o-nama")), label: dict.navAbout, page: true },
          ]}
        />
      </div>
    </header>
  );
}
