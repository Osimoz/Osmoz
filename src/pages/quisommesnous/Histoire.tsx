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
 * Fond de chaque étape : une des six photos d'Emma (1 à 6, son ordre), ou « E » pour Edouard.
 *   ouverture : 1 (canapé) · § 1 : 2 (l'équipe à table) · § 2 : 3 (devant l'ordinateur) · § 3 et 4 : Edouard
 *   § 5 : 6 (Penthouse) · § 6 : 5 (Bonne Nouvelle) · § 7 : 4 (table dressée) · fin : 1
 * Edouard : sur ordinateur, son portrait entier sur le côté, sans voile, sur fond bleu nuit ; sur téléphone,
 * sa photo en fond plein écran, le texte posé en bas pour laisser voir son visage.
 */
const FONDS = [1, 2, 3, 'E', 'E', 6, 5, 4, 1] as const;
/** Cadrage du fond sur ordinateur (les recadrages gardent les visages ; on cale le haut quand ils en sont proches). */
const CADRE: Record<number, string> = { 1: '50% 0%', 2: '50% 30%', 3: '50% 0%', 4: '50% 50%', 5: '50% 50%', 6: '50% 60%' };
/** Cadrage du fond sur téléphone (photos verticales d'origine). */
const CADRE_TEL: Record<number, string> = { 1: '50% 50%', 2: '78% 50%', 3: '62% 50%', 4: '50% 50%', 5: '50% 50%', 6: '55% 50%' };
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

/** Tous les fonds sont chargés dès l'arrivée (le premier d'abord) : aucun ne manque au moment de son fondu. */
/** Le fond d'une étape : la photo en large sur ordinateur, la photo verticale d'origine sur téléphone. */
function Fond({ f, first }: { f: (typeof FONDS)[number]; first: boolean }) {
  if (f === 'E') {
    // Ordinateur : fond bleu nuit uni (le portrait est à côté). Téléphone : sa photo en fond.
    return (
      <picture className="qh-e">
        <source media="(max-width:760px)" srcSet={srcset('qs-edouard')} sizes="100vw" />
        <img src="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==" alt="" decoding="async" fetchPriority="low" />
      </picture>
    );
  }
  const large = `qh-${f}` as LieuPhoto;
  const haut = `qs-${f}` as LieuPhoto;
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
    const portrait = root.querySelector<HTMLElement>('.qh-p')!;
    const num = root.querySelector<HTMLElement>('.qh-n')!;
    let raf = 0;
    let vu = -1;
    const paint = () => {
      raf = 0;
      const H = stage.offsetHeight;
      const box = root.getBoundingClientRect();
      if (box.bottom < -H || box.top > 2 * H) return;
      // Une étape = la même longueur de défilement pour chacune (réglée par la hauteur de la section, en CSS).
      const pas = (box.height - H) / (N - 1 + TENUE);
      const pos = -box.top / pas;
      // Poids de l'étape k : 0 avant, 1 une fois en place ; le passage est centré sur le changement d'étape.
      const trv = (k: number) => (k < 1 ? 1 : k >= N ? 0 : smooth((pos - k) / TR + 0.5));
      let actif = 0;
      for (let k = 0; k < N; k++) {
        const c = trv(k);
        const n = trv(k + 1);
        // Les fonds sont empilés : chacun apparaît par-dessus le précédent, et se retire une fois recouvert.
        const o = n >= 0.999 ? 0 : smooth((c - 0.2) / 0.7);
        fonds[k].style.opacity = o.toFixed(3);
        fonds[k].style.visibility = o > 0 ? 'visible' : 'hidden';
        // La photo avance très lentement pendant qu'elle est à l'écran.
        fonds[k].style.transform = o > 0 ? `scale(${(1.07 - 0.07 * clamp((pos - k + 1) / 2)).toFixed(4)})` : '';
        // Le texte s'allume une fois sa photo arrivée, s'éteint dès que la suivante s'annonce.
        const q = clamp((c - 0.6) / 0.35) * (1 - clamp((n - 0.08) / 0.32));
        textes[k].style.opacity = q.toFixed(3);
        textes[k].style.transform = `translate3d(0,${((1 - clamp((c - 0.6) / 0.35)) * 22 - clamp((n - 0.08) / 0.32) * 14).toFixed(1)}px,0)`;
        textes[k].classList.toggle('qh-on', q > 0.02);
        if (q > 0.5) actif = k;
      }
      // Le portrait d'Edouard (ordinateur) reste pendant les deux paragraphes qui parlent de lui (étapes 3 et 4).
      const e = smooth((trv(3) - 0.2) / 0.7) * (1 - smooth((trv(5) - 0.08) / 0.5));
      portrait.style.opacity = e.toFixed(3);
      portrait.style.visibility = e > 0 ? 'visible' : 'hidden';
      portrait.style.transform = `translate3d(0,calc(-50% + ${((1 - smooth((trv(3) - 0.2) / 0.7)) * 26).toFixed(1)}px),0)`;
      if (actif !== vu) {
        vu = actif;
        num.textContent = `${String(actif + 1).padStart(2, '0')} / ${String(N).padStart(2, '0')}`;
      }
      root.style.setProperty('--qh-pos', pos.toFixed(3)); // lu par les contrôles automatiques
    };
    const ask = () => {
      raf ||= requestAnimationFrame(paint);
    };
    paint();
    window.addEventListener('scroll', ask, { passive: true });
    window.addEventListener('resize', ask);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', ask);
      window.removeEventListener('resize', ask);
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
  const sorte = (k: number) => `${k === 0 ? ' qh-0' : k === N - 1 ? ' qh-z' : ''}${FONDS[k] === 'E' ? ' qh-ed' : ''}`;
  const portrait = (
    <>
      <img srcSet={srcset('qs-edouard')} src="/images/lieux/qs-edouard-800.webp" sizes="(max-width:760px) 1px, 40vw" width={LIEUX['qs-edouard'].w} height={LIEUX['qs-edouard'].h} alt={a.edouardAlt} decoding="async" loading="lazy" />
      <figcaption>{a.caption}</figcaption>
    </>
  );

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
                {FONDS[k] === 'E' && <figure className="qh-p">{portrait}</figure>}
                <div className="qh-t">{x}</div>
              </div>
            ))}
          </section>
        ) : (
          <section className="qh-w dsec" ref={scene}>
            <div className="qh-s">
              <div className="qh-f">{FONDS.map((f, k) => <Fond f={f} first={k === 0} key={k} />)}</div>
              <div className="qh-v" />
              <figure className="qh-p">{portrait}</figure>
              {etapes.map((x, k) => <div className={`qh-t${sorte(k)}`} key={k}>{x}</div>)}
              <p className="qh-n" aria-hidden="true">01 / 09</p>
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
