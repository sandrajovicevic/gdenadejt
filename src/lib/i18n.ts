import type { AreaSlug } from "@/data/areas";
import { SHOW_LGBT_CLAIM, SHOW_SUPPORT_STRIP, SUPPORT_URL } from "@/lib/config";

// All user-facing text. The strings come from the copy deck (wave/copy/copy-deck.json);
// a few interface strings the deck did not cover were added in the same voice (see the front-end report).
// Placeholders: {n}, {min}, {name}... are filled with fmt(). Plural keys end in One / Few / Other: use tn().

export const LANGS = ["sr", "en"] as const;
export type Lang = (typeof LANGS)[number];

export function isLang(value: string): value is Lang {
  return (LANGS as readonly string[]).includes(value);
}

const sr = {
  siteName: "gde na dejt",
  homeLinkLabel: "gde na dejt, početna strana",
  skipLink: "Preskoči na sadržaj",
  navLabel: "Glavna navigacija",
  navHome: "Početna",
  navPlaces: "Mesta",
  navMap: "Mapa",
  navRoutes: "Rute",
  navAbout: "O nama",
  langLabel: "Jezik",
  langSwitchSr: "SR, srpski",
  langSwitchEn: "EN, English",
  newTabHint: "otvara se u novoj kartici",
  heroKicker: "Beograd · samo mesta na kojima smo stvarno bili",
  heroTitle: "Gde na dejt u Beogradu?",
  heroText: "Na svakom od ovih mesta bili smo lično. Biraj po delu grada i tome da li ti se sedi unutra ili napolju, ili uzmi gotovu rutu i samo kreni.",
  filtersLabel: "Filteri",
  filtersReset: "Poništi filtere",
  fBudget: "Koliko smo potrošili za dvoje",
  fType: "Tip mesta",
  fSpace: "Unutra ili napolju",
  fArea: "Deo grada",
  allCity: "Ceo Beograd",
  resultsTitleOne: "{n} mesto za tebe",
  resultsTitleFew: "{n} mesta za tebe",
  resultsTitleOther: "{n} mesta za tebe",
  resultsTitleZero: "Nijedno mesto",
  emptyTitle: "Ovde nema ničega",
  noResults: "Nijedno mesto ne odgovara ovoj kombinaciji filtera. Skini neki ili kreni ispočetka.",
  mapTitle: "Mapa dejtova",
  mapAria: "Mapa Beograda sa označenim mestima",
  mapNote: "Mapa: OpenFreeMap, podaci © doprinosioci OpenStreetMap-a.",
  mapError: "Mapa trenutno ne može da se učita. Sva mesta su i dalje na spisku.",
  mapNoScript: "Mapa se prikazuje uz JavaScript. Mesto možeš da otvoriš i u Google mapama.",
  mapNoScriptRoute: "Mapa se prikazuje uz JavaScript. Svaku stanicu možeš da otvoriš u Google mapama: link je uz nju na spisku.",
  seeCard: "Pogledaj mesto",
  openMap: "Otvori u Google mapama",
  routesKicker: "Gotove rute",
  routesTitle: "Ceo dejt, već isplaniran",
  routesText: "Dva ili tri mesta u nizu, uglavnom peške. Na svima smo bili zajedno.",
  routeLabel: "Ruta",
  showRoute: "Prikaži na mapi",
  clearRoute: "Zatvori rutu",
  routeOpenPage: "Pogledaj rutu",
  stopsLabelOne: "{n} stanica",
  stopsLabelFew: "{n} stanice",
  stopsLabelOther: "{n} stanica",
  walkLabel: "oko {min} min hoda",
  legLabel: "oko {min} min peške",
  routeNote: "Linija na mapi je prava, a ne stvarna putanja. Minuti su okvirni, računaj na malo više.",
  routeNoWalkTime: "Stanice su na različitim obalama Save: duža šetnja preko mosta ili kratka vožnja.",
  gridTitle: "Mesta na kojima smo bili",
  gridText: "Na svakom smo bili lično. Svoje utiske dodajemo mesto po mesto.",
  visited: "Bili smo",
  cardNumberLabel: "Mesto broj {no}",
  take: "Naš utisak",
  hours: "Radno vreme",
  photoAlt: "Fotografija: {name}",
  forTwo: "za nas dvoje",
  sponsoredLabel: "Sponzorisano",
  sponsoredNote: "Ovo mesto je sponzorisano.",
  igTitle: "Prati nas na Instagramu",
  igText: "Tamo nas nađeš.",
  igLinkLabel: "Instagram, @{handle}",
  supportTitle: "Pomozi nam da obiđemo još mesta",
  supportText: "Sajt je besplatan i takav ostaje. Ako ti je pomogao, pomozi nam da obiđemo sledeći krug mesta.",
  supportButton: "Izvedi nas na dejt",
  footerAbout: "Par iz Beograda koji piše samo o mestima na kojima je stvarno bio.",
  footerRulesTitle: "Naša pravila",
  footerRules: "Pišemo samo o mestima na kojima smo bili. Ako je nešto sponzorisano, to jasno piše.",
  footerLinksLabel: "Još o sajtu",
  footerHow: "Kako biramo mesta",
  footerPrivacy: "Privatnost",
  footerContact: "Javi nam se",
  footerNote: "Podaci mogu da zastare. Radno vreme i cene proveri kod samog mesta pre nego što kreneš.",
  footerCopyright: "© {year} gdenadejt.rs",
  placeBack: "Sva mesta",
  placeFactsTitle: "Ukratko",
  factNeighborhood: "Deo grada",
  factType: "Tip mesta",
  factBudget: "Koliko smo potrošili za dvoje",
  factSpace: "Unutra ili napolju",
  factAddress: "Adresa",
  placeBudgetNote: "Toliko smo mi potrošili za dvoje. Tvoj račun može da bude drugačiji, a cene se menjaju.",
  placeCheckNote: "Radno vreme i cene proveri kod samog mesta pre nego što kreneš.",
  placeMapAria: "Mapa: gde se nalazi {name}",
  placeRoutesTitleOne: "Ruta sa ovim mestom",
  placeRoutesTitleOther: "Rute sa ovim mestom",
  placeRoutesText: "Ako ti treba ceo plan, a ne samo jedno mesto.",
  placeNearbyTitle: "U blizini",
  placeNearbyText: "Još mesta sa našeg spiska, tu u kraju.",
  placeOutdated: "Nešto se promenilo? Javi nam i ispravićemo.",
  routeBack: "Sve rute",
  routeStopsTitle: "Stanice po redu",
  routeStopLabel: "{n}. stanica",
  routePlaceLink: "Pogledaj mesto",
  routeMapAria: "Mapa rute: {title}",
  routeOtherTitle: "Još ruta",
  aboutTitle: "O nama",
  aboutLead: "Mi smo par iz Beograda. Volimo da izađemo, a ne volimo da pola večeri potrošimo na pitanje „a gde ćemo?“.",
  aboutWhoTitle: "Ko smo",
  aboutWhoText: "Dvoje nas, jedan grad i podugačak spisak mesta na kojima smo bili zajedno. Ostajemo anonimni jer tema ovog sajta nismo mi, nego mesta.",
  aboutWhyTitle: "Zašto ovaj sajt postoji",
  aboutWhyText: "Zato što je pitanje „gde na dejt?“ teže nego što zvuči. Liste „top 10“ često piše neko ko tamo nije ni kročio, a zvezdice na internetu malo govore o tome da li je mesto dobro baš za dejt. Hteli smo jedno mesto na kom možeš da biraš po delu grada i tome da li ti se sedi unutra ili napolju. Ili da samo uzmeš gotovu rutu i kreneš.",
  aboutWontTitle: "Pravila ukratko",
  aboutWont1: "Preporučujemo samo mesta na kojima smo bili.",
  aboutWont2: "Ako je neko mesto sponzorisano, to jasno piše: „Sponzorisano“.",
  aboutWont3: "Ne prepisujemo tuđe ocene i recenzije.",
  aboutWont4: "Sajt nema naloge ni reklamne kolačiće. Brojimo samo posete, bez kolačića i bez praćenja pojedinaca.",
  aboutOutro: "Ako se nešto promenilo ili misliš da smo pogrešili, javi nam. Ispravićemo.",
  aboutHowLink: "Pročitaj kako biramo mesta",
  howTitle: "Kako biramo mesta",
  howLead: "Ukratko: odemo, pa tek onda pišemo. Ovo su pravila kojih se držimo.",
  how1Title: "Samo mesta na kojima smo bili",
  how1Text: "Na sajtu nema mesta koje nismo posetili lično. Ako nismo bili, nema ga.",
  how2Title: "Utisci su naši",
  how2Text: "Sve što stoji pod „Naš utisak“ napisali smo mi, svojim rečima. To je mišljenje dvoje ljudi, a ne presuda: tebi može da se svidi nešto sasvim drugo. Utisci se dodaju mesto po mesto, a gde ga još nema, stoje samo činjenice.",
  how3Title: "Koliko smo potrošili",
  how3Text: "Gde stoji iznos „za dvoje“, to je ono što smo mi tu potrošili. Nije cenovnik: cene se menjaju, a ne naručuju svi isto. Gde iznosa nema, još ga nismo upisali.",
  how4Title: "Sponzorisano je označeno",
  how4Text: "Ako je neko mesto sponzorisano, to jasno piše: nosi oznaku „Sponzorisano“.",
  how5Title: "Bez ocena i recenzija",
  how5Text: "Ne prikazujemo zvezdice, broj recenzija ni tuđe komentare. Njih nađeš za deset sekundi. Ovde su samo mesta na kojima smo bili.",
  how6Title: "Stvari se menjaju",
  how6Text: "Mesta menjaju radno vreme, cene, ponekad i adresu, pa neki podatak kod nas može da zastari. Pre nego što kreneš, proveri kod samog mesta. Ako primetiš da nešto više ne važi, javi nam i ispravićemo.",
  privacyTitle: "Privatnost",
  privacyLead: "Kratka verzija: ne znamo ko si i ne trudimo se da saznamo.",
  privacyUpdated: "Poslednja izmena: {date}",
  privacyNoTitle: "Šta ne prikupljamo",
  privacyNoText: "Sajt trenutno nema naloge, prijavu ni kontakt forme. Ne koristi reklamne kolačiće ni alate koji te prate kroz različite sajtove i ne traži ti ime, mejl ni lokaciju.",
  privacyThirdTitle: "Šta tvoj pregledač ipak pošalje drugima",
  privacyThirdIntro: "Da bi sajt radio, tvoj pregledač se povezuje sa nekoliko spoljnih servisa. Svaki od njih pri tome vidi tvoju IP adresu i osnovne tehničke podatke, na primer vrstu pregledača, kao i kod bilo kog drugog sajta.",
  privacyHosting: "Hosting: sajt je trenutno smešten kod kompanije {host}, koja obrađuje IP adrese i tehničke logove da bi stranice stigle do tebe i da bi sajt bio zaštićen od zloupotrebe.",
  privacyAnalytics: "Statistika poseta: koristimo Vercel Web Analytics da vidimo koliko ljudi otvara sajt, koje stranice gledaju, iz koje zemlje dolaze i preko kog sajta. Ne postavlja kolačiće i ne čuva ništa što bi nas dovelo do tebe. Prepoznaje posetioca samo preko oznake koja važi jedan dan, a nama se prikazuju samo zbirni brojevi.",
  privacyMap: "Mapa: delovi mape učitavaju se sa servisa OpenFreeMap (tiles.openfreemap.org), a podaci na mapi potiču iz projekta OpenStreetMap.",
  privacyLinks: "Linkovi: „Otvori u Google mapama“ i naš Instagram vode na tuđe sajtove, gde važe njihova pravila privatnosti. Sam link im ne šalje ništa dok ne klikneš.",
  privacyContactTitle: "Pitanja",
  privacyContactText: "Imaš pitanje o privatnosti ili hoćeš da nešto ispravimo? Piši nam na {contactEmail}.",
  privacyChanges: "Ovaj tekst opisuje kako sajt radi danas. Datum poslednje izmene je naveden na vrhu.",
  notFoundTitle: "Ovde nema dejta",
  notFoundText: "Stranica koju tražiš ne postoji ili smo je premestili.",
  notFoundCta: "Nazad na početnu",
  notFoundCtaPlaces: "Pogledaj sva mesta",
  errorTitle: "Nešto je pošlo naopako",
  errorGeneric: "Nije do tebe, do nas je. Probaj ponovo za koji trenutak.",
  errorRetry: "Probaj ponovo",
  seoHomeTitle: "Gde na dejt u Beogradu? Mesta i gotove rute | gdenadejt.rs",
  seoHomeDescription: "Ne znaš gde na dejt u Beogradu? Restorani, barovi, muzeji i šetnje na kojima smo stvarno bili, uz mapu i gotove rute za romantično veče.",
  seoPlaceTitle: "{name} – za dejt u Beogradu",
  seoPlaceDescription: "{name} ({type}, {neighborhood}): ideja za dejt u Beogradu na kojoj smo bili lično. Adresa, mapa i druga mesta u blizini.",
  seoPlaceDescriptionShort: "{name} ({type}, {neighborhood}): ideja za dejt u Beogradu na kojoj smo bili lično. Adresa, mapa i druga mesta u blizini, sve na jednoj stranici.",
  seoRouteTitle: "Ruta: {title} | gdenadejt.rs",
  seoRouteDescription: "Ruta za dejt u Beogradu: {stops}. Sve se obilazi peške, uz mapu i okvirno vreme šetnje.",
  seoRouteDescriptionShort: "Gotova ruta za dejt u Beogradu: {stops}. Mapa i okvirno vreme šetnje između stanica, sve na mestima na kojima smo bili.",
  seoAboutTitle: "O nama | gdenadejt.rs",
  seoAboutDescription: "Mi smo par iz Beograda koji piše samo o mestima na kojima je stvarno bio. Ko stoji iza sajta gdenadejt.rs, zašto postoji i koja pravila važe.",
  seoHowTitle: "Kako biramo mesta za dejt | gdenadejt.rs",
  seoHowDescription: "Pišemo samo o mestima na kojima smo bili lično. Bez zvezdica i tuđih recenzija, a sponzorisano jasno piše. Ovo su pravila sajta gdenadejt.rs.",
  seoPrivacyTitle: "Privatnost | gdenadejt.rs",
  seoPrivacyDescription: "Sajt trenutno nema naloge ni reklamne kolačiće, a posete broji bez kolačića. Jednostavno objašnjenje šta gdenadejt.rs ne prikuplja i koje spoljne servise koristi tvoj pregledač.",
  typeRestaurant: "Restoran",
  typeBar: "Bar",
  typeCafe: "Kafić",
  typeDessert: "Poslastičarnica",
  typeMuseum: "Muzej ili galerija",
  typeCinema: "Bioskop, pozorište, svirka",
  typePark: "Park ili šetnja",
  typeActivity: "Aktivnost ili radionica",
  typeViewpoint: "Vidikovac",
  typeDayTrip: "Izlet",
  typeOther: "Nešto drugo",
  budgetFree: "Besplatno",
  budgetUnder2000: "Do 2.000 din.",
  budget2000to4000: "2.000–4.000 din.",
  budget4000to7000: "4.000–7.000 din.",
  budget7000plus: "Od 7.000 din.",
  spaceIndoor: "Unutra",
  spaceOutdoor: "Napolju",
  spaceBoth: "Unutra i napolju",
  hoodKnezMihailova: "Knez Mihailova",
  hoodDorcol: "Dorćol",
  hoodTasmajdan: "Tašmajdan",
  hoodTerazije: "Terazije i okolina",
  hoodCukarica: "Čukarica",
  hoodKosancicevVenac: "Kosančićev venac",
  hoodSlavija: "Slavija",
  hoodGardos: "Gardoš",
  hoodUsce: "Ušće",
  hoodKalemegdan: "Kalemegdan",
  hoodKosutnjak: "Košutnjak",
  hoodTrgRepublike: "Trg republike",
  hoodZemun: "Zemun",
  heroCtaMap: "Otvori mapu",
  countOf: "od {total}",
  placesWord: "mesta",
  filtersResetShort: "Poništi",
  filtersActiveCount: "aktivnih filtera: {n}",
  filterRemove: "ukloni filter",
  filtersDoneOne: "Prikaži {n} mesto",
  filtersDoneFew: "Prikaži {n} mesta",
  filtersDoneOther: "Prikaži {n} mesta",
  showMoreOne: "Prikaži još {n} mesto",
  showMoreFew: "Prikaži još {n} mesta",
  showMoreOther: "Prikaži još {n} mesta",
  shownOf: "Prikazano {n} od {total}",
  onMap: "Na mapi",
  clusterLabelOne: "{n} mesto, uvećaj mapu",
  clusterLabelFew: "{n} mesta, uvećaj mapu",
  clusterLabelOther: "{n} mesta, uvećaj mapu",
  close: "Zatvori",
  mapZoomIn: "Uvećaj mapu",
  mapZoomOut: "Umanji mapu",
  mapGestureDesktop: "Drži Ctrl i skroluj da uvećaš mapu",
  mapGestureMac: "Drži ⌘ i skroluj da uvećaš mapu",
  mapGestureMobile: "Mapu pomeraš sa dva prsta",
  footerExplore: "Istraži",
  footerFollow: "Prati nas",
  breadcrumbLabel: "Gde si na sajtu",
  hoursChecked: "provereno {date}",
  orderTitle: "Šta da naručiš",
  reservationLabel: "Rezervacija",
  reservationRequired: "Obavezna",
  reservationRecommended: "Preporučujemo je",
  reservationNone: "Nije potrebna",
  photoCredit: "Foto: {credit}",
  lgbtLabel: "LGBT friendly",
  seoRouteDescriptionRiver: "Ruta za dejt u Beogradu: {stops}. Stanice su na različitim obalama Save. Uz mapu i linkove do oba mesta.",
};

