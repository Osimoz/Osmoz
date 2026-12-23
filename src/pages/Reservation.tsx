import React, { useState, useEffect, useRef } from 'react';
import { Check } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import SEO from '../components/SEO';
import { useLocale } from '../i18n/context';
import { useSearchParams } from 'react-router';
import emailjs from '@emailjs/browser';
import { sendBookingRequest } from '../lib/bookingWebhook';
import { Arrow, Photo } from './home/Photo';
import './home/home.css';
import './lieux/lieux.css';
import './formulaires.css';
import type { LieuPhoto } from './lieux/photos';
import { Pic } from './lieux/Pic';
import { usePage } from './lieux/usePage';

// Habillage seulement : la photo d'ouverture de la fiche de chaque lieu, en fond.
const FONDS: Record<string, LieuPhoto> = { loft: 'lf-21', duplex: 'dx-salon-1', penthouse: 'pt-sejour-4', bonneNouvelle: 'bn-salon', laPlace: 'lp-s10' };

const EMAILJS_SERVICE_ID = 'service_5dizo3p';
const EMAILJS_TEMPLATE_ID = 'template_ffl7k88';
const EMAILJS_PUBLIC_KEY = '1Q_BLfh61Y9oi6ls_';

// Libellés dans t.reservation.spaces / t.reservation.timeSlots.
const spaceIds = ['loft', 'duplex', 'penthouse', 'bonneNouvelle', 'laPlace'] as const;
const timeSlotIds = ['morning', 'afternoon', 'fullday', 'evening'] as const;

const allGuestOptions = ['1–10', '11–20', '21–30', '31–40', '41+'];

type F = {
  firstName: string; lastName: string; phone: string; email: string; company: string;
  space: string; date: string; timeSlot: string; guests: string;
  services: string[]; comments: string;
  acceptDataPolicy: boolean; acceptNewsletter: boolean;
};
type Err = Partial<Record<keyof F, string>>;

