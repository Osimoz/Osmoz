import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { useLocale } from '../../i18n/context';
import { Arrow, Photo } from './Photo';
import { framing, frameSizes, type Size } from './mosaic';
import type { PhotoName } from './photos';
import { MOMENTS } from './moments';

// Taille (en --u, au plus 1 % de la largeur), comme sur ordinateur : trois tailles, un seul format.
const WIDTH = { L: 39, M: 26, S: 13 };

// Photo, taille, vitesse (part du défilement ajoutée ou retirée, voir
// phoneScene.ts), gauche (vw) et place en hauteur.
type Tile = readonly [PhotoName, Size, number, number, CSSProperties];

// Premier écran, autour d'une zone dégagée pour le titre et les liens : ces
// photos sont accrochées au-dessus ou au-dessous, jamais derrière.
const above = (u: number): CSSProperties => ({ bottom: `calc(var(--sv)*150 + 118px + var(--u)*${u})` });
const below = (u: number): CSSProperties => ({ top: `calc(var(--sv)*50 + 118px + var(--u)*${u})` });
const FIRST: readonly Tile[] = [
  ['place-des-vosges', 'L', 0.12, 56, above(0)],
  ['table-carreaux', 'M', 0.06, 6, above(4)],
  ['chaises-ambre', 'S', -0.06, 38, above(33)],
  ['bonne-nouvelle-cuisine', 'M', 0.03, 37, below(0)],
  ['duo-canape', 'M', 0.08, 69, below(13)],
  ['salle-chaises-jaunes', 'S', -0.06, 10, below(17)],
];

// Deuxième écran : de part et d'autre de la photo centrale, qui s'ouvre entre elles.
const at = (screen: number): CSSProperties => ({ top: `calc(var(--sv)*${screen})` });
const SECOND: readonly Tile[] = [
  ['equipe-ordinateur', 'M', 0.1, 5, at(105)],
  ['rooftop', 'S', -0.08, 76, at(112)],
  ['grande-table', 'M', 0.08, 69, at(126)],
  ['salon-table-rose', 'S', -0.06, 12, at(141)],
];

const tiles = (list: readonly Tile[], screen: number) =>
  list.map(([name, size, speed, left, place]) => (
    <Photo
      key={name}
      name={name}
      sizes={frameSizes(name, WIDTH[size])}
      cap={1000}
      data-k={speed}
      data-at={screen}
      data-o={size === 'S' ? 0.45 : 1}
      style={{ left: `${left}vw`, width: `calc(var(--u)*${WIDTH[size]})`, objectPosition: framing(name), ...place }}
    />
  ));

/** Haut de l'accueil sur téléphone : la mosaïque suit le défilement natif, chaque photo à sa vitesse. */
export function PhoneHero() {
  const { t, p } = useLocale();
  const h = t.home;
  return (
    <section id="hero" className="tel">
      <div className="mmg">
        {tiles(FIRST, 0)}
        {tiles(SECOND, 0.95)}
      </div>
      <div className="mm">
        <div className="mmt">
          <h1 className="t">{h.hero.title}</h1>
          <p className="motto">{t.brand.motto}</p>
          <Link className="pill" to={p('/reservation')}>{h.hero.cta}<Arrow /></Link>
          <Link className="pill" to={p('/spaces')}>{h.spacesSection.discover}<Arrow /></Link>
        </div>
      </div>

      {/* La photo centrale : une photo de la mosaïque, qui grandit jusqu'au plein écran. */}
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
