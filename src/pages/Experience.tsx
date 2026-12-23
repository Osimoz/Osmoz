import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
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
// Photo d'une famille d'activités, dans l'ordre de t.experience.activities (quand il y en a une).
const FAMILLES: readonly (readonly LieuPhoto[] | undefined)[] = [['xp-pizza']];
const WORKSHOPS: readonly { photos: readonly LieuPhoto[]; url?: string }[] = [
  { photos: ['xp-dolanor-1', 'xp-dolanor-2'], url: DOLANOR },
  { photos: ['xp-flou-5'] },
];

// Le bouton fixe ne recouvre jamais un texte ou un lien de la page.
const GUARD = '.ho.exp :is(h1,h2,h3,h4,p,.pill,.som a,.idx button,.flx,.pts,.its li), .ho-pied :is(a,p)';

/**
 * La phrase qui se compose au défilement, comme les textes en mouvement de
 * l'accueil : les trois lignes partent bien décalées quand la phrase entre par
 * le bas de l'écran et se rejoignent, au rythme du défilement, quand elle
 * arrive au milieu. La page défile normalement : rien n'est figé.
 */
function usePhrase(ref: React.RefObject<HTMLElement>) {
  useEffect(() => {
    const el = ref.current?.querySelector<HTMLElement>('h2');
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
      // 0 : le haut de la phrase touche le bas de l'écran ; 1 : son milieu est au milieu de l'écran.
      const q = Math.max(0, Math.min(1, (H - r.top) / (H / 2 + r.height / 2)));
      lines.forEach((ln) => {
        ln.style.opacity = (0.25 + 0.75 * Math.min(1, q * 1.25)).toFixed(3);
        ln.style.transform = `translate3d(${((1 - q) * Number(ln.dataset.de) * (phone.matches ? 1.4 : 1)).toFixed(3)}vw,0,0)`;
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

/**
 * Section flou. : léger décalage au défilement. On écrit seulement --q (de -1,
 * la section entre par le bas, à 1, elle sort par le haut) ; le CSS fait le reste.
 */
function useDecalage(ref: React.RefObject<HTMLElement>) {
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    const paint = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const H = window.innerHeight;
      if (r.bottom < -H || r.top > 2 * H) return;
      const q = Math.max(-1, Math.min(1, (H / 2 - (r.top + r.height / 2)) / (H / 2 + r.height / 2)));
      const v = q.toFixed(4);
      if (el.style.getPropertyValue('--q') === v) return;
      el.style.setProperty('--q', v);
      // Le mot vient de bouger : le bouton fixe « Réserver » relit ce qui passe sous lui.
      document.dispatchEvent(new Event('transitionend'));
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
  const page = useRef<HTMLDivElement>(null);
  const phrase = useRef<HTMLElement>(null);
  const flou = useRef<HTMLElement>(null);
  // Deux présentations de flou. à comparer : le grand mot (défaut) ou le collage (?f=2).
  const collage = useSearchParams()[0].get('f') === '2';
  const pile = useRef<HTMLDivElement>(null);
  const equipe = useRef<HTMLElement>(null);
  const [format, setFormat] = useState(0);
  usePage(page, lang);
  usePhrase(phrase);
  useDecalage(flou);

  // Le catalogue des team buildings : d'abord les deux ateliers en photos, puis les trois familles.
  const fiches = [
    ...e.workshops.map((w, i) => ({ titre: w.titre, sous: '', intro: w.intro, lien: w.link, alts: w.alts, ...WORKSHOPS[i], items: undefined })),
    ...e.activities.map((a, i) => ({ titre: a.titre, sous: a.soustitre, intro: a.intro, lien: '', alts: [] as readonly string[], photos: FAMILLES[i] ?? ([] as readonly LieuPhoto[]), url: undefined, items: a.items })),
  ];
  // Rangée qu'on fait glisser (doigt, pavé tactile, souris) ; flèches et noms y amènent une fiche.
  const slider = useSlider(pile, fiches.length);
  const fiche = slider.index;
  const show = (i: number) => {
    const row = pile.current;
    if (!row) return;
    row.scrollTo({ left: (row.children[i] as HTMLElement).offsetLeft - (row.children[0] as HTMLElement).offsetLeft, behavior: 'smooth' });
  };

  // Téléphone : une fiche à la fois, et la rangée prend la hauteur de la fiche affichée (pas de vide dessous).
  useEffect(() => {
    const row = pile.current;
    if (!row) return;
    const phone = window.matchMedia('(max-width:760px)');
    const fit = () => {
      row.style.height = phone.matches ? `${(row.children[fiche] as HTMLElement).offsetHeight}px` : '';
    };
    fit();
    row.addEventListener('load', fit, true);
    window.addEventListener('resize', fit);
    return () => {
      row.removeEventListener('load', fit, true);
      window.removeEventListener('resize', fit);
    };
  }, [fiche]);
  // Le bandeau newsletter ne se pose pas sur les team buildings.
  useEffect(() => {
    const sec = equipe.current;
    const root = page.current;
    if (!sec || !root) return;
    const seen = new IntersectionObserver(([x]) => root.classList.toggle('sans-nlp', x.isIntersecting), { rootMargin: '0px 0px -15% 0px' });
    seen.observe(sec);
    return () => seen.disconnect();
  }, []);

  const liste = (items?: readonly { nom: string; duree: string; desc: string }[]) => items && (
    <ul className="its">
      {items.map((x) => <li key={x.nom}><h4>{x.nom}</h4><span className="du">{x.duree}</span><p>{x.desc}</p></li>)}
    </ul>
  );
  const Temps = ({ i }: { i: number }) => <p className="tps">{e.chapters[i]}</p>;
  const Devis = () => <Link className="pill" to={p('/contact')}>{e.flou.quote}<Arrow /></Link>;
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
        {collage ? (
          <section className="xfl f2" id={ANCHORS[0]} ref={flou}>
            <div className="clg">
              <Pic className="c0" name="xp-flou-1" sizes="(max-width:760px) 76vw, 27vw" alt={e.hero.foundersAlt} loading="lazy" />
              <Pic className="c1" name="xp-flou-2" sizes="(max-width:760px) 36vw, 15vw" alt="" loading="lazy" />
              <Pic className="c2" name="xp-flou-4" sizes="(max-width:760px) 32vw, 14vw" alt="" loading="lazy" />
              <Pic className="c3" name="xp-flou-5" sizes="(max-width:760px) 28vw, 11vw" alt="" loading="lazy" />
            </div>
            <div className="tx">
              <Temps i={0} />
              <h2 className="t rv">{e.flou.title}</h2>
              <p className="txt2">{e.flou.text}</p>
              <a className="pill" href={FLOU} target="_blank" rel="noopener noreferrer">{e.flou.link}<Arrow /></a>
            </div>
          </section>
        ) : (
          <section className="xfl f1" id={ANCHORS[0]} ref={flou}>
            <h2 className="t mot">{e.flou.title}</h2>
            <div className="im">
              <Pic name="xp-flou-1" sizes="(max-width:760px) 90vw, 30vw" alt={e.hero.foundersAlt} loading="lazy" />
              {/* le même mot, en blanc, visible seulement là où il passe sur la photo */}
              <span className="t mot" aria-hidden="true">{e.flou.title}</span>
            </div>
            <div className="tx">
              <Temps i={0} />
              <p className="txt2">{e.flou.text}</p>
              <a className="pill" href={FLOU} target="_blank" rel="noopener noreferrer">{e.flou.link}<Arrow /></a>
            </div>
          </section>
        )}

        {/* ── La phrase, composée au défilement ── */}
        <section className="phr dsec" ref={phrase}>
          <h2 className="t">
            <span className="ln" data-de="-26">{e.immersive.titleBefore.trim()}</span>{' '}
            <span className="ln" data-de="24">{e.immersive.titleEm.trim()}</span>{' '}
            <span className="ln" data-de="-18">{e.immersive.titleAfter.trim()}</span>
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
        <section className="xfe">
          <div className="im"><Pic name="xp-fleur" sizes="(max-width:760px) 100vw, 30vw" alt={e.fleur.alt} loading="lazy" /></div>
          <div className="tx">
            <p className="k">{e.fleur.also}</p>
            <h2 className="t">{e.fleur.title}</h2>
            <p>{e.fleur.p1}</p>
            <p>{e.fleur.p2}</p>
            <p>{e.fleur.p3}</p>
          </div>
        </section>

        {/* ── La journée, moment par moment ── */}
        <section className="xmo">
          <div className="xhd">
            <p className="k">{e.momentsSection.kicker}</p>
            <h2 className="t rv">{e.momentsSection.title}</h2>
          </div>
          <ol>
            {e.moments.map((m, i) => (
              <li key={m.temps}>
                <Pic name={MOMENTS[i]} sizes="(max-width:760px) 90vw, 22vw" alt={m.alt} loading="lazy" />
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
        <section className="xac" id={ANCHORS[1]} ref={equipe}>
          <div className="xhd">
            <Temps i={1} />
            <h2 className="t rv">{e.activitiesSection.title}</h2>
            <p className="txt2">{e.activitiesSection.text}</p>
          </div>
          {/* Onglets (ordinateur) ou points (téléphone), et un seul jeu de flèches, toujours au même endroit */}
          <div className="barre">
            <ul className="idx">
              {fiches.map((f, i) => (
                <li key={f.titre}><button type="button" className={fiche === i ? 'on' : ''} aria-pressed={fiche === i} onClick={() => show(i)}>{f.titre}</button></li>
              ))}
            </ul>
            <div className="pts" aria-hidden="true">{fiches.map((f, i) => <i key={f.titre} className={fiche === i ? 'on' : ''} />)}</div>
            <div className="flx">
              <button type="button" className="g" aria-label={e.catalogue.previous} disabled={fiche === 0} onClick={() => show(fiche - 1)}><Arrow /></button>
              <button type="button" aria-label={e.catalogue.next} disabled={fiche === fiches.length - 1} onClick={() => show(fiche + 1)}><Arrow /></button>
            </div>
          </div>
          <div className="pile" ref={pile}>
            {fiches.map((f, i) => (
              <article key={f.titre} className={`fic${fiche === i ? ' on' : ''}${f.items && !f.photos.length ? ' sans' : ''}`} onClick={() => fiche !== i && show(i)}>
                <div className="visu">
                  {f.photos.length ? (
                    <div className={`phs n${f.photos.length}${f.items ? ' pt' : ''}`} style={{ gridTemplateColumns: f.photos.map((n) => `${Math.round((LIEUX[n].w / LIEUX[n].h) * 1000)}fr`).join(' ') }}>
                      {f.photos.map((name, k) => <Pic key={name} name={name} sizes={f.items ? '364px' : '(max-width:760px) 84vw, 30vw'} alt={f.alts[k] ?? f.titre} loading="lazy" />)}
                    </div>
                  ) : liste(f.items)}
                </div>
                <div className="tx">
                  <h3 className="t">{f.titre}</h3>
                  {f.sous && <p className="tgs">{f.sous}</p>}
                  <p className="txt2">{f.intro}</p>
                  {f.url && f.lien && <a className="pill" href={f.url} target="_blank" rel="noopener noreferrer">{f.lien}<Arrow /></a>}
                  {f.photos.length > 0 && liste(f.items)}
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
