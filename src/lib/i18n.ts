export const LANGS = ["sr", "en"] as const;
export type Lang = (typeof LANGS)[number];

export function isLang(value: string): value is Lang {
  return (LANGS as readonly string[]).includes(value);
}

export function resultsTitle(lang: Lang, n: number): string {
  if (lang === "en") return `${n} ${n === 1 ? "place" : "places"} for you`;
  return `${n} ${n % 10 === 1 && n % 100 !== 11 ? "mesto" : "mesta"} za tebe`;
}

export interface Dict {
  siteName: string;
  navPlaces: string;
  navMap: string;
  navAbout: string;
  navLabel: string;
  langLabel: string;
  heroKicker: string;
  heroTitle: string;
  heroText: string;
  filtersLabel: string;
  fBudget: string;
  fType: string;
  fSpace: string;
  fArea: string;
  all: string;
  allCity: string;
  noResults: string;
  openMap: string;
  mapTitle: string;
  mapAria: string;
  mapNote: string;
  seeCard: string;
  routesKicker: string;
  routesTitle: string;
  routesText: string;
  showRoute: string;
  clearRoute: string;
  routeLabel: string;
  routeNote: string;
  gridKicker: string;
  gridTitle: string;
  gridText: string;
  visited: string;
  take: string;
  soon: string;
  hours: string;
  photo: string;
  forTwo: string;
  igTitle: string;
  igText: string;
  supportTitle: string;
  supportText: string;
  supportButton: string;
  footerAbout: string;
  footerRulesTitle: string;
  footerRules: string;
  footerPrivacy: string;
  footerTerms: string;
  footerContact: string;
  sponsoredLabel: string;
}

export const dictionaries: Record<Lang, Dict> = {
  sr: {
    siteName: "gde na dejt",
    navPlaces: "Mesta",
    navMap: "Mapa i rute",
    navAbout: "O nama",
    navLabel: "Glavna navigacija",
    langLabel: "Jezik",
    heroKicker: "Beograd, mesta na kojima smo bili",
    heroTitle: "Gde na dejt u Beogradu?",
    heroText: "Prošli smo ih redom. Kažemo ti šta je bilo savršeno, a šta nije, kao što bismo rekli drugarici.",
    filtersLabel: "Filteri",
    fBudget: "Budžet za dvoje",
    fType: "Tip",
    fSpace: "Prostor",
    fArea: "Kraj",
    all: "Sve",
    allCity: "Ceo Beograd",
    noResults: "Nema mesta za ove filtere. Probaj da skineš neki.",
    openMap: "Otvori na mapi",
    mapTitle: "Mapa dejtova",
    mapAria: "Mapa Beograda sa položajem mesta",
    mapNote: "Mapa: © OpenStreetMap saradnici, OpenFreeMap.",
    seeCard: "Pogledaj karticu",
    routesKicker: "Gotove rute",
    routesTitle: "Cela večer, već isplanirana",
    routesText: "Dva ili tri mesta u šetnji jedno od drugog. Sva smo prošli zajedno.",
    showRoute: "Prikaži na mapi",
    clearRoute: "Zatvori rutu",
    routeLabel: "Ruta",
    routeNote: "Linija je vazdušna, ne tačna putanja. Vreme je okvirno.",
    gridKicker: "Naš izbor",
    gridTitle: "Mesta koja smo probali",
    gridText: "Svako mesto smo posetili sami.",
    visited: "Posetili smo",
    take: "Naš utisak",
    soon: "uskoro",
    hours: "Radno vreme",
    photo: "Fotografija mesta",
    forTwo: "za dvoje",
    igTitle: "Prati nas na Instagramu",
    igText: "Nova mesta i ideje za dejt. Tamo prvo kažemo kad otkrijemo nešto dobro.",
    supportTitle: "Pomozi nam da ispitamo još mesta",
    supportText: "Sajt je besplatan i takav ostaje. Ako ti pomaže, pomogni nam da obiđemo sledeći krug mesta.",
    supportButton: "IZVEDI NAS NA DEJT",
    footerAbout: "Dvoje ljudi iz Beograda koji vole da izađu. Mala mesta, iskrene preporuke, dobrodošli su svi.",
    footerRulesTitle: "Naša pravila",
    footerRules: "Sponzorisani sadržaj je uvek označen i nikad se ne meša sa mestima koja smo sami izabrali.",
    footerPrivacy: "Privatnost",
    footerTerms: "Uslovi",
    footerContact: "Javi nam se",
    sponsoredLabel: "Sponzorisano",
  },
  en: {
    siteName: "gde na dejt",
    navPlaces: "Places",
    navMap: "Map and routes",
    navAbout: "About us",
    navLabel: "Main navigation",
    langLabel: "Language",
    heroKicker: "Belgrade, places we have actually been",
    heroTitle: "Where to go on a date in Belgrade?",
    heroText: "We went through them one by one. We tell you what was perfect and what wasn't, the way we would tell a friend.",
    filtersLabel: "Filters",
    fBudget: "Budget for two",
    fType: "Type",
    fSpace: "Setting",
    fArea: "Area",
    all: "All",
    allCity: "All of Belgrade",
    noResults: "No places match these filters. Try removing one.",
    openMap: "Open in Maps",
    mapTitle: "Date map",
    mapAria: "Map of Belgrade showing where the places are",
    mapNote: "Map: © OpenStreetMap contributors, OpenFreeMap.",
    seeCard: "See the card",
    routesKicker: "Ready-made routes",
    routesTitle: "A whole evening, already planned",
    routesText: "Two or three places a short walk apart. We've been to all of them together.",
    showRoute: "Show on map",
    clearRoute: "Close route",
    routeLabel: "Route",
    routeNote: "The line is as the crow flies, not the exact path. Times are approximate.",
    gridKicker: "Our picks",
    gridTitle: "Places we have tried",
    gridText: "We visited every place ourselves.",
    visited: "We've been",
    take: "Our take",
    soon: "coming soon",
    hours: "Opening hours",
    photo: "Photo of the place",
    forTwo: "for two",
    igTitle: "Follow us on Instagram",
    igText: "New places and date ideas. That is where we share first when we find something good.",
    supportTitle: "Help us explore more places",
    supportText: "The site is free and stays free. If it helps you, help us visit the next round of places.",
    supportButton: "TAKE US ON A DATE",
    footerAbout: "Two people from Belgrade who love going out. Small places, honest recommendations, everyone welcome.",
    footerRulesTitle: "Our rules",
    footerRules: "Sponsored content is always labeled and never mixed in with the places we chose ourselves.",
    footerPrivacy: "Privacy",
    footerTerms: "Terms",
    footerContact: "Get in touch",
    sponsoredLabel: "Sponsored",
  },
};

export function stopsLabel(lang: Lang, n: number): string {
  return lang === "sr" ? `${n} mesta` : `${n} stops`;
}

export function walkLabel(lang: Lang, min: number): string {
  return lang === "sr" ? `oko ${min} min hoda` : `about ${min} min walking`;
}
