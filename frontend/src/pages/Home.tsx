import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Github, Gitlab, Linkedin } from 'lucide-react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { publicApi } from '../services/api';
import { Project, Skill } from '../types';
import { useTheme } from '../context/ThemeContext';
import { ScrollReveal } from '../components/ScrollReveal';
import { AboutSection } from '../components/AboutSection';

gsap.registerPlugin(ScrollTrigger);

const architecturePillars = [
  {
    title: 'Frontend Réactif',
    text: 'Interfaces typées et modulaires sous React 18, TypeScript et Tailwind CSS.',
  },
  {
    title: 'Backend & API REST',
    text: 'Architectures sécurisées sous Laravel 13, authentification Sanctum, validation stricte et PostgreSQL.',
  },
  {
    title: 'Cloud & Conteneurisation',
    text: 'Orchestration Docker, stockage objet S3 avec Cloudflare R2 et déploiement continu.',
  },
];

export const Home: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const heroPinRef = useRef<HTMLDivElement>(null);
  const heroSceneRef = useRef<HTMLDivElement>(null);
  const heroTitleRef = useRef<HTMLHeadingElement>(null);
  const heroPortraitRef = useRef<HTMLDivElement>(null);
  const heroDescriptionRef = useRef<HTMLDivElement>(null);
  const heroDescriptionItemsRef = useRef<HTMLParagraphElement[]>([]);
  const heroActionsRef = useRef<HTMLDivElement>(null);
  const heroSocialsRef = useRef<HTMLDivElement>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [projectsLoading, setProjectsLoading] = useState(true);
  const [skillsLoading, setSkillsLoading] = useState(true);
  const [projectsError, setProjectsError] = useState(false);
  const [skillsError, setSkillsError] = useState(false);

  const loadProjects = useCallback(async () => {
    setProjectsLoading(true);
    setProjectsError(false);
    try {
      const data = await publicApi.getProjects();
      const featured = data.filter((project) => project.mis_en_avant);
      setProjects(featured.length > 0 ? featured.slice(0, 3) : data.slice(0, 3));
    } catch (error) {
      console.error('Erreur chargement des projets', error);
      setProjectsError(true);
    } finally {
      setProjectsLoading(false);
    }
  }, []);

  const loadSkills = useCallback(async () => {
    setSkillsLoading(true);
    setSkillsError(false);
    try {
      setSkills(await publicApi.getSkills());
    } catch (error) {
      console.error('Erreur chargement des compétences', error);
      setSkillsError(true);
    } finally {
      setSkillsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadProjects();
    void loadSkills();
  }, [loadProjects, loadSkills]);

  useLayoutEffect(() => {
    const pin = heroPinRef.current;
    const scene = heroSceneRef.current;
    const title = heroTitleRef.current;
    const portrait = heroPortraitRef.current;
    const description = heroDescriptionRef.current;
    const descriptionItems = heroDescriptionItemsRef.current;
    const actions = heroActionsRef.current;
    const socials = heroSocialsRef.current;

    if (!pin || !scene || !title || !portrait || !description || !actions || !socials || descriptionItems.length === 0) return;

    const context = gsap.context(() => {
      const media = gsap.matchMedia();

      media.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
        gsap.set(description, { autoAlpha: 0, y: 28 });
        gsap.set(descriptionItems, { autoAlpha: 0, y: 18 });
        gsap.set(actions, { autoAlpha: 0, y: 18 });
        gsap.set(socials, { autoAlpha: 0, x: 12 });

        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: pin,
            start: 'top top+=64',
            end: '+=900',
            scrub: 0.8,
            pin,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });

        timeline
          .to(title, { autoAlpha: 0.2, y: -42, duration: 1 }, 0)
          .to(portrait, {
            scale: 0.74,
            xPercent: 30,
            y: 0,
            transformOrigin: '50% 100%',
            duration: 1,
          }, 0)
          .to(description, { autoAlpha: 1, y: 0, duration: 0.45 }, 0.32)
          .to(descriptionItems, { autoAlpha: 1, y: 0, duration: 0.4, stagger: 0.12 }, 0.46)
          .to(actions, { autoAlpha: 1, y: 0, duration: 0.42 }, 0.62)
          .to(socials, { autoAlpha: 1, x: 0, duration: 0.42 }, 0.62);

        return () => {
          timeline.scrollTrigger?.kill();
        };
      });

      return () => media.revert();
    }, scene);

    return () => context.revert();
  }, []);

  const skillCategories = Array.from(new Set(skills.map((skill) => skill.categorie)));

  return (
    <div className="bg-[#FAFAFA] text-[#09090B] dark:bg-[#09090B] dark:text-[#FAFAFA]">
      <section ref={heroPinRef} className="mx-auto max-w-[1600px] px-4 pt-8 sm:px-6 lg:px-8">
        <div ref={heroSceneRef} className="relative min-h-[570px] overflow-visible border-b border-[#E4E4E7] dark:border-[#27272A] lg:min-h-[calc(100vh-6rem)] lg:overflow-visible">
          <div className="relative z-10 flex justify-center pt-24 sm:pt-16">
            <h1
              ref={heroTitleRef}
              className="w-full whitespace-nowrap text-center font-display text-[11.5vw] font-black uppercase leading-none tracking-tighter text-[#09090B] dark:text-[#FAFAFA] lg:text-[10.5rem]"
              aria-label="Muhammed 6C"
            >
              MUHAMMED 6C
            </h1>
          </div>

          <div
            ref={heroPortraitRef}
            className="pointer-events-none relative z-20 mx-auto mt-4 w-full max-w-[580px] lg:absolute lg:bottom-8 lg:left-1/2 lg:ml-8 lg:mt-0 lg:max-w-[min(610px,65vh)] lg:-translate-x-1/2"
          >
            <img
              src="/images/hero-portrait.png"
              alt="Portrait de Muhammed 6C"
              onLoad={() => ScrollTrigger.refresh()}
              className="block h-auto w-full object-contain object-bottom grayscale"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-20 bg-gradient-to-t from-[#FAFAFA] via-[#FAFAFA]/60 to-transparent backdrop-blur-[2px] dark:from-[#09090B] dark:via-[#09090B]/60 sm:h-24"
            />
          </div>

          <div
            ref={heroDescriptionRef}
            className="relative z-30 mx-auto mt-8 w-full max-w-xl lg:absolute lg:bottom-8 lg:left-0 lg:top-auto lg:mt-0 lg:w-[min(31rem,38%)] lg:translate-y-0"
          >
            <p
              ref={(node) => { if (node) heroDescriptionItemsRef.current[0] = node; }}
              className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-[#52525B] dark:text-[#A1A1AA]"
            >
              PROFIL
            </p>
            <p
              ref={(node) => { if (node) heroDescriptionItemsRef.current[1] = node; }}
              className="border-l-2 border-[#D4D4D8] pl-4 font-display text-2xl leading-tight tracking-tight text-[#09090B] dark:border-[#52525B] dark:text-[#FAFAFA] xl:text-3xl"
            >
              Étudiant en Licence 3 de génie informatique, option génie logiciel.
            </p>
            <p
              ref={(node) => { if (node) heroDescriptionItemsRef.current[2] = node; }}
              className="mt-5 max-w-md text-sm leading-6 text-[#52525B] dark:text-[#A1A1AA]"
            >
              Je conçois, développe et déploie des applications web full-stack, de la modélisation UML à la mise en production avec Docker, CI/CD et VPS.
            </p>

            <div ref={heroActionsRef} className="mt-8">
              <nav aria-label="Actions principales" className="flex flex-wrap items-center gap-x-6 gap-y-3">
                <Link
                  to="/projects"
                  className="inline-flex min-h-11 items-center gap-2 border border-[#09090B] bg-[#09090B] px-4 py-2.5 text-sm font-semibold text-[#FAFAFA] transition-colors hover:bg-[#27272A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#09090B] focus-visible:ring-offset-4 dark:border-[#09090B] dark:bg-[#09090B] dark:text-[#FAFAFA] dark:hover:bg-[#27272A] dark:focus-visible:ring-[#FAFAFA] dark:focus-visible:ring-offset-[#09090B]"
                >
                  Voir mes projets <ArrowUpRight size={16} />
                </Link>
                <Link to="/contact" className="text-link text-[#52525B] dark:text-[#A1A1AA]">
                  Me contacter <ArrowUpRight size={16} />
                </Link>
              </nav>
            </div>
          </div>

          <div
            ref={heroSocialsRef}
            className="relative z-10 mx-auto mt-6 flex w-fit items-center gap-6 lg:absolute lg:-right-6 lg:top-1/2 lg:mt-0 lg:-translate-y-1/2 lg:flex-col lg:gap-6"
          >
            <a
              href="https://github.com"
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub"
              className="text-[#52525B] transition-colors hover:text-[#09090B] dark:text-[#A1A1AA] dark:hover:text-[#FAFAFA]"
            >
              <Github size={20} aria-hidden="true" />
            </a>
            <a
              href="https://gitlab.com"
              target="_blank"
              rel="noreferrer"
              aria-label="GitLab"
              className="text-[#52525B] transition-colors hover:text-[#09090B] dark:text-[#A1A1AA] dark:hover:text-[#FAFAFA]"
            >
              <Gitlab size={20} aria-hidden="true" />
            </a>
            <a
              href="https://linkedin.com"
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn"
              className="text-[#52525B] transition-colors hover:text-[#09090B] dark:text-[#A1A1AA] dark:hover:text-[#FAFAFA]"
            >
              <Linkedin size={20} aria-hidden="true" />
            </a>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            className="absolute right-0 top-0 z-30 hidden border-b border-[#09090B] pb-1 text-xs font-medium text-[#52525B] dark:border-[#FAFAFA] dark:text-[#A1A1AA] sm:block"
            aria-label={theme === 'light' ? 'Activer le thème sombre' : 'Activer le thème clair'}
          >
            {theme === 'light' ? 'Mode sombre' : 'Mode clair'}
          </button>
        </div>
      </section>

      <AboutSection theme={theme} />

      <section className="border-t border-[#E4E4E7] py-16 dark:border-[#27272A] sm:py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ScrollReveal className="mb-10 flex flex-col justify-between gap-4 border-b border-[#E4E4E7] pb-6 dark:border-[#27272A] sm:flex-row sm:items-end">
            <div>
              <p className="mb-2 text-xs uppercase tracking-[0.2em] text-[#52525B] dark:text-[#A1A1AA]">
                Sélection 02
              </p>
              <h2 className="font-display text-4xl font-black tracking-tight sm:text-5xl">
                Projets Sélectionnés
              </h2>
              <p className="mt-3 text-sm text-[#52525B] dark:text-[#A1A1AA]">
                Des systèmes concrets conçus pour durer.
              </p>
            </div>
            <Link
              to="/projects"
              className="inline-flex items-center gap-2 text-sm font-medium text-[#09090B] dark:text-[#FAFAFA]"
            >
              Voir tous les projets <ArrowUpRight size={16} />
            </Link>
          </ScrollReveal>

          {projectsLoading ? (
            <ProjectSkeleton />
          ) : projectsError ? (
            <ErrorState onRetry={loadProjects} />
          ) : projects.length === 0 ? (
            <p className="py-16 text-center text-sm text-[#52525B] dark:text-[#A1A1AA]">
              Aucun projet publié pour le moment.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <ProjectCard project={projects[0]} featured />
              {projects.slice(1).map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="border-t border-[#E4E4E7] py-16 dark:border-[#27272A] sm:py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-20">
            <ScrollReveal>
              <p className="mb-3 text-xs uppercase tracking-[0.2em] text-[#52525B] dark:text-[#A1A1AA]">
                Approche système
              </p>
              <h2 className="font-display text-4xl font-black tracking-tight sm:text-5xl">
                Ingénierie &amp; Architecture
              </h2>
              <div className="mt-8 border-t border-[#E4E4E7] dark:border-[#27272A]">
                {architecturePillars.map((pillar, index) => (
                  <article
                    key={pillar.title}
                    className="grid grid-cols-[3rem_1fr] gap-4 border-b border-[#E4E4E7] py-5 dark:border-[#27272A]"
                  >
                    <span className="font-mono text-xs text-[#52525B] dark:text-[#A1A1AA]">
                      0{index + 1}
                    </span>
                    <div>
                      <h3 className="text-base font-semibold">{pillar.title}</h3>
                      <p className="mt-2 text-sm leading-6 text-[#52525B] dark:text-[#A1A1AA]">
                        {pillar.text}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            </ScrollReveal>

            <ScrollReveal delay={100}>
              <p className="mb-3 text-xs uppercase tracking-[0.2em] text-[#52525B] dark:text-[#A1A1AA]">
                Compétences maîtrisées
              </p>
              <h2 className="font-display text-4xl font-black tracking-tight sm:text-5xl">
                Stack Technique
              </h2>

              {skillsLoading ? (
                <div className="mt-8 space-y-8">
                  {[1, 2, 3].map((item) => (
                    <div key={item} className="animate-pulse space-y-3">
                      <div className="h-4 w-32 bg-[#E4E4E7] dark:bg-[#27272A]" />
                      <div className="h-8 bg-[#E4E4E7] dark:bg-[#27272A]" />
                    </div>
                  ))}
                </div>
              ) : skillsError ? (
                <div className="mt-8">
                  <ErrorState onRetry={loadSkills} compact />
                </div>
              ) : skillCategories.length === 0 ? (
                <p className="mt-8 text-sm text-[#52525B] dark:text-[#A1A1AA]">
                  Aucune compétence visible.
                </p>
              ) : (
                <div className="mt-8 space-y-8">
                  {skillCategories.map((category) => (
                    <div key={category}>
                      <h3 className="mb-4 text-xs font-semibold uppercase tracking-[0.16em] text-[#52525B] dark:text-[#A1A1AA]">
                        {category}
                      </h3>
                      <div className="space-y-4">
                        {skills
                          .filter((skill) => skill.categorie === category)
                          .map((skill) => (
                            <div key={skill.id}>
                              <div className="mb-2 flex items-end justify-between gap-4">
                                <div className="flex min-w-0 items-center gap-2">
                                  {skill.url_icone && (
                                    <img
                                      src={skill.url_icone}
                                      alt=""
                                      className="h-4 w-4 object-contain"
                                    />
                                  )}
                                  <span className="text-sm font-medium">{skill.nom}</span>
                                </div>
                                <span className="font-mono text-xs text-[#52525B] dark:text-[#A1A1AA]">
                                  {skill.niveau_maitrise}%
                                </span>
                              </div>
                              <div className="h-0.5 w-full bg-[#E4E4E7] dark:bg-[#27272A]">
                                <div
                                  className="h-full bg-[#09090B] dark:bg-[#FAFAFA]"
                                  style={{ width: `${skill.niveau_maitrise}%` }}
                                />
                              </div>
                            </div>
                          ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </ScrollReveal>
          </div>
        </div>
      </section>
    </div>
  );
};

const ProjectCard: React.FC<{ project: Project; featured?: boolean }> = ({
  project,
  featured = false,
}) => (
  <article
    className={`group overflow-hidden border border-[#E4E4E7] bg-[#FFFFFF] dark:border-[#27272A] dark:bg-[#121215] ${
      featured ? 'md:col-span-2' : ''
    }`}
  >
    <div className={`overflow-hidden ${featured ? 'aspect-[16/9]' : 'aspect-[16/9]'}`}>
      {project.url_miniature ? (
        <img
          src={project.url_miniature}
          alt={project.titre}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
          loading="lazy"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-[#F4F4F5] font-display text-4xl font-black text-[#D4D4D8] dark:bg-[#18181B] dark:text-[#3F3F46]">
          M6C
        </div>
      )}
    </div>
    <div className="p-5 sm:p-6">
      <h3 className="text-xl font-bold tracking-tight">{project.titre}</h3>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-[#52525B] dark:text-[#A1A1AA]">
        {project.resume}
      </p>
      <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2">
        {project.technologies.map((technology) => (
          <span
            key={technology}
            className="border-r border-[#E4E4E7] pr-3 text-xs text-[#52525B] last:border-r-0 last:pr-0 dark:border-[#27272A] dark:text-[#A1A1AA]"
          >
            {technology}
          </span>
        ))}
      </div>
      <div className="mt-5 flex items-center gap-5">
        {project.url_demo && (
          <a
            href={project.url_demo}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-medium"
          >
            Démo live <ArrowUpRight size={15} />
          </a>
        )}
        {project.url_github && (
          <a
            href={project.url_github}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-medium"
          >
            Code source <ArrowUpRight size={15} />
          </a>
        )}
      </div>
    </div>
  </article>
);

const ProjectSkeleton: React.FC = () => (
  <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
    {[1, 2, 3].map((item) => (
      <div
        key={item}
        className={`animate-pulse border border-[#E4E4E7] bg-[#FFFFFF] dark:border-[#27272A] dark:bg-[#121215] ${
          item === 1 ? 'md:col-span-2' : ''
        }`}
      >
        <div className="aspect-[16/9] bg-[#E4E4E7] dark:bg-[#27272A]" />
        <div className="space-y-3 p-6">
          <div className="h-5 w-1/3 bg-[#E4E4E7] dark:bg-[#27272A]" />
          <div className="h-4 w-full bg-[#E4E4E7] dark:bg-[#27272A]" />
        </div>
      </div>
    ))}
  </div>
);

const ErrorState: React.FC<{ onRetry: () => void; compact?: boolean }> = ({
  onRetry,
  compact = false,
}) => (
  <div className={`border border-[#E4E4E7] px-6 text-center dark:border-[#27272A] ${compact ? 'py-8' : 'py-16'}`}>
    <p className="text-sm text-[#52525B] dark:text-[#A1A1AA]">
      Les données n'ont pas pu être chargées.
    </p>
    <button
      type="button"
      onClick={onRetry}
      className="mt-4 border-b border-[#09090B] pb-1 text-sm font-medium dark:border-[#FAFAFA]"
    >
      Réessayer
    </button>
  </div>
);
