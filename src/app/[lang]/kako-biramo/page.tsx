import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ExternalLink } from "@/components/ExternalLink";
import { Sparkle } from "@/components/Icons";
import { TextPage } from "@/components/TextPage";
import { CONTACT_EMAIL, INSTAGRAM_HANDLE, INSTAGRAM_URL } from "@/lib/config";
import { dictionaries, fmt, isLang } from "@/lib/i18n";
import { breadcrumbJsonLd, jsonLdScript, pageMetadata } from "@/lib/seo";
import { paths } from "@/lib/site";

type Params = Promise<{ lang: string }>;
const PATH = paths.page("kako-biramo");

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const dict = dictionaries[lang];
  return pageMetadata({ lang, path: PATH, title: dict.seoHowTitle, description: dict.seoHowDescription });
}

export default async function HowPage({ params }: { params: Params }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const dict = dictionaries[lang];
  const rules = [
    [dict.how1Title, dict.how1Text],
    [dict.how2Title, dict.how2Text],
    [dict.how3Title, dict.how3Text],
    [dict.how4Title, dict.how4Text],
    [dict.how5Title, dict.how5Text],
    [dict.how6Title, dict.how6Text],
  ];
  return (
    <TextPage lang={lang} dict={dict} title={dict.howTitle} sticker={<Sparkle size={36} />}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdScript(
            breadcrumbJsonLd(
              [
                { name: dict.navHome, path: paths.home() },
                { name: dict.howTitle, path: PATH },
              ],
              lang,
            ),
          ),
        }}
      />
      <p className="t-lead">{dict.howLead}</p>
      {rules.map(([title, text], i) => (
        <section key={title}>
          <h2>
            <span className="prose-no" aria-hidden="true">
              {i + 1}
            </span>
            {title}
          </h2>
          <p>
            {text}
            {i === rules.length - 1 && (
              <>
                {" "}
                {CONTACT_EMAIL ? (
                  <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
                ) : (
                  <ExternalLink href={INSTAGRAM_URL} hint={dict.newTabHint}>
                    {fmt(dict.igLinkLabel, { handle: INSTAGRAM_HANDLE })}
                  </ExternalLink>
                )}
              </>
            )}
          </p>
        </section>
      ))}
    </TextPage>
  );
}
