// Téléphone : la photo centrale qui s'ouvre, puis « Pour quels moments ».
// Tout le reste de la mosaïque défile nativement. Distances en hauteurs d'écran
// à partir du moment où la scène se fixe en haut de l'écran.
const START = 0.56; // taille de départ, au format de l'écran
const GROW = 0.75; // défilement pour atteindre le plein écran
const FIRST = 0.95; // début du premier moment
const EACH = 0.85; // défilement par moment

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
  let top = 0;
  let height = 1;
  let active = -1;

  const scale = (y: number) => START + (1 - START) * clamp((y - top) / height / GROW);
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
    },
    draw(y: number) {
      const d = (y - top) / height;
      if (d < -1.2 || d > FIRST + 4 * EACH + 1.2) return;
      // Un seul agrandissement, uniforme : la photo garde ses proportions.
      win.style.transform = `scale(${scale(y)})`;
      veil.style.opacity = `${0.66 * smooth((d - GROW * 0.6) / (FIRST - GROW * 0.6))}`;
      lines.style.opacity = `${smooth((d - GROW) / (FIRST - GROW))}`;
      for (let k = 0; k < 4; k++) {
        const from = FIRST + k * EACH;
        const enter = smooth((d - from) / 0.16 + (k ? 0 : 1));
        const leave = k < 3 ? smooth((d - from - EACH + 0.16) / 0.14) : 0;
        const shown = enter * (1 - leave);
        moments[k].style.opacity = `${shown}`;
        moments[k].style.visibility = shown > 0 ? '' : 'hidden';
        moments[k].style.transform = `translate3d(${(1 - enter) * 28 - leave * 28}px,0,0)`;
        // Fondu : chaque photo vient se poser sur la précédente, puis la remplace.
        const fade = smooth((d - from + 0.18) / 0.36);
        const covered = k < 3 && d > from + EACH + 0.2;
        photos[k].style.opacity = `${covered ? 0 : Math.max(fade, 0.002)}`;
      }
      const i = Math.min(3, Math.max(0, Math.floor((d - FIRST) / EACH + 0.08)));
      if (i !== active) {
        active = i;
        num.textContent = `0${i + 1}`;
      }
    },
  };
}
