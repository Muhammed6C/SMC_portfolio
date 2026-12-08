import React, { MutableRefObject, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Html, useGLTF, useProgress } from '@react-three/drei';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Box3, Object3D, Vector3 } from 'three';

gsap.registerPlugin(ScrollTrigger);

type Theme = 'light' | 'dark';
type CameraState = { x: number; y: number; z: number; lookX: number; lookY: number; lookZ: number };

const INITIAL_CAMERA: CameraState = { x: 7.1, y: 3.2, z: 10, lookX: 2.65, lookY: 0.72, lookZ: 0 };

const Loader: React.FC = () => {
  const { progress } = useProgress();
  return <Html center><div className="whitespace-nowrap border border-[#E4E4E7] bg-[#FAFAFA]/90 px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#52525B] backdrop-blur dark:border-[#27272A] dark:bg-[#09090B]/90 dark:text-[#A1A1AA]">Chargement de la scène {Math.round(progress)}%</div></Html>;
};

const CameraRig: React.FC<{ state: MutableRefObject<CameraState> }> = ({ state }) => {
  const { camera } = useThree();
  const lookTarget = useMemo(() => new Vector3(), []);
  useFrame(() => {
    const next = state.current;
    camera.position.set(next.x, next.y, next.z);
    lookTarget.set(next.lookX, next.lookY, next.lookZ);
    camera.lookAt(lookTarget);
  });
  return null;
};

/* Calibration: keep y = 0 for both models, then adjust these values after the first visual check. */
const DESK_POSITION: [number, number, number] = [2.4, 0, 0];
const DESK_SCALE = 1;
const RACK_POSITION: [number, number, number] = [4.35, 0, 0.18];
const RACK_SCALE = 0.82;

const SceneModel: React.FC<{ url: string; position: [number, number, number]; scale: number }> = ({ url, position, scale }) => {
  const { scene } = useGLTF(url);
  const model = useMemo(() => {
    const clone = scene.clone(true);
    clone.updateMatrixWorld(true);
    const bounds = new Box3().setFromObject(clone);
    const center = bounds.getCenter(new Vector3());

    // Each imported GLB is centered locally and placed on y = 0 before its
    // scene-level position/scale is applied. This prevents floating assets.
    clone.position.x -= center.x;
    clone.position.y -= bounds.min.y;
    clone.position.z -= center.z;
    return clone;
  }, [scene]);
  return <group position={position} scale={scale}><primitive object={model as Object3D} /></group>;
};

const AboutScene: React.FC<{ cameraState: MutableRefObject<CameraState>; theme: Theme }> = ({ cameraState, theme }) => (
  <Canvas frameloop="always" dpr={[1, 1.5]} shadows camera={{ position: [INITIAL_CAMERA.x, INITIAL_CAMERA.y, INITIAL_CAMERA.z], fov: 38 }} gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}>
    <CameraRig state={cameraState} />
    <ambientLight intensity={theme === 'dark' ? 0.38 : 0.58} />
    <directionalLight castShadow position={[4, 6, 5]} intensity={theme === 'dark' ? 1.2 : 1.45} shadow-mapSize={[1024, 1024]} />
    <pointLight position={[0.95, 1.35, 0.3]} color="#7DD3FC" intensity={theme === 'dark' ? 7 : 4.5} distance={4.5} decay={2} />
    <Environment preset="city" />
    <Suspense fallback={<Loader />}>
      <SceneModel url="/models/computer_workspace_pack_-_free.glb" position={DESK_POSITION} scale={DESK_SCALE} />
      <SceneModel url="/models/dumbbell_rack.glb" position={RACK_POSITION} scale={RACK_SCALE} />
    </Suspense>
  </Canvas>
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
      {isDesktop && <div ref={canvasStageRef} aria-hidden="true" className="pointer-events-none absolute inset-0 z-0"><div className="sticky top-0 h-screen"><AboutScene cameraState={cameraState} theme={theme} /></div></div>}
      <div className="flex min-h-screen items-center px-4 py-16 sm:px-6 lg:sticky lg:top-0 lg:px-8">
        <div className="relative z-10 mx-auto w-full max-w-7xl">
          <div className="relative min-h-[26rem] max-w-xl overflow-hidden rounded-2xl border border-[#E4E4E7]/80 bg-[#FAFAFA]/82 p-6 shadow-[0_16px_60px_rgba(9,9,11,0.08)] backdrop-blur-md dark:border-[#3F3F46]/80 dark:bg-[#09090B]/78 dark:shadow-[0_16px_60px_rgba(0,0,0,0.32)] sm:p-8 lg:h-[24rem] lg:min-h-0 lg:max-w-md">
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

useGLTF.preload('/models/computer_workspace_pack_-_free.glb');
useGLTF.preload('/models/dumbbell_rack.glb');
