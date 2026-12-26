import SEO from '../components/SEO';
import { useLocale } from '../i18n/context';
import { Link, useNavigate } from 'react-router';
import { useState, useRef, useEffect } from 'react';
import NewsletterForm from '../components/NewsletterForm';
import { Arrow, Photo } from './home/Photo';
import './home/home.css';
import './lieux/lieux.css';
import './apropos.css';
import { Pic } from './lieux/Pic';
import type { LieuPhoto } from './lieux/photos';
import { usePage } from './lieux/usePage';

// Photos des cartes : des photos OSMOZ (tables dressées, cuisines, moments partagés), attribuées par rang.
// Douze photos, donc jamais la même sur deux cartes voisines (ni côte à côte, ni l'une sous l'autre).
const CARTES: readonly LieuPhoto[] = [
  'dx-cuisine-4', 'lf-09', 'dx-diner-1', 'xp-fleur', 'dx-cuisine-6', 'pt-rooftop-30',
  'dx-diner-3', 'lp-g13', 'dx-salon-8', 'bn-g04', 'dx-cuisine-2', 'xp-flou-7',
];

// Fallback statique : si l'API BabyLoveGrowth est down ou vide, on garde
// les 3 publications LinkedIn historiques pour que la page reste vivante.
type Card = {
  num: string;
  titre: string;
  date: string;
  description: string;
  contenu: string;
  lien: string;
  external: boolean;
  image?: string;
};

const fallbackArticles: Card[] = [
  {
    num: '01',
    titre: "Les leviers d'un événement réussi",
    date: '27 avril 2026',
    description:
      "Découvrez comment la réussite d'un événement professionnel dépend des moments informels, de l'expérience émotionnelle et du lieu. 87% des collaborateurs apprennent à travers les interactions informelles.",
    contenu:
      "Cet article explore les trois leviers clés : les espaces informels où émergent les meilleures idées, l'impact émotionnel basé sur les neurosciences, et l'importance du lieu dans la qualité des interactions. L'indicateur de succès n'est pas le budget, mais ce que ça produit en termes d'interactions, d'idées et de décisions.",
    lien: 'https://www.linkedin.com/pulse/les-leviers-dun-%C3%A9v%C3%A9nement-r%C3%A9ussi-osmozspace-p5ezf/?trackingId=a8rxagUNRWegdlfZSL%2B%2FEg%3D%3D',
    external: true,
  },
  {
    num: '02',
    titre: 'Et si vos formations ne dépendaient pas seulement du contenu… mais du contexte ?',
    date: '4 mai 2026',
    description:
      "Les formations efficaces dépassent la qualité du contenu. Découvrez les cinq éléments clés, dont le rôle crucial de l'environnement physique.",
    contenu:
      "La réussite des formations dépend de l'engagement du leadership, de l'apprentissage collaboratif, des formats mixtes, et surtout de l'environnement physique. Un environnement quotidien limite la concentration, tandis que des lieux différents stimulent l'attention et la clarté mentale.",
    lien: 'https://www.linkedin.com/pulse/et-si-vos-formations-ne-d%C3%A9pendaient-pas-seulement-du-contenu-ppnxf/?trackingId=xdd9SaCHRLijTAeEjvqozA%3D%3D',
    external: true,
  },
  {
    num: '03',
    titre: "Séminaire, team building, codir… comment convaincre les sceptiques d'y mettre le budget ?",
    date: '20 mai 2026',
    description:
      'Maîtrisez les arguments pour sécuriser le budget de vos événements en les positionnant comme investissements stratégiques avec ROI mesurable.',
    contenu:
      "Apprenez à framer vos événements comme des investissements business avec des KPIs concrets : augmentation de performance commerciale, lead generation, NPS, cost-per-lead. Les chiffres seuls ne suffisent pas—positionnez vos événements comme stratégiques plutôt que discrétionnaires.",
    lien: 'https://www.linkedin.com/pulse/s%C3%A9minaire-team-building-codir-comment-convaincre-les-sceptiques-zzx9e/?trackingId=U84vPmGzRBuH2bAOUgsOEw%3D%3D',
    external: true,
  },
];

const FR_MONTHS = [
  'janvier',
  'février',
  'mars',
  'avril',
  'mai',
  'juin',
  'juillet',
  'août',
  'septembre',
  'octobre',
  'novembre',
  'décembre',
];

