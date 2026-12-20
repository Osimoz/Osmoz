/**
 * Ouverture d'un lieu : la photo cliquée grossit jusqu'au plein écran, on
 * change de page dessous, puis elle se fond dans la grande photo du lieu.
 * Aucune coupure entre le catalogue et la fiche. Le calque vit hors de React
 * pour traverser le changement de page.
 */
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function plainClick(e: { button: number; metaKey: boolean; ctrlKey: boolean; shiftKey: boolean; altKey: boolean }) {
  return e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
}

export async function ouvrir(photo: HTMLImageElement | null, go: () => void) {
  if (!photo || window.matchMedia('(prefers-reduced-motion: reduce)').matches || document.getElementById('ouvre')) return go();
  const r = photo.getBoundingClientRect();
  const veil = document.createElement('div');
  veil.id = 'ouvre';
  veil.setAttribute('aria-hidden', 'true');
  veil.style.cssText = `position:fixed;z-index:49;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;overflow:hidden;background:#01142a;pointer-events:none;will-change:left,top,width,height`;
  const img = new Image();
  img.src = photo.currentSrc || photo.src;
  img.alt = '';
  img.style.cssText = 'width:100%;height:100%;object-fit:cover;display:block';
  veil.append(img);
  document.body.append(veil);
  try {
    await veil.animate(
      [{ left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` }, { left: '0px', top: '0px', width: '100vw', height: '100vh' }],
      { duration: 720, easing: 'cubic-bezier(.6,0,.2,1)', fill: 'forwards' },
    ).finished;
    go();
    // La grande photo de la fiche : on attend qu'elle soit prête (1,5 s au plus).
    const until = performance.now() + 1500;
    let hero: HTMLImageElement | null = null;
    while (!hero && performance.now() < until) {
      await wait(40);
      hero = document.querySelector<HTMLImageElement>('.ho.lieu .ouv img');
    }
    if (hero) await Promise.race([hero.decode().catch(() => undefined), wait(Math.max(0, until - performance.now()))]);
    else await wait(120);
    await veil.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 620, easing: 'ease', fill: 'forwards' }).finished;
  } finally {
    veil.remove();
  }
}
