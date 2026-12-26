import { Fragment, useEffect, useRef, useSyncExternalStore, type ReactNode } from 'react';
import { Link } from 'react-router';
import SEO from '../../components/SEO';
import { useLocale } from '../../i18n/context';
import { HomeNewsletterPopup } from '../home/HomeNewsletter';
import { Arrow, Photo } from '../home/Photo';
import '../home/home.css';
import '../lieux/lieux.css';
import './histoire.css';
import { BookButton } from '../lieux/BookButton';
import { LIEUX, type LieuPhoto } from '../lieux/photos';
import { usePage } from '../lieux/usePage';
import { FICHES, NOMS } from '../QuiSommesNous';

/**
 * « Qui sommes-nous ? », version « histoire » (/qui-sommes-nous?v=2).
 * Même mécanique que « Pour quels moments » sur l'accueil : une scène qui reste à l'écran, et, à chaque
 * étape du défilement, une photo de fond qui se fond dans la suivante pendant qu'un paragraphe remplace
 * le précédent. Le défilement est natif : sa position est seulement lue.
 *
 * Neuf étapes : l'ouverture (le titre), les sept paragraphes, la fin (les deux dernières phrases).
 * Uniquement des photos en fond plein écran, avec le voile et le texte par-dessus (choix d'Emma, 2026-12-26) :
 * Edouard d'abord (ouverture et § 1), puis ses six photos dans son ordre (§ 2 à § 7) ; la fin reste sur la dernière.
 * Edouard est à droite de sa photo : le texte de ces deux étapes est plus étroit pour ne jamais toucher son visage.
 */
type Fond = 'e' | 1 | 2 | 3 | 4 | 5 | 6;
/** Les fonds, empilés dans cet ordre, et l'étape où chacun arrive. */
const COUCHES: readonly (readonly [Fond, number])[] = [['e', 0], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7]];
const FONDS: readonly Fond[] = ['e', 'e', 1, 2, 3, 4, 5, 6, 6];
/** Cadrage du fond sur ordinateur (les recadrages gardent les visages ; on cale le haut quand ils en sont proches). */
const CADRE: Record<Fond, string> = { e: '50% 30%', 1: '50% 0%', 2: '50% 30%', 3: '50% 0%', 4: '50% 50%', 5: '50% 50%', 6: '50% 60%' };
/** Cadrage du fond sur téléphone (photos verticales d'origine). */
const CADRE_TEL: Record<Fond, string> = { e: '44% 50%', 1: '50% 50%', 2: '78% 50%', 3: '62% 50%', 4: '50% 50%', 5: '50% 50%', 6: '55% 50%' };
const N = FONDS.length;
const TR = 0.55; // part d'une étape pendant laquelle le fondu se fait (comme sur l'accueil)
const TENUE = 0.5; // la dernière étape reste en place encore une demi-étape avant que la page reparte

const GUARD = '.ho.qh :is(.qh-on :is(h1,p,a,.k),.qh-b :is(h1,p,a,.k),figcaption,.fn h2,.fn .k,.fn .pill), .ho-pied :is(a,p)';

const clamp = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => {
  const t = clamp(x);
  return t * t * (3 - 2 * t);
};
const srcset = (name: LieuPhoto) => LIEUX[name].widths.map((w) => `/images/lieux/${name}-${w}.webp ${w}w`).join(', ');

const useMedia = (query: string) => useSyncExternalStore(
  (cb) => {
    const q = window.matchMedia(query);
    q.addEventListener('change', cb);
    return () => q.removeEventListener('change', cb);
  },
  () => window.matchMedia(query).matches,
  () => false,
);

/** Le fond : la photo en large sur ordinateur, la photo verticale d'origine sur téléphone. Tous sont chargés dès l'arrivée. */
function Fond({ f, first }: { f: Fond; first: boolean }) {
  const large = `qh-${f}` as LieuPhoto;
  const haut = (f === 'e' ? 'qs-edouard' : `qs-${f}`) as LieuPhoto;
  return (
    <picture style={{ '--qh-o': CADRE[f], '--qh-ot': CADRE_TEL[f] } as React.CSSProperties}>
      <source media="(max-width:760px)" srcSet={srcset(haut)} sizes="100vw" />
      <img srcSet={srcset(large)} src={`/images/lieux/${large}-1280.webp`} sizes="100vw" alt="" decoding="async" loading="eager" fetchPriority={first ? 'high' : 'low'} />
    </picture>
  );
}

