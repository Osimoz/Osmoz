import { Link } from 'react-router-dom';
import { useLocale } from '../../i18n/context';
import { Arrow } from '../home/Photo';
import type { Lieu } from './lieux';

/** Ce qu'une fiche affiche : nom, quartier, capacité et prix « à partir de ». */
export function useFiche(lieu: Lieu) {
  const { t } = useLocale();
  if (lieu.key === 'laPlace') return { ...t.spaces.laPlace, price: '' }; // pas encore de tarif
  const item = t.spaces.items[lieu.key];
  // L'arrondissement de Bonne Nouvelle est celui de sa page (« Paris 9e »).
  if (lieu.key === 'bonneNouvelle') return { ...item, eyebrow: t.bonneNouvelle.location };
  // Le Penthouse n'est plus proposé à la journée : pas de prix de séminaire.
  return lieu.shootingOnly ? { ...item, price: '' } : item;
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

/** Le seul lien d'une fiche (toute la fiche y mène). */
export function Decouvrir() {
  const { t } = useLocale();
  return <span className="pill">{t.spaces.open}<Arrow /></span>;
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