/** Every dictionary has exactly the keys of the Serbian one: a missing or extra key is a type error. */
export type Dict = { readonly [K in keyof typeof sr]: string };
export type DictKey = keyof Dict;

const en: Dict = {
  siteName: "gde na dejt",
  homeLinkLabel: "gde na dejt, home page",
  skipLink: "Skip to content",
  navLabel: "Main navigation",
  navHome: "Home",
  navPlaces: "Places",
  navMap: "Map",
  navRoutes: "Routes",
  navAbout: "About us",
  langLabel: "Language",
  langSwitchSr: "SR, srpski",
  langSwitchEn: "EN, English",
  newTabHint: "opens in a new tab",
  heroKicker: "Belgrade · only places we've actually been to",
  heroTitle: "Where to go on a date in Belgrade?",
  heroText: "We've been to every place here ourselves. Pick by part of town and whether you'd rather sit inside or out, or take a ready-made route and just go.",
  filtersLabel: "Filters",
  filtersReset: "Reset filters",
  fBudget: "What we spent for two",
  fType: "Type of place",
  fSpace: "Indoors or outdoors",
  fArea: "Part of town",
  allCity: "All of Belgrade",
  resultsTitleOne: "{n} place for you",
  resultsTitleFew: "{n} places for you",
  resultsTitleOther: "{n} places for you",
  resultsTitleZero: "No places",
  emptyTitle: "Nothing here",
  noResults: "No place matches this mix of filters. Drop one, or start over.",
  mapTitle: "The date map",
  mapAria: "Map of Belgrade with the places marked",
  mapNote: "Map: OpenFreeMap, data © OpenStreetMap contributors.",
  mapError: "The map can't load right now. All the places are still in the list.",
  mapNoScript: "The map needs JavaScript. You can still open the place in Google Maps.",
  mapNoScriptRoute: "The map needs JavaScript. You can open each stop in Google Maps: the link is next to it in the list.",
  seeCard: "See this place",
  openMap: "Open in Google Maps",
  routesKicker: "Ready-made routes",
  routesTitle: "The whole date, already planned",
  routesText: "Two or three places in a row, mostly on foot. We've been to all of them together.",
  routeLabel: "Route",
  showRoute: "Show on map",
  clearRoute: "Close route",
  routeOpenPage: "See the route",
  stopsLabelOne: "{n} stop",
  stopsLabelFew: "{n} stops",
  stopsLabelOther: "{n} stops",
  walkLabel: "about {min} min on foot",
  legLabel: "about {min} min walk",
  routeNote: "The line on the map is straight, not the actual path. Times are approximate, so allow a little extra.",
  routeNoWalkTime: "The stops are on opposite banks of the Sava: a longer walk over the bridge, or a short ride.",
  gridTitle: "Places we've been to",
  gridText: "We've been to every one ourselves. We're adding our own impressions place by place.",
  visited: "We've been",
  cardNumberLabel: "Place number {no}",
  take: "Our take",
  hours: "Opening hours",
  photoAlt: "Photo: {name}",
  forTwo: "for the two of us",
  sponsoredLabel: "Sponsored",
  sponsoredNote: "This place is sponsored.",
  igTitle: "Follow us on Instagram",
  igText: "You can find us there.",
  igLinkLabel: "Instagram, @{handle}",
  supportTitle: "Help us get to more places",
  supportText: "The site is free and will stay free. If it helped you, help us get round the next batch of places.",
  supportButton: "Take us on a date",
  footerAbout: "A couple from Belgrade who only write about places they've actually been to.",
  footerRulesTitle: "Our rules",
  footerRules: "We only write about places we've been to. If something is sponsored, it says so clearly.",
  footerLinksLabel: "More about the site",
  footerHow: "How we choose places",
  footerPrivacy: "Privacy",
  footerContact: "Get in touch",
  footerNote: "Details can go out of date. Check opening hours and prices with the place itself before you set off.",
  footerCopyright: "© {year} gdenadejt.rs",
  placeBack: "All places",
  placeFactsTitle: "At a glance",
  factNeighborhood: "Part of town",
  factType: "Type of place",
  factBudget: "What we spent for two",
  factSpace: "Indoors or outdoors",
  factAddress: "Address",
  placeBudgetNote: "That's what we spent for the two of us. Your bill may differ, and prices change.",
  placeCheckNote: "Check opening hours and prices with the place itself before you set off.",
  placeMapAria: "Map showing where {name} is",
  placeRoutesTitleOne: "A route with this place",
  placeRoutesTitleOther: "Routes with this place",
  placeRoutesText: "For when you want the whole plan, not just one stop.",
  placeNearbyTitle: "Nearby",
  placeNearbyText: "More places from our list, close by.",
  placeOutdated: "Has something changed? Tell us and we'll fix it.",
  routeBack: "All routes",
  routeStopsTitle: "The stops, in order",
  routeStopLabel: "Stop {n}",
  routePlaceLink: "See this place",
  routeMapAria: "Map of the route: {title}",
  routeOtherTitle: "More routes",
  aboutTitle: "About us",
  aboutLead: "We're a couple from Belgrade. We love going out, and we don't love spending half the evening on “so where are we going?”",
  aboutWhoTitle: "Who we are",
  aboutWhoText: "Two of us, one city, and a fairly long list of places we've been to together. We stay anonymous because this site isn't about us. It's about the places.",
  aboutWhyTitle: "Why this site exists",
  aboutWhyText: "Because “where should we go on a date?” is harder than it sounds. Top-ten lists are often written by someone who has never set foot in the place, and star ratings say little about whether somewhere actually works for a date. We wanted one spot where you can choose by part of town and whether you'd rather sit inside or out. Or just take a ready-made route and go.",
  aboutWontTitle: "The rules in short",
  aboutWont1: "We only recommend places we've been to.",
  aboutWont2: "If a place is sponsored, it says so clearly: “Sponsored”.",
  aboutWont3: "We don't copy other people's ratings and reviews.",
  aboutWont4: "The site has no accounts and no advertising cookies. We only count visits, with no cookies and no tracking of individuals.",
  aboutOutro: "If something has changed, or you think we got it wrong, tell us. We'll fix it.",
  aboutHowLink: "Read how we choose places",
  howTitle: "How we choose places",
  howLead: "In short: we go, and only then do we write. These are the rules we stick to.",
  how1Title: "Only places we've been to",
  how1Text: "There isn't a single place on the site that we haven't visited ourselves. If we haven't been, it isn't here.",
  how2Title: "The opinions are ours",
  how2Text: "Everything under “Our take” was written by us, in our own words. It's the opinion of two people, not a verdict: you may well like something completely different. Takes are added place by place, and where there isn't one yet, you just get the facts.",
  how3Title: "What we spent",
  how3Text: "Where there's a “for two” figure, that's what we spent there. It isn't a price list: prices change, and not everyone orders the same thing. Where there's no figure, we haven't added it yet.",
  how4Title: "Sponsored is labelled",
  how4Text: "If a place is sponsored, it says so clearly: it carries a “Sponsored” label.",
  how5Title: "No ratings or reviews",
  how5Text: "We don't show stars, review counts or other people's comments. You can find those in ten seconds. Only places we've been to are here.",
  how6Title: "Things change",
  how6Text: "Places change their hours, their prices and sometimes their address, so a detail here can go out of date. Check with the place itself before you set off. If you spot something that's no longer true, tell us and we'll fix it.",
  privacyTitle: "Privacy",
  privacyLead: "The short version: we don't know who you are, and we're not trying to find out.",
  privacyUpdated: "Last updated: {date}",
  privacyNoTitle: "What we don't collect",
  privacyNoText: "The site currently has no accounts, no sign-in and no contact forms. It doesn't use advertising cookies or tools that follow you across websites, and it doesn't ask for your name, email or location.",
  privacyThirdTitle: "What your browser still sends to others",
  privacyThirdIntro: "For the site to work, your browser connects to a few outside services. Each of them sees your IP address and some basic technical details, such as your browser type, just as any other website would.",
  privacyHosting: "Hosting: the site is currently hosted by {host}, which processes IP addresses and technical logs in order to deliver the pages and protect the site from abuse.",
  privacyAnalytics: "Visit statistics: we use Vercel Web Analytics to see how many people open the site, which pages they look at, which country they come from and through which site. It sets no cookies and stores nothing that would lead us to you. It recognises a visitor only by a label that is valid for one day, and we see only totals.",
  privacyMap: "Map: the map tiles are loaded from OpenFreeMap (tiles.openfreemap.org), and the map data comes from the OpenStreetMap project.",
  privacyLinks: "Links: “Open in Google Maps” and our Instagram take you to other companies' sites, where their own privacy policies apply. The link itself sends them nothing until you click it.",
  privacyContactTitle: "Questions",
  privacyContactText: "Got a question about privacy, or want us to correct something? Write to us at {contactEmail}.",
  privacyChanges: "This text describes how the site works today. The date of the last update is shown at the top.",
  notFoundTitle: "No date here",
  notFoundText: "The page you're looking for doesn't exist, or we've moved it.",
  notFoundCta: "Back to the home page",
  notFoundCtaPlaces: "See all places",
  errorTitle: "Something went wrong",
  errorGeneric: "It's not you, it's us. Try again in a moment.",
  errorRetry: "Try again",
  seoHomeTitle: "Belgrade date ideas: places and routes | gdenadejt.rs",
  seoHomeDescription: "Where to go on a date in Belgrade: restaurants, bars, museums and walks we've actually been to, with a map and ready-made routes for the evening.",
  seoPlaceTitle: "{name} – a date spot in Belgrade",
  seoPlaceDescription: "{name} ({type}, {neighborhood}): a Belgrade date idea we've been to ourselves. The address, a map and other places nearby.",
  seoPlaceDescriptionShort: "{name} ({type}, {neighborhood}): a Belgrade date idea we've been to ourselves. The address, a map and other places nearby, all on one page.",
  seoRouteTitle: "Route: {title} | gdenadejt.rs",
  seoRouteDescription: "A date route in Belgrade: {stops}. All on foot, with a map and rough walking times.",
  seoRouteDescriptionShort: "A ready-made date route in Belgrade: {stops}. A map and rough walking times between stops, all at places we've been to.",
  seoAboutTitle: "About us | gdenadejt.rs",
  seoAboutDescription: "We're a couple from Belgrade who only write about places we've actually been to. Who is behind gdenadejt.rs, why it exists and the rules we follow.",
  seoHowTitle: "How we choose date places | gdenadejt.rs",
  seoHowDescription: "We only list places we've been to ourselves. No stars or other people's reviews, and anything sponsored is clearly labelled. The rules behind gdenadejt.rs.",
  seoPrivacyTitle: "Privacy | gdenadejt.rs",
  seoPrivacyDescription: "The site currently has no accounts or advertising cookies, and counts visits without cookies. A plain-language note on what gdenadejt.rs doesn't collect and which outside services your browser uses.",
  typeRestaurant: "Restaurant",
  typeBar: "Bar",
  typeCafe: "Café",
  typeDessert: "Dessert shop",
  typeMuseum: "Museum or gallery",
  typeCinema: "Cinema, theatre, live music",
  typePark: "Park or walk",
  typeActivity: "Activity or workshop",
  typeViewpoint: "Viewpoint",
  typeDayTrip: "Day trip",
  typeOther: "Something else",
  budgetFree: "Free",
  budgetUnder2000: "Under 2,000 RSD",
  budget2000to4000: "2,000–4,000 RSD",
  budget4000to7000: "4,000–7,000 RSD",
  budget7000plus: "7,000 RSD and up",
  spaceIndoor: "Indoors",
  spaceOutdoor: "Outdoors",
  spaceBoth: "Indoors and outdoors",
  hoodKnezMihailova: "Knez Mihailova",
  hoodDorcol: "Dorćol",
  hoodTasmajdan: "Tašmajdan",
  hoodTerazije: "Around Terazije",
  hoodCukarica: "Čukarica",
  hoodKosancicevVenac: "Kosančićev venac",
  hoodSlavija: "Slavija",
  hoodGardos: "Gardoš",
  hoodUsce: "Ušće",
  hoodKalemegdan: "Kalemegdan",
  hoodKosutnjak: "Košutnjak",
  hoodTrgRepublike: "Republic Square",
  hoodZemun: "Zemun",
  heroCtaMap: "Open the map",
  countOf: "of {total}",
  placesWord: "places",
  filtersResetShort: "Reset",
  filtersActiveCount: "active filters: {n}",
  filterRemove: "remove filter",
  filtersDoneOne: "Show {n} place",
  filtersDoneFew: "Show {n} places",
  filtersDoneOther: "Show {n} places",
  showMoreOne: "Show {n} more place",
  showMoreFew: "Show {n} more places",
  showMoreOther: "Show {n} more places",
  shownOf: "Showing {n} of {total}",
  onMap: "On the map",
  clusterLabelOne: "{n} place, zoom in",
  clusterLabelFew: "{n} places, zoom in",
  clusterLabelOther: "{n} places, zoom in",
  close: "Close",
  mapZoomIn: "Zoom in",
  mapZoomOut: "Zoom out",
  mapGestureDesktop: "Hold Ctrl and scroll to zoom the map",
  mapGestureMac: "Hold ⌘ and scroll to zoom the map",
  mapGestureMobile: "Use two fingers to move the map",
  footerExplore: "Explore",
  footerFollow: "Follow us",
  breadcrumbLabel: "Breadcrumb",
  hoursChecked: "checked {date}",
  orderTitle: "What to order",
  reservationLabel: "Booking",
  reservationRequired: "Essential",
  reservationRecommended: "Recommended",
  reservationNone: "Not needed",
  photoCredit: "Photo: {credit}",
  lgbtLabel: "LGBT-friendly",
  seoRouteDescriptionRiver: "A Belgrade date route: {stops}. The stops are on opposite banks of the Sava. Map and links to both places.",
};

