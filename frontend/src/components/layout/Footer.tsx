import React, { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUp, ArrowUpRight, Github, Gitlab, Linkedin, Moon, Sun } from 'lucide-react';
import type { BeltPlanetParams } from '@/components/ui/asteroid-belt-planet';
import { useTheme } from '@/context/ThemeContext';

const AsteroidBeltPlanet = lazy(() => import('@/components/ui/asteroid-belt-planet'));

const SOCIAL_LINKS = [
  {
    name: 'GitHub',
    href: 'https://github.com/Muhammed6C',
    icon: Github,
    handle: '@Muhammed6C',
  },
  {
    name: 'GitLab',
    href: 'https://gitlab.com/muhammeeedcissay',
    icon: Gitlab,
    handle: '@muhammeeedcissay',
  },
  {
    name: 'LinkedIn',
    href: 'https://www.linkedin.com/in/seydina-muhammed-ciss%C3%A9-25ba83333/',
    icon: Linkedin,
    handle: 'Seydina Muhammed Cissé',
  },
] as const;

export const Footer: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const footerRef = useRef<HTMLElement>(null);
  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 768px)').matches : true
  );
  const [shouldLoadPlanet, setShouldLoadPlanet] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const sync = () => setIsDesktop(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    const footer = footerRef.current;
    if (!footer) return;

    if (!('IntersectionObserver' in window)) {
      setShouldLoadPlanet(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setShouldLoadPlanet(true);
        observer.disconnect();
      },
      { rootMargin: '600px 0px' },
    );
    observer.observe(footer);
    return () => observer.disconnect();
  }, []);

  const planetParams = useMemo<Partial<BeltPlanetParams>>(
    () => ({
      ink: theme === 'dark' ? '#FAFAFA' : '#09090B',
      background: theme === 'dark' ? '#09090B' : '#FAFAFA',
      center: isDesktop ? [0.74, 0.44] : [0.5, 0.24],
      size: isDesktop ? 0.92 : 0.85,
      tilt: 20,
      roll: 24,
      rocks: 4200,
      stars: 0.75,
      levels: 4,
      stipple: 'dither',
      stippleSize: 1,
      exposure: theme === 'dark' ? 1.05 : 0.92,
      grain: theme === 'dark' ? 0.9 : 0.45,
      speed: 0.85,
      seed: 14,
    }),
    [theme, isDesktop]
  );

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const planetHeight = isDesktop ? 'clamp(450px, 54svh, 560px)' : 'clamp(520px, 72svh, 620px)';

  return (
    <footer
      ref={footerRef}
      className="relative border-t border-[#E4E4E7] bg-[#FAFAFA] text-[#09090B] transition-colors duration-300 dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#FAFAFA]"
    >
      <div className="relative isolate w-full overflow-hidden" style={{ height: planetHeight }}>
        {shouldLoadPlanet ? (
          <Suspense
            fallback={
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-[#FAFAFA] dark:bg-[#09090B]"
              />
            }
          >
            <div className="absolute inset-0">
              <AsteroidBeltPlanet
                height="100%"
                params={planetParams}
                interactive
                shatter
                reform={8000}
                aria-label="Pied de page interactif avec planète en orbite"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#FAFAFA] via-[#FAFAFA]/80 to-transparent dark:from-[#09090B] dark:via-[#09090B]/80 md:bg-gradient-to-r md:from-[#FAFAFA]/95 md:via-[#FAFAFA]/55 md:to-transparent md:dark:from-[#09090B]/95 md:dark:via-[#09090B]/55"
                />
              </AsteroidBeltPlanet>
            </div>
          </Suspense>
        ) : (
          <div aria-hidden="true" className="absolute inset-0 bg-[#FAFAFA] dark:bg-[#09090B]" />
        )}

        <div className="pointer-events-none relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-between px-4 py-7 sm:px-6 sm:py-10 lg:px-8">
          {/* Ligne supérieure : Monogramme + contrôle thème / haut de page */}
          <div className="flex items-center justify-between gap-4">
            <Link
              to="/"
              onClick={scrollToTop}
              className="pointer-events-auto text-lg font-black tracking-[-0.08em] text-[#09090B] transition-opacity hover:opacity-75 dark:text-[#FAFAFA]"
              aria-label="Retour à l'accueil M6C"
            >
              M6C.
            </Link>

            <div className="pointer-events-auto flex items-center gap-2">
              <button
                type="button"
                onClick={toggleTheme}
                className="flex h-9 w-9 items-center justify-center border border-[#E4E4E7] bg-[#FAFAFA]/80 text-[#52525B] backdrop-blur-sm transition-colors hover:border-[#09090B] hover:text-[#09090B] dark:border-[#27272A] dark:bg-[#09090B]/80 dark:text-[#A1A1AA] dark:hover:border-[#FAFAFA] dark:hover:text-[#FAFAFA]"
                aria-label={theme === 'light' ? 'Passer au thème sombre' : 'Passer au thème clair'}
                title={theme === 'light' ? 'Thème sombre' : 'Thème clair'}
              >
                {theme === 'light' ? <Moon size={15} /> : <Sun size={15} />}
              </button>
              <button
                type="button"
                onClick={scrollToTop}
                className="inline-flex h-9 items-center gap-1.5 border border-[#E4E4E7] bg-[#FAFAFA]/80 px-3 font-mono text-[10px] uppercase tracking-[0.18em] text-[#52525B] backdrop-blur-sm transition-colors hover:border-[#09090B] hover:text-[#09090B] dark:border-[#27272A] dark:bg-[#09090B]/80 dark:text-[#A1A1AA] dark:hover:border-[#FAFAFA] dark:hover:text-[#FAFAFA]"
                aria-label="Remonter en haut de la page"
              >
                <span className="hidden sm:inline">Sommet</span>
                <ArrowUp size={14} />
              </button>
            </div>
          </div>

          {/* Zone centrale : Message éditorial (fracturable par les astéroïdes) */}
          <div className="my-auto pt-20 md:max-w-xl md:pt-0">
            <p
              data-shatter
              className="w-fit font-mono text-[11px] uppercase tracking-[0.26em] text-[#52525B] dark:text-[#A1A1AA]"
            >
              Seydina Muhammed Cissé · M6C
            </p>
            <h2
              data-shatter
              className="mt-3 w-fit font-display text-4xl font-black uppercase leading-[0.95] tracking-tight text-[#09090B] dark:text-[#FAFAFA] sm:text-5xl lg:text-6xl"
            >
              Bâtissons des systèmes qui durent.
            </h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
              Architecture logicielle, APIs résilientes et interfaces web conçues pour durer.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-6">
              <Link
                to="/contact"
                className="pointer-events-auto inline-flex items-center gap-2 border-b border-[#09090B] pb-1 text-sm font-semibold text-[#09090B] transition-all hover:gap-3 dark:border-[#FAFAFA] dark:text-[#FAFAFA]"
              >
                Démarrer un projet <ArrowUpRight size={16} />
              </Link>
              <span className="hidden font-mono text-[10px] uppercase tracking-[0.18em] text-[#52525B]/80 dark:text-[#A1A1AA]/70 lg:inline">
                Attrapez un astéroïde &amp; lancez-le sur le titre
              </span>
            </div>
          </div>

          {/* Barre inférieure : Copyright + Icônes Réseaux Cliquables */}
          <div className="border-t border-[#E4E4E7] pt-5 dark:border-[#27272A]">
            <div className="flex flex-col-reverse gap-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="font-mono text-[11px] text-[#52525B] dark:text-[#A1A1AA]">
                &copy; {new Date().getFullYear()} Seydina Muhammed Cissé — M6C. Tous droits réservés.
              </p>

              {/* Réseaux sociaux cliquables */}
              <div className="pointer-events-auto flex items-center gap-2.5" aria-label="Réseaux sociaux">
                {SOCIAL_LINKS.map(({ name, href, icon: Icon }) => (
                  <a
                    key={name}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={name}
                    title={name}
                    className="group inline-flex h-10 w-10 items-center justify-center border border-[#E4E4E7] bg-[#FAFAFA]/85 text-[#52525B] backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#09090B] hover:bg-[#09090B] hover:text-[#FAFAFA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#09090B] dark:border-[#27272A] dark:bg-[#09090B]/85 dark:text-[#A1A1AA] dark:hover:border-[#FAFAFA] dark:hover:bg-[#FAFAFA] dark:hover:text-[#09090B] dark:focus-visible:ring-[#FAFAFA]"
                  >
                    <Icon size={17} strokeWidth={1.75} aria-hidden="true" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};
