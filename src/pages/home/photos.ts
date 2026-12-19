// Photos de l'accueil (public/images/accueil) : dimensions d'origine et largeurs
// disponibles. Les fichiers s'appellent <nom>-<largeur>.webp ; le navigateur
// prend celle qui correspond à la taille affichée et à la densité de l'écran.
export const PHOTOS = {
  'bonne-nouvelle-salon-clair': { w: 5504, h: 8256, widths: [240, 320, 400, 480, 640, 800] },
  'place-des-vosges': { w: 5722, h: 3815, widths: [240, 320, 400, 480, 640, 800, 960, 1200, 1440] },
  'equipe-ordinateur': { w: 4128, h: 6192, widths: [240, 320, 400, 480, 640, 800, 960, 1200, 1440] },
  'table-carreaux': { w: 990, h: 1378, widths: [240, 320, 400, 480, 640, 800] },
  'chaises-ambre': { w: 1044, h: 1380, widths: [240, 320, 400] },
  'bonne-nouvelle-cuisine': { w: 5504, h: 8256, widths: [240, 320, 400, 480, 640, 800] },
  'salle-chaises-jaunes': { w: 2700, h: 3375, widths: [240, 320, 400, 480, 640, 800] },
  'duo-canape': { w: 4128, h: 6192, widths: [240, 320, 400, 480, 640, 800] },
  'grande-table': { w: 4128, h: 6192, widths: [240, 320, 400, 480, 640, 800, 960, 1200, 1440] },
  'rooftop': { w: 6192, h: 4128, widths: [240, 320, 400, 480, 640, 800, 960] },
  'cour-pavee': { w: 1246, h: 832, widths: [240, 320, 400, 480] },
  'escalier': { w: 864, h: 1302, widths: [240, 320, 400] },
  'duplex-cuisine': { w: 4202, h: 5602, widths: [240, 320, 400, 480, 640, 800] },
  'atelier': { w: 4128, h: 6192, widths: [240, 320, 400] },
  'salon-table-rose': { w: 3105, h: 3881, widths: [240, 320, 400, 480, 640, 800, 960, 1200, 1440] },
  'photo-centrale': { w: 4128, h: 6192, widths: [240, 320, 400, 480, 640, 800, 960, 1200, 1440, 1760] },
  'coulisses-shooting': { w: 1920, h: 2560, widths: [240, 320, 400, 480, 640, 800, 960, 1200, 1440] },
  'bonne-nouvelle-salon': { w: 1536, h: 1024, widths: [240, 320, 400, 480, 640, 800, 960, 1200, 1440, 1536] },
  'bonne-nouvelle-pleniere': { w: 1920, h: 1279, widths: [240, 320, 400, 480, 640, 800, 960, 1200, 1440] },
  'duplex-salon': { w: 1920, h: 1279, widths: [240, 320, 400, 480, 640, 800, 960, 1200, 1440, 1760, 1920] },
  'duplex-reunion': { w: 1920, h: 1280, widths: [240, 320, 400, 480, 640, 800, 960, 1200, 1440] },
  'actualite-osmoz': { w: 1054, h: 1492, widths: [240, 320, 400, 480, 640, 800, 960, 1054] },
  'jardin-penthouse': { w: 1920, h: 1279, widths: [240, 320, 400, 480, 640, 800, 960, 1200, 1440, 1760, 1920] },
  // Petits détails du collage sur téléphone, recadrés dans nos photos du Duplex.
  'detail-suspension': { w: 1800, h: 1886, widths: [160, 240, 320, 480] },
  'detail-lampe': { w: 1381, h: 1792, widths: [160, 240, 320, 480] },
  'detail-rideau': { w: 619, h: 1321, widths: [160, 240, 320, 480] },
  'detail-velours': { w: 960, h: 970, widths: [160, 240, 320, 480] },
  'detail-bouquet': { w: 2180, h: 2421, widths: [160, 240, 320, 480] },
} as const;

export type PhotoName = keyof typeof PHOTOS;

const url = (name: PhotoName, width: number) => `/images/accueil/${name}-${width}.webp`;

/** srcSet et src d'une photo, limités à `cap` pixels de large. */
export function photoSources(name: PhotoName, cap = Infinity) {
  const { w, h, widths } = PHOTOS[name];
  const list = (widths as readonly number[]).filter((x) => x <= cap);
  return {
    srcSet: list.map((x) => `${url(name, x)} ${x}w`).join(', '),
    src: url(name, list.find((x) => x >= 480) ?? list[list.length - 1]),
    width: w,
    height: h,
  };
}
