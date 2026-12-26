import { useEffect, useRef, useState } from 'react';
import { useLocale } from '../../i18n/context';
import { Arrow } from '../home/Photo';
import { creerColonne, type Colonne, type Vue } from '../lieux/colonne';
import { LIEUX } from '../lieux/photos';
import { Pic } from '../lieux/Pic';
import { media, type Tuile, type VarianteProps } from './projets';

const mg = (n: number): Tuile => ({ p: 'margiela', k: n - 1 });
const mc = (n: number): Tuile => ({ p: 'mcm', k: n - 1 });
const hu = (n: number): Tuile => ({ p: 'hube', k: n - 1 });

/**
 * L'ordre de la colonne : les projets alternent pour que le nom change au fil du défilement.
 * Photos finales Margiela, MCM (photos puis film), Hube, « Paul » (cuisine et boucle), coulisses Margiela, suite MCM.
 */
const SUITE: readonly Tuile[] = [
  mg(1), mg(2), mg(3), mg(4), mg(5),
  mc(1), mc(2), mc(3), mc(10), mc(4), mc(5),
  hu(1), hu(2), hu(3),
  { p: 'paul', k: 0 }, { p: 'paul', k: 1 },
  mg(6), mg(7), mg(8), mg(9), mg(10),
  mc(6), mc(7), mc(8), mc(9), mc(11),
  mg(11), mg(12), mg(13), mg(14),
];
const MEDIAS = SUITE.map(media);
const GAP = 10; // le fin espace blanc entre deux images
const C = 1.8; // la colonne avance 1,8 fois plus vite que la page

/** Le fichier à charger pour une largeur d'affichage donnée (jamais plus grand que nécessaire). */
const fichier = (k: number, px: number) => {
  const m = MEDIAS[k];
  const ws = LIEUX[m.name].widths as readonly number[];
  return `/images/lieux/${m.name}-${ws.find((x) => x >= px) ?? ws[ws.length - 1]}.webp`;
};

/**
 * Variante B (/realisations?v=b) : la colonne d'images de « Qui sommes-nous ? ».
 * Le titre reste à gauche ; à côté, le nom du projet change avec l'image qui passe au milieu de l'écran.
 * La colonne a une largeur fixe : une image horizontale y est simplement moins haute qu'une verticale,
 * rien n'est recadré. Les bords se cintrent avec la vitesse (WebGL, lieux/colonne.ts), droits à l'arrêt.
 * Téléphone, animations désactivées ou WebGL absent : les mêmes images, l'une sous l'autre.
 */
