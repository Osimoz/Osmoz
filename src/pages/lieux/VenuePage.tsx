import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useLocale } from '../../i18n/context';
import { HomeNewsletterPopup } from '../home/HomeNewsletter';
import { Arrow } from '../home/Photo';
import '../home/home.css';
import './lieux.css';
import { BookButton } from './BookButton';
import { Film, Lecture, type FilmData } from './Film';
import { Controls } from './Controls';
import type { LieuPhoto } from './photos';
import { LIEUX } from './photos';
import { ouvrir, plainClick } from './ouvrir';
import { Pic } from './Pic';
import { usePage } from './usePage';
import { useSlider } from './useSlider';
import { Visionneuse, type Vue } from './Visionneuse';

/** Tout ce qu'une page de lieu affiche. Les textes viennent des fichiers de langue. */
export interface VenueData {
  id: string;
  /** Page de réservation du lieu ; `contact` : pas encore réservable en ligne, on écrit. */
  booking: string;
  contact?: boolean;
  name: string;
  badge?: string;
  location: string;
  pills: readonly string[];
  hero: { name: LieuPhoto; alt: string };
  intro: { quote: string; text: string; tags: readonly string[]; photo: LieuPhoto; alt: string };
  photos: readonly Vue[];
  configurations: readonly { label: string; description: string; capacity?: number; photo: LieuPhoto; alt: string }[];
  facts: { surface: string; people: string; address: string };
  amenities: readonly string[];
  onDemand: readonly string[];
  amenitiesPhoto: Vue;
  plans: { kicker: string; title: string; enlarge: string; items: readonly Vue[]; url3d: string; tour?: { label: string; url: string }; site?: { label: string; url: string } };
  brochure: string;
  /** Absents : le lieu n'a pas encore de tarifs publiés. */
  price?: string;
  /** Mention sous les tarifs et sur-titres, quand le lieu a les siens. */
  pricingNote?: string;
  pricingTitle?: string;
  options?: { title: string; items: readonly { label: string; price: string }[] };
  /** Lieu de production (shootings, tournages) : autre ordre des blocs, pas de formules de journée de travail. */
  production?: {
    /** `film` : le visuel de ce nom ouvre le film ; `link` : vers la page Réalisations. */
    refs: { title: string; photos: readonly Vue[]; film?: FilmData & { on: LieuPhoto }; link?: { label: string; to: string } };
    about: { title: string; text: string; photo: Vue };
    extra: { title: string; items: readonly string[]; photo: Vue };
  };
  contactLabel?: string;
  amenitiesTitle?: string;
  kickers?: { configurations?: string; amenities?: string };
  tarifs?: readonly { label: string; hours: string; price: string }[];
  platforms?: readonly { name: string; url: string }[];
  access: { street: string; city: string; note?: string; transit: readonly { badge: string; station: string; detail: string }[]; map: string; mapTitle: string };
  next: { title: string; infos: string; link: string; photo: LieuPhoto };
  others: readonly { title: string; infos: string; link: string }[];
}

// `partner` : site partenaire, qui doit voir d'où vient la visite (pas de noreferrer, pas de nofollow).
const Trait = ({ href, children, download, partner }: { href: string; children: string; download?: boolean; partner?: boolean }) => (
  <a className="pill" href={href} {...(download ? { download: '' } : { target: '_blank', rel: partner ? 'noopener' : 'noopener noreferrer' })}>{children}<Arrow /></a>
);

// Téléphone : le bouton fixe s'efface quand un de ces textes passe dessous.
const GUARD = '.ho.lieu :is(h1,h2,h3,p,li,figcaption,.pill,.ong button,.via a,.aut a,.badge), .ho-pied :is(a,p)';