export const dictionaries: Record<Lang, Dict> = { sr, en };

// ---------------------------------------------------------------- helpers

/** Fills {placeholders}. Unknown placeholders are left out rather than printed. */
export function fmt(template: string, vars: Record<string, string | number> = {}): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => (key in vars ? String(vars[key]) : ""));
}

type PluralForm = "One" | "Few" | "Other";

export function pluralForm(lang: Lang, n: number): PluralForm {
  if (lang === "en") return n === 1 ? "One" : "Other";
  const d = n % 10;
  const h = n % 100;
  if (d === 1 && h !== 11) return "One";
  if (d >= 2 && d <= 4 && !(h >= 12 && h <= 14)) return "Few";
  return "Other";
}

type PluralBase = {
  [K in DictKey]: K extends `${infer B}One` ? (`${B}Few` extends DictKey ? (`${B}Other` extends DictKey ? B : never) : never) : never;
}[DictKey];

/** Plural string for n, with {n} filled in: tn(dict, lang, "stopsLabel", 3). */
export function tn(dict: PluralDict, lang: Lang, base: PluralBase, n: number, vars: Record<string, string | number> = {}): string {
  return fmt(dict[`${base}${pluralForm(lang, n)}`], { n, ...vars });
}
type PluralDict = Pick<Dict, `${PluralBase}${PluralForm}`>;

