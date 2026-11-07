import type { Dict, Lang } from "@/lib/i18n";
import { bandLabel, spaceLabel, typeLabel, type Place } from "@/lib/places";
import { Heart } from "@/components/Stickers";

export function PlaceCard({
  place,
  no,
  lang,
  dict,
  sponsored = false,
}: {
  place: Place;
  no: number;
  lang: Lang;
  dict: Dict;
  sponsored?: boolean;
}) {
  const take = place.take[lang];
  return (
    <article className="card" id={`mesto-${place.slug}`}>
      <div className="photo">
        <Heart size={60} />
        <span className="badge">{dict.photo}</span>
        <span className="num" aria-label={`#${no}`}>
          {no}
        </span>
      </div>
      <div className="cbody">
        {sponsored && <span className="pill">{dict.sponsoredLabel}</span>}
        <h3>{place.name}</h3>
        <div className="meta">
          <span>{place.neighborhood}</span>
          <span>{typeLabel(place.placeType, lang)}</span>
          {place.budgetBand && (
            <span>
              {bandLabel(place.budgetBand, lang)} {dict.forTwo}
            </span>
          )}
        </div>
        <div className="tags">
          {place.visited && <span className="tag">{dict.visited}</span>}
          {place.indoorOutdoor && <span className="tag alt">{spaceLabel(place.indoorOutdoor, lang)}</span>}
        </div>
        {take ? (
          <p>
            <strong>{dict.take}:</strong> {take}
          </p>
        ) : (
          <p className="soon">
            <strong>{dict.take}:</strong> {dict.soon}
          </p>
        )}
        <p className="status">
          {dict.hours}: <span>{place.hours ?? dict.soon}</span>
        </p>
        <a className="maplink" href={place.mapsUrl} target="_blank" rel="noopener noreferrer">
          {dict.openMap}
        </a>
      </div>
    </article>
  );
}
