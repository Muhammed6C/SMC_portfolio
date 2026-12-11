import React, { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { INITIAL_CAMERA, Theme, CameraState } from './AboutScene.types';

gsap.registerPlugin(ScrollTrigger);

const AboutScene = lazy(() => import('./AboutScene'));

const SceneFallback: React.FC = () => (
  <div className="h-full w-full animate-pulse bg-[#FAFAFA]/40 dark:bg-[#09090B]/40" />
);

export const AboutSection: React.FC<{ theme: Theme }> = ({ theme }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasStageRef = useRef<HTMLDivElement>(null);
  const blockOneRef = useRef<HTMLDivElement>(null);
  const blockTwoRef = useRef<HTMLParagraphElement>(null);
  const blockThreeRef = useRef<HTMLParagraphElement>(null);
  const cameraState = useRef<CameraState>({ ...INITIAL_CAMERA });
  const [isDesktop, setIsDesktop] = useState(false);
  const [shouldAnimate, setShouldAnimate] = useState(false);
  const [hasEnteredViewport, setHasEnteredViewport] = useState(false);
  const [isSceneActive, setIsSceneActive] = useState(false);

  useEffect(() => {
    const media = window.matchMedia('(min-width: 1024px)');
    const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
    const update = () => {
      setIsDesktop(media.matches);
      setShouldAnimate(media.matches && motion.matches);
    };
    update();
    media.addEventListener('change', update);
    motion.addEventListener('change', update);
    return () => {
      media.removeEventListener('change', update);
      motion.removeEventListener('change', update);
    };
  }, []);

  useEffect(() => {
    if (!shouldAnimate) {
      setHasEnteredViewport(false);
      setIsSceneActive(false);
      return;
    }

    const stage = canvasStageRef.current;
    if (!stage) return;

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
      { rootMargin: '700px 0px' },
    );
    observer.observe(stage);
    return () => {
      observer.disconnect();
      setIsSceneActive(false);
    };
  }, [isDesktop, shouldAnimate]);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const stage = canvasStageRef.current;
    const blockOne = blockOneRef.current;
    const blockTwo = blockTwoRef.current;
    const blockThree = blockThreeRef.current;
    if (!section || !stage || !blockOne || !blockTwo || !blockThree) return;

    const context = gsap.context(() => {
      const isDesktop = window.matchMedia('(min-width: 1024px)').matches;
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!isDesktop || reduceMotion) return;

      gsap.set(stage, { autoAlpha: 0 });
      gsap.set([blockOne, blockTwo, blockThree], { autoAlpha: 0, y: 28 });
      gsap.set(cameraState.current, INITIAL_CAMERA);

      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 1.5,
          invalidateOnRefresh: true,
        },
      });
      timeline
        .to(stage, { autoAlpha: 1, duration: 0.08 }, 0)
        .to(blockOne, { autoAlpha: 1, y: 0, duration: 0.12 }, 0.06)
        .to(cameraState.current, { x: 5.1, y: 2.25, z: 6.4, lookX: 2.75, lookY: 0.82, lookZ: 0, duration: 0.28 }, 0.08)
        .to(blockOne, { autoAlpha: 0, y: -20, duration: 0.08 }, 0.24)
        .to(blockTwo, { autoAlpha: 1, y: 0, duration: 0.12 }, 0.34)
        .to(cameraState.current, { x: 3.0, y: 1.35, z: 2.85, lookX: 2.11, lookY: 0.94, lookZ: -0.53, duration: 0.38 }, 0.34)
        .to(blockTwo, { autoAlpha: 0, y: -20, duration: 0.08 }, 0.64)
        .to(blockThree, { autoAlpha: 1, y: 0, duration: 0.12 }, 0.72)
        .to(cameraState.current, { x: 1.95, y: 0.92, z: 1.05, lookX: 2.11, lookY: 0.94, lookZ: -0.53, duration: 0.26 }, 0.72)
        .to(stage, { autoAlpha: 0, duration: 0.12 }, 0.9);
    }, section);
    return () => context.revert();
  }, [isDesktop, shouldAnimate]);

  return (
    <section ref={sectionRef} id="about" aria-labelledby="about-heading" className="relative z-10 border-t border-[#E4E4E7] dark:border-[#27272A] lg:min-h-[300vh]">
      {isDesktop && (
        <div ref={canvasStageRef} aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
          <div className="sticky top-0 h-screen">
            {shouldAnimate && hasEnteredViewport && (
              <Suspense fallback={<SceneFallback />}>
                <AboutScene cameraState={cameraState} theme={theme} active={isSceneActive} />
              </Suspense>
            )}
          </div>
        </div>
      )}
      <div className="flex min-h-screen items-center px-4 py-16 sm:px-6 lg:sticky lg:top-0 lg:px-8">
        <div className="relative z-10 mx-auto w-full max-w-7xl">
          <div className="relative min-h-[26rem] max-w-xl overflow-hidden rounded-2xl border border-[#E4E4E7]/80 bg-[#FAFAFA]/82 p-6 shadow-[0_16px_60px_rgba(9,9,11,0.08)] backdrop-blur-md dark:border-[#3F3F46]/80 dark:bg-[#09090B]/78 dark:shadow-[0_16px_60px_rgba(0,0,0,0.32)] sm:p-8 lg:h-[24rem] lg:w-[26rem] lg:min-h-0 lg:max-w-md">
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-[#52525B] dark:text-[#A1A1AA]">01 — À propos</p>
            <div
              ref={blockOneRef}
              className={shouldAnimate ? 'lg:absolute lg:inset-x-8 lg:top-[44%] lg:-translate-y-1/2' : ''}
            >
              <h2 id="about-heading" className="font-display text-4xl font-black leading-[0.94] tracking-tight text-[#09090B] dark:text-[#FAFAFA] sm:text-5xl">Code &amp; Discipline :<br />Ma vision du monde</h2>
              <p className="mt-5 text-sm leading-7 text-[#52525B] dark:text-[#A1A1AA]">Comme on forge son corps sous la barre, je forge des architectures logicielles robustes. Mon univers se partage entre deux passions : la rigueur de l’ingénierie logicielle et l’exigence de la musculation.</p>
            </div>
            <p
              ref={blockTwoRef}
              className={`text-base leading-8 text-[#09090B] dark:text-[#FAFAFA] sm:text-lg ${shouldAnimate ? 'lg:absolute lg:inset-x-8 lg:top-1/2 lg:mt-0 lg:-translate-y-1/2' : 'mt-8'}`}
            >
              Je commence par comprendre : un besoin, ses contraintes et la manière la plus claire de le modéliser. De l’UML à une application web full-stack, j’apprends à construire des solutions structurées, puis à les déployer avec Docker, CI/CD et VPS.
            </p>
            <p
              ref={blockThreeRef}
              className={`text-base leading-8 text-[#09090B] dark:text-[#FAFAFA] sm:text-lg ${shouldAnimate ? 'lg:absolute lg:inset-x-8 lg:top-1/2 lg:mt-0 lg:-translate-y-1/2' : 'mt-8'}`}
            >
              Passionné par l’Intelligence Artificielle et le traitement de données, j’aime exploiter la puissance des algorithmes pour donner du sens à l’information. Mon ambition : devenir un ingénieur logiciel capable de transformer des besoins complexes en systèmes fiables, utiles et maintenables.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