// ---------------------------------------------------------------- data value -> label key

/** Icon / tint key for a place type (also the data-type attribute in CSS). */
export type TypeKey = "restaurant" | "cafe" | "bar" | "dessert" | "museum" | "stage" | "park" | "activity" | "other";

const TYPES: Record<string, { key: TypeKey; label: LabelKey }> = {
  Restaurant: { key: "restaurant", label: "typeRestaurant" },
  "Bar / wine bar": { key: "bar", label: "typeBar" },
  "Café": { key: "cafe", label: "typeCafe" },
  "Dessert / bakery": { key: "dessert", label: "typeDessert" },
  "Museum / gallery": { key: "museum", label: "typeMuseum" },
  "Cinema / theatre / live music": { key: "stage", label: "typeCinema" },
  "Park / walk": { key: "park", label: "typePark" },
  "Activity / workshop": { key: "activity", label: "typeActivity" },
  Viewpoint: { key: "other", label: "typeViewpoint" },
  "Day trip": { key: "other", label: "typeDayTrip" },
  Other: { key: "other", label: "typeOther" },
};

const BUDGETS: Record<string, LabelKey> = {
  Free: "budgetFree",
  "Under 2,000": "budgetUnder2000",
  "2,000-4,000": "budget2000to4000",
  "4,000-7,000": "budget4000to7000",
  "7,000+": "budget7000plus",
};

