import { Link } from 'react-router-dom';
import { useLocale } from '../../i18n/context';
import { Arrow, Photo } from './Photo';
import { PHOTOS, type PhotoName } from './photos';
import { MOMENTS } from './moments';

// Collage en deux grappes, au-dessus et en dessous du titre. Les photos se touchent
// et se chevauchent ; la dernière de chaque liste est au-dessus des autres.
// Photo, gauche et largeur (vw), haut et hauteur (part de la hauteur de la grappe),
// vitesse (part du défilement ajoutée ou retirée, voir phoneScene.ts), cadrage.
type Tile = readonly [PhotoName, number, number, number, number, number, string?];

const ABOVE: readonly Tile[] = [
  ['detail-rideau', 69, 17, 0.7, 0.3, 0.05],
  ['salle-chaises-jaunes', 32, 45, 0.33, 0.52, 0.03, '50% 78%'],
  ['place-des-vosges', 58, 42, 0, 0.5, 0.07, '80% 50%'],
  ['detail-lampe', 80, 17, 0.45, 0.42, 0.02],
  ['table-carreaux', 0, 34, 0.17, 0.79, 0.05, '50% 70%'],
  ['detail-suspension', 24, 18, 0, 0.29, 0.09],
];
// Au milieu de la grappe du bas : la place de la photo qui s'ouvre (.slot).
const BELOW: readonly Tile[] = [
  ['equipe-ordinateur', 0, 41, 0, 0.53, -0.03, '50% 38%'],
  ['duo-canape', 68, 32, 0.4, 0.6, -0.04, '50% 52%'],
  ['detail-velours', 61, 22, 0.06, 0.4, -0.06],
  ['detail-bouquet', 0, 14, 0.64, 0.3, -0.08],
  ['bonne-nouvelle-cuisine', 10, 21, 0.47, 0.53, -0.05, '50% 60%'],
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
          <Link className="pill" to={p('/reservation')}>{h.hero.cta}<Arrow /></Link>
          <Link className="pill" to={p('/spaces')}>{h.spacesSection.discover}<Arrow /></Link>
        </div>
      </div>

      {/* La photo centrale : une photo du collage, qui grandit jusqu'au plein écran. */}
      <div className="mmk">
        <div className="stage" id="stage">
          <div className="win" id="win">
            <Photo name="photo-centrale" className="bg0" sizes="max(100vw, 67vh)" cap={1200} later />
            {MOMENTS.map(([name, objectPosition]) => (
              <Photo key={name} name={name} className="bgm" sizes="max(100vw, 80vh)" cap={1200} later style={{ objectPosition }} />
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
                <p>{m.text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