function formatFrDate(iso: string | null | undefined): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '';
  return `${d.getDate()} ${FR_MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

// Shape « lâche » de l'API : on ne sait pas exactement quels champs
// BabyLoveGrowth retourne donc on lit défensivement.
type ApiArticle = {
  id?: string | number;
  title?: string;
  slug?: string;
  meta_description?: string;
  excerpt?: string;
  created_at?: string;
  publishedAt?: string;
  hero_image_url?: string | null;
};

const pubDate = (a: ApiArticle): string | undefined => a.publishedAt ?? a.created_at;

function mapToCard(article: ApiArticle, index: number): Card | null {
  if (!article.slug || !article.title) return null;
  return {
    num: String(index + 1).padStart(2, '0'),
    titre: article.title,
    date: formatFrDate(pubDate(article)),
    description: article.meta_description ?? '',
    contenu: article.excerpt ?? '',
    lien: `/articles/${article.slug}`,
    external: false,
    image: article.hero_image_url || undefined,
  };
}

export default function Articles() {
  const navigate = useNavigate();
  const { p, t, lang } = useLocale();
  const h = t.home;
  const page = useRef<HTMLDivElement>(null);
  usePage(page, lang);

  const [cards, setCards] = useState<Card[]>(fallbackArticles);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        // Fichiers statiques générés au build (scripts/sync-articles.mjs) —
        // jamais d'appel direct à l'API rate-limitée depuis le client.
        const res = await fetch('/data/articles.json');
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const payload = (await res.json()) as { articles?: ApiArticle[] };
        const list = payload.articles ?? [];
        if (!Array.isArray(list) || list.length === 0) {
          if (!cancelled) setLoading(false);
          return;
        }
        // Tri par date décroissante avant numérotation.
        const sorted = [...list].sort((a, b) => {
          const ta = pubDate(a) ? new Date(pubDate(a) as string).getTime() : 0;
          const tb = pubDate(b) ? new Date(pubDate(b) as string).getTime() : 0;
          return tb - ta;
        });
        const mapped = sorted.map(mapToCard).filter((c): c is Card => c !== null);
        if (!cancelled && mapped.length > 0) setCards(mapped);
      } catch {
        // En cas d'erreur on garde le fallback affiché par défaut.
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <>
      <SEO route="articles" />

      <div className="ho edt art" ref={page}>
        {/* ── Ouverture ── */}
        <section className="ouv dsec">
          <Pic name="dx-diner-3" sizes="max(100vw, 141vh)" alt="Articles OSMOZ" loading="eager" fetchPriority="high" />
          <div className="tt">
            <p className="k">L'actualité OSMOZ</p>
            <h1 className="t">Newsletter</h1>
            <p className="ou">
              Découvrez nos articles directement sur LinkedIn : Les leviers d'un événement réussi, l'importance du contexte en formation, comment justifier votre budget ?
            </p>
          </div>
          <p className="ahs"><span>Défiler</span></p>
        </section>

        {/* ── Inscription à la newsletter ── */}
        <section className="nw enl dsec">
          <div className="fr rv nlimg">
            <Photo name="actualite-osmoz" sizes="(max-width:760px) 90vw, 39vw" loading="lazy" alt={h.photos.newsletter} />
          </div>
          <div className="tx">
            <NewsletterForm source="articles" submitLabel="Je m’inscris" />
          </div>
        </section>

        {/* ── Les articles ── */}
        <section className="al">
          <div className="alh">
            <p className="k">L'actualité OSMOZ</p>
            <h2 className="t rv">Nos articles sur <em>l'événementiel corporate</em></h2>
          </div>
          {loading ? (
            <div className="alg">
              {[0, 1, 2].map((i) => <div key={i} aria-hidden="true" className="alw" />)}
            </div>
          ) : (
            <div className="alg">
              {cards.map((article, rang) => (
                <article key={`${article.num}-${article.lien}`} className="alc">
                  {!article.external && (
                    <Link to={article.lien} className="alp" tabIndex={-1} aria-hidden="true">
                      <Pic name={CARTES[rang % CARTES.length]} sizes="(max-width:760px) 90vw, (max-width:1100px) 46vw, 30vw" alt="" loading="lazy" />
                    </Link>
                  )}
                  <p className="alm"><span className="enu">{article.num}</span><span className="ald">{article.date}</span></p>
                  <h3 className="t">{article.titre}</h3>
                  <p className="txt2 ale">{article.description}</p>
                  <p className="txt2 alx">{article.contenu}</p>
                  {article.external ? (
                    <a href={article.lien} target="_blank" rel="noopener noreferrer" className="pill">
                      Lire sur LinkedIn<Arrow />
                    </a>
                  ) : (
                    <button type="button" onClick={() => navigate(article.lien)} className="pill">
                      Lire l'article<Arrow />
                    </button>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>

        {/* ── Organiser un événement ── */}
        <section className="ac">
          <p className="k">Prêt à organiser votre événement ?</p>
          <h2 className="t rv">
            Transformez vos idées<br />
            <em>en événements mémorables.</em>
          </h2>
          <div className="eac">
            <button type="button" className="pill" onClick={() => navigate(p('/reservation'))}>
              Faire une demande<Arrow />
            </button>
            <button type="button" className="pill" onClick={() => navigate(p('/contact'))}>
              Nous contacter<Arrow />
            </button>
          </div>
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
      </div>
    </>
  );
}
