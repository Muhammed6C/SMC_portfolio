import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Github, Linkedin } from 'lucide-react';
import { publicApi } from '../services/api';
import { Project, Skill } from '../types';
import { useTheme } from '../context/ThemeContext';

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
  const [projects, setProjects] = useState<Project[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [projectsLoading, setProjectsLoading] = useState(true);
  const [skillsLoading, setSkillsLoading] = useState(true);
  const [projectsError, setProjectsError] = useState(false);
  const [skillsError, setSkillsError] = useState(false);
  const [portraitFailed, setPortraitFailed] = useState(false);

  const loadProjects = useCallback(async () => {
    setProjectsLoading(true);
    setProjectsError(false);
    try {
      const data = await publicApi.getProjects();
      const featured = data.filter((project) => project.featured);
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

  const skillCategories = Array.from(new Set(skills.map((skill) => skill.category)));

  return (
    <div className="bg-[#FAFAFA] text-[#09090B] dark:bg-[#09090B] dark:text-[#FAFAFA]">
      <section className="mx-auto max-w-[1600px] px-4 pb-10 pt-8 sm:px-6 lg:px-8 lg:pb-16 lg:pt-12">
        <div className="relative min-h-[620px] overflow-hidden lg:min-h-[760px]">
          <div className="relative z-10 flex min-h-[500px] items-start justify-center pt-10 sm:min-h-[560px] sm:pt-14 lg:min-h-[630px] lg:pt-16">
            <h1
              className="w-full whitespace-nowrap text-center font-display text-[clamp(4.5rem,15vw,15rem)] font-black leading-[0.78] tracking-tighter text-[#09090B] dark:text-[#FAFAFA]"
              aria-label="Muhammed 6C"
            >
              MUHAMMED 6C
            </h1>
          </div>

          <div className="pointer-events-none absolute bottom-28 left-1/2 z-20 h-[460px] -translate-x-1/2 sm:h-[520px] lg:bottom-24 lg:h-[610px]">
            {!portraitFailed ? (
              <img
                src="/images/portrait-m6c.png"
                alt="Portrait de Muhammed 6C"
                onError={() => setPortraitFailed(true)}
                className="h-full w-auto object-contain object-bottom grayscale contrast-[1.25]"
              />
            ) : (
              <div className="flex h-full aspect-[3/4] items-end justify-center">
                <div className="flex h-[78%] w-[78%] items-center justify-center rounded-t-full border border-[#E4E4E7] bg-[#FFFFFF] font-display text-6xl font-black text-[#09090B] dark:border-[#27272A] dark:bg-[#121215] dark:text-[#FAFAFA]">
                  M6C
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            className="absolute right-0 top-0 z-30 hidden items-center gap-2 border-b border-[#09090B] pb-1 text-xs font-medium text-[#52525B] dark:border-[#FAFAFA] dark:text-[#A1A1AA] sm:flex"
            aria-label={theme === 'light' ? 'Activer le thème sombre' : 'Activer le thème clair'}
          >
            {theme === 'light' ? 'Mode sombre' : 'Mode clair'}
            {theme === 'light' ? <ArrowUpRight size={14} /> : <ArrowUpRight size={14} />}
          </button>

          <div className="absolute inset-x-0 bottom-0 z-30 grid grid-cols-1 gap-6 border-t border-[#E4E4E7] bg-[#FAFAFA]/95 py-5 backdrop-blur-sm dark:border-[#27272A] dark:bg-[#09090B]/95 md:grid-cols-[1fr_0.9fr_1fr] md:items-end lg:gap-10">
            <div className="max-w-sm">
              <p className="text-sm font-semibold leading-snug text-[#09090B] dark:text-[#FAFAFA]">
                Software Engineer &amp; Architecte Web Full-Stack
              </p>
              <p className="mt-2 max-w-sm text-sm leading-6 text-[#52525B] dark:text-[#A1A1AA]">
                Conception d'applications robustes avec React, TypeScript, Laravel 13,
                PostgreSQL et Docker.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 md:justify-center">
              <Link
                to="/projects"
                className="inline-flex h-11 items-center justify-center bg-[#09090B] px-5 text-sm font-semibold text-[#FAFAFA] transition-opacity hover:opacity-80 dark:bg-[#FAFAFA] dark:text-[#09090B]"
              >
                Explorer mes projets
              </Link>
              <Link
                to="/contact"
                className="inline-flex h-11 items-center justify-center border border-[#E4E4E7] px-5 text-sm font-semibold text-[#09090B] transition-colors hover:border-[#09090B] dark:border-[#27272A] dark:text-[#FAFAFA] dark:hover:border-[#A1A1AA]"
              >
                Me contacter
              </Link>
            </div>

            <div className="md:text-right">
              <div className="flex items-center gap-2 text-sm text-[#52525B] md:justify-end dark:text-[#A1A1AA]">
                <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden="true" />
                Disponible pour opportunités &amp; projets
              </div>
              <div className="mt-3 flex items-center gap-4 md:justify-end">
                <a
                  href="https://github.com"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm text-[#52525B] transition-colors hover:text-[#09090B] dark:text-[#A1A1AA] dark:hover:text-[#FAFAFA]"
                >
                  <Github size={15} /> GitHub
                </a>
                <a
                  href="https://linkedin.com"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm text-[#52525B] transition-colors hover:text-[#09090B] dark:text-[#A1A1AA] dark:hover:text-[#FAFAFA]"
                >
                  <Linkedin size={15} /> LinkedIn
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-[#E4E4E7] py-16 dark:border-[#27272A] sm:py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col justify-between gap-4 border-b border-[#E4E4E7] pb-6 dark:border-[#27272A] sm:flex-row sm:items-end">
            <div>
              <p className="mb-2 text-xs uppercase tracking-[0.2em] text-[#52525B] dark:text-[#A1A1AA]">
                Sélection 01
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
          </div>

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
            <div>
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
            </div>

            <div>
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
                          .filter((skill) => skill.category === category)
                          .map((skill) => (
                            <div key={skill.id}>
                              <div className="mb-2 flex items-end justify-between gap-4">
                                <div className="flex min-w-0 items-center gap-2">
                                  {skill.icon_url && (
                                    <img
                                      src={skill.icon_url}
                                      alt=""
                                      className="h-4 w-4 object-contain"
                                    />
                                  )}
                                  <span className="text-sm font-medium">{skill.name}</span>
                                </div>
                                <span className="font-mono text-xs text-[#52525B] dark:text-[#A1A1AA]">
                                  {skill.proficiency}%
                                </span>
                              </div>
                              <div className="h-0.5 w-full bg-[#E4E4E7] dark:bg-[#27272A]">
                                <div
                                  className="h-full bg-[#09090B] dark:bg-[#FAFAFA]"
                                  style={{ width: `${skill.proficiency}%` }}
                                />
                              </div>
                            </div>
                          ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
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
      {project.thumbnail_url ? (
        <img
          src={project.thumbnail_url}
          alt={project.title}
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
      <h3 className="text-xl font-bold tracking-tight">{project.title}</h3>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-[#52525B] dark:text-[#A1A1AA]">
        {project.summary}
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
        {project.demo_url && (
          <a
            href={project.demo_url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-medium"
          >
            Démo live <ArrowUpRight size={15} />
          </a>
        )}
        {project.github_url && (
          <a
            href={project.github_url}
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
