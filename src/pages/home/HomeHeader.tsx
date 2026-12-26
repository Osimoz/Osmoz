import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { dictionaries } from '../../locales';
import { useLocale } from '../../i18n/context';
import { rememberLang } from '../../i18n/langChoice';
import { LANGS } from '../../i18n/paths';

/** Barre du haut de l'accueil. Les autres pages gardent <Navigation>. */
export function HomeHeader({ belowBanner = false }: { belowBanner?: boolean }) {
  const { lang, t, p, alt } = useLocale();
  const { pathname, search } = useLocation();
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);

  // Menu plein écran : page figée derrière, fermeture par Échap ou en passant
  // à une fenêtre large. `inert` sort le menu fermé de la navigation au clavier.
  useEffect(() => {
    if (menu.current) menu.current.inert = !open;
    if (!open) return;
    const { body } = document;
    const overflow = body.style.overflow;
    body.style.overflow = 'hidden';
    body.classList.add('mo');
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      button.current?.focus();
    };
    const wide = window.matchMedia('(min-width:901px)');
    const onWide = () => wide.matches && setOpen(false);
    window.addEventListener('keydown', onKey);
    wide.addEventListener('change', onWide);
    return () => {
      body.style.overflow = overflow;
      body.classList.remove('mo');
      window.removeEventListener('keydown', onKey);
      wide.removeEventListener('change', onWide);
    };
  }, [open]);

  const close = () => setOpen(false);
  const tabs = [
    { to: '/spaces', label: t.nav.spaces },
    { to: '/experience', label: t.nav.experience },
    { to: '/realisations', label: t.nav.realisations },
    { to: '/articles', label: t.nav.articles },
  ];
  const about = [
    { to: '/qui-sommes-nous', label: t.nav.whoWeAre },
    { to: '/rse', label: t.nav.commitments },
    { to: '/questions-frequentes', label: t.nav.faq },
  ];
  const tab = ({ to, label }: { to: string; label: string }, className = 'lk') => (
    <Link key={to + label} className={className} to={p(to)} aria-current={to === '/spaces' && pathname.startsWith(p(to)) ? 'page' : undefined} onClick={close}>
      {label}
    </Link>
  );
  // Chaque langue mène à la page équivalente ; cliquer mémorise le choix.
  const langs = LANGS.map((code, i) => (
    <span key={code} style={{ display: 'contents' }}>
      {i > 0 && <i aria-hidden="true">/</i>}
      <Link
        className="lk"
        to={code === lang ? pathname + search : alt.to}
        hrefLang={code}
        lang={code}
        aria-label={dictionaries[code].lang.name}
        aria-current={code === lang ? 'true' : undefined}
        onClick={() => {
          rememberLang(code);
          close();
        }}
      >
        {t.lang[code]}
      </Link>
    </span>
  ));

  return (
    // Même principe que <Navigation> : avec le bandeau de langue au-dessus, la
    // barre le suit puis se colle en haut de l'écran une fois celui-ci sorti.
    <div className={`ho ${belowBanner ? 'sticky top-0 z-50 h-0' : 'contents'}`}>
      <header className="hd" id="hd" style={belowBanner ? { position: 'absolute' } : undefined}>
        <Link className="home" to={p('/')} onClick={close}>
          <img className="logo" src="/images/accueil/osmoz-logo-240.png" alt="OSMOZ" width={2388} height={508} />
        </Link>
        <nav>
          {tabs.map((x) => tab(x))}
          <div className="ap">
            {tab({ to: '/qui-sommes-nous', label: t.nav.about })}
            <div className="sub">{about.map((x) => tab(x))}</div>
          </div>
        </nav>
        <div className="side">
          <div className="lang" role="group" aria-label={t.lang.label}>{langs}</div>
          {tab({ to: '/contact', label: t.nav.contact })}
        </div>
        <button ref={button} className="mb lk" type="button" aria-expanded={open} aria-controls="full" onClick={() => setOpen((v) => !v)}>
          {open ? t.home.menu.close : t.home.menu.open}
        </button>
      </header>
      <div className="full" id="full" ref={menu}>
        <nav>
          {tabs.map((x) => tab(x))}
          {tab({ to: '/qui-sommes-nous', label: t.nav.about })}
          {about.map((x) => tab(x, 'lk s'))}
          {tab({ to: '/contact', label: t.nav.contact })}
        </nav>
        <div className="ft" role="group" aria-label={t.lang.label}>{langs}</div>
      </div>
    </div>
  );
}
