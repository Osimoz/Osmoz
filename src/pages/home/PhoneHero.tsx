import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { useLocale } from '../../i18n/context';
import { Arrow, Photo } from './Photo';
import type { PhotoName } from './photos';
import { MOMENTS } from './moments';

// Premier écran : quatre photos autour d'une zone dégagée pour le titre et les
// liens. Les photos du haut sont accrochées au-dessus de cette zone, celles du
// bas en dessous : elles ne la touchent sur aucun téléphone.
const FIRST: readonly [PhotoName, string, CSSProperties][] = [
  ['table-carreaux', '30vw', { left: '5vw', bottom: 'calc(50% + 112px)', width: 'min(30vw, calc((var(--sv) * 50 - 168px) * .72))' }],
  ['place-des-vosges', '56vw', { right: '5vw', bottom: 'calc(50% + 132px)', width: 'min(55vw, calc((var(--sv) * 50 - 188px) * 1.5))' }],
  ['bonne-nouvelle-cuisine', '36vw', { left: '5vw', top: 'calc(50% + 134px)', width: '36vw' }],
  ['duo-canape', '44vw', { right: '5vw', top: 'calc(50% + 104px)', width: '44vw' }],
];

// La suite, par petits groupes : photo, gauche, haut et largeur (vw).
const GROUPS: readonly { height: number; photos: readonly [PhotoName, number, number, number][] }[] = [
  { height: 112, photos: [['rooftop', 5, 0, 66], ['salle-chaises-jaunes', 55, 52, 40], ['duplex-cuisine', 12, 60, 34]] },
  { height: 106, photos: [['equipe-ordinateur', 41, 0, 54], ['escalier', 5, 14, 28], ['chaises-ambre', 7, 66, 30]] },
  { height: 120, photos: [['salon-table-rose', 5, 0, 52], ['bonne-nouvelle-salon-clair', 65, 18, 30], ['grande-table', 22, 72, 32]] },
  { height: 101, photos: [['cour-pavee', 35, 0, 60], ['atelier', 5, 47, 36]] },
];

/** Haut de l'accueil sur téléphone : la mosaïque défile nativement, sans animation. */
export function PhoneHero() {
  const { t, p } = useLocale();
  const h = t.home;
  return (
    <section id="hero" className="tel">
      <div className="mm1">
        {FIRST.map(([name, sizes, style]) => <Photo key={name} name={name} sizes={sizes} cap={1000} style={style} />)}
        <div className="mmt">
          <h1 className="t">{h.hero.title}</h1>
          <p className="motto">{t.brand.motto}</p>
          <Link className="pill" to={p('/reservation')}>{h.hero.cta}<Arrow /></Link>
          <Link className="pill" to={p('/spaces')}>{h.spacesSection.discover}<Arrow /></Link>
        </div>
      </div>
      {GROUPS.map(({ height, photos }, i) => (
        <div className="mmg" key={i} style={{ height: `${height}vw` }}>
          {photos.map(([name, left, top, width]) => (
            <Photo key={name} name={name} sizes={`${width}vw`} cap={1000} loading="lazy" style={{ left: `${left}vw`, top: `${top}vw`, width: `${width}vw` }} />
          ))}
        </div>
      ))}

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
