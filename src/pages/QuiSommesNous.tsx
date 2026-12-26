import { Fragment, useEffect, useRef, type ReactNode } from 'react';
import { Link } from 'react-router';
import SEO from '../components/SEO';
import { useLocale } from '../i18n/context';
import { HomeNewsletterPopup } from './home/HomeNewsletter';
import { Arrow, Photo } from './home/Photo';
import './home/home.css';
import './lieux/lieux.css';
import './quisommesnous.css';
import { BookButton } from './lieux/BookButton';
import type { LieuPhoto } from './lieux/photos';
import { Pic } from './lieux/Pic';
import { usePage } from './lieux/usePage';

const PHOTOS: readonly LieuPhoto[] = ['qs-1', 'qs-2', 'qs-3', 'qs-4', 'qs-5', 'qs-6'];

// Les noms des lieux, dans le texte, renvoient vers leurs fiches (le plus long d'abord).
const FICHES: readonly [string, string][] = [
  ['Duplex Haussmannien', '/spaces/duplex-osmoz'],
  ['Bonne Nouvelle', '/spaces/bonne-nouvelle-osmoz'],
  ['La Place', '/spaces/la-place-osmoz'],
  ['Penthouse', '/spaces/penthouse-osmoz'],
  ['Duplex', '/spaces/duplex-osmoz'],
  ['Loft', '/spaces/loft-osmoz'],
];
const NOMS = new RegExp(`((?:Le |The )?(?:${FICHES.map(([n]) => n).join('|')}))`, 'g');

// Le bouton fixe ne recouvre jamais un texte ou un lien de la page.
const GUARD = '.ho.qsn :is(h1,h2,.q-tx p,.q-tx a,figcaption,.pill,.k), .ho-pied :is(a,p)';

const clamp = (x: number) => Math.max(0, Math.min(1, x));

/**
 * L'ouverture sur ordinateur : la colonne de photos tourne en boucle (toute
 * seule, doucement, et avec le défilement), puis ralentit et s'arrête sur la
 * photo d'Edouard, qui s'agrandit. Les photos ne se courbent que pendant le
 * mouvement (plus on défile vite, plus la courbure se voit ; à l'arrêt elles
 * sont à plat). Le défilement de la page est seulement lu, jamais modifié.
 */
function useColonne(scene: React.RefObject<HTMLElement>, key: string) {
  useEffect(() => {
    const root = scene.current;
    if (!root) return;
    const wide = window.matchMedia('(min-width:761px)');
    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    const stage = root.querySelector<HTMLElement>('.q-d')!;
    const items = [...root.querySelectorAll<HTMLElement>('.q-cy > img')];
    const ed = root.querySelector<HTMLElement>('.q-ed')!;
    const cap = ed.querySelector<HTMLElement>('figcaption')!;
    const N = items.length;
    const A = 0.4; // jusque-là la colonne tourne librement
    const S = 0.8; // là elle est arrêtée sur Edouard ; ensuite sa photo s'agrandit
    let raf = 0;
    let drift = 0;
    let last = 0;
    let prev = NaN;
    let curv = 0;
    const clear = () => {
      for (const el of [...items, ed]) el.style.cssText = '';
      cap.style.cssText = '';
    };
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!wide.matches || still.matches) return;
      const dt = Math.min(64, last ? now - last : 16);
      last = now;
      const H = window.innerHeight;
      const box = root.getBoundingClientRect();
      if (box.bottom < -H || box.top > 2 * H) return;
      const w = items[0].offsetWidth;
      const h = w * 1.5;
      const step = h * 1.14;
      const T = 2.3 * H; // longueur de défilement de l'ouverture (voir .q-ti en CSS)
      const p = clamp(-box.top / T);
      if (p < A) drift += dt * 0.028; // 28 px par seconde, toute seule
      const c = 1.55;
      const base = drift + c * T * A;
      const land = Math.ceil(base / step) + 1; // la place d'Edouard dans la colonne
      let off = drift + c * T * Math.min(p, A);
      if (p > A) {
        const dist = land * step - base;
        const k = Math.max(1, (c * T * (S - A)) / dist); // même vitesse au départ, puis ralentit
        off = base + dist * (1 - (1 - clamp((p - A) / (S - A))) ** k);
      }
      const v = Number.isNaN(prev) ? 0 : Math.abs(off - prev) / dt;
      prev = off;
      curv += (clamp(v / 1.5) - curv) * Math.min(1, dt / 140);
      const grow = clamp((p - S) / (1 - S));
      const g = grow * grow * (3 - 2 * grow);
      const place = (el: HTMLElement, y: number, scale: number, opacity: number) => {
        if (Math.abs(y) > H * 0.5 + h * scale * 0.5 + 40 || opacity <= 0.001) {
          el.style.visibility = 'hidden';
          return;
        }
        const d = y / H;
        el.style.visibility = 'visible';
        el.style.opacity = opacity.toFixed(3);
        el.style.transform = `translate3d(-50%,calc(-50% + ${y.toFixed(1)}px),${(-d * d * curv * 190).toFixed(1)}px) rotateX(${(-d * curv * 25).toFixed(2)}deg) scale(${scale.toFixed(4)})`;
      };
      items.forEach((el, i) => {
        const n = i + N * Math.round((off / step - i) / N);
        place(el, n * step - off, 1, n >= land ? 0 : 1 - g);
      });
      const big = 1 / 0.72; // rapport entre --fw et --iw (quisommesnous.css)
      place(ed, land * step - off, 1 + g * (big - 1), 1);
      cap.style.opacity = g.toFixed(3);
    };
    const onMode = () => {
      if (!wide.matches || still.matches) clear();
    };
    wide.addEventListener('change', onMode);
    still.addEventListener('change', onMode);
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      wide.removeEventListener('change', onMode);
      still.removeEventListener('change', onMode);
      clear();
    };
  }, [scene, key]);
}

