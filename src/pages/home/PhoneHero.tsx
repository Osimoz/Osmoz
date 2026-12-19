import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { useLocale } from '../../i18n/context';
import { Arrow, Photo } from './Photo';
import type { PhotoName } from './photos';
import { MOMENTS } from './moments';

// Photo, largeur annoncée au navigateur, vitesse (part du défilement ajoutée ou
// retirée, voir phoneScene.ts) et place.
type Tile = readonly [PhotoName, string, number, CSSProperties];

// Premier écran : quatre photos autour d'une zone dégagée pour le titre et les
// liens. Les photos du haut sont accrochées au-dessus de cette zone, celles du
// bas en dessous : elles ne la touchent sur aucun téléphone.
const FIRST: readonly Tile[] = [
  ['table-carreaux', '30vw', 0.2, { left: '5vw', bottom: 'calc(50% + 112px)', width: 'min(30vw, calc((var(--sv) * 50 - 168px) * .72))' }],
  ['place-des-vosges', '56vw', 0.1, { right: '5vw', bottom: 'calc(50% + 132px)', width: 'min(55vw, calc((var(--sv) * 50 - 188px) * 1.5))' }],
  ['bonne-nouvelle-cuisine', '36vw', 0.08, { left: '5vw', top: 'calc(50% + 134px)', width: '36vw' }],
  ['duo-canape', '44vw', -0.04, { right: '5vw', top: 'calc(50% + 104px)', width: '44vw' }],
];

// Deuxième écran : un seul groupe, entier à l'écran après un geste.
const GROUP: readonly Tile[] = [
  ['rooftop', '64vw', 0.14, { left: '5vw', top: 0, width: 'calc(var(--u) * 64)' }],
  ['salle-chaises-jaunes', '42vw', 0.08, { right: '5vw', top: 'calc(var(--u) * 53)', width: 'calc(var(--u) * 41)' }],
  ['bonne-nouvelle-salon-clair', '34vw', 0.2, { left: '5vw', top: 'calc(var(--u) * 54)', width: 'calc(var(--u) * 34)' }],
];

/** Haut de l'accueil sur téléphone : la mosaïque suit le défilement natif, chaque photo à sa vitesse. */
export function PhoneHero() {
  const { t, p } = useLocale();
  const h = t.home;
  return (
    <section id="hero" className="tel">
      <div className="mm">
        <div className="mm1">
          {FIRST.map(([name, sizes, speed, style]) => <Photo key={name} name={name} sizes={sizes} cap={1000} data-k={speed} style={style} />)}
          <div className="mmt">
            <h1 className="t">{h.hero.title}</h1>
            <p className="motto">{t.brand.motto}</p>
            <Link className="pill" to={p('/reservation')}>{h.hero.cta}<Arrow /></Link>
            <Link className="pill" to={p('/spaces')}>{h.spacesSection.discover}<Arrow /></Link>
          </div>
        </div>
        <div className="mmg">
          {GROUP.map(([name, sizes, speed, style]) => <Photo key={name} name={name} sizes={sizes} cap={1000} data-k={speed} style={style} />)}
        </div>
      </div>

      {/* La photo centrale part au format de l'écran et grandit jusqu'au plein écran. */}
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
