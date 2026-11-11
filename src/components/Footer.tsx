import Link from "next/link";
import { ExternalLink } from "@/components/ExternalLink";
import { CONTACT_EMAIL, INSTAGRAM_HANDLE, INSTAGRAM_URL } from "@/lib/config";
import { fmt, type Dict, type Lang } from "@/lib/i18n";
import { localePath, paths } from "@/lib/site";

export function Footer({ lang, dict }: { lang: Lang; dict: Dict }) {
  const home = localePath(lang);
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer-in">
          <div>
            <h2>{dict.siteName}</h2>
            <p>{dict.footerAbout}</p>
            <h3 className="footer-rules">{dict.footerRulesTitle}</h3>
            <p>{dict.footerRules}</p>
          </div>
          <nav aria-labelledby="footer-explore">
            <h3 id="footer-explore">{dict.footerExplore}</h3>
            <ul>
              <li>
                <Link href={`${home}#mapa`}>{dict.navMap}</Link>
              </li>
              <li>
                <Link href={`${home}#rute`}>{dict.routesKicker}</Link>
              </li>
              <li>
                <Link href={`${home}#mesta`}>{dict.placeBack}</Link>
              </li>
            </ul>
          </nav>
          <nav aria-labelledby="footer-about">
            <h3 id="footer-about">{dict.footerLinksLabel}</h3>
            <ul>
              <li>
                <Link href={localePath(lang, paths.page("o-nama"))}>{dict.navAbout}</Link>
              </li>
              <li>
                <Link href={localePath(lang, paths.page("kako-biramo"))}>{dict.footerHow}</Link>
              </li>
              <li>
                <Link href={localePath(lang, paths.page("privatnost"))}>{dict.footerPrivacy}</Link>
              </li>
            </ul>
          </nav>
          <nav aria-labelledby="footer-follow">
            <h3 id="footer-follow">{dict.footerFollow}</h3>
            <ul>
              <li>
                <ExternalLink href={INSTAGRAM_URL} hint={dict.newTabHint}>
                  {fmt(dict.igLinkLabel, { handle: INSTAGRAM_HANDLE })}
                </ExternalLink>
              </li>
              {CONTACT_EMAIL && (
                <li>
                  <a href={`mailto:${CONTACT_EMAIL}`}>{dict.footerContact}</a>
                </li>
              )}
            </ul>
          </nav>
        </div>
        <p className="footer-legal">
          {dict.footerNote} {dict.mapNote} {fmt(dict.footerCopyright, { year: new Date().getFullYear() })}
        </p>
      </div>
    </footer>
  );
}
