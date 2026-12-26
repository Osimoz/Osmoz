import { useRef, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import SEO from '../components/SEO';
import { useLocale } from '../i18n/context';
import { Link } from 'react-router';
import type { RichSegment } from '../locales/fr/faq';
import { HomeNewsletterPopup } from './home/HomeNewsletter';
import { Arrow, Photo } from './home/Photo';
import './home/home.css';
import './lieux/lieux.css';
import './apropos.css';
import { usePage } from './lieux/usePage';

// Rend une réponse avec liens internes : segments texte + { text, to } (voir
// src/locales/fr/faq.ts), le chemin FR étant traduit par p().
function RichAnswer({ segments, p }: { segments: RichSegment[]; p: (frPath: string) => string }) {
  return (
    <p>
      {segments.map((seg, i) =>
        typeof seg === 'string' ? (
          seg
        ) : (
          <Link key={i} to={p(seg.to)} className="eln">
            {seg.text}
          </Link>
        ),
      )}
    </p>
  );
}

export default function QuestionsFrequentes() {
  const { t, p, lang } = useLocale();
  const f = t.faq;
  const h = t.home;
  const page = useRef<HTMLDivElement>(null);
  usePage(page, lang);
  const faqCategories = f.categories;
  const allItems = faqCategories.flatMap((c) => c.items);
  const [openKey, setOpenKey] = useState<string | null>(null);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: allItems.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };

  return (
    <>
      <SEO route="faq" />
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      </Helmet>

      <div className="ho edt faq" ref={page}>
        <div className="fq">
          <header className="fqg">
            <p className="k">{f.kicker}</p>
            <h1 className="t">{f.title}</h1>
            <p className="txt2">{f.intro}</p>
          </header>

          <div className="fqd">
            {faqCategories.map((cat) => (
              <section className="fqc" key={cat.label}>
                <p className="fql t">{cat.label}</p>
                {cat.items.map((item) => {
                  const key = `${cat.label}-${item.question}`;
                  const isOpen = openKey === key;
                  return (
                    <div key={key} className={isOpen ? 'fqi on' : 'fqi'}>
                      <button type="button" aria-expanded={isOpen} onClick={() => setOpenKey(isOpen ? null : key)}>
                        <span>{item.question}</span>
                        <i className="pm" aria-hidden="true" />
                      </button>
                      {isOpen && (
                        <div className="fqr txt2">
                          {item.rich ? <RichAnswer segments={item.rich} p={p} /> : item.answer}
                        </div>
                      )}
                    </div>
                  );
                })}
              </section>
            ))}
          </div>
        </div>

        <section className="fn dsec">
          <p className="k">{h.finalCta.kicker}</p>
          <h2 className="t rv">{h.finalCta.title}</h2>
          <Link className="pill w" to={p('/reservation')}>{h.finalCta.cta}<Arrow /></Link>
          <div className="fr">
            <Photo name="jardin-penthouse" sizes="(max-width:760px) max(100vw, 117vh), max(100vw, 155vh)" loading="lazy" alt={h.photos.garden} />
          </div>
        </section>
        <div className="tband" />
        <HomeNewsletterPopup />
      </div>
    </>
  );
}