export function VarianteB({ ouvrir }: VarianteProps) {
  const { t } = useLocale();
  const r = t.realisations;
  const root = useRef<HTMLElement>(null);
  const [cur, setCur] = useState(0);
  const ouvre = useRef(ouvrir);
  ouvre.current = ouvrir;

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const wide = window.matchMedia('(min-width:761px)');
    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    const stage = el.querySelector<HTMLElement>('.rzb-d')!;
    const canvas = el.querySelector<HTMLCanvasElement>('.rzb-gl')!;
    const gab = el.querySelector<HTMLElement>('.rzb-w')!; // donne la largeur de la colonne (CSS)
    const vid = el.querySelector<HTMLVideoElement>('video');
    const iv = MEDIAS.findIndex((m) => m.video);
    const N = MEDIAS.length;
    const active = () => wide.matches && !still.matches;
    let col: Colonne | null = null;
    let rate = false;
    let raf = 0;
    let last = 0;
    let drift = 0;
    let prev = NaN;
    let speed = 0;
    let shown = -1;
    let over = -1;
    let pointer: [number, number] | null = null;
    const dim = MEDIAS.map(() => 1);
    let w = 0;
    let L = 0;
    let hs: number[] = [];
    let pos: number[] = [];
    const mesure = () => {
      w = gab.offsetWidth;
      hs = MEDIAS.map((m) => (w * m.h) / m.w);
      pos = [];
      L = 0;
      for (const h of hs) {
        pos.push(L);
        L += h + GAP;
      }
      // Un tour complet de colonne pendant que la scène reste à l'écran.
      el.style.height = `${Math.round(L / C + stage.clientHeight)}px`;
    };
    const eteint = () => {
      el.classList.remove('rzb-ok');
      el.style.height = '';
      w = 0;
      vid?.pause();
    };
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!active() || rate) return;
      if (gab.offsetWidth !== w) mesure();
      if (!col) {
        const px = w * Math.min(window.devicePixelRatio || 1, 2);
        col = creerColonne(canvas, MEDIAS.map((_, k) => ({ src: fichier(k, px) })), [0.955, 0.945, 0.93]);
        if (!col) {
          rate = true;
          eteint();
          return;
        }
      }
      el.classList.add('rzb-ok');
      const dt = Math.min(64, last ? now - last : 16);
      last = now;
      const H = stage.clientHeight;
      const box = el.getBoundingClientRect();
      if (box.bottom < -H || box.top > 2 * H) {
        vid?.pause();
        return;
      }
      const cx = stage.clientWidth / 2;
      const p = Math.max(0, Math.min(1, -box.top / Math.max(1, box.height - H)));
      const run = p * L;
      drift += dt * 0.022; // avance lente, toute seule
      const off = H / 2 + drift + run;
      // La courbure suit la vitesse donnée par le défilement : nulle à l'arrêt.
      const v = Number.isNaN(prev) ? 0 : (run - prev) / dt;
      prev = run;
      speed += (v - speed) * Math.min(1, dt / 110);
      const bend = -Math.max(-1, Math.min(1, speed / 2.4)) * 0.42;

      const vues: Vue[] = [];
      let mid = -1;
      let best = Infinity;
      over = -1;
      const ys = hs.map((h, i) => {
        let d = (pos[i] + h / 2 - off) % L;
        if (d < -L / 2) d += L;
        if (d >= L / 2) d -= L;
        const y = H / 2 + d;
        const e = Math.abs(d) - h / 2;
        if (e < best) {
          best = e;
          mid = i;
        }
        if (pointer && Math.abs(pointer[0] - cx) <= w / 2 && Math.abs(pointer[1] - y) <= h / 2) over = i;
        return y;
      });
      let film = false;
      for (let i = 0; i < N; i++) {
        // Au survol, l'image se détache : les autres s'estompent, elle grossit un peu.
        dim[i] += ((over < 0 || over === i ? 1 : 0.34) - dim[i]) * Math.min(1, dt / 160);
        if (Math.abs(ys[i] - H / 2) > H / 2 + hs[i] / 2 + 60) continue;
        const z = over === i ? 1 + 0.03 * dim[i] : 1;
        vues.push({ i, x: cx, y: ys[i], w: w * z, h: hs[i] * z, alpha: dim[i] });
        if (i === iv) film = true;
      }
      if (vid) {
        // La boucle ne joue (et ne se charge) que lorsqu'elle est à l'écran.
        if (film) {
          if (vid.paused) vid.play().catch(() => {});
          col.video(iv, vid);
        } else if (!vid.paused) vid.pause();
      }
      col.taille();
      col.dessiner(vues, bend);
      stage.style.cursor = over >= 0 ? 'pointer' : '';
      if (mid !== shown) {
        shown = mid;
        setCur(mid);
      }
      // Lu par les contrôles automatiques (aucun effet à l'écran).
      el.style.setProperty('--b-bend', bend.toFixed(4));
      el.style.setProperty('--b-off', off.toFixed(1));
      el.style.setProperty('--b-over', String(over));
      el.style.setProperty('--b-vis', String(vues.length));
    };
    const stop = new AbortController();
    const o = { signal: stop.signal };
    stage.addEventListener('pointermove', (e) => {
      const b = stage.getBoundingClientRect();
      pointer = e.pointerType === 'mouse' ? [e.clientX - b.left, e.clientY - b.top] : null;
    }, { passive: true, ...o });
    stage.addEventListener('pointerleave', () => { pointer = null; }, o);
    stage.addEventListener('click', () => { if (over >= 0) ouvre.current(SUITE[over]); }, o);
    const mode = () => { if (!active()) eteint(); };
    wide.addEventListener('change', mode, o);
    still.addEventListener('change', mode, o);
    window.addEventListener('resize', () => { w = 0; }, o);
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      stop.abort();
      col?.detruire();
      eteint();
      stage.style.cursor = '';
    };
  }, []);

  const tu = SUITE[cur];
  const x = r.projects[tu.p];
  const m = MEDIAS[cur];
  const nom = (k: number) => {
    const y = r.projects[SUITE[k].p];
    return [y.name, y.where].filter(Boolean).join(' · ');
  };

  return (
    <section className="rzc" ref={root}>
      <div className="rzb-s">
        <div className="rzb-g">
          <p className="k">{r.kicker}</p>
          <h1 className="t">{t.nav.realisations}</h1>
          {/* Le projet de l'image qui passe au milieu de l'écran. */}
          <div className="rzb-p" key={tu.p} aria-live="polite">
            {x.name && <p className="rzb-n t">{x.name}</p>}
            <p className="rzb-l">{x.where}</p>
            {x.credit && <p className="rzb-c">{x.credit}</p>}
            <button type="button" className="pill" onClick={() => ouvrir(tu)}>{m.film ? r.film : r.see}<Arrow /></button>
          </div>
        </div>
        <div className="rzb-d">
          <canvas className="rzb-gl" aria-hidden="true" />
          <div className="rzb-w" aria-hidden="true" />
        </div>
      </div>
      {/* Les mêmes images l'une sous l'autre : téléphone, animations désactivées, WebGL absent. */}
      <ul className="rzb-f">
        {SUITE.map((s, k) => {
          const y = MEDIAS[k];
          const tete = k === 0 || SUITE[k - 1].p !== s.p;
          const z = r.projects[s.p];
          return (
            <li key={k} style={{ maxWidth: y.w }}>
              {tete && <p className="rzb-e">{z.name && <b className="t">{z.name}</b>}<span>{z.where}</span></p>}
              <button type="button" onClick={() => ouvrir(s)} aria-label={`${nom(k)}, ${y.film ? r.film : `${r.image} ${k + 1}`}`}>
                <Pic name={y.name} sizes="(max-width:760px) 92vw, 46vw" alt="" loading="lazy" />
              </button>
            </li>
          );
        })}
      </ul>
      <video src={MEDIAS.find((y) => y.video)?.video} muted loop playsInline preload="none" hidden />
    </section>
  );
}
