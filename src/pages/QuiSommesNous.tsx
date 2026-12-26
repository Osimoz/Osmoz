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
import { creerColonne, type Colonne, type Vue } from './lieux/colonne';
import type { LieuPhoto } from './lieux/photos';
import { Pic } from './lieux/Pic';
import { usePage } from './lieux/usePage';

// La colonne, en alternant des personnes et des lieux (les trois derniers recadrages viennent des photos d'ouverture des fiches).
const PHOTOS: readonly LieuPhoto[] = ['qs-1', 'qs-loft', 'qs-5', 'qs-2', 'qs-place', 'qs-4', 'qs-3', 'qs-duplex', 'qs-6', 'bn-salon-porte'];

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
 * L'ouverture sur ordinateur, d'après l'inspiration d'Emma : une colonne
 * étroite de photos, sur toute la hauteur de l'écran, qui tourne en boucle
 * (toute seule, doucement, et avec le défilement). Tant qu'elle bouge vite, ses
 * bords se cintrent (sablier dans un sens, tonneau dans l'autre) ; à l'arrêt
 * tout est droit. Puis elle ralentit et s'arrête sur la photo d'Edouard, qui
 * s'agrandit.
 *
 * Le dessin est fait en WebGL (lieux/colonne.ts). Sans WebGL, la colonne
 * défile quand même, à plat. Le défilement de la page est seulement lu.
 */
function useColonne(scene: React.RefObject<HTMLElement>, key: string) {
  useEffect(() => {
    const root = scene.current;
    if (!root) return;
    const wide = window.matchMedia('(min-width:761px)');
    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    const stage = root.querySelector<HTMLElement>('.q-d')!;
    const canvas = root.querySelector<HTMLCanvasElement>('.q-gl')!;
    const items = [...root.querySelectorAll<HTMLImageElement>('.q-cy > img:not(.q-bis)')];
    const ed = root.querySelector<HTMLElement>('.q-ed')!;
    const edImg = ed.querySelector<HTMLImageElement>('img')!;
    const cap = ed.querySelector<HTMLElement>('figcaption')!;
    const N = items.length;
    const A = 0.4; // jusque-là la colonne tourne librement
    const S = 0.8; // là elle est arrêtée sur Edouard ; ensuite sa photo s'agrandit
    const GAP = 10; // le fin espace blanc entre deux photos
    const active = () => wide.matches && !still.matches;
    let col: Colonne | null = null;
    let raf = 0;
    let drift = 0;
    let last = 0;
    let prev = NaN;
    let speed = 0;
    let pointer: [number, number] | null = null;
    const dim = items.map(() => 1);
    const clear = () => {
      for (const el of [...items, ed]) el.style.cssText = '';
      cap.style.cssText = '';
      root.classList.remove('q-ok');
    };
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!active()) return;
      // Le canevas n'est créé qu'une fois les photos choisies par le navigateur (même fichier, déjà en cache).
      if (!col && !root.classList.contains('q-plat')) {
        col = creerColonne(canvas, [...items, edImg].map((im) => ({ src: im.currentSrc || im.src })), [0.955, 0.945, 0.93]);
        root.classList.add(col ? 'q-ok' : 'q-plat');
      }
      if (col) root.classList.add('q-ok');
      const dt = Math.min(64, last ? now - last : 16);
      last = now;
      const H = stage.clientHeight;
      const cx = stage.clientWidth / 2;
      const box = root.getBoundingClientRect();
      if (box.bottom < -H || box.top > 2 * H) return;
      const w = ed.offsetWidth;
      const h = w * 1.5;
      const step = h + GAP;
      const T = 2.3 * H; // longueur de défilement de l'ouverture (voir .q-ti en CSS)
      const p = clamp(-box.top / T);
      if (p < A) drift += dt * 0.026; // 26 px par seconde, toute seule
      const c = 1.55;
      const base = drift + c * T * A;
      const land = Math.ceil(base / step) + 1; // la place d'Edouard dans la colonne
      let run = c * T * Math.min(p, A);
      if (p > A) {
        const dist = land * step - base;
        const k = Math.max(1, (c * T * (S - A)) / dist); // même vitesse au départ, puis ralentit
        run = c * T * A + dist * (1 - (1 - clamp((p - A) / (S - A))) ** k);
      }
      const off = drift + run;
      // La courbure suit la vitesse donnée par le défilement (pas l'avance lente toute seule) : nulle à l'arrêt.
      const v = Number.isNaN(prev) ? 0 : (run - prev) / dt;
      prev = run;
      speed += (v - speed) * Math.min(1, dt / 110);
      const bend = -Math.max(-1, Math.min(1, speed / 2.4)) * 0.42;
      const grow = clamp((p - S) / (1 - S));
      const g = grow * grow * (3 - 2 * grow);
      const big = 1 / 0.6; // rapport entre --fw et --iw (quisommesnous.css)

      const vues: Vue[] = [];
      let over = -1;
      const ys = items.map((_, i) => {
        const n = i + N * Math.round((off / step - i) / N);
        const y = H / 2 + n * step - off;
        if (n < land && g < 0.01 && pointer && Math.abs(pointer[0] - cx) <= w / 2 && Math.abs(pointer[1] - y) <= h / 2) over = i;
        return n >= land ? NaN : y;
      });
      items.forEach((el, i) => {
        const y = ys[i];
        // Au survol, la photo se détache : les autres s'estompent, elle grossit un peu.
        dim[i] += ((over < 0 || over === i ? 1 : 0.38) - dim[i]) * Math.min(1, dt / 160);
        const seen = !Number.isNaN(y) && Math.abs(y - H / 2) < H / 2 + h / 2 + 60 && g < 0.999;
        if (col) {
          const z = 1 + (over === i ? 0.035 : 0) * (1 - Math.abs(dim[i] - 1));
          if (seen) vues.push({ i, x: cx, y, w: w * z, h: h * z, alpha: (1 - g) * dim[i] });
        } else if (seen) {
          el.style.visibility = 'visible';
          el.style.opacity = ((1 - g) * dim[i]).toFixed(3);
          el.style.transform = `translate3d(-50%,calc(-50% + ${(y - H / 2).toFixed(1)}px),0)`;
        } else el.style.visibility = 'hidden';
      });
      const ey = H / 2 + land * step - off;
      const es = 1 + g * (big - 1);
      const eSeen = Math.abs(ey - H / 2) < H / 2 + (h * es) / 2 + 60;
      if (col && eSeen) vues.push({ i: N, x: cx, y: ey, w: w * es, h: h * es, alpha: 1 });
      ed.style.visibility = eSeen ? 'visible' : 'hidden';
      ed.style.transform = `translate3d(-50%,calc(-50% + ${(ey - H / 2).toFixed(1)}px),0) scale(${es.toFixed(4)})`;
      cap.style.opacity = g.toFixed(3);
      stage.style.cursor = over >= 0 ? 'pointer' : '';
      if (col) {
        col.taille();
        col.dessiner(vues, bend);
      }
      // Lu par les contrôles automatiques (aucun effet à l'écran).
      root.style.setProperty('--q-bend', bend.toFixed(4));
      root.style.setProperty('--q-off', off.toFixed(1));
      root.style.setProperty('--q-over', String(over));
      root.style.setProperty('--q-vis', String(vues.length));
    };
    const onMode = () => {
      if (!active()) clear();
    };
    const move = (e: PointerEvent) => {
      const r = stage.getBoundingClientRect();
      pointer = e.pointerType === 'mouse' ? [e.clientX - r.left, e.clientY - r.top] : null;
    };
    const leave = () => {
      pointer = null;
    };
    const stop = new AbortController();
    stage.addEventListener('pointermove', move, { passive: true, signal: stop.signal });
    stage.addEventListener('pointerleave', leave, { signal: stop.signal });
    wide.addEventListener('change', onMode, { signal: stop.signal });
    still.addEventListener('change', onMode, { signal: stop.signal });
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      stop.abort();
      col?.detruire();
      root.classList.remove('q-plat');
      stage.style.cursor = '';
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
                <p className="q-li">{t.brand.motto}</p>
              </div>
            </header>
            <div className="q-tx">
              {a.paragraphs.map((x) => <p className="rv" key={x}>{liens(x)}</p>)}
              <p className="q-fin t rv">{a.closing.map((x) => <span key={x}>{x}</span>)}</p>
              <div className="rv"><Link className="pill big" to={p('/spaces')}>{a.cta}<Arrow /></Link></div>
            </div>
          </div>
          <div className="q-d">
            <canvas className="q-gl" aria-hidden="true" />
            <div className="q-cy" role="group" aria-label={a.photosLabel}>
              {PHOTOS.map((name, i) => <Pic key={name} name={name} sizes="(max-width:760px) 62vw, 24vw" alt={a.alts[i]} loading="eager" />)}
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
