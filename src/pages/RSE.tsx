import { useRef } from 'react';
import { Link, useNavigate } from 'react-router';
import SEO from '../components/SEO';
import { useLocale } from '../i18n/context';
import { HomeNewsletterPopup } from './home/HomeNewsletter';
import { Arrow, Photo } from './home/Photo';
import './home/home.css';
import './lieux/lieux.css';
import './apropos.css';
import { usePage } from './lieux/usePage';

// Le texte vient de t.rse ; ne restent ici que les numéros.
const pillarNumbers = ['01', '02', '03', '04'];
const commitmentNumbers = ['01', '02', '03'];

export default function RSE() {
  const navigate = useNavigate();
  const { t, p, lang } = useLocale();
  const r = t.rse;
  const h = t.home;
  const page = useRef<HTMLDivElement>(null);
  usePage(page, lang);

  return (
    <>
      <SEO route="rse" />

      <div className="ho edt rse" ref={page}>
        {/* ── Ouverture ── */}
        <section className="rh dsec">
          <span className="rw t" aria-hidden="true">{r.hero.watermark}</span>
          <div className="rt">
            <p className="k">{r.hero.kicker}</p>
            <h1 className="t">
              {r.hero.titleLine1}<br />
              {r.hero.titleLine2Before}<em>{r.hero.titleLine2Em}</em><br />
              {r.hero.titleLine3}
            </h1>
            <p className="ri">{r.hero.text}</p>
            <div className="eac">
              <button type="button" className="pill w" onClick={() => document.getElementById('piliers')?.scrollIntoView({ behavior: 'smooth' })}>
                {r.hero.ctaPillars}<Arrow />
              </button>
              <button type="button" className="pill w" onClick={() => navigate(p('/reservation'))}>
                {r.hero.ctaBook} <span>→</span>
              </button>
            </div>
          </div>
          <p className="rbs"><span className="rs">{r.hero.scroll}</span><span>{r.hero.badge}</span></p>
        </section>

        {/* ── Manifeste ── */}
        <section className="rm">
          <p className="k">{r.manifesto.kicker}</p>
          <div>
            <p className="t rv rmt">
              {r.manifesto.titleBefore}
              <em>{r.manifesto.titleEm}</em>{r.manifesto.titleAfter}<br />
              {r.manifesto.titleLine2}
            </p>
            <p className="txt2 rmb">{r.manifesto.body}</p>
          </div>
        </section>

        {/* ── Piliers ── */}
        <section className="rp" id="piliers">
          <div className="rph">
            <p className="k">{r.pillarsSection.kicker}</p>
            <h2 className="t rv">{r.pillarsSection.titleLine1}<br />{r.pillarsSection.titleLine2}</h2>
          </div>
          <div className="rpg">
            {r.pillars.map((pillar, i) => (
              <div key={pillarNumbers[i]} className="rpi">
                <span className="enu">{pillarNumbers[i]}</span>
                <p className="t rpt">{pillar.title}</p>
                <p className="txt2">{pillar.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ── Actions : le mot en grand, puis ce que nous faisons ── */}
        <section className="ra">
          {r.actions.map((action) => (
            <div key={action.index} className="rai">
              <div className="raw">
                <span className="t">{action.word}</span>
                <span className="rag">{action.tag}</span>
              </div>
              <div className="rac">
                <div className="eix">{action.index}</div>
                <h3 className="t">{action.title}</h3>
                <p className="txt2">{action.body}</p>
                <div className="etg">
                  {action.tags.map((tag) => <span key={tag}>{tag}</span>)}
                </div>
              </div>
            </div>
          ))}
        </section>

        {/* ── Organiser un événement ── */}
        <section className="rc">
          <div className="rcl">
            <p className="k">{r.cta.kicker}</p>
            <h2 className="t rv">
              {r.cta.titleLine1}<br />
              {r.cta.titleLine2Before}<em>{r.cta.titleLine2Em}</em><br />
              {r.cta.titleLine3}
            </h2>
            <p className="txt2">{r.cta.text}</p>
            <div className="eac">
              <button type="button" className="pill" onClick={() => navigate(p('/reservation'))}>
                {r.cta.quote}<Arrow />
              </button>
              <Link to={p('/spaces')} className="pill">
                {r.cta.spaces}
              </Link>
            </div>
          </div>
          <ul className="rcr">
            {r.commitments.map((item, i) => (
              <li key={commitmentNumbers[i]}>
                <span className="enu">{commitmentNumbers[i]}</span>
                <div>
                  <p className="t rpt">{item.title}</p>
                  <p className="txt2">{item.desc}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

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
