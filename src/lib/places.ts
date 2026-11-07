import raw from "@/data/places.json";
import rawRoutes from "@/data/routes.json";
import type { Lang } from "@/lib/i18n";

export interface Place {
  slug: string;
  name: string;
  neighborhood: string;
  address: string;
  lat: number;
  lng: number;
  mapsUrl: string;
  placeType: string;
  budgetForTwoRsd: number | null;
  budgetBand: string | null;
  indoorOutdoor: string | null;
  bestTime: string | null;
  visited: boolean;
  checkedOnline: string | null;
  take: { sr: string | null; en: string | null };
  hours: string | null;
  photo: string | null;
  lgbtFriendly: boolean | null;
  lgbtBasis: string | null;
  independent: boolean | null;
  sponsored: boolean;
  reviewed: boolean;
}

export const places: Place[] = raw as unknown as Place[];

export interface Route {
  slug: string;
  no: number;
  title: { sr: string; en: string };
  stops: string[]; // place slugs, in walking order
  legsM: number[]; // approximate walking metres between stops (straight line x1.3)
  walkMin: number;
}

export const routes: Route[] = rawRoutes as unknown as Route[];

const bandLabels: Record<string, Record<Lang, string>> = {
  Free: { sr: "Besplatno", en: "Free" },
  "Under 2,000": { sr: "do 2.000 RSD", en: "under 2,000 RSD" },
  "2,000-4,000": { sr: "2.000–4.000 RSD", en: "2,000–4,000 RSD" },
  "4,000-7,000": { sr: "4.000–7.000 RSD", en: "4,000–7,000 RSD" },
  "7,000+": { sr: "preko 7.000 RSD", en: "over 7,000 RSD" },
};

export const BAND_ORDER = ["Free", "Under 2,000", "2,000-4,000", "4,000-7,000", "7,000+"];

const typeLabels: Record<string, Record<Lang, string>> = {
  Restaurant: { sr: "Restoran", en: "Restaurant" },
  "Bar / wine bar": { sr: "Bar / vinski bar", en: "Bar / wine bar" },
  "Café": { sr: "Kafić", en: "Café" },
  "Dessert / bakery": { sr: "Slatko / pekara", en: "Dessert / bakery" },
  "Museum / gallery": { sr: "Muzej / galerija", en: "Museum / gallery" },
  "Cinema / theatre / live music": { sr: "Bioskop / pozorište / muzika uživo", en: "Cinema / theatre / live music" },
  "Park / walk": { sr: "Park / šetnja", en: "Park / walk" },
  "Activity / workshop": { sr: "Aktivnost / radionica", en: "Activity / workshop" },
};

const spaceLabels: Record<string, Record<Lang, string>> = {
  Indoor: { sr: "Unutra", en: "Indoors" },
  Outdoor: { sr: "Napolju", en: "Outdoors" },
  Both: { sr: "Oba", en: "Both" },
};

export const bandLabel = (band: string | null, lang: Lang) => (band ? bandLabels[band]?.[lang] ?? band : "");
export const typeLabel = (type: string, lang: Lang) => typeLabels[type]?.[lang] ?? type;
export const spaceLabel = (space: string | null, lang: Lang) => (space ? spaceLabels[space]?.[lang] ?? space : "");
