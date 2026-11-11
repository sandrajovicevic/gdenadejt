import Link from "next/link";
import { Icon, TypeIcon } from "@/components/Icons";
import { budgetForTwo, hoodLabel, spaceLabel, typeKey, typeLabel, type Lang, type UiDict } from "@/lib/i18n";
import { photoSrc, type PublicPlace } from "@/lib/public";
import { localePath, paths } from "@/lib/site";

/**
 * One place in a grid. Shows only what exists: no photo, take, hours or labels means none of them is rendered.
 * The whole card is one link (the name); "on the map" is an optional second control.
 */
export function PlaceCard({
  place,
  no,
  lang,
  dict,
  sponsored = false,
  extra = false,
  note,
  onShowOnMap,
}: {
  place: PublicPlace;
  no: number;
  lang: Lang;
  dict: UiDict;
  sponsored?: boolean;
  /** Beyond the "show more" limit: hidden by CSS, still in the HTML. */
  extra?: boolean;
  /** Extra tag, e.g. the rough walking time on "nearby" cards. */
  note?: string;
  onShowOnMap?: (slug: string) => void;
}) {
  const take = place.take[lang];
  const budget = budgetForTwo(dict, place.budgetBand);
  const space = spaceLabel(dict, place.indoorOutdoor);
  const classes = ["card", place.photo && "card--photo", sponsored && "card--sponsored", extra && "is-extra"].filter(Boolean).join(" ");

  return (
    <article className={classes} data-type={typeKey(place.placeType)} id={`mesto-${place.slug}`}>
      <div className="card-band">
        {/* Sponsored places are not on the map, so they carry no map number. */}
        {!sponsored && (
          <span className="pinbadge" aria-hidden="true">
            {no}
          </span>
        )}
        {place.photo && (
          // Owners' own photos from /public/photos; plain <img> keeps the page static and dependency-free.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photoSrc(place.photo)} alt="" loading="lazy" width={400} height={300} />
        )}
        <span className="sticker" aria-hidden="true">
          <TypeIcon type={typeKey(place.placeType)} />
        </span>
      </div>
      <div className="card-body">
        {sponsored && dict.sponsoredLabel && (
          <p>
            <span className="pill">{dict.sponsoredLabel}</span>
          </p>
        )}
        <p className="card-type">{typeLabel(dict, place.placeType)}</p>
        <h3>
          <Link href={localePath(lang, paths.place(place.slug))}>{place.name}</Link>
        </h3>
        <p className="card-where">{hoodLabel(dict, place.areaSlug)}</p>
        <ul className="tags">
          {budget && <li className="tag tag--money">{budget}</li>}
          {space && <li className="tag">{space}</li>}
          {note && <li className="tag tag--note">{note}</li>}
          {place.openingHours && (
            <li className="tag">
              {dict.hours}: {place.openingHours.text}
            </li>
          )}
          {place.lgbtFriendly === true && dict.lgbtLabel && <li className="tag">{dict.lgbtLabel}</li>}
        </ul>
        {take && <p className="card-take">{take}</p>}
        <div className="card-foot">
          <span className="card-more" aria-hidden="true">
            {dict.seeCard}
          </span>
          {onShowOnMap && (
            <button type="button" className="card-onmap" onClick={() => onShowOnMap(place.slug)}>
              <Icon name="pin" />
              <span>
                {dict.onMap}
                <span className="vh">: {place.name}</span>
              </span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
