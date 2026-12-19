import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { useLocale } from '../../i18n/context';
import { Arrow, Photo } from './Photo';
import { framing, frameSizes, type Size } from './mosaic';
import type { PhotoName } from './photos';
import { MOMENTS } from './moments';
import { STOPS } from './phoneScene';

// Taille (en --u, au plus 1 % de la largeur) : trois tailles, un seul format (3:4).
// Les sept photos principales sont en L et M, les autres en S, estompées.
const WIDTH = { L: 26, M: 18, S: 11 };

// Photo, taille, vitesse (part du défilement ajoutée ou retirée, voir
// phoneScene.ts), gauche (vw) et place en hauteur.
type Tile = readonly [PhotoName, Size, number, number, CSSProperties];

// Premier écran : éparpillées tout autour du titre et des liens, dont la zone
// (96 px de part et d'autre du milieu) reste libre. `beside` : à côté des liens.
// La place du milieu, sous les liens, est celle de la photo qui s'ouvre (#win).
// Sur un écran haut, `free` répartit la hauteur restante (--up, --down) entre les photos.
const above = (u: number, free = 0): CSSProperties => ({ bottom: `calc(var(--sv)*150 + 96px + var(--u)*${u} + var(--up)*${free})` });
const beside = (px: number): CSSProperties => ({ top: `calc(var(--sv)*50 + ${px}px)` });
const below = (u: number, free = 0): CSSProperties => ({ top: `calc(var(--sv)*50 + 96px + var(--u)*${u} + var(--down)*${free})` });
const FIRST: readonly Tile[] = [
  ['table-carreaux', 'L', 0.1, 5, above(2)],
  ['place-des-vosges', 'L', 0.16, 68, above(20, 0.9)],
  ['bonne-nouvelle-cuisine', 'M', 0.06, 38, above(18, 0.4)],
  ['bonne-nouvelle-salon-clair', 'S', 0.07, 47, above(1, 0.1)],
  ['grande-table', 'S', 0.04, 11, above(40, 0.6)],
  ['rooftop', 'S', 0.05, 73, above(2, 0.3)],
  ['salle-chaises-jaunes', 'M', -0.03, 3, beside(-24)],
  ['duplex-cuisine', 'S', -0.02, 85, beside(10)],
  ['duo-canape', 'M', -0.04, 72, below(1)],
  ['equipe-ordinateur', 'M', -0.07, 8, below(14, 0.1)],
  ['salon-table-rose', 'S', -0.09, 82, below(31, 0.4)],
  ['atelier', 'S', -0.13, 17, below(45, 0.6)],
  ['chaises-ambre', 'S', -0.14, 71, below(51, 1)],
];

// Quelques-unes plus bas, qui s'écartent pendant que la photo du milieu s'ouvre.
const at = (screen: number): CSSProperties => ({ top: `calc(var(--sv)*${screen})` });
const SECOND: readonly Tile[] = [
  ['coulisses-shooting', 'S', -0.06, 84, at(119)],
  ['escalier', 'M', 0.08, 5, at(118)],
  ['bonne-nouvelle-pleniere', 'M', 0.06, 75, at(140)],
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
      data-o={size === 'S' ? 0.5 : 1}
      style={{ left: `${left}vw`, width: `calc(var(--u)*${WIDTH[size]})`, objectPosition: name === 'place-des-vosges' ? '50% 50%' : framing(name), ...place }}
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
        {tiles(SECOND, 0.6)}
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
        {[STOPS[0], STOPS[4]].map((d) => (
          <i key={d} className="stop" style={{ top: `${d * 100}vh` }} />
        ))}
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