export default function Reservation() {
  const { t, p, lang } = useLocale();
  const r = t.reservation;
  const [searchParams] = useSearchParams();
  const requestedSpace = searchParams.get('space') || '';
  const sp = (spaceIds as readonly string[]).includes(requestedSpace) ? requestedSpace : '';

  const [form, setForm] = useState<F>({
    firstName:'', lastName:'', phone:'', email:'', company:'',
    space: sp, date:'', timeSlot:'', guests:'', services:[], comments:'',
    acceptDataPolicy: false, acceptNewsletter: false,
  });
  const [errors, setErrors] = useState<Err>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitErr, setSubmitErr] = useState<string|null>(null);

  useEffect(() => { emailjs.init(EMAILJS_PUBLIC_KEY); }, []);
  useEffect(() => { if (sp) setForm(f => ({ ...f, space: sp })); }, [sp]);

  const set = (k: keyof F, v: string) => {
    setForm(f => ({
      ...f,
      [k]: v,
      ...(k === 'space' && v === 'bonneNouvelle' && ['31–40', '41+'].includes(f.guests) ? { guests: '' } : {}),
    }));
    setErrors(e => ({ ...e, [k]: undefined }));
  };
  const guestOptions = form.space === 'bonneNouvelle' ? allGuestOptions.slice(0, 3) : allGuestOptions;
  const onChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    set(e.target.name as keyof F, e.target.value);
  const toggleService = (s: string) =>
    setForm(f => ({ ...f, services: f.services.includes(s) ? f.services.filter(x=>x!==s) : [...f.services,s] }));
  const toggleCheckbox = (field: 'acceptDataPolicy' | 'acceptNewsletter') =>
    setForm(f => ({ ...f, [field]: !f[field] }));

  const validate = (): Err => {
    const e: Err = {};
    if (!form.firstName.trim()) e.firstName = r.validation.required;
    if (!form.lastName.trim())  e.lastName  = r.validation.required;
    if (!form.phone.trim())     e.phone     = r.validation.required;
    if (!form.email.trim())     e.email     = r.validation.required;
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = r.validation.invalidEmail;
    if (!form.company.trim())   e.company   = r.validation.required;
    if (!form.acceptDataPolicy) e.acceptDataPolicy = r.validation.accept;
    return e;
  };

  const handleSubmit = async () => {
    const errs = validate();
    if (Object.keys(errs).length) {
      setErrors(errs);
      document.querySelector('[data-error]')?.scrollIntoView({ behavior:'smooth', block:'center' });
      return;
    }
    setSubmitting(true); setSubmitErr(null);
    // E-mail interne (équipe OSMOZ) : reste en français, marqué (EN) si la
    // demande vient du site anglais. Les valeurs choisies gardent leur libellé affiché.
    const spaceLabel  = (spaceIds as readonly string[]).includes(form.space) ? r.spaces[form.space as typeof spaceIds[number]].label : (form.space ? form.space : 'Non précisé');
    const slot        = (timeSlotIds as readonly string[]).includes(form.timeSlot) ? r.timeSlots[form.timeSlot as typeof timeSlotIds[number]] : undefined;
    const timeLabel   = slot?.label || '';
    const timeHours   = slot?.hours || '';
    try {
      // La demande part par deux voies en même temps : la fonction du site
      // (qui la transmet à Make) et l'e-mail interne. L'échec de l'une ne
      // bloque jamais l'autre ; le client ne voit une erreur que si aucune
      // des deux n'est arrivée.
      const requestPromise = sendBookingRequest({
        source: 'site_reservation',
        submitted_at: new Date().toISOString(),
        lang,
        page_url: window.location.href,
        first_name: form.firstName.trim(),
        last_name: form.lastName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        company: form.company.trim(),
        space_id: form.space,
        space_label: (spaceIds as readonly string[]).includes(form.space) ? spaceLabel : '',
        date: form.date,
        time_slot_id: form.timeSlot,
        time_slot_label: timeLabel,
        time_slot_hours: timeHours,
        guests: form.guests,
        services: form.services,
        comments: form.comments,
        newsletter_opt_in: form.acceptNewsletter,
      });

      const emailPromise = emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, {
        from_name: `${form.firstName} ${form.lastName}`,
        reply_to: form.email,
        phone: form.phone,
        company: form.company,
        subject: `Réservation — ${spaceLabel}${lang === 'en' ? ' (EN)' : ''}`,
        space: spaceLabel || 'Non précisé',
        date: form.date || 'Non précisée',
        time_slot: timeLabel ? `${timeLabel} (${timeHours})` : 'Non précisé',
        guests: form.guests ? `${form.guests} pers.` : 'Non précisé',
        services: form.services.length ? form.services.join(', ') : 'Aucun',
        comments: form.comments || 'Aucun',
      }).then(() => true, () => false);

      // Newsletter : jamais bloquante, ne doit pas faire échouer une demande.
      if (form.acceptNewsletter) {
        fetch('/.netlify/functions/subscribe-newsletter', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ email: form.email, source: 'reservation', pageUrl: window.location.href }),
          keepalive: true,
        }).catch(err => console.warn('[newsletter] échec', err));
      }

      const [requestOk, emailOk] = await Promise.all([requestPromise, emailPromise]);
      if (!requestOk && !emailOk) {
        setSubmitErr(r.submitError);
        return;
      }
      setSubmitted(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setSubmitErr(r.submitError);
    } finally { setSubmitting(false); }
  };

  // ── Habillage : fond photo qui suit l'espace choisi (aucun effet sur les données) ──
  const page = useRef<HTMLDivElement>(null);
  usePage(page, lang);
  const [seen, setSeen] = useState<string[]>(sp ? [sp] : []);
  const [loaded, setLoaded] = useState<string[]>([]);
  const [shown, setShown] = useState(sp);
  useEffect(() => {
    if (form.space && !seen.includes(form.space)) setSeen(x => [...x, form.space]);
    // La photo précédente reste en place tant que la nouvelle n'est pas chargée.
    if (!form.space || loaded.includes(form.space)) setShown(form.space);
  }, [form.space, seen, loaded]);
  const fond = (
    <div className="fdp" aria-hidden="true">
      <i className="dsec" />
      <div>
        <Photo name="jardin-penthouse" sizes="max(100vw, 155vh)" alt="" loading={sp ? 'lazy' : 'eager'} className={shown ? '' : 'on'} />
        {seen.filter(id => FONDS[id]).map(id => (
          <Pic key={id} name={FONDS[id]} sizes="max(100vw, 150vh)" alt="" className={shown === id ? 'on' : ''} onLoad={() => setLoaded(x => (x.includes(id) ? x : [...x, id]))} />
        ))}
      </div>
    </div>
  );
  // Le nom du lieu, en grand sur la photo : il change avec elle.
  const lieu = (
    <div className="lieu" aria-hidden="true">
      {spaceIds.map(id => (
        <p key={id} className={shown === id ? 'on' : ''}><b className="t">{r.spaces[id].label}</b><span>{r.spaces[id].sub}</span></p>
      ))}
    </div>
  );

  if (submitted) return (
    <>
      <Helmet><html lang={lang} /><title>{r.sent.metaTitle}</title></Helmet>
      <div className={`ho frm v2`} ref={page}>
        {fond}
        <div className="bloc fin" role="status">
          <span className="rond"><Check strokeWidth={1.5} /></span>
          <h1 className="t">{r.sent.title}</h1>
          <p className="par">{r.sent.textBefore}<strong>{r.sent.textStrong}</strong>{r.sent.textAfter}</p>
          <a href={p('/')} className="btn">{r.sent.home}</a>
        </div>
      </div>
    </>
  );

  const L = ({ t, opt }: { t: string; opt?: boolean }) => (
    <span className="lb">{t}{opt ? <small>{r.optional}</small> : <i>*</i>}</span>
  );
  const champ = (name: 'firstName' | 'lastName' | 'phone' | 'email' | 'company', type: string, label: string) => (
    <div className="ch" data-error={errors[name] ? true : undefined}>
      <label>
        <L t={label} />
        <input type={type} name={name} value={form[name]} onChange={onChange} aria-invalid={errors[name] ? true : undefined} />
      </label>
      {errors[name] && <p className="er" role="alert">{errors[name]}</p>}
    </div>
  );

  return (
    <>
      <SEO route="reservation" />
      <div className={`ho frm v2`} ref={page}>
        {fond}

        {/* Téléphone : le bouton d'envoi reste accessible en bas de l'écran */}
        <div className="envoi-fixe">
          <button type="button" className="btn" onClick={handleSubmit} disabled={submitting}>
            {submitting ? r.sending : r.submit}
            {!submitting && <Arrow />}
          </button>
        </div>

        <div className="scene">
          {/* Sur la photo : le titre, et le nom du lieu choisi */}
          <header className="gauche">
            <p className="k">{r.header.kicker}</p>
            <h1 className="t">{r.header.title}</h1>
            <p className="par">{r.header.subtitle}</p>
            {lieu}
          </header>

        <div className="bloc">
          <div className="colz">
            {/* Vos coordonnées */}
            <div className="col">
              <p className="sec">{r.sections.details}</p>
              <div className="paire">
                {champ('firstName', 'text', r.fields.firstName)}
                {champ('lastName', 'text', r.fields.lastName)}
              </div>
              <div className="paire">
                {champ('phone', 'tel', r.fields.phone)}
                {champ('email', 'email', r.fields.email)}
              </div>
              {champ('company', 'text', r.fields.company)}

              <div className="ch" role="group" aria-label={r.fields.services}>
                <L t={r.fields.services} opt />
                <div className="puces">
                  {r.services.map(s => {
                    const on = form.services.includes(s);
                    return (
                      <button key={s} type="button" className={on ? 'on' : ''} aria-pressed={on} onClick={() => toggleService(s)}>
                        {on && <Check strokeWidth={2.5} />}
                        {s}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Votre événement */}
            <div className="col">
              <p className="sec">{r.sections.event}</p>

              <div className="ch" role="group" aria-label={r.fields.space}>
                <L t={r.fields.space} opt />
                <div className="choix">
                  {spaceIds.map(id => (
                    <button key={id} type="button" className={form.space===id ? 'on' : ''} aria-pressed={form.space===id} onClick={() => set('space', form.space===id ? '' : id)}>
                      <span>
                        <b>{r.spaces[id].label}</b>
                        <span>{r.spaces[id].sub}</span>
                      </span>
                      {form.space===id && <Check strokeWidth={2} />}
                    </button>
                  ))}
                </div>
              </div>

              <div className="paire">
                <div className="ch">
                  <label>
                    <L t={r.fields.date} opt />
                    <input type="date" name="date" value={form.date} onChange={onChange}
                      min={new Date().toISOString().split('T')[0]} />
                  </label>
                </div>
                <div className="ch">
                  <label>
                    <L t={r.fields.guests} opt />
                    <select name="guests" value={form.guests} onChange={onChange}>
                      <option value="">–</option>
                      {guestOptions.map(o => <option key={o} value={o}>{o} {r.fields.guestsSuffix}</option>)}
                    </select>
                  </label>
                </div>
              </div>

              <div className="ch" role="group" aria-label={r.fields.timeSlot}>
                <L t={r.fields.timeSlot} opt />
                <div className="choix c4">
                  {timeSlotIds.map(id => (
                    <button key={id} type="button" className={form.timeSlot===id ? 'on' : ''} aria-pressed={form.timeSlot===id} onClick={() => set('timeSlot', form.timeSlot===id ? '' : id)}>
                      <span>
                        <b>{r.timeSlots[id].label}</b>
                        <span>{r.timeSlots[id].hours}</span>
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="ch">
                <label>
                  <L t={r.fields.comments} opt />
                  <textarea name="comments" value={form.comments} onChange={onChange} rows={2}
                    placeholder={r.fields.commentsPlaceholder} />
                </label>
              </div>
            </div>
          </div>

          {/* Consentements */}
          <div className="cons">
            <div className="coche" data-error={errors.acceptDataPolicy ? true : undefined}>
              <input
                type="checkbox"
                id="accept-data-policy"
                checked={form.acceptDataPolicy}
                onChange={() => toggleCheckbox('acceptDataPolicy')}
                aria-invalid={errors.acceptDataPolicy ? true : undefined}
                required
              />
              <label htmlFor="accept-data-policy">
                {r.consent.dataBefore}
                <a href={p('/politique-de-confidentialite')} target="_blank" rel="noopener noreferrer">
                  {r.consent.dataLink}
                </a>
                {r.consent.dataAfter} <i>*</i>
              </label>
            </div>
            {errors.acceptDataPolicy && <p className="er" role="alert">{errors.acceptDataPolicy}</p>}
            <div className="coche">
              <input
                type="checkbox"
                id="accept-newsletter"
                checked={form.acceptNewsletter}
                onChange={() => toggleCheckbox('acceptNewsletter')}
              />
              <label htmlFor="accept-newsletter">
                {r.consent.newsletter}
              </label>
            </div>
          </div>

          {submitErr && <p className="er gd" role="alert">{submitErr}</p>}

          <div className="pied">
            <p>
              {r.footer.requiredBefore}<i>*</i>{r.footer.requiredAfter}
            </p>
            <button type="button" className="btn" onClick={handleSubmit} disabled={submitting}>
              {submitting ? r.sending : r.submit}
              {!submitting && <Arrow />}
            </button>
          </div>
        </div>
        </div>
      </div>
    </>
  );
}
