import { Link } from 'react-router-dom';
import { useLocale } from '../../i18n/context';
import { Arrow } from '../home/Photo';
import type { Lieu } from './lieux';

/** Textes d'un lieu (La Place n'a ni tarif ni page pour l'instant). */
export function useFiche(lieu: Lieu) {
  const { t } = useLocale();
  if (lieu.key === 'laPlace') return { ...t.spaces.laPlace, price: '' };
  const item = t.spaces.items[lieu.key];
  // L'arrondissement de Bonne Nouvelle est celui de sa page (« Paris 9e »).
  if (lieu.key === 'bonneNouvelle') return { ...item, eyebrow: t.bonneNouvelle.location };
  // Le Penthouse n'accueille plus que des shootings : plus d'étiquette « Événement ».
  return lieu.shootingOnly ? { ...item, tags: item.tags.filter((_, i) => i !== 1) } : item;
}

export function Marques({ lieu }: { lieu: Lieu }) {
  const { t } = useLocale();
  const s = t.spaces;
  return (
    <>
      {lieu.isNew && <span className="badge">{s.newBadge}</span>}
      {lieu.shootingOnly && <span className="badge plein">{s.shootingOnly}</span>}
    </>
  );
}

/** « Découvrir le lieu » et « Réserver ce lieu ». */
export function Liens({ lieu }: { lieu: Lieu }) {
  const { t, p } = useLocale();
  const s = t.spaces;
  return (
    <div className="liens">
      {lieu.link
        ? <Link className="pill" to={p(lieu.link)} draggable={false}>{s.open}<Arrow /></Link>
        : <Link className="pill" to={p('/contact')} draggable={false}>{s.cta.button}<Arrow /></Link>}
      {lieu.booking && <Link className="lien2" to={p(lieu.booking)} draggable={false}>{s.book}</Link>}
    </div>
  );
}

export function Aucun() {
  const { t, p } = useLocale();
  return (
    <div className="aucun">
      <p className="t">{t.spaces.filters.none}</p>
      <Link className="pill" to={p('/contact')}>{t.spaces.cta.button}<Arrow /></Link>
    </div>
  );
}
