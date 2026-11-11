import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "@/components/ExternalLink";
import { Heart } from "@/components/Icons";
import { TextPage } from "@/components/TextPage";
import { CONTACT_EMAIL, INSTAGRAM_HANDLE, INSTAGRAM_URL } from "@/lib/config";
import { dictionaries, fmt, isLang } from "@/lib/i18n";
import { breadcrumbJsonLd, jsonLdScript, pageMetadata } from "@/lib/seo";
import { localePath, paths } from "@/lib/site";

type Params = Promise<{ lang: string }>;
const PATH = paths.page("o-nama");

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const dict = dictionaries[lang];
  return pageMetadata({ lang, path: PATH, title: dict.seoAboutTitle, description: dict.seoAboutDescription });
}

export default async function AboutPage({ params }: { params: Params }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const dict = dictionaries[lang];
  return (
    <TextPage lang={lang} dict={dict} title={dict.aboutTitle} sticker={<Heart size={44} rotate={10} />}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdScript(
            breadcrumbJsonLd(
              [
                { name: dict.navHome, path: paths.home() },
                { name: dict.aboutTitle, path: PATH },
              ],
              lang,
            ),
          ),
        }}
      />
      <p className="t-lead">{dict.aboutLead}</p>
      <h2>{dict.aboutWhoTitle}</h2>
      <p>{dict.aboutWhoText}</p>
      <h2>{dict.aboutWhyTitle}</h2>
      <p>{dict.aboutWhyText}</p>
      <h2>{dict.aboutWontTitle}</h2>
      <ul>
        <li>{dict.aboutWont1}</li>
        <li>{dict.aboutWont2}</li>
        <li>{dict.aboutWont3}</li>
        <li>{dict.aboutWont4}</li>
      </ul>
      <p>
        {dict.aboutOutro}{" "}
        {CONTACT_EMAIL ? (
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
        ) : (
          <ExternalLink href={INSTAGRAM_URL} hint={dict.newTabHint}>
            {fmt(dict.igLinkLabel, { handle: INSTAGRAM_HANDLE })}
          </ExternalLink>
        )}
      </p>
      <p>
        <Link className="btn btn--ghost" href={localePath(lang, paths.page("kako-biramo"))}>
          {dict.aboutHowLink}
        </Link>
      </p>
    </TextPage>
  );
}
