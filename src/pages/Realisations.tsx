import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import SEO from '../components/SEO';
import { useLocale } from '../i18n/context';
import { HomeNewsletterPopup } from './home/HomeNewsletter';
import { Arrow, Photo } from './home/Photo';
import './home/home.css';
import './lieux/lieux.css';
import { BookButton } from './lieux/BookButton';
import { Film, Lecture } from './lieux/Film';
import { LIEUX } from './lieux/photos';
import { Pic } from './lieux/Pic';
import { usePage } from './lieux/usePage';
import { Visionneuse, type Vue } from './lieux/Visionneuse';
import { FILM_MCM, MARGIELA, MCM, type Projet } from './realisations/projets';
import { useScenes } from './realisations/useScenes';

// Le bouton fixe ne recouvre jamais un titre ou un lien de la page.
const GUARD = '.ho.rea :is(.pi-intro p,.ptitle h2,.ptitle p,.ptitle button,.ou2 a,.fn h2,.fn .k,.fn .pill), .ho-pied :is(a,p)';

export default function Realisations() {
  const { lang, t, p } = useLocale();
  const r = t.realisations;
  const h = t.home;
  const page = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState<{ vues: readonly Vue[]; start: number } | null>(null);
  const [film, setFilm] = useState(false);
  usePage(page, lang);
  useScenes(page, lang);

  const scene = (id: 'margiela' | 'mcm', projet: Projet, withFilm = false) => {
    const x = r.projects[id];
    const vues: Vue[] = projet.photos.map((name, i) => ({ name, label: `${x.name} — ${x.where}`, alt: `${x.name}, ${x.where}, ${r.image} ${i + 1}` }));
    return (
      <section className="prj" id={id}>
        <div className="ps">
          {projet.tuiles.map((tu) => {
            const v = vues[tu.k];
            const { w, h: hh } = LIEUX[v.name];
            return (
              <button
                type="button"
                className="pi"
                key={tu.k}
                data-v={tu.v}
                aria-label={v.alt}
                style={{ left: `${tu.left}vw`, top: `${tu.top}vh`, width: `${tu.width}vw`, aspectRatio: `${w}/${hh}` }}
                onClick={() => setOpen({ vues, start: tu.k })}
              >
                <Pic name={v.name} sizes={`(max-width:760px) ${Math.round(tu.width * 1.8)}vw, ${tu.width}vw`} alt="" loading="lazy" />
              </button>
            );
          })}
          <div className="ptitle">
            <h2 className="t">{x.name}</h2>
            <p>{x.where}</p>
            {x.credit && <p className="cr">{x.credit}</p>}
            <div className="act">
              {withFilm && <button type="button" className="pill" onClick={() => setFilm(true)}><Lecture />{r.film}</button>}
              <button type="button" className="pill" onClick={() => setOpen({ vues, start: 0 })}>{r.see} ({vues.length})<Arrow /></button>
            </div>
          </div>
        </div>
      </section>
    );
  };

  return (
    <>
      <SEO route="realisations" />
      <div className="ho rea" ref={page}>
        <section className="pi-intro">
          <p className="k">{r.kicker}</p>
          <h1 className="t">{r.intro}</h1>
        </section>

        {scene('margiela', MARGIELA)}
        {scene('mcm', MCM, true)}

        {/* « Paul » : les images arriveront plus tard */}
        <section className="prj vide" id="paul">
          <div className="ps">
            <div className="ptitle">
              <h2 className="t">{r.projects.paul.name}</h2>
              <p>{r.projects.paul.where}</p>
              <p className="cr">{r.projects.paul.credit}</p>
            </div>
          </div>
        </section>

        {/* ── Les lieux de ces projets ── */}
        <section className="ou2">
          <p className="k">{r.venues}</p>
          <ul>
            <li><Link to={p('/spaces/penthouse-osmoz')}><Pic name="carte-penthouse" sizes="(max-width:760px) 45vw, 30vw" alt="" loading="lazy" /><b className="t">{t.penthouse.name}</b><span className="pill">{t.spaces.open}<Arrow /></span></Link></li>
            <li><Link to={p('/spaces/duplex-osmoz')}><Pic name="carte-duplex" sizes="(max-width:760px) 45vw, 30vw" alt="" loading="lazy" /><b className="t">{t.duplex.name}</b><span className="pill">{t.spaces.open}<Arrow /></span></Link></li>
          </ul>
        </section>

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
        {film && (
          <Film
            film={{ ...FILM_MCM, title: r.projects.mcm.name, credit: r.projects.mcm.credit, link: { label: r.reel, url: FILM_MCM.reel } }}
            onClose={() => setFilm(false)}
          />
        )}
      </div>
    </>
  );
}
