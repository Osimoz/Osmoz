import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLocale } from '../../i18n/context';
import { usePhone } from '../home/usePhone';
import { Aucun, Liens, Marques, useFiche } from './Carte';
import { Filtres } from './Filtres';
import { LISTE, type Filters, type Lieu, type LieuKey } from './lieux';
import { Pic } from './Pic';
import { useFiltered } from './useFiltered';

function Ligne({ lieu, n, active, onActive }: { lieu: Lieu; n: number; active: boolean; onActive: () => void }) {
  const { p } = useLocale();
  const f = useFiche(lieu);
  return (
    <li className={active ? 'on' : undefined} data-lieu={lieu.key} onPointerEnter={(e) => e.pointerType === 'mouse' && onActive()} onFocus={onActive}>
      <span className="num">{String(n).padStart(2, '0')}</span>
      <div>
        <h2 className="t">{lieu.link ? <Link to={p(lieu.link)}>{f.title}</Link> : f.title}</h2>
        <p className="inf">{f.eyebrow} · {f.capacity}{f.price && <> · {f.price}</>} <Marques lieu={lieu} /></p>
        <p className="des">{f.description}</p>
        <p className="tgs">{f.tags.join(' · ')}</p>
        <Liens lieu={lieu} />
      </div>
    </li>
  );
}

/** Variante B : les noms en grand, la photo accompagne celui sur lequel on passe. */
export function Liste({ filters, onChange }: { filters: Filters; onChange: (f: Filters) => void }) {
  const list = useRef<HTMLUListElement>(null);
  const shown = useFiltered(list, filters);
  const phone = usePhone();
  const [key, setKey] = useState<LieuKey>(LISTE[0].key);
  const active = shown.some((l) => l.key === key) ? key : shown[0]?.key;

  // Sans souris (téléphone) : le lieu affiché est celui qui passe sous la photo.
  useEffect(() => {
    const el = list.current;
    if (!phone || !el) return;
    let raf = 0;
    const read = () => {
      raf = 0;
      const y = window.innerHeight * 0.62;
      const rows = [...el.querySelectorAll<HTMLElement>('[data-lieu]')];
      const row = rows.filter((r) => r.getBoundingClientRect().top < y).pop() ?? rows[0];
      if (row) setKey(row.dataset.lieu as LieuKey);
    };
    const ask = () => {
      raf ||= requestAnimationFrame(read);
    };
    read();
    window.addEventListener('scroll', ask, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', ask);
    };
  }, [phone, shown]);

  return (
    <section className="lst">
      <div className="outils"><Filtres value={filters} onChange={onChange} /></div>
      <div className="corps">
        <div className="cadre" aria-hidden="true">
          <div>
            {LISTE.map((l) => <Pic key={l.key} name={l.photo} sizes="(max-width:760px) 90vw, 30vw" className={l.key === active ? 'on' : undefined} />)}
          </div>
        </div>
        <ul ref={list}>
          {shown.map((l, i) => <Ligne key={l.key} lieu={l} n={i + 1} active={l.key === active} onActive={() => setKey(l.key)} />)}
        </ul>
        {!shown.length && <Aucun />}
      </div>
    </section>
  );
}
