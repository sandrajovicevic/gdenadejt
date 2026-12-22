import { ErrorCopy } from "@/components/ErrorCopy";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { LANGS, dictionaries, isLang } from "@/lib/i18n";
import { DEFAULT_LANG } from "@/lib/site";
import { Analytics } from "@vercel/analytics/next";
import "../globals.css";

// Only /sr and /en exist; any other first segment is a 404 (the global one, see app/global-not-found.tsx).
export const dynamicParams = false;

export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

// Metadata (title, canonical, hreflang, noindex switch) is set per page with pageMetadata() from lib/seo.

export default async function RootLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const { lang: raw } = await params;
  // An unknown language segment (/xx) is not a page: every page below calls notFound() for it.
  // The shell is still drawn, in Serbian, so that the 404 page has the normal header and footer.
  const lang = isLang(raw) ? raw : DEFAULT_LANG;
  const dict = dictionaries[lang];
  return (
    <html lang={lang}>
      <body>
        <a className="skip" href="#sadrzaj">
          {dict.skipLink}
        </a>
        <Header lang={lang} dict={dict} />
        <ErrorCopy
          value={{
            title: dict.errorTitle,
            text: dict.errorGeneric,
            retry: dict.errorRetry,
          }}
        >{children}</ErrorCopy>
        <Footer lang={lang} dict={dict} />
        <Analytics />
      </body>
    </html>
  );
}
