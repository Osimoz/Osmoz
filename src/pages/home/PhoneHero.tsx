import { Link } from 'react-router-dom';
import { useLocale } from '../../i18n/context';
import { Arrow, Photo } from './Photo';
import { PHOTOS, type PhotoName } from './photos';
import { MOMENTS } from './moments';

// Collage en deux grappes de quatre photos, au-dessus et en dessous du titre. Elles ne
// se recouvrent que par un bord ou un coin, avec un fin liseré blanc, et plusieurs bords
// sont alignés. La dernière de chaque liste est au-dessus des autres.
// Photo, gauche et largeur (vw), haut et hauteur (part de la hauteur de la grappe),
// vitesse (part du défilement ajoutée ou retirée, voir phoneScene.ts), cadrage.
type Tile = readonly [PhotoName, number, number, number, number, number, string?];

const ABOVE: readonly Tile[] = [
  ['salle-chaises-jaunes', 35, 38, 0.36, 0.54, 0.03, '50% 80%'],
  ['place-des-vosges', 53, 44, 0, 0.5, 0.06, '85% 50%'],
  ['escalier-duplex', 70, 27, 0.47, 0.53, 0.05, '50% 30%'],
  ['table-carreaux', 3, 34, 0.1, 0.9, 0.04, '50% 70%'],
];
// Au milieu de la grappe du bas : la place de la photo qui s'ouvre (.slot).
const BELOW: readonly Tile[] = [
  ['bonne-nouvelle-cuisine', 8, 27, 0.49, 0.51, -0.02, '50% 62%'],
  ['petit-dejeuner', 0, 39, 0, 0.52, -0.03, '78% 50%'],
  ['tapisserie', 65, 35, 0.27, 0.46, -0.05, '78% 50%'],
];

const tiles = (list: readonly Tile[], group: 'a' | 'b') =>
  list.map(([name, left, width, top, height, speed, objectPosition]) => (
    <Photo
      key={name}
      name={name}
      sizes={`${Math.ceil(Math.max(width, (height * 70 * PHOTOS[name].w) / PHOTOS[name].h))}vw`}
      cap={1000}
      data-k={speed}
      style={{
        left: `${left}vw`,
        width: `${width}vw`,
        top: `calc(var(--${group}) + var(--h)*${top})`,
        height: `calc(var(--h)*${height})`,
        objectPosition,
      }}
    />
  ));

/** Haut de l'accueil sur téléphone : le collage suit le défilement natif, chaque photo à sa vitesse. */
export function PhoneHero() {
  const { t, p } = useLocale();
  const h = t.home;
  return (
    <section id="hero" className="tel">
      <div className="mmg">
        {tiles(ABOVE, 'a')}
        {tiles(BELOW, 'b')}
        <div className="slot" />
      </div>
      <div className="mm">
        <div className="mmt">
          <h1 className="t">{h.hero.title}</h1>
          <p className="motto">{t.brand.motto}</p>
          <div className="mml">
            <Link className="pill" to={p('/reservation')}>{h.hero.cta}<Arrow /></Link>
            <Link className="pill" to={p('/spaces')}>{h.spacesSection.discover}<Arrow /></Link>
          </div>
        </div>
      </div>

      {/* La photo centrale : une photo du collage, qui grandit jusqu'au plein écran. */}
      <div className="mmk">
        <div className="stage" id="stage">
          <div className="win" id="win">
            <Photo name="photo-centrale" className="bg0" sizes="max(100vw, 67vh)" cap={1200} later />
            {MOMENTS.map(([name, objectPosition], i) => (
              <Photo key={name} name={i ? name : 'equipe-moment'} className="bgm" sizes="max(100vw, 75vh)" cap={i ? 1440 : 2160} later style={{ objectPosition }} />
            ))}
            <div className="veil" id="veil" />
          </div>
          <div className="dk" id="lines">
            <div className="rule" />
            <span className="n" id="num">01</span>
            <span className="w">{h.moments.kicker}</span>
            {h.moments.items.map((m, i) => (
              <div className="mo1" key={i}>
                <h3 className="t">{m.title}</h3>
                <p>{m.text}{i === 3 && <> <Link className="vers" to={p('/realisations')}>{t.realisations.link}<Arrow /></Link></>}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
