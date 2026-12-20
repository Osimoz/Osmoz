import { Link } from 'react-router-dom';
import { useLocale } from '../../i18n/context';
import { Arrow } from '../home/Photo';

/** Toujours visible en bas de l'écran : disponibilités et réservation. */
export function BookingBar({ to }: { to: string }) {
  const { t, p } = useLocale();
  return (
    <div className="barre">
      <Link className="pill" to={p(to)}><span>{t.venue.availability}</span><Arrow /></Link>
      <Link className="cta" to={p(to)}>
        {t.home.hero.book}
        <svg viewBox="0 0 10 10" stroke="currentColor" aria-hidden="true"><path d="M5 0v10M0 5h10" /></svg>
      </Link>
    </div>
  );
}