const SPACES: Record<string, LabelKey> = { Indoor: "spaceIndoor", Outdoor: "spaceOutdoor", Both: "spaceBoth" };

// Record<AreaSlug, ...>: a new neighbourhood in the data without a label here is a compile error.
const HOODS: Record<AreaSlug, LabelKey> = {
  cukarica: "hoodCukarica",
  dorcol: "hoodDorcol",
  gardos: "hoodGardos",
  kalemegdan: "hoodKalemegdan",
  "knez-mihailova": "hoodKnezMihailova",
  "kosancicev-venac": "hoodKosancicevVenac",
  kosutnjak: "hoodKosutnjak",
  slavija: "hoodSlavija",
  tasmajdan: "hoodTasmajdan",
  "terazije-center": "hoodTerazije",
  "trg-republike": "hoodTrgRepublike",
  usce: "hoodUsce",
  zemun: "hoodZemun",
};

/** The label strings the helpers below read. Both the full dictionary and the client subset satisfy it. */
export type Labels = Pick<
  Dict,
  Extract<DictKey, `type${string}` | `budget${string}` | `space${string}` | `hood${string}` | "forTwo">
>;
type LabelKey = keyof Labels;

export const typeKey = (placeType: string): TypeKey => TYPES[placeType]?.key ?? "other";
export const typeLabel = (dict: Labels, placeType: string): string => dict[TYPES[placeType]?.label ?? "typeOther"];
/** Budget band label, or "" when the band is unknown: callers leave the line out. */
export const budgetLabel = (dict: Labels, band: string | null): string => (band && BUDGETS[band] ? dict[BUDGETS[band]] : "");
/** Budget as shown on cards: "2.000–4.000 din. za dvoje, okvirno". "Besplatno" stands alone. */
export function budgetForTwo(dict: Labels, band: string | null): string {
  const label = budgetLabel(dict, band);
  if (!label) return "";
  return band === "Free" ? label : `${label} ${dict.forTwo}`;
}
export const spaceLabel = (dict: Labels, space: string | null): string => (space && SPACES[space] ? dict[SPACES[space]] : "");
export const hoodLabel = (dict: Labels, area: AreaSlug): string => dict[HOODS[area]];
/** The displayed title of a route: the data holds the copy deck's default or whatever the owners typed. */
export const routeTitle = (route: { title: Record<Lang, string> }, lang: Lang): string => route.title[lang];

