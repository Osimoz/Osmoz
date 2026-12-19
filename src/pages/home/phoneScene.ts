// Téléphone : les photos qui glissent, la photo centrale qui s'ouvre, puis
// « Pour quels moments ». Le défilement reste natif : on ne fait que lire sa position.
// Distances en hauteurs d'écran à partir du moment où la scène se fixe en haut de l'écran.
const START = 0.5; // taille de départ, au format de l'écran
const OPEN = -0.24; // la photo commence à grandir
const FULL = 0.2; // plein écran
const FIRST = 0.34; // premier moment
const EACH = 0.8; // défilement par moment
const BAR = 48; // hauteur de l'en-tête (px)

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => {
  const x = clamp(v);
  return x * x * (3 - 2 * x);
};

export function phoneScene(hero: HTMLElement) {
  const one = (s: string) => hero.querySelector<HTMLElement>(s)!;
  const all = (s: string) => [...hero.querySelectorAll<HTMLElement>(s)];
  const track = one('.mmk');
  const win = one('#win');
  const veil = one('#veil');
  const lines = one('#lines');
  const num = one('#num');
  const photos = all('.bgm');
  const moments = all('.mo1');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tiles = all('[data-k]').map((el) => ({ el, speed: still ? 0 : +el.dataset.k!, first: !!el.closest('.mm1'), y: 0, h: 1, shown: 1 }));
  let top = 0;
  let height = 1;
  let active = -1;

  const scale = (y: number) => START + (1 - START) * clamp(((y - top) / height - OPEN) / (FULL - OPEN));
  // Le plein écran couvre-t-il cette position (px depuis le haut de l'écran) ?
  const covers = (y: number, at: number) => {
    const screenTop = Math.max(top - y, Math.min(0, top + track.offsetHeight - height - y));
    const half = (scale(y) * height) / 2;
    const middle = screenTop + height / 2;
    return at > middle - half && at < middle + half && scale(y) > 0.9;
  };

  return {
    covers,
    measure(y: number, h: number) {
      top = y + track.offsetTop;
      height = h;
      for (const tile of tiles) {
        tile.y = y + tile.el.offsetTop + (tile.el.offsetParent as HTMLElement).offsetTop * (tile.first ? 0 : 1);
        tile.h = tile.el.offsetHeight;
      }
    },
    draw(y: number) {
      const d = (y - top) / height;
      // Les photos glissent autour de leur place exacte : en haut de page pour le
      // premier écran, un écran plus bas pour le groupe. Elles s'effacent quand
      // elles sortent en haut, et apparaissent quand elles entrent en bas.
      if (d < 0.3) {
        for (const tile of tiles) {
          const move = -(y - (tile.first ? 0 : height)) * tile.speed;
          const at = tile.y + move - y;
          const out = smooth(((at + tile.h - BAR) / tile.h - 0.3) / 0.45);
          const into = tile.first ? 1 : smooth(((height - at) / tile.h - 0.35) / 0.5);
          tile.el.style.transform = `translate3d(0,${move.toFixed(1)}px,0)`;
          const shown = Math.min(out, into);
          if (shown !== tile.shown) tile.el.style.opacity = `${(tile.shown = shown)}`;
        }
      }
      if (d < -1.2 || d > FIRST + 4 * EACH + 1.2) return;
      // Un seul agrandissement, uniforme : la photo garde ses proportions.
      win.style.transform = `scale(${scale(y)})`;
      win.style.opacity = `${smooth((d + 0.62) / 0.27)}`;
      veil.style.opacity = `${0.66 * smooth((d - FULL + 0.02) / (FIRST - FULL))}`;
      lines.style.opacity = `${smooth((d - FULL) / (FIRST - FULL))}`;
      for (let k = 0; k < 4; k++) {
        const from = FIRST + k * EACH;
        const enter = smooth((d - from) / 0.08 + (k ? 0 : 1));
        const leave = k < 3 ? smooth((d - from - EACH + 0.07) / 0.07) : 0;
        const shown = enter * (1 - leave);
        moments[k].style.opacity = `${shown}`;
        moments[k].style.visibility = shown > 0 ? '' : 'hidden';
        moments[k].style.transform = `translate3d(${(1 - enter) * 28 - leave * 28}px,0,0)`;
        // Fondu : chaque photo vient se poser sur la précédente, puis la remplace.
        const fade = smooth((d - from + (k ? 0.18 : FIRST - FULL)) / 0.36);
        const covered = k < 3 && d > from + EACH + 0.2;
        photos[k].style.opacity = `${covered ? 0 : Math.max(fade, 0.002)}`;
      }
      const i = Math.min(3, Math.max(0, Math.floor((d - FIRST) / EACH)));
      if (i !== active) {
        active = i;
        num.textContent = `0${i + 1}`;
      }
    },
  };
}
