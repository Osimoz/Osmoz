import React, { useState, useEffect, useRef } from 'react';
import { Mail, Phone } from 'lucide-react';
import emailjs from '@emailjs/browser';
import SEO from '../components/SEO';
import { useLocale } from '../i18n/context';
import { Link, useSearchParams } from 'react-router-dom';
import { Arrow, Photo } from './home/Photo';
import './home/home.css';
import './lieux/lieux.css';
import './formulaires.css';
import { usePage } from './lieux/usePage';

const EMAILJS_SERVICE_ID = 'service_5dizo3p';
const EMAILJS_TEMPLATE_ID = 'template_ttklrxv';
const EMAILJS_PUBLIC_KEY = '1Q_BLfh61Y9oi6ls_';

export default function Contact() {
  const { t, p, lang } = useLocale();
  const c = t.contact;
  useEffect(() => {
    emailjs.init(EMAILJS_PUBLIC_KEY);
  }, []);

  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', space: '', message: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    if (!form.firstName || !form.lastName || !form.email || !form.message) {
      setError(c.form.errorRequired);
      return;
    }
    setIsSubmitting(true);
    setError(null);
    try {
      await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, {
        from_name: `${form.firstName} ${form.lastName}`,
        reply_to: form.email,
        phone: '',
        company: '',
        // E-mail interne (équipe OSMOZ) : reste en français, marqué (EN) si la demande vient du site anglais.
        subject: lang === 'en' ? 'Message via page Contact (EN)' : 'Message via page Contact',
        space: form.space || 'Non précisé',
        message: form.message,
        to_email: 'contact@osmoz-space.com',
      });
      setIsSubmitted(true);
      setForm({ firstName: '', lastName: '', email: '', space: '', message: '' });
    } catch {
      setError(c.form.errorSend);
    } finally {
      setIsSubmitting(false);
    }
  };

  // ── Habillage (aucun effet sur les données). Deux fonds à comparer : photo (défaut) ou lin (?fond=lin). ──
  const lin = useSearchParams()[0].get('fond') === 'lin';
  const page = useRef<HTMLDivElement>(null);
  usePage(page, `${lang}${lin}`);

  return (
    <>
      <SEO route="contact" />

      <div className={`ho frm ctc ${lin ? 'lin' : 'dsec'}`} ref={page}>
        {!lin && (
          <div className="fdp" aria-hidden="true">
            <i className="dsec" />
            <div><Photo name="jardin-penthouse" sizes="max(100vw, 155vh)" alt="" className="on" /></div>
          </div>
        )}

        <div className="bloc">
          <header>
            <p className="k">{c.kicker}</p>
            <h1 className="t">{c.title}</h1>
            <p className="par">
              {c.introBefore}
              <Link to={p('/reservation')}>{c.introLink}</Link>
              {c.introAfter}
            </p>
          </header>

          <div className="colz">
            {/* Le message */}
            <div className="col">
              {isSubmitted ? (
                <div className="fin" role="status">
                  <span className="rond">
                    <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                  </span>
                  <h3 className="t">{c.sent.title}</h3>
                  <p className="par">{c.sent.text}</p>
                  <button type="button" className="lien" onClick={() => setIsSubmitted(false)}>{c.sent.again}</button>
                </div>
              ) : (
                <>
                  <h2 className="sec">{c.form.title}</h2>
                  <div className="paire">
                    <div className="ch">
                      <label>
                        <span className="lb">{c.form.lastName}</span>
                        <input type="text" name="lastName" value={form.lastName} onChange={handleChange} />
                      </label>
                    </div>
                    <div className="ch">
                      <label>
                        <span className="lb">{c.form.firstName}</span>
                        <input type="text" name="firstName" value={form.firstName} onChange={handleChange} />
                      </label>
                    </div>
                  </div>
                  <div className="ch">
                    <label>
                      <span className="lb">{c.form.email}</span>
                      <input type="email" name="email" value={form.email} onChange={handleChange} />
                    </label>
                  </div>
                  <div className="ch">
                    <label htmlFor="contact-space" className="lb">{c.form.space}</label>
                    <select id="contact-space" name="space" value={form.space} onChange={handleChange}>
                      <option value="">{c.form.anySpace}</option>
                      {(['loft', 'duplex', 'penthouse', 'bonneNouvelle'] as const).map((space) => (
                        <option key={space} value={space}>{c.form.spaces[space]}</option>
                      ))}
                    </select>
                  </div>
                  <div className="ch">
                    <label>
                      <span className="lb">{c.form.message}</span>
                      <textarea name="message" value={form.message} onChange={handleChange} rows={5} />
                    </label>
                  </div>
                  {error && <p className="er gd" role="alert">{error}</p>}
                  <button type="button" className="btn" onClick={handleSubmit} disabled={isSubmitting}>
                    {isSubmitting ? c.form.sending : c.form.send}
                    <Arrow />
                  </button>
                </>
              )}
            </div>

            {/* Coordonnées, puis la réservation, bien à part */}
            <div className="col cote">
              <div>
                <p className="sec">{c.details.kicker}</p>
                <a className="coo" href="mailto:contact@osmoz-space.com"><Mail strokeWidth={1.4} /><span>contact@osmoz-space.com</span></a>
                <a className="coo" href="tel:+33675186932"><Phone strokeWidth={1.4} /><span>+33 6 75 18 69 32</span></a>
              </div>
              <div className="resa2">
                <p className="t">{c.book.kicker}</p>
                <p className="par">{c.book.text}</p>
                <Link to={p('/reservation')} className="btn">
                  {c.book.button}
                  <Arrow />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
