import { useCallback, useRef, useState, type RefObject } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useLocale } from '../../i18n/context';
import { Aucun, Decouvrir, Marques, useFiche } from './Carte';
import { Controls } from './Controls';
import { Filtres } from './Filtres';
import type { Filters, Lieu, LieuKey } from './lieux';
import { ouvrir, plainClick } from './ouvrir';
import { Pic } from './Pic';
import { useCards } from './useCards';
import { useFiltered } from './useFiltered';
import { useSlider } from './useSlider';

function Carte({ lieu, order, active, hovered, onHover }: { lieu: Lieu; order: number; active: boolean; hovered: boolean; onHover: (key: LieuKey | null) => void }) {
  const { p } = useLocale();
  const navigate = useNavigate();
  const f = useFiche(lieu);
  const to = p(lieu.link);
  return (
    <Link
      className={`carte${active ? ' act' : ''}${hovered ? ' hov' : ''}`}
      data-lieu={lieu.key}
      to={to}
      draggable={false}
      style={{ '--i': order } as React.CSSProperties}
      onPointerEnter={(e) => e.pointerType === 'mouse' && onHover(lieu.key)}
      onPointerLeave={() => onHover(null)}
      onFocus={() => onHover(lieu.key)}
      onBlur={() => onHover(null)}
      onClick={(e) => {
        // La photo grossit jusqu'au plein écran et devient celle de la fiche.
        if (!plainClick(e)) return;
        e.preventDefault();
        ouvrir(e.currentTarget.querySelector('img'), () => navigate(to));
      }}
    >
      <span className="ph"><Pic name={lieu.photo} sizes="(max-width:760px) 76vw, 32vw" alt="" loading={order < 5 ? 'eager' : 'lazy'} /></span>
      <span className="nom">
        <h2 className="t">{f.title}</h2>
        <Marques lieu={lieu} />
      </span>
      <span className="inf">{f.eyebrow}</span>
      <span className="inf b">{f.capacity}{f.price && <> · {f.price}</>}</span>
      <Decouvrir />
    </Link>
  );
}

function Nom({ lieu, on }: { lieu: Lieu; on: boolean }) {
  return <span className={on ? 'on' : undefined}>{useFiche(lieu).title}</span>;
}

/** Le catalogue : de grandes fiches verticales qu'on feuillette, le nom du lieu actif en fond. */
export function Carrousel({ filters, onChange, hero }: { filters: Filters; onChange: (f: Filters) => void; hero: RefObject<HTMLElement> }) {
  const { t } = useLocale();
  const track = useRef<HTMLDivElement>(null);
  const shown = useFiltered(track, filters);
  const slider = useSlider(track, shown.length);
  const [hover, setHover] = useState<LieuKey | null>(null);
  const [middle, setMiddle] = useState<string | null>(null);
  const onMiddle = useCallback((key: string | null) => setMiddle(key), []);
  useCards(track, hero, shown.length, onMiddle);
  // Lieu actif : celui qu'on survole ; sinon celui du centre (téléphone) ou celui où en est la rangée.
  const found = shown.findIndex((l) => l.key === (hover ?? middle));
  const index = found >= 0 ? found : Math.min(slider.index, shown.length - 1);
  return (
    <section className="cat">
      <div className="outils">
        <Filtres value={filters} onChange={onChange} />
        <Controls {...slider} index={index} count={shown.length} previous={t.spaces.previous} next={t.spaces.next} />
      </div>
      <div className="scene">
        <p className="fond t" aria-hidden="true">
          {shown.map((l, i) => <Nom key={l.key} lieu={l} on={i === index} />)}
        </p>
        <div className="rangee" ref={track}>
          {shown.map((l, i) => <Carte key={l.key} lieu={l} order={i} active={i === index} hovered={l.key === hover} onHover={setHover} />)}
          {!shown.length && <Aucun />}
        </div>
      </div>
    </section>
  );
}
