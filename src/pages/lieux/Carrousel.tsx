import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { useLocale } from '../../i18n/context';
import { Aucun, Decouvrir, Marques, useFiche } from './Carte';
import { Controls } from './Controls';
import { Filtres } from './Filtres';
import type { Filters, Lieu } from './lieux';
import { Pic } from './Pic';
import { useCards } from './useCards';
import { useFiltered } from './useFiltered';
import { useSlider } from './useSlider';

function Carte({ lieu, first }: { lieu: Lieu; first: boolean }) {
  const { p } = useLocale();
  const f = useFiche(lieu);
  return (
    <Link className="carte" data-lieu={lieu.key} to={p(lieu.link)} draggable={false}>
      <span className="ph"><Pic name={lieu.photo} sizes="(max-width:760px) 76vw, 32vw" alt="" loading={first ? 'eager' : 'lazy'} /></span>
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

/** Variante A : le catalogue de grandes fiches verticales, qu'on feuillette. */
export function Carrousel({ filters, onChange }: { filters: Filters; onChange: (f: Filters) => void }) {
  const { t } = useLocale();
  const track = useRef<HTMLDivElement>(null);
  const shown = useFiltered(track, filters);
  const slider = useSlider(track, shown.length);
  useCards(track, shown.length);
  return (
    <section className="cat">
      <div className="outils">
        <Filtres value={filters} onChange={onChange} />
        <Controls {...slider} count={shown.length} previous={t.spaces.previous} next={t.spaces.next} />
      </div>
      <div className="rangee" ref={track}>
        {shown.map((l, i) => <Carte key={l.key} lieu={l} first={i < 4} />)}
        {!shown.length && <Aucun />}
      </div>
    </section>
  );
}
