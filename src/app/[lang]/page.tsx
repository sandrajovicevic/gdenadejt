import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Explorer } from "@/components/Explorer";
import { ExternalLink } from "@/components/ExternalLink";
import { Heart, Icon, Sparkle } from "@/components/Icons";
import { PlaceCard } from "@/components/PlaceCard";
import { INSTAGRAM_HANDLE, INSTAGRAM_URL, SHOW_SUPPORT_STRIP, SUPPORT_URL } from "@/lib/config";
import { dictionaries, fmt, isLang, uiDict } from "@/lib/i18n";
import { hasSponsored, places, publicPlaces, routes } from "@/lib/places";
import { jsonLdScript, pageMetadata, placesItemListJsonLd, websiteJsonLd } from "@/lib/seo";
import { localePath, paths } from "@/lib/site";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const dict = dictionaries[lang];
  return pageMetadata({ lang, path: paths.home(), title: dict.seoHomeTitle, description: dict.seoHomeDescription });
}

// Shown only without JavaScript: every place is listed and linked, and controls that need scripts are hidden.
const NO_JS_CSS = ".card.is-extra{display:grid!important}.filterbar,.more-row,.card-onmap,.route-show,.results{display:none!important}";

export default async function HomePage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const dict = dictionaries[lang];
  const ui = uiDict(dict, { sponsored: hasSponsored });
  const own = publicPlaces.filter((p) => !p.sponsored);
  const sponsored = publicPlaces.filter((p) => p.sponsored);
  const home = localePath(lang);

  return (
    <main id="sadrzaj" tabIndex={-1}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdScript([websiteJsonLd(lang, dict.seoHomeDescription), placesItemListJsonLd(places.filter((p) => !p.sponsored), lang, dict.gridTitle)]),
        }}
      />
      <noscript>
        <style>{NO_JS_CSS}</style>
      </noscript>

      <section className="hero">
        <div className="wrap hero-in">
          <p className="hero-tag">
            <Heart size={16} />
            {dict.heroKicker}
          </p>
          <h1 className="t-h1">{dict.heroTitle}</h1>
          <p className="t-lead">{dict.heroText}</p>
          <div className="hero-actions">
            <Link className="btn" href={`${home}#mapa`}>
              {dict.heroCtaMap}
            </Link>
            <Link className="btn btn--pink" href={`${home}#rute`}>
              {dict.routesKicker}
            </Link>
          </div>
          <div className="hero-stickers" aria-hidden="true">
            <span style={{ left: 40, top: 40 }}>
              <Heart size={110} rotate={12} />
            </span>
            <span style={{ left: 170, top: 8 }}>
              <Sparkle size={58} />
            </span>
            <span style={{ left: 206, top: 128 }}>
              <Sparkle size={32} fill="#ff8fbf" />
            </span>
            <span style={{ left: 8, top: 14 }}>
              <Sparkle size={26} fill="#ffe08a" />
            </span>
          </div>
        </div>
      </section>

      <Explorer lang={lang} dict={ui} places={own} routes={routes} />

      {sponsored.length > 0 && (
        <section id="sponzori" className="wrap section" aria-labelledby="sponzori-naslov">
          <div className="sponsored">
            <h2 id="sponzori-naslov">
              <span className="pill">{ui.sponsoredLabel}</span>
            </h2>
            <p className="sponsored-note">
              {ui.sponsoredNote} <Link href={localePath(lang, paths.page("kako-biramo"))}>{dict.footerHow}</Link>
            </p>
            <div className="cards">
              {sponsored.map((p) => (
                <PlaceCard key={p.slug} place={p} no={p.no} lang={lang} dict={ui} sponsored />
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="wrap section" aria-labelledby="ig-naslov">
        <div className="ig">
          <span className="ig-sticker" aria-hidden="true">
            <Heart size={56} rotate={-10} />
          </span>
          <div>
            <h2 id="ig-naslov">{dict.igTitle}</h2>
            <p>{dict.igText}</p>
          </div>
          <ExternalLink className="btn btn--pink" href={INSTAGRAM_URL} hint={dict.newTabHint}>
            <span aria-hidden="true">@{INSTAGRAM_HANDLE}</span>
            <span className="vh">{fmt(dict.igLinkLabel, { handle: INSTAGRAM_HANDLE })}</span>
            <Icon name="external" />
          </ExternalLink>
        </div>
      </section>

      {SHOW_SUPPORT_STRIP && SUPPORT_URL && (
        <section className="wrap section" aria-labelledby="podrska-naslov">
          <div className="support">
            <div>
              <h2 id="podrska-naslov">{ui.supportTitle}</h2>
              <p>{ui.supportText}</p>
            </div>
            <ExternalLink className="btn" href={SUPPORT_URL} hint={dict.newTabHint}>
              {ui.supportButton}
            </ExternalLink>
          </div>
        </section>
      )}
    </main>
  );
}