export function Histoire() {
  const { lang, t, p } = useLocale();
  const a = t.about;
  const h = t.home;
  const page = useRef<HTMLDivElement>(null);
  const scene = useRef<HTMLElement>(null);
  const still = useMedia('(prefers-reduced-motion: reduce)');
  usePage(page, lang + (still ? 's' : ''));

  useEffect(() => {
    const root = scene.current;
    if (!root || still) return;
    const stage = root.querySelector<HTMLElement>('.qh-s')!;
    const fonds = [...root.querySelectorAll<HTMLElement>('.qh-f > *')];
    const textes = [...root.querySelectorAll<HTMLElement>('.qh-t')];
    // Fluidité : chaque photo est décodée dès son chargement, bien avant son fondu (pas de saccade ni d'écran vide
    // au changement) ; le défilement est seulement lu ; on n'écrit un style que lorsqu'il change vraiment ; seules
    // l'opacité et une petite translation du texte bougent (tout se passe sur la carte graphique, sans recalcul de page).
    for (const im of root.querySelectorAll<HTMLImageElement>('.qh-f img')) {
      const pret = () => { im.decode?.().catch(() => {}); };
      if (im.complete) pret();
      else im.addEventListener('load', pret, { once: true });
    }
    const vu: Record<string, string> = {};
    const pose = (el: HTMLElement, cle: string, prop: 'opacity' | 'transform' | 'visibility', v: string) => {
      if (vu[cle] === v) return;
      vu[cle] = v;
      el.style[prop] = v;
    };
    let raf = 0;
    let H = 0;
    let haut = 0;
    let top = 0;
    const mesure = () => {
      H = stage.offsetHeight;
      haut = root.offsetHeight;
      top = root.getBoundingClientRect().top + window.scrollY;
    };
    const paint = () => {
      raf = 0;
      const y = window.scrollY - top;
      if (y < -2 * H || y > haut + H) return;
      // Une étape = la même longueur de défilement pour chacune (réglée par la hauteur de la section, en CSS).
      const pas = (haut - H) / (N - 1 + TENUE);
      const pos = y / pas;
      // Poids de l'étape k : 0 avant, 1 une fois en place ; le passage est centré sur le changement d'étape.
      const trv = (k: number) => (k < 1 ? 1 : k >= N ? 0 : smooth((pos - k) / TR + 0.5));
      // Les fonds sont empilés : chacun apparaît par-dessus le précédent, et se retire une fois recouvert.
      COUCHES.forEach(([, debut], j) => {
        const suivant = j + 1 < COUCHES.length ? trv(COUCHES[j + 1][1]) : 0;
        const o = smooth((suivant - 0.2) / 0.7) >= 0.999 ? 0 : smooth((trv(debut) - 0.2) / 0.7);
        pose(fonds[j], `fo${j}`, 'opacity', o.toFixed(3));
        pose(fonds[j], `fv${j}`, 'visibility', o > 0 ? 'visible' : 'hidden');
      });
      for (let k = 0; k < N; k++) {
        const c = trv(k);
        const n = trv(k + 1);
        // Le texte s'allume une fois sa photo arrivée, s'éteint dès que la suivante s'annonce.
        const q = clamp((c - 0.6) / 0.35) * (1 - clamp((n - 0.08) / 0.32));
        pose(textes[k], `to${k}`, 'opacity', q.toFixed(3));
        pose(textes[k], `tt${k}`, 'transform', `translate3d(0,${((1 - clamp((c - 0.6) / 0.35)) * 22 - clamp((n - 0.08) / 0.32) * 14).toFixed(1)}px,0)`);
        const on = q > 0.02 ? '1' : '';
        if (vu[`tc${k}`] !== on) {
          vu[`tc${k}`] = on;
          textes[k].classList.toggle('qh-on', !!on);
        }
      }
      root.dataset.pos = pos.toFixed(2); // lu par les contrôles automatiques
    };
    const ask = () => {
      raf ||= requestAnimationFrame(paint);
    };
    const taille = () => {
      mesure();
      ask();
    };
    mesure();
    paint();
    window.addEventListener('scroll', ask, { passive: true });
    window.addEventListener('resize', taille);
    window.addEventListener('load', taille);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', ask);
      window.removeEventListener('resize', taille);
      window.removeEventListener('load', taille);
    };
  }, [still, lang]);

  const liens = (text: string): ReactNode =>
    text.split(NOMS).map((part, i) => {
      const fiche = i % 2 ? FICHES.find(([n]) => part.endsWith(n)) : undefined;
      return fiche ? <Link key={i} className="qh-l" to={p(fiche[1])}>{part}</Link> : <Fragment key={i}>{part}</Fragment>;
    });

  // Le contenu de chaque étape, dans l'ordre.
  const etapes: ReactNode[] = [
    <>
      <p className="k">{a.kicker}</p>
      <h1 className="t">{a.title}</h1>
    </>,
    ...a.paragraphs.map((x) => <p className="qh-x" key={x}>{liens(x)}</p>),
    <>
      <p className="qh-g t">{a.closing.map((x) => <span key={x}>{x}</span>)}</p>
      <Link className="pill w big qh-c" to={p('/spaces')}>{a.cta}<Arrow /></Link>
    </>,
  ];
  const sorte = (k: number) => `${k === 0 ? ' qh-0' : k === N - 1 ? ' qh-z' : ''}${FONDS[k] === 'e' ? ' qh-ed' : ''}`;
  return (
    <>
      <SEO route="about" />
      <div className="ho qh" ref={page}>
        {still ? (
          /* Animations désactivées : les étapes l'une sous l'autre, chacune sur sa photo. */
          <section className="qh-fixe dsec" ref={scene}>
            {etapes.map((x, k) => (
              <div className={`qh-b${sorte(k)}`} key={k}>
                <div className="qh-f"><Fond f={FONDS[k]} first={k === 0} /></div>
                <div className="qh-v" />
                <div className="qh-t">{x}</div>
              </div>
            ))}
          </section>
        ) : (
          <section className="qh-w dsec" ref={scene}>
            <div className="qh-s">
              <div className="qh-f">{COUCHES.map(([f], j) => <Fond f={f} first={j === 0} key={f} />)}</div>
              <div className="qh-v" />
              {etapes.map((x, k) => <div className={`qh-t${sorte(k)}`} key={k}>{x}</div>)}
            </div>
          </section>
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
      </div>
    </>
  );
}
