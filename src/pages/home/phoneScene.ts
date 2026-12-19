// Téléphone : les photos qui glissent et s'écartent, la photo centrale qui s'ouvre, puis
// « Pour quels moments ». Le défilement reste natif : on ne fait que lire sa position.
// Distances en hauteurs d'écran à partir du moment où la scène se fixe en haut de l'écran.
const OPEN = 0.1; // la photo commence à grandir
const FULL = 0.6; // plein écran
const FIRST = 0.74; // premier moment en place
const EACH = 0.4; // défilement par moment
const TURN = 0.16; // part du défilement où un titre chasse l'autre
const END = 2.3; // la scène se libère (voir .mmk)
const PHOTO = 2 / 3; // proportions de la photo centrale

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (v: number) => {
  const x = clamp(v);
  return x * x * (3 - 2 * x);
};

export function phoneScene(hero: HTMLElement) {
  const one = (s: string) => hero.querySelector<HTMLElement>(s)!;
  const all = (s: string) => [...hero.querySelectorAll<HTMLElement>(s)];
  const track = one('.mmk');
  const win = one('#win');
  const centre = one('.bg0');
  const veil = one('#veil');
  const lines = one('#lines');
  const rule = one('.rule');
  const num = one('#num');
  const photos = all('.bgm');
  const titles = all('.mo1 h3');
  const texts = all('.mo1 p');
  const slot = one('.slot');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tiles = all('[data-k]').map((el) => ({
    el, speed: still ? 0 : +el.dataset.k!, x: 0, y: 0, w: 0, h: 1, dx: 0, dy: 0,
  }));
  let top = 0;
  let width = 1;
  let height = 1;
  let small = 1; // taille de la photo centrale dans le collage (.slot)
  let low = 1;
  let slotY = 0;
  let track1 = 0;
  let active = -1;

  // La fenêtre de la photo centrale : du petit cadre de la mosaïque au plein écran.
  const frame = (d: number) => {
    const g = clamp((d - OPEN) / (FULL - OPEN));
    return { g, w: mix(small, width, g), h: mix(low, height, g) };
  };

  return {
    /** Une photo du collage, ou le bord de celle qui s'ouvre, passe-t-elle sous le bouton (px dans l'écran) ? */
    crosses(y: number, from: number, to: number, size: number) {
      const l = (width - size) / 2 - 4;
      const r = (width + size) / 2 + 4;
      const { g, h } = frame((y - top) / height);
      const middle = Math.max(top - y, 0) + height / 2;
      if (g < 1 && middle + h / 2 > from - 8) return true;
      return g < 1 && tiles.some((t) => t.x + t.dx < r && t.x + t.dx + t.w > l && t.y + t.dy - y < to + 8 && t.y + t.dy + t.h - y > from - 8);
    },
    /** Le plein écran couvre-t-il cette position (px depuis le haut de l'écran) ? */
    covers(y: number, at: number) {
      const { w, h } = frame((y - top) / height);
      const middle = Math.max(top - y, Math.min(0, top + track1 - height - y)) + height / 2;
      return w > width * 0.9 && at > middle - h / 2 && at < middle + h / 2;
    },
    measure(y: number, h: number) {
      top = y + track.offsetTop;
      track1 = track.offsetHeight;
      width = hero.clientWidth;
      height = h;
      for (const tile of tiles) {
        tile.x = tile.el.offsetLeft;
        tile.y = y + tile.el.offsetTop;
        tile.w = tile.el.offsetWidth;
        tile.h = tile.el.offsetHeight;
      }
      small = slot.offsetWidth;
      low = slot.offsetHeight;
      slotY = y + slot.offsetTop + low / 2;
      const cover = Math.max(height, width / PHOTO);
      centre.style.width = `${cover * PHOTO}px`;
      centre.style.height = `${cover}px`;
    },
    draw(y: number) {
      const d = (y - top) / height;
      const { w, h } = frame(d);
      // 1. Les photos glissent autour de leur place, chacune à sa vitesse, et s'écartent
      // vers les côtés pour laisser la place à la photo qui s'ouvre.
      if (d < FULL + 0.1) {
        const soft = width * 0.03;
        const gap = width * 0.035;
        const push = (over: number) => soft * Math.log(1 + Math.exp(over / soft));
        for (const tile of tiles) {
          const move = -y * tile.speed;
          const side = Math.sign(Math.round((tile.x + tile.w / 2 - width / 2) / (width * 0.08)));
          const inner = side < 0 ? tile.x + tile.w : width - tile.x;
          const aside = still ? 0 : side * (push(inner + gap - (width - w) / 2) - push(inner + gap - (width - small) / 2));
          tile.dx = aside;
          tile.dy = move;
          tile.el.style.transform = `translate3d(${aside.toFixed(1)}px,${move.toFixed(1)}px,0)`;
        }
      }
      if (d < -1.2 || d > END + 1.2) return;
      slot.style.transform = `translate3d(0,${(Math.max(top, y) + height / 2 - slotY).toFixed(1)}px,0) scale(${w / small},${h / low})`;
      // 2. La photo centrale : la fenêtre grandit, la photo est compensée à l'intérieur (jamais déformée).
      const sx = w / width;
      const sy = h / height;
      win.style.transform = `matrix(${sx},0,0,${sy},${(width - w) / 2},${(height - h) / 2})`;
      const cover = Math.max(height, width / PHOTO);
      const s = Math.max(w / (cover * PHOTO), h / cover);
      centre.style.transform = `matrix(${s / sx},0,0,${s / sy},${(w - cover * PHOTO * s) / 2 / sx},${(h - cover * s) / 2 / sy})`;
      const start = smooth((d - FULL) / (FIRST - FULL));
      lines.style.opacity = `${start}`;
      rule.style.transform = `scaleX(${start})`;
      // 3. Les quatre moments : la rangée de titres glisse vers la gauche, les photos se fondent et dérivent.
      const turn = (k: number) => (k < 1 ? start : k > 3 ? 0 : smooth((d - FIRST - k * EACH) / TURN + 0.5));
      // voile plus léger sur le premier moment, pour une photo plus nette
      veil.style.opacity = `${(0.56 + 0.1 * turn(1)) * smooth((d - FULL) / (FIRST - FULL))}`;
      for (let k = 0; k < 4; k++) {
        const enter = turn(k);
        const leave = turn(k + 1);
        const drift = clamp((d - FIRST - k * EACH) / EACH) * 0.012;
        const title = clamp((enter - 0.3) / 0.45) * (1 - clamp((leave - 0.1) / 0.5));
        const text = clamp((enter - 0.5) / 0.4) * (1 - clamp(leave / 0.5));
        titles[k].style.transform = `translate3d(${(((1 - enter) * 0.7 - leave * 0.7 - drift) * width).toFixed(1)}px,0,0)`;
        titles[k].style.opacity = `${title}`;
        texts[k].style.transform = `translate3d(0,${((1 - enter) * 18).toFixed(1)}px,0)`;
        texts[k].style.opacity = `${text}`;
        const photo = k ? smooth((enter - 0.1) / 0.8) : start;
        photos[k].style.opacity = `${leave > 0.95 ? 0 : d > OPEN ? Math.max(photo, 0.002) : 0}`;
        photos[k].style.transform = `translate3d(0,${(-0.1 * height * clamp((d - FULL) / (END + 1 - FULL))).toFixed(1)}px,0)`;
      }
      const i = Math.min(3, Math.max(0, Math.floor((d - FIRST) / EACH)));
      if (i !== active) {
        active = i;
        num.textContent = `0${i + 1}`;
      }
    },
  };
}
