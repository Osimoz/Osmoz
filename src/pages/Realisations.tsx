import { useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import SEO from '../components/SEO';
import { useLocale } from '../i18n/context';
import { HomeNewsletterPopup } from './home/HomeNewsletter';
import { Arrow, Photo } from './home/Photo';
import './home/home.css';
import './lieux/lieux.css';
import './realisations.css';
import { BookButton } from './lieux/BookButton';
import { Film, type FilmData } from './lieux/Film';
import { Pic } from './lieux/Pic';
import { usePage } from './lieux/usePage';
import { Visionneuse, type Vue } from './lieux/Visionneuse';
import { Mur } from './realisations/Mur';
import { media, projet, type Tuile } from './realisations/projets';
import { VarianteB } from './realisations/VarianteB';

// Le bouton fixe ne recouvre jamais un titre ou un lien de la page.
const GUARD = '.ho.rea :is(.rzo h1,.rzo p,.rzn :is(b,i),.rzh :is(h2,p,a),.rzb-g :is(h1,p,button),.rzb-f button,.ou2 a,.fn h2,.fn .k,.fn .pill), .ho-pied :is(a,p)';

/**
 * « Réalisations » : la vitrine des projets accueillis dans nos lieux.
 * Deux présentations à comparer : le mur d'images (par défaut) et, avec ?v=b, la colonne d'images.
 */
export default function Realisations() {
  const { lang, t, p } = useLocale();
  const r = t.realisations;
  const h = t.home;
  const page = useRef<HTMLDivElement>(null);
  const variante = useSearchParams()[0].get('v') === 'b' ? 'b' : 'a';
  const [open, setOpen] = useState<{ vues: readonly Vue[]; start: number } | null>(null);
  const [film, setFilm] = useState<FilmData | null>(null);
  usePage(page, lang + variante);

  // Au clic sur une image : la galerie du projet, son film, ou la boucle en grand.
  const ouvrir = (tu: Tuile) => {
    const pr = projet(tu.p);
    const x = r.projects[tu.p];
    const m = media(tu);
    const titre = [x.name, x.where].filter(Boolean).join(' · ');
    if (m.film) {
      setFilm({ src: m.film.src, poster: m.film.poster, title: x.name, credit: x.credit || titre, link: m.film.reel ? { label: r.reel, url: m.film.reel } : undefined });
      return;
    }
    if (m.video) {
      setFilm({ src: m.video, poster: `/images/lieux/${m.name}-${m.w}.webp`, title: titre, credit: x.credit || titre });
      return;
    }
    const photos = pr.medias.filter((y) => !y.film && !y.video);
    const vues: Vue[] = photos.map((y, i) => ({ name: y.name, label: titre, alt: `${titre}, ${r.image} ${i + 1}` }));
    setOpen({ vues, start: Math.max(0, photos.indexOf(m)) });
  };

  return (
    <>
      <SEO route="realisations" />
      <div className={`ho rea v${variante}`} ref={page}>
        {variante === 'a' && (
          <section className="rzo">
            <h1 className="t">{t.nav.realisations}</h1>
            <span className="rzl" aria-hidden="true" />
            <p className="in">{r.intro}</p>
          </section>
        )}

        {variante === 'a' ? <Mur ouvrir={ouvrir} /> : <VarianteB ouvrir={ouvrir} />}

        {variante === 'b' && (
          <>
        {/* ── Les lieux de ces projets ── */}
        <section className="ou2">
          <p className="k">{r.venues}</p>
          <ul>
            <li><Link to={p('/spaces/penthouse-osmoz')}><Pic name="carte-penthouse" sizes="(max-width:760px) 45vw, 30vw" alt="" loading="lazy" /><b className="t">{t.penthouse.name}</b><span className="pill">{t.spaces.open}<Arrow /></span></Link></li>
            <li><Link to={p('/spaces/duplex-osmoz')}><Pic name="carte-duplex" sizes="(max-width:760px) 45vw, 30vw" alt="" loading="lazy" /><b className="t">{t.duplex.name}</b><span className="pill">{t.spaces.open}<Arrow /></span></Link></li>
          </ul>
        </section>
          </>
        )}

        {/* ── Prêt à sortir du bureau ? (la fin de l'accueil) ── */}
        <section className="fn dsec">
          <p className="k">{h.finalCta.kicker}</p>
          <h2 className="t rv">{h.finalCta.title}</h2>
          <Link className="pill w" to={p('/reservation')}>{h.finalCta.cta}<Arrow /></Link>
          <div className="fr">
            <Photo name="jardin-penthouse" sizes="(max-width:760px) max(100vw, 117vh), max(100vw, 155vh)" loading="lazy" alt={h.photos.garden} />
          </div>
        </section>
        <div className="tband" />

        <BookButton to="/reservation" guard={GUARD} always />
        <HomeNewsletterPopup />
        {open && <Visionneuse {...open} onClose={() => setOpen(null)} />}
        {film && <Film film={film} onClose={() => setFilm(null)} />}
      </div>
    </>
  );
}
