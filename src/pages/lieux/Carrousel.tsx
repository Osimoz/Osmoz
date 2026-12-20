import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { useLocale } from '../../i18n/context';
import { Aucun, Liens, Marques, useFiche } from './Carte';
import { Controls } from './Controls';
import { Filtres } from './Filtres';
import type { Filters, Lieu } from './lieux';
import { Pic } from './Pic';
import { useFiltered } from './useFiltered';
import { useSlider } from './useSlider';

function Carte({ lieu, first }: { lieu: Lieu; first: boolean }) {
  const { p } = useLocale();
  const f = useFiche(lieu);
  const photo = <Pic name={lieu.photo} sizes="(max-width:760px) 78vw, 32vw" alt={f.title} loading={first ? 'eager' : 'lazy'} />;
  return (
    <article className="carte" data-lieu={lieu.key}>
      {lieu.link ? <Link className="ph" to={p(lieu.link)} aria-label={f.title} draggable={false}>{photo}</Link> : <div className="ph">{photo}</div>}
      <div className="nom">
        <h2 className="t">{f.title}</h2>
        <Marques lieu={lieu} />
      </div>
      <p className="inf">{f.eyebrow}</p>
      <p className="inf b">{f.capacity}{f.price && <> · {f.price}</>}</p>
      <p className="des">{f.description}</p>
      <p className="tgs">{f.tags.join(' · ')}</p>
      <Liens lieu={lieu} />
    </article>
  );
}

/** Variante A : le catalogue de grandes cartes verticales. */
export function Carrousel({ filters, onChange }: { filters: Filters; onChange: (f: Filters) => void }) {
  const { t } = useLocale();
  const track = useRef<HTMLDivElement>(null);
  const shown = useFiltered(track, filters);
  const slider = useSlider(track, shown.length);
  return (
    <section className="cat">
      <div className="outils">
        <Filtres value={filters} onChange={onChange} />
        <Controls {...slider} count={shown.length} previous={t.spaces.previous} next={t.spaces.next} />
      </div>
      <div className="rangee" ref={track}>
        {shown.map((l, i) => <Carte key={l.key} lieu={l} first={i < 3} />)}
        {!shown.length && <Aucun />}
      </div>
    </section>
  );
}