export function VenuePage({ d }: { d: VenueData }) {
  const { lang, t, p } = useLocale();
  const v = t.venue;
  const page = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const slider = useSlider(strip, d.photos.length);
  const [config, setConfig] = useState(0);
  const [open, setOpen] = useState<{ vues: readonly Vue[]; start: number; zoom?: boolean } | null>(null);
  const [map, setMap] = useState(false);
  const [film, setFilm] = useState(false);
  const navigate = useNavigate();
  usePage(page, lang + d.id);
  const g = t.shared.gallery;
  const c = d.configurations[config];
  const book = d.contactLabel ?? (d.contact ? t.spaces.cta.button : v.book);
  const prod = d.production;
  const paras = (text: string) => text.split('\n\n').map((x) => <p className="txt2" key={x}>{x}</p>);

  /* ── Ouverture : la photo, le nom par-dessus ── */
  const ouverture = (
      <section className="ouv dsec">
        <Pic name={d.hero.name} sizes="max(100vw, 150vh)" alt={d.hero.alt} loading="eager" fetchPriority="high" data-par="-0.22" />
        <div className="tt">
          {d.badge && <span className="badge">{d.badge}</span>}
          <h1 className="t">{d.name}</h1>
          <p className="ou">{d.location}</p>
          <ul>{d.pills.map((x) => <li key={x}>{x}</li>)}</ul>
        </div>
      </section>
  );

  /* ── Le lieu ── */
  const lieu = (
      <section className="duo">
        <div className="tx rv">
          <h2 className="t">{d.intro.quote}</h2>
          {paras(d.intro.text)}
          <p className="tgs">{d.intro.tags.join(' · ')}</p>
          <div className="liens">
            <Link className="pill" to={p(d.booking)}>{book}<Arrow /></Link>
            <Trait href={d.brochure} download>{v.brochure}</Trait>
          </div>
        </div>
        <div className="im rv"><Pic name={d.intro.photo} sizes="(max-width:760px) 90vw, 44vw" alt={d.intro.alt} loading="lazy" /></div>
      </section>
  );

  /* ── Toutes les photos ── */
  const galerie = (
      <section className="gal">
        <div className="outils">
          <button type="button" className="pill" onClick={() => setOpen({ vues: d.photos, start: 0 })}>{v.allPhotos} ({d.photos.length})<Arrow /></button>
          <Controls {...slider} count={d.photos.length} previous={g.previous} next={g.next} />
        </div>
        <div className="bande" ref={strip}>
          {d.photos.map((x, i) => {
            const { w, h } = LIEUX[x.name];
            return (
              <figure key={x.name} style={{ aspectRatio: `${w}/${h}` }}>
                <button type="button" aria-label={`${v.zoom} : ${x.alt}`} onClick={() => setOpen({ vues: d.photos, start: i })}>
                  <Pic name={x.name} sizes={w > h ? '(max-width:760px) 84vw, 93vh' : '(max-width:760px) 45vw, 42vh'} alt={x.alt} loading="lazy" />
                </button>
                <figcaption>{x.label}</figcaption>
              </figure>
            );
          })}
        </div>
      </section>
  );

  /* ── Configurations ── */
  const configs = (
      <section className="duo inv cfg">
        <div className="im">
          {d.configurations.map((x, i) => (
            <Pic key={x.label} name={x.photo} sizes="(max-width:760px) 100vw, 56vw" alt={i === config ? x.alt : ''} aria-hidden={i !== config} className={i === config ? 'on' : undefined} loading="lazy" />
          ))}
        </div>
        <div className="tx">
          <p className="k">{d.kickers?.configurations ?? v.configurations.kicker}</p>
          <h2 className="t">{v.configurations.title}</h2>
          <div className="ong">
            {d.configurations.map((x, i) => (
              <button type="button" key={x.label} aria-pressed={i === config} onClick={() => setConfig(i)}>{x.label}</button>
            ))}
          </div>
          <div className="det" aria-live="polite">
            {c?.capacity && <p className="cap t">{c.capacity} {v.people}</p>}
            <p className="txt2">{c?.description}</p>
          </div>
        </div>
      </section>
  );

  /* ── Équipements, sur fond bleu nuit ── */
  const equip = (
      <section className="nuit dsec">
        <div className="tx">
          {!prod && <p className="k">{d.kickers?.amenities ?? v.amenities.kicker}</p>}
          <h2 className="t rv">{d.amenitiesTitle ?? v.amenities.title}</h2>
          <div className="cols">
            <div>
              {!prod && <h3>{v.amenities.included}</h3>}
              <ul>{d.amenities.map((x) => <li key={x}>{x}</li>)}</ul>
            </div>
            {d.onDemand.length > 0 && (
              <div>
                <h3>{v.amenities.onDemand}</h3>
                <ul>{d.onDemand.map((x) => <li key={x}>{x}</li>)}</ul>
              </div>
            )}
          </div>
        </div>
        <div className="im rv"><Pic name={d.amenitiesPhoto.name} sizes="(max-width:760px) 90vw, 34vw" alt={d.amenitiesPhoto.alt} loading="lazy" /></div>
      </section>
  );

  /* ── Surface, capacité, adresse et plan ── */
  const plan = (
      <section className="plan">
        <div className="hd3">
          <p className="k">{d.plans.kicker}</p>
          <h2 className="t rv">{d.plans.title}</h2>
          {!prod && (
            <ul className="faits">
              <li>{d.facts.surface}</li>
              <li>{d.facts.people}</li>
              <li>{d.facts.address}</li>
            </ul>
          )}
          <div className="liens">
            <button type="button" className="pill" onClick={() => setOpen({ vues: d.plans.items, start: 0, zoom: true })}>{d.plans.enlarge}<Arrow /></button>
            <Trait href={d.plans.url3d}>{v.plan3d}</Trait>
            {d.plans.tour && <Trait href={d.plans.tour.url}>{d.plans.tour.label}</Trait>}
            {d.plans.site && <Trait href={d.plans.site.url} partner>{d.plans.site.label}</Trait>}
            <Trait href={d.brochure} download>{v.brochure}</Trait>
          </div>
        </div>
        <div className="feuilles">
          {d.plans.items.map((x, i) => (
            <button type="button" key={x.name} aria-label={`${d.plans.enlarge} : ${x.alt}`} onClick={() => setOpen({ vues: d.plans.items, start: i, zoom: true })}>
              <Pic name={x.name} sizes="(max-width:760px) 90vw, 60vw" alt={x.alt} loading="lazy" />
              {x.label && <span>{x.label}</span>}
            </button>
          ))}
        </div>
      </section>
  );

  /* ── Formules ── */
  const prix = (
      <section className="prix">
        <div className="hd3">
          <p className="k">{v.pricing.kicker}</p>
          <h2 className="t rv">{d.pricingTitle ?? (d.tarifs ? v.pricing.title : v.quote)}</h2>
          {d.tarifs && <p className="note">{d.pricingNote ?? v.pricing.note}</p>}
        </div>
        {d.tarifs && (
          <ul className={`form n${d.tarifs.length}`}>
            {d.tarifs.map((x) => (
              <li key={x.label}>
                <h3>{x.label}</h3>
                <p className="t">{x.price}</p>
                <p className="h">{x.hours}</p>
              </li>
            ))}
          </ul>
        )}
        {d.options && (
          <div className="opts">
            <h3>{d.options.title}</h3>
            <ul>{d.options.items.map((x) => <li key={x.label}><span>{x.label}</span><b>{x.price}</b></li>)}</ul>
          </div>
        )}
        <div className={d.tarifs && !d.contact ? 'resa' : 'resa seul'}>
          {d.price && <p>{v.from} <b>{d.price}</b><span>{v.ctaBand.note}</span></p>}
          <div className="liens">
            <Link className="pill" to={p(d.booking)}>{book}<Arrow /></Link>
            {d.contact ? <Trait href={d.brochure} download>{v.brochure}</Trait> : <Link className="pill" to={p(d.booking)}>{v.quote}<Arrow /></Link>}
          </div>
          {d.platforms && (
            <p className="via">{v.ctaBand.or} {d.platforms.map((x) => (
              <a key={x.name} href={x.url} target="_blank" rel="noopener noreferrer" title={`${v.ctaBand.viewOn} ${x.name}`}>{x.name}</a>
            ))}</p>
          )}
        </div>
      </section>
  );

  /* ── Accès ── */
  const acces = (
      <section className="acc">
        <div className="tx">
          <p className="k">{v.access.kicker}</p>
          <h2 className="t rv">{v.access.title}</h2>
          <p className="adr">{d.access.street}<br />{d.access.city}</p>
          <ul>
            {d.access.note && <li><span><b>{d.access.note}</b></span></li>}
            {d.access.transit.map((x) => (
              <li key={x.badge + x.station}><i>{x.badge}</i><span><b>{x.station}</b> {x.detail}</span></li>
            ))}
          </ul>
        </div>
        <div className="carto">
          {map
            ? <iframe src={d.access.map} title={d.access.mapTitle} loading="lazy" allowFullScreen />
            : <button type="button" onClick={() => setMap(true)}><span className="pill">{v.access.map}<Arrow /></span></button>}
        </div>
      </section>
  );

  /* ── Lieu suivant ── */
  const suite = (
      <section className="suite">
        <Link
          className="gr dsec"
          to={p(d.next.link)}
          onClick={(e) => {
            if (!plainClick(e)) return;
            e.preventDefault();
            ouvrir(e.currentTarget.querySelector('img'), () => navigate(p(d.next.link)));
          }}
        >
          <Pic name={d.next.photo} sizes="max(100vw, 120vh)" loading="lazy" />
          <span className="tt">
            <span className="k">{t.spaces.nextVenue}</span>
            <span className="t nm">{d.next.title}</span>
            <span className="ou">{d.next.infos}</span>
            <span className="pill w">{t.spaces.open}<Arrow /></span>
          </span>
        </Link>
        <div className="aut">
          <h2 className="t">{v.crossSell.title}</h2>
          <ul>
            {d.others.map((x) => (
              <li key={x.link}><Link to={p(x.link)}><b className="t">{x.title}</b><span>{x.infos}</span><Arrow /></Link></li>
            ))}
          </ul>
        </div>
      </section>
  );

  /* ── Productions : références, description, espace complémentaire ── */
  const refs = prod && (
      <section className="refs">
        <h2 className="t rv">{prod.refs.title}</h2>
        <div className="mur">
          {prod.refs.photos.map((x) => {
            const pic = <Pic name={x.name} sizes="(max-width:760px) 30vw, 15vw" alt={x.alt} loading="lazy" />;
            return prod.refs.film?.on === x.name
              ? <button type="button" className="jouer" key={x.name} aria-label={prod.refs.film.title} onClick={() => setFilm(true)}>{pic}<Lecture /></button>
              : <div key={x.name}>{pic}</div>;
          })}
        </div>
        {prod.refs.link && <Link className="pill" to={p(prod.refs.link.to)}>{prod.refs.link.label}<Arrow /></Link>}
      </section>
  );
  const apropos = prod && (
      <section className="duo">
        <div className="tx rv">
          <h2 className="t">{prod.about.title}</h2>
          {paras(prod.about.text)}
          <ul className="faits">
            <li>{d.facts.address}</li>
            <li>{d.facts.surface}</li>
            <li>{d.facts.people}</li>
          </ul>
        </div>
        <div className="im rv"><Pic name={prod.about.photo.name} sizes="(max-width:760px) 90vw, 44vw" alt={prod.about.photo.alt} loading="lazy" /></div>
      </section>
  );
  const extra = prod && (
      <section className="duo sup">
        <div className="im rv"><Pic name={prod.extra.photo.name} sizes="(max-width:760px) 90vw, 44vw" alt={prod.extra.photo.alt} loading="lazy" /></div>
        <div className="tx rv">
          <h2 className="t">{prod.extra.title}</h2>
          <ul className="faits">{prod.extra.items.map((x) => <li key={x}>{x}</li>)}</ul>
        </div>
      </section>
  );

  return (
    <div className="ho lieu" ref={page}>
      {ouverture}
      {lieu}
      {prod
        ? <>{refs}{apropos}{equip}{galerie}{extra}{plan}{prix}{acces}</>
        : <>{galerie}{d.configurations.length > 0 && configs}{equip}{plan}{prix}{acces}</>}
      {suite}

      <BookButton to={d.booking} label={d.contact ? book : undefined} guard={GUARD} />
      <HomeNewsletterPopup />
      {open && <Visionneuse {...open} onClose={() => setOpen(null)} />}
      {film && prod?.refs.film && <Film film={prod.refs.film} onClose={() => setFilm(false)} />}
    </div>
  );
}
