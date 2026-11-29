import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Code, Layers, ShieldCheck, Database, Cloud } from 'lucide-react';
import { publicApi } from '../../services/api';
import { Project, Skill } from '../../types';

export const HomePage: React.FC = () => {
  const [featuredProjects, setFeaturedProjects] = useState<Project[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [projRes, skillRes] = await Promise.all([
          publicApi.getProjects(),
          publicApi.getSkills(),
        ]);
        setFeaturedProjects(projRes.filter(p => p.featured).slice(0, 3));
        setSkills(skillRes.slice(0, 8));
      } catch (err) {
        console.error('Erreur de chargement des données d\'accueil', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <div className="space-y-24 py-12">
      {/* Hero Section */}
      <section className="relative overflow-hidden py-16 md:py-24">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_500px_at_50%_200px,#312e81,transparent)]" />
        <div className="max-w-4xl mx-auto text-center space-y-6 px-4">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-950/60 border border-indigo-800 text-indigo-400 text-xs font-medium">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Disponible pour de nouveaux projets & opportunités
          </div>
          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-tight">
            Architecte Logiciel & <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-300 to-pink-400">
              Ingénieur Full-Stack Senior
            </span>
          </h1>
          <p className="text-lg sm:text-xl text-slate-400 max-w-2xl mx-auto">
            Conception d'architectures résilientes, d'APIs performantes en Laravel 11 et d'interfaces web réactives avec React & TypeScript.
          </p>
          <div className="flex flex-wrap justify-center gap-4 pt-4">
            <Link
              to="/projects"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-medium shadow-lg shadow-indigo-600/30 transition-all"
            >
              Explorer mes réalisations
              <ArrowRight size={18} />
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 font-medium transition-all"
            >
              Prendre contact
            </Link>
          </div>
        </div>
      </section>

      {/* Stack & Architecture Highlight */}
      <section className="max-w-6xl mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="p-6 rounded-xl bg-slate-900/60 border border-slate-800/80 space-y-3">
            <Layers className="text-indigo-400" size={28} />
            <h3 className="text-base font-semibold text-white">Architecture Monorepo</h3>
            <p className="text-sm text-slate-400">
              Frontend React décorrélé du backend Laravel pour des cycles de déploiement indépendants.
            </p>
          </div>
          <div className="p-6 rounded-xl bg-slate-900/60 border border-slate-800/80 space-y-3">
            <Database className="text-indigo-400" size={28} />
            <h3 className="text-base font-semibold text-white">PostgreSQL 16</h3>
            <p className="text-sm text-slate-400">
              Modélisation relationnelle robuste, typages stricts et exploitation des champs JSONB.
            </p>
          </div>
          <div className="p-6 rounded-xl bg-slate-900/60 border border-slate-800/80 space-y-3">
            <Cloud className="text-indigo-400" size={28} />
            <h3 className="text-base font-semibold text-white">Cloudflare R2</h3>
            <p className="text-sm text-slate-400">
              Stockage objet persistant compatible S3 garantissant l'intégrité face aux conteneurs éphémères.
            </p>
          </div>
          <div className="p-6 rounded-xl bg-slate-900/60 border border-slate-800/80 space-y-3">
            <ShieldCheck className="text-indigo-400" size={28} />
            <h3 className="text-base font-semibold text-white">Sécurité Sanctum</h3>
            <p className="text-sm text-slate-400">
              Authentification tokenisée et protection des routes d'administration contre les attaques CSRF/XSS.
            </p>
          </div>
        </div>
      </section>

      {/* Featured Projects Section */}
      <section className="max-w-6xl mx-auto px-4 space-y-8">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold text-white">Projets à la Une</h2>
            <p className="text-sm text-slate-400 mt-1">Sélection de systèmes et applications en production</p>
          </div>
          <Link to="/projects" className="text-sm text-indigo-400 hover:text-indigo-300 font-medium inline-flex items-center gap-1">
            Voir tout <ArrowRight size={16} />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-64 rounded-xl bg-slate-900 animate-pulse border border-slate-800" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredProjects.map((project) => (
              <div key={project.id} className="group rounded-xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 transition-all overflow-hidden flex flex-col">
                {project.thumbnail_url ? (
                  <img src={project.thumbnail_url} alt={project.title} className="h-44 w-full object-cover group-hover:scale-105 transition-transform duration-300" />
                ) : (
                  <div className="h-44 w-full bg-slate-800 flex items-center justify-center text-slate-600">
                    <Code size={32} />
                  </div>
                )}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <h3 className="font-semibold text-lg text-white group-hover:text-indigo-400 transition-colors">
                      {project.title}
                    </h3>
                    <p className="text-sm text-slate-400 line-clamp-2">{project.summary}</p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {project.technologies.slice(0, 3).map((tech, idx) => (
                      <span key={idx} className="text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
