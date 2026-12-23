import React, { useState, useEffect } from 'react';
import { Mail, Phone, ArrowRight } from 'lucide-react';
import emailjs from '@emailjs/browser';
import SEO from '../components/SEO';
import { useLocale } from '../i18n/context';
import { Link } from 'react-router-dom';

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

  return (
    <>
      <SEO route="contact" />

      <div className="pt-32 pb-24 bg-[#fbfbf3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* Header */}
          <div className="max-w-2xl mb-16">
            <p className="text-xs font-normal uppercase tracking-[0.3em] text-[#862637] mb-4">
              {c.kicker}
            </p>
            <h1
              className="t-h1 text-h1 text-[#01142a] mb-5"
            >
              {c.title}
            </h1>
            <p className="text-base font-normal text-gray-500 leading-relaxed">
              {c.introBefore}
              <Link to={p('/reservation')} className="text-[#862637] underline underline-offset-4 hover:text-[#01142a] transition-colors">
                {c.introLink}
              </Link>
              {c.introAfter}
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-16 max-w-5xl">
            {/* Form */}
            <div className="bg-white rounded-3xl border border-[#e5e5e5] p-8 sm:p-10">
              {isSubmitted ? (
                <div className="text-center py-8">
                  <svg className="h-14 w-14 mx-auto mb-5" viewBox="0 0 20 20" fill="currentColor" style={{ color: '#862637' }}>
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <h3 className="text-xl font-normal text-[#01142a] mb-3">{c.sent.title}</h3>
                  <p className="text-sm font-light text-gray-500 mb-6">
                    {c.sent.text}
                  </p>
                  <button
                    onClick={() => setIsSubmitted(false)}
                    className="btn-label bg-[#862637] text-[#fee1d4] px-6 py-3 rounded-xl text-xs uppercase hover:bg-[#01142a] hover:text-white transition-all duration-300"
                  >
                    {c.sent.again}
                  </button>
                </div>
              ) : (
                <div className="space-y-6">
                  <h2 className="text-lg font-normal text-[#01142a] mb-2">{c.form.title}</h2>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-light uppercase tracking-[0.15em] text-gray-500">{c.form.lastName}</label>
                      <input
                        type="text"
                        name="lastName"
                        value={form.lastName}
                        onChange={handleChange}
                        className="w-full bg-transparent border-0 border-b border-gray-200 px-0 py-2 text-base text-[#01142a] focus:border-[#862637] focus:ring-0 transition-colors"
                        style={{ outline: 'none', boxShadow: 'none' }}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-xs font-light uppercase tracking-[0.15em] text-gray-500">{c.form.firstName}</label>
                      <input
                        type="text"
                        name="firstName"
                        value={form.firstName}
                        onChange={handleChange}
                        className="w-full bg-transparent border-0 border-b border-gray-200 px-0 py-2 text-base text-[#01142a] focus:border-[#862637] focus:ring-0 transition-colors"
                        style={{ outline: 'none', boxShadow: 'none' }}
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-light uppercase tracking-[0.15em] text-gray-500">{c.form.email}</label>
                    <input
                      type="email"
                      name="email"
                      value={form.email}
                      onChange={handleChange}
                      className="w-full bg-transparent border-0 border-b border-gray-200 px-0 py-2 text-base text-[#01142a] focus:border-[#862637] focus:ring-0 transition-colors"
                      style={{ outline: 'none', boxShadow: 'none' }}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="contact-space" className="block text-xs font-light uppercase tracking-[0.15em] text-gray-500">{c.form.space}</label>
                    <select
                      id="contact-space"
                      name="space"
                      value={form.space}
                      onChange={handleChange}
                      className="w-full bg-transparent border-0 border-b border-gray-200 px-0 py-2 text-base text-[#01142a] focus:border-[#862637] focus:ring-0 transition-colors"
                    >
                      <option value="">{c.form.anySpace}</option>
                      {(['loft', 'duplex', 'penthouse', 'bonneNouvelle', 'laPlace'] as const).map((space) => (
                        <option key={space} value={space}>{c.form.spaces[space]}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-light uppercase tracking-[0.15em] text-gray-500">{c.form.message}</label>
                    <textarea
                      name="message"
                      value={form.message}
                      onChange={handleChange}
                      rows={5}
                      className="w-full bg-transparent border-0 border-b border-gray-200 px-0 py-2 text-base text-[#01142a] focus:border-[#862637] focus:ring-0 resize-none transition-colors"
                      style={{ outline: 'none', boxShadow: 'none' }}
                    />
                  </div>

                  {error && <p className="text-red-500 text-sm font-light">{error}</p>}



                  <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={isSubmitting}
                    className="btn-label bg-[#862637] text-[#fee1d4] px-7 py-3.5 rounded-xl text-xs uppercase hover:bg-[#01142a] hover:text-white transition-all duration-300 inline-flex items-center gap-2 disabled:opacity-60"
                  >
                    {isSubmitting ? c.form.sending : c.form.send}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>

            {/* Coordonnées */}
            <div className="flex flex-col justify-center space-y-10">
              <div>
                <p className="text-xs font-normal uppercase tracking-[0.3em] text-[#862637] mb-6">{c.details.kicker}</p>
                <div className="space-y-5">
                  <a href="mailto:contact@osmoz-space.com" className="flex items-center gap-4 text-[#01142a] hover:text-[#862637] transition-colors">
                    <Mail className="h-5 w-5 flex-shrink-0" />
                    <span className="font-light text-sm">contact@osmoz-space.com</span>
                  </a>
                  <a href="tel:+33675186932" className="flex items-center gap-4 text-[#01142a] hover:text-[#862637] transition-colors">
                    <Phone className="h-5 w-5 flex-shrink-0" />
                    <span className="font-light text-sm">+33 6 75 18 69 32</span>
                  </a>
                </div>
              </div>

              <div className="border border-[#e5e5e5] rounded-2xl p-7 bg-white">
                <p className="text-xs font-normal uppercase tracking-[0.3em] text-gray-400 mb-3">{c.book.kicker}</p>
                <p className="text-sm font-light text-gray-500 leading-relaxed mb-5">
                  {c.book.text}
                </p>
                <Link
                  to={p('/reservation')}
                  className="btn-label inline-flex items-center gap-2 bg-[#01142a] text-white px-6 py-3 rounded-xl text-xs uppercase hover:bg-[#862637] hover:text-[#fee1d4] transition-all duration-300"
                >
                  {c.book.button}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
