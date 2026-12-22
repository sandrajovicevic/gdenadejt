import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TextPage } from "@/components/TextPage";
import { CONTACT_EMAIL, HOSTING_PROVIDER, PRIVACY_UPDATED } from "@/lib/config";
import { dictionaries, fmt, formatDate, isLang } from "@/lib/i18n";
import { breadcrumbJsonLd, jsonLdScript, pageMetadata } from "@/lib/seo";
import { paths } from "@/lib/site";

type Params = Promise<{ lang: string }>;
const PATH = paths.page("privatnost");

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const dict = dictionaries[lang];
  return pageMetadata({ lang, path: PATH, title: dict.seoPrivacyTitle, description: dict.seoPrivacyDescription });
}

export default async function PrivacyPage({ params }: { params: Params }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const dict = dictionaries[lang];
  // "Write to us at {contactEmail}": the sentence is split around the address so it can be a link.
  const [beforeEmail, afterEmail = ""] = dict.privacyContactText.split("{contactEmail}");
  return (
    <TextPage lang={lang} dict={dict} title={dict.privacyTitle}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdScript(
            breadcrumbJsonLd(
              [
                { name: dict.navHome, path: paths.home() },
                { name: dict.privacyTitle, path: PATH },
              ],
              lang,
            ),
          ),
        }}
      />
      <p className="prose-date">{fmt(dict.privacyUpdated, { date: formatDate(PRIVACY_UPDATED, lang) })}</p>
      <p className="t-lead">{dict.privacyLead}</p>
      <h2>{dict.privacyNoTitle}</h2>
      <p>{dict.privacyNoText}</p>
      <h2>{dict.privacyThirdTitle}</h2>
      <p>{dict.privacyThirdIntro}</p>
      <ul>
        <li>{fmt(dict.privacyHosting, { host: HOSTING_PROVIDER })}</li>
        <li>{dict.privacyAnalytics}</li>
        <li>{dict.privacyMap}</li>
        <li>{dict.privacyLinks}</li>
      </ul>
      {/* The contact block exists only once there is an address to write to. */}
      {CONTACT_EMAIL && (
        <>
          <h2>{dict.privacyContactTitle}</h2>
          <p>
            {beforeEmail}
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
            {afterEmail}
          </p>
        </>
      )}
      <p>{dict.privacyChanges}</p>
    </TextPage>
  );
}
