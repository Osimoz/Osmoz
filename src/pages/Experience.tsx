import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import SEO from '../components/SEO';
import { useLocale } from '../i18n/context';
import { HomeNewsletterPopup } from './home/HomeNewsletter';
import { Arrow, Photo } from './home/Photo';
import './home/home.css';
import './lieux/lieux.css';
import './experience.css';
import { BookButton } from './lieux/BookButton';
import { LIEUX, type LieuPhoto } from './lieux/photos';
import { Pic } from './lieux/Pic';
import { usePage } from './lieux/usePage';
import { useSlider } from './lieux/useSlider';

const FLOU = 'https://www.flou-contact.com/traiteur';
const DOLANOR = 'https://dolanor.fr/#about';
const ANCHORS = ['cuisine', 'team-buildings', 'sur-mesure'];

// Même ordre que t.experience.flou.formats, .moments et .workshops.
const FORMATS: readonly LieuPhoto[] = ['xp-flou-3', 'xp-flou-4', 'xp-flou-6'];
const MOMENTS: readonly LieuPhoto[] = ['xp-petit-dej', 'xp-dejeuner', 'xp-pause', 'xp-diner'];
const WORKSHOPS: readonly { photos: readonly LieuPhoto[]; url?: string }[] = [
  { photos: ['xp-dolanor-1', 'xp-dolanor-2'], url: DOLANOR },
  { photos: ['xp-flou-5'] },
];

// Le bouton fixe ne recouvre jamais un texte ou un lien de la page.
const GUARD = '.ho.exp :is(h1,h2,h3,h4,p,.pill,.som a,.idx button,.flx,.its li), .ho-pied :is(a,p)';

/**
 * La phrase qui se compose au défilement. La section défile normalement, sans
 * jamais se figer : chaque ligne arrive de son côté et s'éclaire pendant que
 * la section monte dans l'écran, et la phrase est complète avant son milieu.
 */
function usePhrase(ref: React.RefObject<HTMLElement>) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const lines = [...el.querySelectorAll<HTMLElement>('.ln')];
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const phone = window.matchMedia('(max-width:760px)');
    let raf = 0;
    const paint = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const H = window.innerHeight;
      if (r.bottom < -H || r.top > 2 * H) return;
      // 0 : le haut de la section entre par le bas ; 1 : son milieu atteint 60 % de l'écran.
      const q = Math.max(0, Math.min(1, (H - r.top) / (0.4 * H + r.height / 2)));
      lines.forEach((ln, i) => {
        const a = Math.max(0, Math.min(1, (q - 0.12 - i * 0.16) / 0.5));
        const e = 1 - (1 - a) ** 3;
        ln.style.opacity = (0.14 + 0.86 * e).toFixed(3);
        ln.style.transform = `translate3d(${((1 - e) * Number(ln.dataset.de) * (phone.matches ? 1.5 : 1)).toFixed(3)}vw,0,0)`;
      });
    };
    const ask = () => {
      raf ||= requestAnimationFrame(paint);
    };
    paint();
    const stop = new AbortController();
    window.addEventListener('scroll', ask, { passive: true, signal: stop.signal });
    window.addEventListener('resize', ask, { signal: stop.signal });
    return () => {
      cancelAnimationFrame(raf);
      stop.abort();
    };
  }, [ref]);
}

