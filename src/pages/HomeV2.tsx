import { useEffect, useRef, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import SEO from '../components/SEO';
import { useLocale } from '../i18n/context';
import { Arrow, Photo } from './home/Photo';
import { HomeNewsletter, HomeNewsletterPopup } from './home/HomeNewsletter';
import { PHOTOS, type PhotoName } from './home/photos';
import { startScene } from './home/scene';
import './home/home.css';

// Mosaïque : photo, vitesse (L, M, S), opacité, puis gauche (vw), haut (vh) et
// largeur (vw) sur ordinateur, et les mêmes sur téléphone. Le dernier champ
// garde les proportions d'origine ; sinon le cadre est vertical (0,77).
type Tile = readonly [PhotoName, 'L' | 'M' | 'S', number, number, number, number, number, number, number, true?];
const MOSAIC: readonly Tile[] = [
  ['bonne-nouvelle-salon-clair', 'M', 0.38, 40.9, -21.4, 13, 56, -14, 30],
  ['place-des-vosges', 'L', 1, 67, 13, 26, 38, 9, 58, true],
  ['equipe-ordinateur', 'M', 1, 3, 15, 13, 4, 10, 28],
  ['table-carreaux', 'M', 1, 28.4, 10, 12.6, 4, 32.5, 25, true],
  ['chaises-ambre', 'S', 1, 18.6, 25, 6.6, 12, 86, 17],
  ['bonne-nouvelle-cuisine', 'M', 1, 43.5, 35, 13, 35, 40, 30],
  ['salle-chaises-jaunes', 'M', 1, 2, 52, 13, 2, 62, 28],
  ['duo-canape', 'M', 1, 18, 60, 13, 68, 62, 30],
  ['grande-table', 'M', 1, 62, 58, 13, 36, 66, 28],
  ['rooftop', 'M', 1, 80, 55, 16.9, 68, 33, 28, true],
  ['cour-pavee', 'S', 0.35, 86, 82, 8.6, 72, 87, 22, true],
  ['escalier', 'S', 0.35, 22, 112, 6.6, 10, 104, 17],
  ['duplex-cuisine', 'M', 1, 30, 128, 13, 30, 126, 30],
  ['atelier', 'S', 0.35, 86, 140, 6.6, 8, 140, 17],
  ['salon-table-rose', 'L', 1, 48, 170, 20, 48, 168, 44],
];

// Une photo de fond par moment, dans l'ordre de t.home.moments.items.
const MOMENTS: readonly [PhotoName, string][] = [
  ['equipe-ordinateur', '50% 38%'],
  ['salon-table-rose', '50% 62%'],
  ['grande-table', '50% 62%'],
  ['coulisses-shooting', '50% 45%'],
];

// Fichiers officiels recolorés en bleu nuit (public/images/logos/bleu-nuit).
const LOGOS: readonly [string, string][] = [
  ['loreal', "L'Oréal"], ['cartier', 'Cartier'], ['google', 'Google'], ['hermes', 'Hermès'],
  ['bnp-paribas', 'BNP Paribas'], ['lvmh', 'LVMH'], ['sncf', 'SNCF'], ['diptyque', 'Diptyque'],
  ['dilitrust', 'DiliTrust'], ['publicis', 'Publicis'], ['maison-margiela', 'Maison Margiela'], ['hm', 'H&M'],
  ['natixis', 'Natixis'], ['the-bradery', 'The Bradery'], ['air-liquide', 'Air Liquide'],
  ['prime-video', 'Prime Video'], ['loccitane', "L'Occitane"], ['grdf', 'GRDF'],
];

// Le texte (tag, titre, pills, alt) vient de t.home.spaces[key].
const SPACES = [
  { key: 'bonneNouvelle', link: '/spaces/bonne-nouvelle-osmoz', photo: 'bonne-nouvelle-salon', small: 'bonne-nouvelle-pleniere', sizes: '(max-width:760px) max(90vw, 110vh), max(64vw, 148vh)', isNew: true },
  { key: 'duplex', link: '/spaces/duplex-osmoz', photo: 'duplex-salon', small: 'duplex-reunion', sizes: '(max-width:760px) max(90vw, 110vh), max(64vw, 149vh)', isNew: false },
] as const;

export default function HomeV2() {
  const { lang, t, p } = useLocale();
  const h = t.home;
  const page = useRef<HTMLDivElement>(null);

  // Relancé au changement de langue : les textes, donc les mesures, changent.
  useEffect(() => (page.current ? startScene(page.current) : undefined), [lang]);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: 'OSMOZ',
    description: h.jsonLd.description,
    url: 'https://osmoz-space.com',
    logo: 'https://osmoz-space.com/logo.png',
    image: 'https://osmoz-space.com/images/Loft/2%20Salon%20pleiniere%202.jpg',
    telephone: '+33675186932',
    email: 'contact@osmoz-space.com',
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Paris',
      addressRegion: 'Île-de-France',
      addressCountry: 'FR',
    },
    geo: { '@type': 'GeoCoordinates', latitude: 48.8566, longitude: 2.3522 },
    openingHours: 'Mo-Fr 08:00-22:00',
    priceRange: '€€€',
    currenciesAccepted: 'EUR',
    paymentAccepted: h.jsonLd.paymentAccepted,
    hasMap: 'https://maps.google.com/?q=Paris+France',
    sameAs: [
      'https://www.instagram.com/osmoz_space',
      'https://www.linkedin.com/company/osmoz',
    ],
    makesOffer: [
      { '@type': 'Offer', name: 'Le Loft OSMOZ', description: h.jsonLd.offers.loft, url: `https://osmoz-space.com${p('/spaces/loft-osmoz')}` },
      { '@type': 'Offer', name: 'Le Duplex Haussmannien OSMOZ', description: h.jsonLd.offers.duplex, url: `https://osmoz-space.com${p('/spaces/duplex-osmoz')}` },
      { '@type': 'Offer', name: 'Le Penthouse OSMOZ', description: h.jsonLd.offers.penthouse, url: `https://osmoz-space.com${p('/spaces/penthouse-osmoz')}` },
      { '@type': 'Offer', name: 'Bonne Nouvelle OSMOZ', description: h.jsonLd.offers.bonneNouvelle, url: `https://osmoz-space.com${p('/spaces/bonne-nouvelle-osmoz')}` },
    ],
  };

  const homeFaqLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: h.jsonLd.faq.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
  };

  return (
    <>
      <SEO route="home" />
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
        <script type="application/ld+json">{JSON.stringify(homeFaqLd)}</script>
      </Helmet>

      <div className="ho" ref={page}>
        {/* ── Mosaïque, photo qui grandit, « Pour quels moments » ── */}
        <section id="hero">
          <div className="stage" id="stage">
            {MOSAIC.map(([name, speed, opacity, left, top, width, mLeft, mTop, mWidth, natural]) => (
              <Photo
                key={name}
                name={name}
                className="m"
                sizes={`(max-width:760px) ${mWidth}vw, ${width}vw`}
                data-s={speed}
                data-o={opacity}
                style={{
                  left: `${left}vw`,
                  top: `${top}vh`,
                  width: `${width}vw`,
                  '--ml': `${mLeft}vw`,
                  '--mt': `${mTop}vh`,
                  '--mw': `${mWidth}vw`,
                  ...(natural && { aspectRatio: `${PHOTOS[name].w}/${PHOTOS[name].h}` }),
                } as CSSProperties}
              />
            ))}

            <div className="title t" id="title">
              <h1>{h.hero.title}</h1>
              <p className="motto">{t.brand.motto}</p>
            </div>
            <div className="hcta" id="hcta">
              <Link className="pill big" to={p('/reservation')}>{h.hero.cta}<Arrow /></Link>
              <Link className="pill big line" to={p('/spaces')}>{h.spacesSection.discover}<Arrow /></Link>
            </div>

            <div className="zoom">
              <div className="win" id="win">
                <Photo name="photo-centrale" id="gi" sizes="max(100vw, 87vh)" cap={800} />
                <Photo name="photo-centrale" id="gf" sizes="max(100vw, 87vh)" later />
                <div className="veil" id="veil" />
                <div className="bgw" id="bgw">
                  {MOMENTS.map(([name, objectPosition]) => (
                    <Photo key={name} name={name} className="bgm" sizes="max(100vw, 104vh)" cap={1440} later style={{ objectPosition }} />
                  ))}
                  <div className="veil2" />
                </div>
              </div>
              <div className="dk">
                <div className="lines" id="lines">
                  <div className="rule" />
                  <div className="vert" />
                  <span className="n" id="num">01</span>
                  <span className="w">{h.moments.kicker}</span>
                </div>
                <div className="rowclip">
                  <div className="row t" id="row">
                    {h.moments.items.map((m, i) => <h3 key={i}>{m.title}</h3>)}
                  </div>
                </div>
                <div className="txt" id="txt">
                  {h.moments.items.map((m, i) => <p key={i}>{m.text}</p>)}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── Ruban des marques : deux passages, le second est décoratif ── */}
        <section className="rb" aria-label={h.logos.kicker}>
          <p className="lbl">{h.logos.kicker}</p>
          <div className="stg">
            <div className="w3">
              {[...LOGOS, ...LOGOS].map(([file, name], i) => (
                <div className="cd" key={i}>
                  <span className="lg">
                    <img data-src={`/images/logos/bleu-nuit/${file}.webp`} alt={i < LOGOS.length ? name : ''} decoding="async" />
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Deux lieux ── */}
        <section className="va" id="lieux">
          <div className="hd2">
            <p className="k">{h.spacesSection.kicker}</p>
            <h2 className="t rv">{h.spacesSection.subtitle}</h2>
          </div>
          {SPACES.map((space, i) => {
            const s = h.spaces[space.key];
            return (
              <article className={i % 2 ? 'vr r' : 'vr'} key={space.key}>
                <Link to={p(space.link)} className="fr clipin" aria-label={s.title}>
                  <Photo name={space.photo} sizes={space.sizes} loading="lazy" alt={s.alt} data-par=".09" />
                </Link>
                <div className="tx rv">
                  <h3 className="t">
                    {s.title}
                    {space.isNew && <span className="badge">{h.spacesSection.newBadge}</span>}
                  </h3>
                  <p className="tag">{s.tag}</p>
                  <p className="st">{s.stats}</p>
                  <ul className="pl">{s.pills.map((pill) => <li key={pill}>{pill}</li>)}</ul>
                  <Link className="more ul" to={p(space.link)}>{h.spacesSection.view}<Arrow /></Link>
                </div>
                <Photo name={space.small} className="sm" sizes="(max-width:760px) 58vw, 27vw" loading="lazy" data-par="-.22" />
              </article>
            );
          })}
          <div className="all">
            <Link className="pill big" to={p('/spaces')}>{h.spacesSection.discoverAll}<Arrow /></Link>
          </div>
        </section>

        <HomeNewsletter />
        <div className="tband" />

        {/* ── Votre prochaine journée d'équipe ── */}
        <section className="jr">
          <h2>
            <span className="ln t" data-mx="-9">{h.ctaBand.title[0]} </span>
            <span className="ln t c" data-mx="8">{h.ctaBand.title[1]}</span>
          </h2>
          <div className="bot">
            <p>{h.ctaBand.subtitle}</p>
            <Link className="pill" to={p('/reservation')}>{h.ctaBand.cta}<Arrow /></Link>
          </div>
        </section>

        {/* ── Comment ça marche ── */}
        <section className="hw">
          <div className="hd2">
            <p className="k">{h.how.kicker}</p>
            <h2 className="t rv">{h.how.title}</h2>
          </div>
          <div className="etapes">
            <span className="line"><i /></span>
            <ol>
              {h.steps.map((step) => (
                <li key={step.number}>
                  <span className="n">{step.number}</span>
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ── Prêt à sortir du bureau ? ── */}
        <section className="fn dsec">
          <p className="k">{h.finalCta.kicker}</p>
          <h2 className="t rv">{h.finalCta.title}</h2>
          <Link className="pill w" to={p('/reservation')}>{h.finalCta.cta}<Arrow /></Link>
          <div className="fr">
            <Photo name="jardin-penthouse" sizes="(max-width:760px) max(100vw, 117vh), max(100vw, 155vh)" loading="lazy" alt={h.photos.garden} />
          </div>
        </section>
        <div className="tband" />

        <Link className="cta" to={p('/reservation')}>
          {t.nav.book}
          <svg viewBox="0 0 10 10" stroke="currentColor" aria-hidden="true"><path d="M5 0v10M0 5h10" /></svg>
        </Link>
        <HomeNewsletterPopup />
      </div>
    </>
  );
}
