import { useEffect, useRef, useState, type FormEvent, type RefObject } from 'react';
import { NewsletterError, subscribeToNewsletter } from '../../lib/newsletter';
import { useLocale } from '../../i18n/context';
import { Arrow, Photo } from './Photo';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Même clé que <NewsletterPopup> : fermé ici, le pop-up ne revient nulle part.
const STORAGE_KEY = 'osmoz_newsletter_dismissed';

type Status = 'idle' | 'loading' | 'success' | 'already_subscribed' | 'error';

// Mêmes contrôles, mêmes messages et même envoi (Brevo) que <NewsletterForm>.
function Form({ source, buttonClass, formClass, inputRef, onSuccess }: {
  source: 'home' | 'popup';
  buttonClass: string;
  formClass?: string;
  inputRef?: RefObject<HTMLInputElement>;
  onSuccess?: () => void;
}) {
  const { t, p } = useLocale();
  const n = t.shared.newsletter;
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [message, setMessage] = useState('');
  const done = status === 'success' || status === 'already_subscribed';

  const fail = (text: string) => {
    setStatus('error');
    setMessage(text);
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (status === 'loading' || done) return;
    const value = email.trim().toLowerCase();
    if (!value) return fail(n.errorRequired);
    if (!EMAIL_REGEX.test(value)) return fail(n.errorInvalid);
    setStatus('loading');
    setMessage('');
    try {
      const { alreadySubscribed } = await subscribeToNewsletter(value, source);
      setStatus(alreadySubscribed ? 'already_subscribed' : 'success');
      setMessage(alreadySubscribed ? n.alreadySubscribed : n.success);
      onSuccess?.();
    } catch (err) {
      fail(err instanceof NewsletterError && err.code === 'invalid_email' ? n.errorInvalid : n.errorGeneric);
    }
  };

  const label = { idle: n.submit, error: n.submit, loading: n.sending, success: n.subscribed, already_subscribed: n.alreadySubscribedShort }[status];
  const id = `newsletter-email-${source}`;
  const messageId = `newsletter-message-${source}`;

  return (
    <>
      <form onSubmit={submit} noValidate className={formClass}>
        <label htmlFor={id} className="sr">{n.emailLabel}</label>
        <input
          ref={inputRef}
          id={id}
          type="email"
          name="email"
          autoComplete="email"
          value={email}
          placeholder={n.emailPlaceholder}
          aria-invalid={status === 'error'}
          aria-describedby={messageId}
          onChange={(e) => {
            setEmail(e.target.value);
            if (status !== 'loading') setStatus('idle');
          }}
        />
        <button className={buttonClass} type="submit" disabled={status === 'loading' || done}>
          <span>{label}</span>
          <Arrow />
        </button>
      </form>
      <p id={messageId} className={`msg${status === 'error' ? ' err' : done ? ' ok' : ''}`} aria-live="polite">
        {status === 'error' || done ? message : (
          <>
            {n.disclaimerBefore}
            <a href={p('/politique-de-confidentialite')} target="_blank" rel="noopener noreferrer">{n.disclaimerLink}</a>
            {n.disclaimerAfter}
          </>
        )}
      </p>
    </>
  );
}

export function HomeNewsletter() {
  const { t } = useLocale();
  const n = t.shared.newsletter;
  return (
    <section className="nw dsec" id="newsletter">
      <div className="fr clipin nlimg">
        <Photo name="actualite-osmoz" sizes="(max-width:760px) 90vw, 39vw" loading="lazy" alt={t.home.photos.newsletter} />
      </div>
      <div className="tx">
        <p className="k">{n.kicker}</p>
        <h2 className="t rv">{n.headline}</h2>
        <p className="sub rv">{n.description}</p>
        <Form source="home" buttonClass="pill" formClass="rv" />
      </div>
    </section>
  );
}

/**
 * Pop-up newsletter de l'accueil : une carte en bas à droite, sans voile.
 * Ordinateur : 4 s après l'arrivée. Téléphone : seulement une fois la mosaïque
 * et les moments passés. Ne revient plus après une fermeture ou une inscription.
 */
export function HomeNewsletterPopup() {
  const { t } = useLocale();
  const n = t.shared.newsletter;
  const [visible, setVisible] = useState(false);
  const closed = useRef(false);
  const card = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (localStorage.getItem(STORAGE_KEY)) return;
    const sync = () => {
      if (closed.current) return;
      const hero = document.getElementById('hero');
      const past = window.innerWidth > 760 || !hero || hero.getBoundingClientRect().bottom < window.innerHeight * 0.5;
      setVisible(past);
    };
    const timer = setTimeout(() => {
      sync();
      window.addEventListener('scroll', sync, { passive: true });
    }, 4000);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('scroll', sync);
    };
  }, []);

  const dismiss = () => {
    closed.current = true;
    localStorage.setItem(STORAGE_KEY, '1');
    setVisible(false);
  };

  useEffect(() => {
    if (card.current) card.current.inert = !visible;
    if (!visible) return;
    input.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && dismiss();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [visible]);

  return (
    <div className={`nlp${visible ? ' on' : ''}`} ref={card} role="dialog" aria-labelledby="nlp-titre" aria-hidden={!visible}>
      <Photo name="actualite-osmoz" sizes="(max-width:1400px) 150px, 180px" loading="lazy" className="ph" />
      <button className="x" type="button" aria-label={n.close} onClick={dismiss}>
        <svg viewBox="0 0 14 14" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M1 1l12 12M13 1 1 13" /></svg>
      </button>
      <div className="bd">
        <div className="pt">
          <p className="k">{n.kicker}</p>
          <h2 id="nlp-titre">{n.headline}</h2>
          <p className="ds">{n.description}</p>
        </div>
        <Form source="popup" buttonClass="go" inputRef={input} onSuccess={() => localStorage.setItem(STORAGE_KEY, '1')} />
      </div>
    </div>
  );
}
