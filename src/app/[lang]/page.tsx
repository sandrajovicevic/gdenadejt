import { notFound } from "next/navigation";
import { Explorer } from "@/components/Explorer";
import { Header } from "@/components/Header";
import { PlaceCard } from "@/components/PlaceCard";
import { Heart, Sparkle } from "@/components/Stickers";
import { INSTAGRAM_HANDLE, SHOW_SUPPORT_STRIP } from "@/lib/config";
import { dictionaries, isLang } from "@/lib/i18n";
import { places, routes } from "@/lib/places";

export default async function HomePage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const dict = dictionaries[lang];
  const sponsored = places.filter((p) => p.sponsored);

  return (
    <>
      <a className="skip" href="#mapa">
        {dict.navMap}
      </a>
      <Header lang={lang} dict={dict} />

      <main>
        <section className="hero">
          <div className="wrap hero-in">
            <span className="sparkle" style={{ right: 120, top: 22 }}>
              <Sparkle size={46} />
            </span>
            <span className="sparkle" style={{ right: 64, top: 84 }}>
              <Sparkle size={28} fill="#ff8fbf" />
            </span>
            <span className="sparkle" style={{ right: 190, top: 70 }}>
              <Heart size={64} rotate={12} />
            </span>
            <p className="kicker">{dict.heroKicker}</p>
            <h1>{dict.heroTitle}</h1>
            <p className="lead">{dict.heroText}</p>
          </div>
        </section>

        <Explorer places={places} routes={routes} lang={lang} dict={dict} />

        {sponsored.length > 0 && (
          <section id="sponzori" className="wrap section">
            <div className="sponsored">
              <span className="pill">{dict.sponsoredLabel}</span>
              <div className="cards" style={{ marginTop: 20 }}>
                {sponsored.map((p) => (
                  <PlaceCard key={p.slug} place={p} no={places.indexOf(p) + 1} lang={lang} dict={dict} sponsored />
                ))}
              </div>
            </div>
          </section>
        )}

        <section className="wrap section">
          <div className="ig">
            <div>
              <h2>{dict.igTitle}</h2>
              <p>{dict.igText}</p>
              <a className="btn" href={`https://www.instagram.com/${INSTAGRAM_HANDLE}/`} target="_blank" rel="noopener noreferrer">
                @{INSTAGRAM_HANDLE}
              </a>
            </div>
          </div>
        </section>

        {SHOW_SUPPORT_STRIP && (
          <section className="wrap section">
            <div className="support">
              <div>
                <h2>{dict.supportTitle}</h2>
                <p>{dict.supportText}</p>
              </div>
              <a className="btn pink" href="#">
                {dict.supportButton}
              </a>
            </div>
          </section>
        )}
      </main>

      <footer id="o-nama" className="footer">
        <div className="wrap footer-in">
          <div>
            <h2>{dict.siteName}</h2>
            <p>{dict.footerAbout}</p>
          </div>
          <div>
            <h3>{dict.footerRulesTitle}</h3>
            <p>{dict.footerRules}</p>
          </div>
          <div>
            <a href="#">{dict.footerPrivacy}</a>
            <a href="#">{dict.footerTerms}</a>
            <a href="#">{dict.footerContact}</a>
          </div>
        </div>
      </footer>
    </>
  );
}
