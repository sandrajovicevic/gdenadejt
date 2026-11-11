import type { Metadata } from "next";
import Link from "next/link";
import { Heart, Sparkle } from "@/components/Icons";
import { dictionaries } from "@/lib/i18n";
import "./globals.css";

// The 404 for every address that is not a page. It is a complete static document (the root layout depends on the
// language in the address, which Next does not give to a 404), so it names both languages and links to both.
const sr = dictionaries.sr;
const en = dictionaries.en;

export const metadata: Metadata = {
  title: `${sr.notFoundTitle} / ${en.notFoundTitle} · gdenadejt.rs`,
  robots: { index: false, follow: false },
};

export default function GlobalNotFound() {
  return (
    <html lang="sr">
      <body>
        <main id="sadrzaj" tabIndex={-1}>
          <div className="wrap notfound">
            <div className="notfound-art" aria-hidden="true">
              <Sparkle size={30} fill="#ffe08a" />
              <Heart size={96} rotate={-12} />
              <Sparkle size={40} />
            </div>
            <section lang="sr" aria-labelledby="nf-sr" className="notfound-lang">
              <h1 className="t-h2" id="nf-sr">
                {sr.notFoundTitle}
              </h1>
              <p className="t-lead">{sr.notFoundText}</p>
              <div className="hero-actions">
                <Link className="btn" href="/sr">
                  {sr.notFoundCta}
                </Link>
                <Link className="btn btn--ghost" href="/sr#mesta">
                  {sr.notFoundCtaPlaces}
                </Link>
              </div>
            </section>
            <section lang="en" aria-labelledby="nf-en" className="notfound-lang">
              <h2 className="t-h3" id="nf-en">
                {en.notFoundTitle}
              </h2>
              <p>{en.notFoundText}</p>
              <div className="hero-actions">
                <Link className="btn btn--ghost" href="/en">
                  {en.notFoundCta}
                </Link>
                <Link className="btn btn--ghost" href="/en#mesta">
                  {en.notFoundCtaPlaces}
                </Link>
              </div>
            </section>
          </div>
        </main>
      </body>
    </html>
  );
}