/**
 * Téléphone : la bande de photos avance toute seule, lentement. C'est une
 * rangée qu'on fait aussi glisser au doigt ; on la laisse tranquille pendant
 * qu'on la touche et un instant après.
 */
function useBande(scene: React.RefObject<HTMLElement>, key: string) {
  useEffect(() => {
    const row = scene.current?.querySelector<HTMLElement>('.q-cy');
    if (!row) return;
    const phone = window.matchMedia('(max-width:760px)');
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    let last = 0;
    let x = 0;
    let wait = 0;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(64, last ? now - last : 16);
      last = now;
      if (!phone.matches || now < wait) {
        x = row.scrollLeft;
        return;
      }
      const box = row.getBoundingClientRect();
      if (box.bottom < 0 || box.top > window.innerHeight) return;
      const half = (row.children[PHOTOS.length] as HTMLElement).offsetLeft - (row.children[0] as HTMLElement).offsetLeft;
      x += dt * 0.03;
      if (x >= half) x -= half;
      row.scrollLeft = x;
    };
    const hold = () => {
      wait = performance.now() + 2600;
    };
    const stop = new AbortController();
    for (const ev of ['touchstart', 'touchmove', 'touchend', 'pointerdown', 'wheel'] as const) row.addEventListener(ev, hold, { passive: true, signal: stop.signal });
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      stop.abort();
    };
  }, [scene, key]);
}

export default function QuiSommesNous() {
  const { lang, t, p } = useLocale();
  const a = t.about;
  const h = t.home;
  const page = useRef<HTMLDivElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  usePage(page, lang);
  useColonne(scene, lang);
  useBande(scene, lang);

  const liens = (text: string): ReactNode =>
    text.split(NOMS).map((part, i) => {
      const fiche = i % 2 ? FICHES.find(([n]) => part.endsWith(n)) : undefined;
      return fiche ? <Link key={i} className="ul" to={p(fiche[1])}>{part}</Link> : <Fragment key={i}>{part}</Fragment>;
    });

  return (
    <>
      <SEO route="about" />
      <div className="ho qsn" ref={page}>
        <div className="q-w" ref={scene}>
          <div className="q-g">
            <header className="q-ti">
              <div className="q-st">
                <p className="k">{a.kicker}</p>
                <h1 className="t">{a.title}</h1>
              </div>
            </header>
            <div className="q-tx">
              {a.paragraphs.map((x) => <p className="rv" key={x}>{liens(x)}</p>)}
              <p className="q-fin t rv">{a.closing.map((x) => <span key={x}>{x}</span>)}</p>
              <div className="rv"><Link className="pill big" to={p('/spaces')}>{a.cta}<Arrow /></Link></div>
            </div>
          </div>
          <div className="q-d">
            <div className="q-cy" role="group" aria-label={a.photosLabel}>
              {PHOTOS.map((name, i) => <Pic key={name} name={name} sizes="(max-width:760px) 62vw, 26vw" alt={a.alts[i]} loading="eager" />)}
              {/* la même suite une seconde fois : sur téléphone la bande tourne en boucle */}
              {PHOTOS.map((name) => <Pic key={name} className="q-bis" name={name} sizes="62vw" alt="" aria-hidden="true" loading="lazy" />)}
            </div>
            <figure className="q-ed">
              <Pic name="qs-edouard" sizes="(max-width:760px) 90vw, 40vw" alt={a.edouardAlt} loading="eager" />
              <figcaption>{a.caption}</figcaption>
            </figure>
          </div>
        </div>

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
