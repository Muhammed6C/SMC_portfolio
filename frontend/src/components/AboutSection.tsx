import React, { Component, ErrorInfo, ReactNode, lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  CAMERA_KEYFRAMES,
  CameraState,
  INITIAL_CAMERA,
  MOBILE_CAMERA,
  Theme,
} from './AboutScene.types';

gsap.registerPlugin(ScrollTrigger);

const AboutScene = lazy(() => import('./AboutScene'));

type SequenceItem = {
  id: string;
  index: string;
  stageLabel: string;
  title: string;
  body: string;
};

const ABOUT_SEQUENCES: readonly SequenceItem[] = [
  {
    id: 'modeliser',
    index: '01',
    stageLabel: 'Modélisation',
    title: 'Comprendre et modéliser',
    body: 'Partir des besoins réels et des contraintes du terrain, puis poser une architecture claire dès la modélisation UML avant d’écrire la première ligne de code.',
  },
  {
    id: 'construire',
    index: '02',
    stageLabel: 'Construction',
    title: 'Construire avec méthode',
    body: 'Développer des applications web full-stack avec rigueur, en cherchant des solutions structurées, testables et prêtes pour la production avec Docker, CI/CD et VPS.',
  },
  {
    id: 'progresser',
    index: '03',
    stageLabel: 'Progression',
    title: 'Apprendre et faire progresser',
    body: 'Explorer l’Intelligence Artificielle et le traitement de données pour donner du sens à l’information, avec un objectif constant : bâtir des systèmes fiables et maintenables.',
  },
];