/** ISO date (YYYY-MM-DD) as "11. 11. 2026." / "11 November 2026". Formatted by hand so server and browser agree. */
export function formatDate(iso: string, lang: Lang): string {
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  if (lang === "sr") return `${d}. ${m}. ${y}.`;
  const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  return `${d} ${months[m - 1]} ${y}`;
}

/** First letter lower-cased, for labels used mid-sentence. */
export const lowerFirst = (s: string) => s.charAt(0).toLocaleLowerCase("sr") + s.slice(1);

// ---------------------------------------------------------------- client subset

type ProseKey = Extract<DictKey, `about${string}` | `how${number}${string}` | "howTitle" | "howLead" | `privacy${string}` | `seo${string}`>;
// Strings of features that are switched off. They are sent to the browser only when the feature is on.
type GatedKey = Extract<DictKey, `support${string}` | `sponsored${string}` | "lgbtLabel">;

/**
 * The dictionary without the long page texts and SEO strings: what interactive (client) components receive.
 * The gated strings (donation strip, sponsored, LGBT) are optional: present only when the feature is on.
 */
export type UiDict = Omit<Dict, ProseKey | GatedKey> & Partial<Pick<Dict, GatedKey>>;

export function uiDict(dict: Dict, features: { sponsored: boolean }): UiDict {
  const gated = new Set<string>();
  if (SHOW_LGBT_CLAIM) gated.add("lgbtLabel");
  if (features.sponsored) ["sponsoredLabel", "sponsoredNote"].forEach((k) => gated.add(k));
  if (SHOW_SUPPORT_STRIP && SUPPORT_URL) ["supportTitle", "supportText", "supportButton"].forEach((k) => gated.add(k));
  const isProse = (key: string) => /^(about|how\d|howTitle$|howLead$|privacy|seo)/.test(key);
  const isGated = (key: string) => /^(support|sponsored)|^lgbtLabel$/.test(key);
  return Object.fromEntries(Object.entries(dict).filter(([key]) => !isProse(key) && (!isGated(key) || gated.has(key)))) as UiDict;
}