export default function Experience() {
  const { lang, t, p } = useLocale();
  const e = t.experience;
  const h = t.home;
  // Deux intégrations de la cheffe Fleur à comparer : /experience (bande) et /experience?f=2 (dans la section flou.).
  const F2 = useSearchParams()[0].get('f') === '2';
  const page = useRef<HTMLDivElement>(null);
  const phrase = useRef<HTMLElement>(null);
  const pile = useRef<HTMLDivElement>(null);
  const [format, setFormat] = useState(0);
  usePage(page, lang);
  usePhrase(phrase);

  // Le catalogue des team buildings : d'abord les deux ateliers en photos, puis les trois familles.
  const fiches = [
    ...e.workshops.map((w, i) => ({ titre: w.titre, sous: '', intro: w.intro, lien: w.link, alts: w.alts, ...WORKSHOPS[i], items: undefined })),
    ...e.activities.map((a) => ({ titre: a.titre, sous: a.soustitre, intro: a.intro, lien: '', alts: [] as readonly string[], photos: [] as readonly LieuPhoto[], url: undefined, items: a.items })),
  ];
  // Rangée qu'on fait glisser (doigt, pavé tactile, souris) ; flèches et noms y amènent une fiche.
  const slider = useSlider(pile, fiches.length);
  const fiche = slider.index;
  const show = (i: number) => {
    const row = pile.current;
    if (!row) return;
    row.scrollTo({ left: (row.children[i] as HTMLElement).offsetLeft - (row.children[0] as HTMLElement).offsetLeft, behavior: 'smooth' });
  };

  const Temps = ({ i }: { i: number }) => <p className="tps">{e.chapters[i]}</p>;
  const Devis = () => <Link className="pill" to={p('/contact')}>{e.flou.quote}<Arrow /></Link>;
  const fleurTexte = (
    <>
      <p>{e.fleur.p1}</p>
      <p>{e.fleur.p2}</p>
      <p>{e.fleur.p3Before}{e.fleur.p3Em1}{e.fleur.p3Mid1}{e.fleur.p3Em2}{e.fleur.p3Mid2}{e.fleur.p3Em3}{e.fleur.p3After}</p>
    </>
  );

  return (
    <>
      <SEO route="experience" />
      <div className="ho exp" ref={page}>
        {/* ── Ouverture et sommaire ── */}
        <section className="ouv dsec">
          <Pic name="xp-flou-7" sizes="max(100vw, 133vh)" alt={e.hero.heroAlt} loading="eager" fetchPriority="high" />
          <div className="tt">
            <p className="k">{e.hero.kicker}</p>
            <h1 className="t">{e.hero.titleLine1}<br />{e.hero.titleEm} {e.hero.titleLine3}</h1>
            <p className="ou">{e.hero.text}</p>
          </div>
          <nav className="som">
            {e.chapters.map((c, i) => <a key={c} href={`#${ANCHORS[i]}`}>{c}</a>)}
          </nav>
        </section>

        {/* ── Notre approche ── */}
        <section className="xin">
          <p className="k">{e.intro.kicker}</p>
          <div>
            <h2 className="t rv">{e.intro.titleBefore}{e.intro.titleEm}</h2>
            <p className="txt2">{e.intro.body}</p>
          </div>
        </section>

        {/* ══ La cuisine ══ */}
        <section className="xfl" id={ANCHORS[0]}>
          <div className="im">
            <Pic name="xp-flou-1" sizes="(max-width:760px) 90vw, 40vw" alt={e.hero.foundersAlt} loading="lazy" />
          </div>
          <div className="tx">
            <Temps i={0} />
            <h2 className="t rv">{e.flou.title}</h2>
            <p className="txt2">{e.flou.text}</p>
            <a className="pill" href={FLOU} target="_blank" rel="noopener noreferrer">{e.flou.link}<Arrow /></a>
            {F2 && (
              <div className="aussi">
                <Pic name="xp-fleur-portrait" sizes="96px" alt={`Fleur, ${e.fleur.kicker}`} loading="lazy" />
                <div>
                  <p className="k">{e.fleur.also}</p>
                  <h3 className="t">{e.fleur.titleLine1} {e.fleur.titleEm}</h3>
                  {fleurTexte}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* ── La phrase, composée au défilement ── */}
        <section className="phr dsec" ref={phrase}>
          <h2 className="t">
            <span className="ln" data-de="-14">{e.immersive.titleBefore.trim()}</span>{' '}
            <span className="ln" data-de="14">{e.immersive.titleEm.trim()}</span>{' '}
            <span className="ln" data-de="-14">{e.immersive.titleAfter.trim()}</span>
          </h2>
        </section>

        {/* ── Les trois formats de flou. : la photo qu'on survole s'élargit et révèle son texte ── */}
        <section className="xfo">
          <ul className="fmt">
            {e.flou.formats.map((f, i) => (
              <li key={f.title} className={format === i ? 'on' : ''} tabIndex={0} onPointerEnter={(ev) => ev.pointerType === 'mouse' && setFormat(i)} onFocus={() => setFormat(i)} onClick={() => setFormat(i)}>
                <Pic name={FORMATS[i]} sizes="(max-width:760px) 74vw, 50vw" alt={f.alt} loading="lazy" />
                <div className="xlg">
                  <h3 className="t">{f.title}</h3>
                  <p>{f.text}</p>
                </div>
              </li>
            ))}
          </ul>
          <div className="act"><Devis /></div>
        </section>

        {/* ── La cheffe Fleur, aussi à nos côtés : une bande, sa photo qui déborde ── */}
        {!F2 && (
          <section className="xfe">
            <div className="im"><Pic name="xp-fleur" sizes="(max-width:760px) 60vw, 30vw" alt={`Fleur, ${e.fleur.kicker}`} loading="lazy" /></div>
            <div className="tx">
              <p className="k">{e.fleur.also}</p>
              <h2 className="t">{e.fleur.titleLine1} {e.fleur.titleEm}</h2>
              {fleurTexte}
            </div>
          </section>
        )}

        {/* ── La journée, moment par moment ── */}
        <section className="xmo">
          <div className="xhd">
            <p className="k">{e.momentsSection.kicker}</p>
            <h2 className="t rv">{e.momentsSection.title}</h2>
          </div>
          <ol>
            {e.moments.map((m, i) => (
              <li key={m.temps}>
                <Pic name={MOMENTS[i]} sizes="(max-width:760px) 34vw, 22vw" alt={m.alt} loading="lazy" />
                <div>
                  <h3 className="t">{m.temps}</h3>
                  <p className="tgs">{m.tags.join(' · ')}</p>
                  <p className="txt2">{m.desc}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* ══ Les team buildings ══ */}
        <section className="xac" id={ANCHORS[1]}>
          <div className="xhd">
            <Temps i={1} />
            <h2 className="t rv">{e.activitiesSection.title}</h2>
            <p className="txt2">{e.activitiesSection.text}</p>
          </div>
          <ul className="idx">
            {fiches.map((f, i) => (
              <li key={f.titre}><button type="button" className={fiche === i ? 'on' : ''} aria-pressed={fiche === i} onClick={() => show(i)}>{f.titre}</button></li>
            ))}
          </ul>
          <div className="pile" ref={pile}>
            {fiches.map((f, i) => (
              <article key={f.titre} className={`fic${fiche === i ? ' on' : ''}${f.items ? ' sans' : ''}`} onClick={() => fiche !== i && show(i)}>
                <div className="visu">
                  {f.items ? (
                    <ul className="its">
                      {f.items.map((x) => <li key={x.nom}><h4>{x.nom}</h4><span className="du">{x.duree}</span><p>{x.desc}</p></li>)}
                    </ul>
                  ) : (
                    <div className={`phs n${f.photos.length}`} style={{ gridTemplateColumns: f.photos.map((n) => `${Math.round((LIEUX[n].w / LIEUX[n].h) * 1000)}fr`).join(' ') }}>
                      {f.photos.map((name, k) => <Pic key={name} name={name} sizes="(max-width:760px) 84vw, 30vw" alt={f.alts[k]} loading="lazy" />)}
                    </div>
                  )}
                </div>
                <div className="tx">
                  <h3 className="t">{f.titre}</h3>
                  {f.sous && <p className="tgs">{f.sous}</p>}
                  <p className="txt2">{f.intro}</p>
                  {f.url && f.lien && <a className="pill" href={f.url} target="_blank" rel="noopener noreferrer">{f.lien}<Arrow /></a>}
                  <div className="flx">
                    <button type="button" className="g" aria-label={e.catalogue.previous} disabled={i === 0} onClick={(ev) => { ev.stopPropagation(); show(i - 1); }}><Arrow /></button>
                    <button type="button" aria-label={e.catalogue.next} disabled={i === fiches.length - 1} onClick={(ev) => { ev.stopPropagation(); show(i + 1); }}><Arrow /></button>
                  </div>
                </div>
              </article>
            ))}
          </div>
          <div className="act"><Devis /></div>
        </section>

        {/* ══ Sur mesure ══ */}
        <section className="xpr dsec" id={ANCHORS[2]}>
          <Temps i={2} />
          <h2 className="t rv">{e.promise.titleBefore}{e.promise.titleEm}</h2>
          <ul>
            {e.reassurances.map((r) => (
              <li key={r.titre}><h3 className="t">{r.titre}</h3><p>{r.desc}</p></li>
            ))}
          </ul>
          <div className="act"><Link className="pill w" to={p('/contact')}>{e.flou.quote}<Arrow /></Link></div>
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
      </div>
    </>
  );
}