function supportsWebGL(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

class SceneErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo): void {
    // Graceful degradation handled by fallback UI
  }

  render(): ReactNode {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

const SceneLoadingFallback: React.FC = () => (
  <div className="flex h-full w-full items-center justify-center bg-[#FAFAFA]/60 dark:bg-[#09090B]/60">
    <span className="border border-[#E4E4E7] bg-[#FAFAFA]/90 px-3 py-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#52525B] dark:border-[#27272A] dark:bg-[#09090B]/90 dark:text-[#A1A1AA]">
      Chargement de la scène 3D…
    </span>
  </div>
);

const SceneUnavailableFallback: React.FC<{ compact?: boolean }> = ({ compact = false }) => (
  <div
    className={`flex h-full w-full flex-col justify-between border border-[#E4E4E7] bg-[#F4F4F5]/70 p-6 dark:border-[#27272A] dark:bg-[#121215]/70 ${
      compact ? '' : 'lg:border-0 lg:border-l'
    }`}
  >
    <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-[#52525B] dark:text-[#A1A1AA]">
      <span>Atelier · Conception &amp; Discipline</span>
      <span>Mode sobre</span>
    </div>
    <div className="my-auto grid grid-cols-2 gap-4 py-6">
      <div className="border-t border-[#D4D4D8] pt-3 dark:border-[#3F3F46]">
        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#52525B] dark:text-[#A1A1AA]">
          Bureau
        </p>
        <p className="mt-1 text-sm font-semibold text-[#09090B] dark:text-[#FAFAFA]">
          Conception &amp; génie logiciel
        </p>
      </div>
      <div className="border-t border-[#D4D4D8] pt-3 dark:border-[#3F3F46]">
        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#52525B] dark:text-[#A1A1AA]">
          Rack
        </p>
        <p className="mt-1 text-sm font-semibold text-[#09090B] dark:text-[#FAFAFA]">
          Discipline &amp; progression
        </p>
      </div>
    </div>
    <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#52525B]/80 dark:text-[#A1A1AA]/80">
      Rendu WebGL indisponible sur cet appareil
    </p>
  </div>
);

export const AboutSection: React.FC<{ theme: Theme }> = ({ theme }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const sequenceRefs = useRef<(HTMLElement | null)[]>([]);
  const desktopCameraState = useRef<CameraState>({ ...INITIAL_CAMERA });
  const mobileCameraState = useRef<CameraState>({ ...MOBILE_CAMERA });

  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 1024px)').matches : false
  );
  const [reduceMotion, setReduceMotion] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia('(prefers-reduced-motion: reduce)').matches : false
  );
  const [webglReady, setWebglReady] = useState<boolean>(() => supportsWebGL());
  const [hasEnteredViewport, setHasEnteredViewport] = useState<boolean>(false);
  const [isSceneActive, setIsSceneActive] = useState<boolean>(false);
  const [activeStep, setActiveStep] = useState<number>(0);

  const shouldAnimate = isDesktop && !reduceMotion;
  const handleWebGLFailure = useCallback(() => setWebglReady(false), []);

  useEffect(() => {
    const media = window.matchMedia('(min-width: 1024px)');
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      setIsDesktop(media.matches);
      setReduceMotion(motion.matches);
    };
    sync();
    media.addEventListener('change', sync);
    motion.addEventListener('change', sync);
    return () => {
      media.removeEventListener('change', sync);
      motion.removeEventListener('change', sync);
    };
  }, []);

  useEffect(() => {
    setWebglReady(supportsWebGL());
  }, []);

  useEffect(() => {
    const target = sectionRef.current;
    if (!target) return;

    if (!('IntersectionObserver' in window)) {
      setHasEnteredViewport(true);
      setIsSceneActive(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsSceneActive(entry.isIntersecting);
        if (entry.isIntersecting) setHasEnteredViewport(true);
      },
      { rootMargin: '500px 0px' }
    );

    observer.observe(target);
    return () => {
      observer.disconnect();
      setIsSceneActive(false);
    };
  }, []);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    desktopCameraState.current = { ...INITIAL_CAMERA };
    if (!shouldAnimate) {
      setActiveStep(0);
      return;
    }

    const context = gsap.context(() => {
      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top 65%',
          end: 'bottom 85%',
          scrub: 0.9,
          invalidateOnRefresh: true,
        },
      });

      timeline
        .to(desktopCameraState.current, { ...CAMERA_KEYFRAMES[0], duration: 0.34, ease: 'none' })
        .to(desktopCameraState.current, { ...CAMERA_KEYFRAMES[1], duration: 0.34, ease: 'none' })
        .to(desktopCameraState.current, { ...CAMERA_KEYFRAMES[2], duration: 0.32, ease: 'none' });

      sequenceRefs.current.forEach((node, index) => {
        if (!node) return;
        ScrollTrigger.create({
          trigger: node,
          start: 'top 62%',
          end: 'bottom 38%',
          onEnter: () => setActiveStep(index),
          onEnterBack: () => setActiveStep(index),
        });
      });
    }, section);

    return () => context.revert();
  }, [shouldAnimate]);

  const activeSequence = ABOUT_SEQUENCES[activeStep] ?? ABOUT_SEQUENCES[0];

  const renderDesktopScene = () => {
    if (!webglReady) return <SceneUnavailableFallback />;
    if (!hasEnteredViewport) return <SceneLoadingFallback />;

    return (
      <SceneErrorBoundary fallback={<SceneUnavailableFallback />}>
        <Suspense fallback={<SceneLoadingFallback />}>
          <AboutScene
            cameraState={desktopCameraState}
            theme={theme}
            active={isSceneActive && shouldAnimate}
            staticFrame={reduceMotion}
            initialCamera={INITIAL_CAMERA}
            onWebGLFailure={handleWebGLFailure}
          />
        </Suspense>
      </SceneErrorBoundary>
    );
  };

  const renderMobileScene = () => {
    if (!webglReady) return <SceneUnavailableFallback compact />;
    if (!hasEnteredViewport) return <SceneLoadingFallback />;

    return (
      <SceneErrorBoundary fallback={<SceneUnavailableFallback compact />}>
        <Suspense fallback={<SceneLoadingFallback />}>
          <AboutScene
            cameraState={mobileCameraState}
            theme={theme}
            active={false}
            staticFrame
            initialCamera={MOBILE_CAMERA}
            fieldOfView={34}
            onWebGLFailure={handleWebGLFailure}
          />
        </Suspense>
      </SceneErrorBoundary>
    );
  };

  return (
    <section
      ref={sectionRef}
      id="about"
      aria-labelledby="about-heading"
      className="relative z-10 border-t border-[#E4E4E7] bg-[#FAFAFA] text-[#09090B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#FAFAFA]"
    >
      {/* Scène 3D centrale en plan large sur desktop (sticky sans carte opaque devant les modèles) */}
      {isDesktop && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0"
        >
          <div className="sticky top-16 h-[calc(100vh-4rem)] w-full overflow-hidden bg-[#F4F4F5] dark:bg-[#11151A]">
            {renderDesktopScene()}

            {/* Voile directionnel uniquement sur la colonne de lecture à gauche pour préserver les GLB à droite */}
            <div className="absolute inset-0 bg-gradient-to-r from-[#FAFAFA] via-[#FAFAFA]/80 via-[36%] to-transparent dark:from-[#09090B] dark:via-[#09090B]/80" />
            <div className="absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-[#FAFAFA] to-transparent dark:from-[#09090B]" />
            <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#FAFAFA] to-transparent dark:from-[#09090B]" />

            {/* Repères discrets du cadrage et des deux modèles */}
            <div className="absolute bottom-8 right-8 flex items-center gap-6 border-t border-[#E4E4E7]/80 pt-3 font-mono text-[10px] uppercase tracking-[0.2em] text-[#52525B] dark:border-[#27272A]/80 dark:text-[#A1A1AA]">
              <span>Bureau · Conception</span>
              <span className="h-3 w-px bg-[#D4D4D8] dark:bg-[#3F3F46]" />
              <span>Rack · Discipline</span>
              <span className="h-3 w-px bg-[#D4D4D8] dark:bg-[#3F3F46]" />
              <span className="text-[#09090B] dark:text-[#FAFAFA]">
                {activeSequence.index} / 03 · {activeSequence.stageLabel}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Récit éditorial au premier plan */}
      <div className="relative z-10 mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-28">
        <div className="lg:w-[44%] xl:w-[42%]">
          {/* Ouverture éditoriale */}
          <header className="border-b border-[#E4E4E7] pb-8 dark:border-[#27272A] lg:pb-10">
            <p className="eyebrow">01 — À propos</p>
            <h2
              id="about-heading"
              className="mt-4 font-display text-4xl font-black uppercase leading-[0.94] tracking-tight text-[#09090B] dark:text-[#FAFAFA] sm:text-5xl lg:text-6xl"
            >
              Code &amp; Discipline
            </h2>
            <p className="mt-5 text-base leading-7 text-[#09090B] dark:text-[#FAFAFA]">
              Étudiant en Licence 3 de génie informatique, option génie logiciel, je partage mon quotidien entre l’atelier de conception logicielle et la salle d’entraînement.
            </p>
            <p className="mt-3 text-sm leading-6 text-[#52525B] dark:text-[#A1A1AA]">
              Sous la barre comme face à une architecture complexe, la progression tient à la même exigence : méthode précise, apprentissage continu et régularité dans l’effort.
            </p>
          </header>

          {/* Scène compacte non épinglée sur mobile & tablette */}
          {!isDesktop && (
            <div className="my-8">
              <div
                aria-hidden="true"
                className="relative aspect-[5/4] min-h-[15rem] max-h-[24rem] w-full overflow-hidden border border-[#E4E4E7] bg-[#F4F4F5] dark:border-[#27272A] dark:bg-[#14171C] sm:aspect-[16/10]"
              >
                {renderMobileScene()}
              </div>
              <div className="mt-2.5 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.18em] text-[#52525B] dark:text-[#A1A1AA]">
                <span>Bureau · Conception</span>
                <span>Rack · Discipline</span>
              </div>
            </div>
          )}

          {/* Trois séquences synchronisées au scroll — toujours lisibles */}
          <div className="mt-10 space-y-10 lg:mt-16 lg:space-y-24">
            {ABOUT_SEQUENCES.map((seq, index) => {
              const isHighlighted = !shouldAnimate || activeStep === index;
              return (
                <article
                  key={seq.id}
                  ref={(node) => {
                    sequenceRefs.current[index] = node;
                  }}
                  className={`border-l-2 pl-5 transition-all duration-500 sm:pl-6 ${
                    isHighlighted
                      ? 'border-[#09090B] opacity-100 dark:border-[#FAFAFA]'
                      : 'border-[#E4E4E7] opacity-60 hover:opacity-90 dark:border-[#27272A]'
                  }`}
                >
                  <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.2em] text-[#52525B] dark:text-[#A1A1AA]">
                    <span>{seq.index}</span>
                    {shouldAnimate && activeStep === index && (
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-full bg-[#b7ff45] ring-1 ring-[#09090B]/20 dark:ring-[#FAFAFA]/20"
                      />
                    )}
                    <span>{seq.stageLabel}</span>
                  </div>
                  <h3 className="mt-2.5 font-display text-2xl font-black tracking-tight text-[#09090B] dark:text-[#FAFAFA] sm:text-3xl">
                    {seq.title}
                  </h3>
                  <p className="mt-3 text-sm leading-7 text-[#52525B] dark:text-[#A1A1AA] sm:text-base sm:leading-7">
                    {seq.body}
                  </p>
                </article>
              );
            })}
          </div>

          {/* Conclusion qui mène vers la suite (Sélection de projets & Contact) */}
          <footer className="mt-12 border-t border-[#E4E4E7] pt-8 dark:border-[#27272A] lg:mt-20 lg:pt-10">
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#52525B] dark:text-[#A1A1AA]">
              Vers la mise en pratique
            </p>
            <h3 className="mt-3 font-display text-2xl font-black uppercase leading-tight tracking-tight text-[#09090B] dark:text-[#FAFAFA] sm:text-3xl">
              Bâtissons des systèmes qui durent.
            </h3>
            <p className="mt-3 text-sm leading-6 text-[#52525B] dark:text-[#A1A1AA]">
              Découvrez comment cette méthode prend forme dans des projets concrets ou échangeons directement sur vos besoins.
            </p>
            <nav
              aria-label="Transitions depuis À propos"
              className="mt-6 flex flex-wrap items-center gap-x-7 gap-y-4"
            >
              <Link to="/projects" className="text-link">
                Voir les projets <ArrowUpRight size={16} />
              </Link>
              <Link
                to="/contact"
                className="text-link text-[#52525B] hover:text-[#09090B] dark:text-[#A1A1AA] dark:hover:text-[#FAFAFA]"
              >
                Me contacter <ArrowUpRight size={16} />
              </Link>
            </nav>
          </footer>
        </div>
      </div>
    </section>
  );
};
