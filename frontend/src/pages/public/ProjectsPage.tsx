import React, { useEffect, useState } from 'react';
import { ExternalLink, Github, Code } from 'lucide-react';
import { publicApi } from '../../services/api';
import { Project } from '../../types';

export const ProjectsPage: React.FC = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedTech, setSelectedTech] = useState<string>('all');

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const data = await publicApi.getProjects();
        setProjects(data);
      } catch (err) {
        console.error('Erreur chargement projets', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProjects();
  }, []);

  const allTechnologies = Array.from(
    new Set(projects.flatMap((p) => p.technologies || []))
  );

  const filteredProjects = selectedTech === 'all'
    ? projects
    : projects.filter((p) => p.technologies?.includes(selectedTech));

  return (
    <div className="max-w-6xl mx-auto px-4 py-12 space-y-10">
      <div className="space-y-3">
        <h1 className="text-3xl font-extrabold text-white">Réalisations & Projets</h1>
        <p className="text-slate-400 text-base max-w-2xl">
          Parcourez l'ensemble des applications et infrastructures conçues en environnement de production.
        </p>
      </div>

      {/* Filter Tabs */}
      {allTechnologies.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSelectedTech('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              selectedTech === 'all'
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            Tous les projets ({projects.length})
          </button>
          {allTechnologies.map((tech) => (
            <button
              key={tech}
              onClick={() => setSelectedTech(tech)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                selectedTech === tech
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              {tech}
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-72 rounded-xl bg-slate-900 animate-pulse border border-slate-800" />
          ))}
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="text-center py-20 text-slate-500">
          Aucun projet ne correspond à cette technologie pour le moment.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map((project) => (
            <div
              key={project.id}
              className="rounded-xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 transition-all overflow-hidden flex flex-col justify-between"
            >
              <div>
                {project.thumbnail_url ? (
                  <img
                    src={project.thumbnail_url}
                    alt={project.title}
                    className="h-48 w-full object-cover"
                  />
                ) : (
                  <div className="h-48 w-full bg-slate-800 flex items-center justify-center text-slate-600">
                    <Code size={36} />
                  </div>
                )}
                <div className="p-6 space-y-3">
                  <h2 className="text-lg font-bold text-white">{project.title}</h2>
                  <p className="text-sm text-slate-400 line-clamp-3">{project.summary}</p>
                  
                  <div className="flex flex-wrap gap-1.5 pt-2">
                    {project.technologies?.map((tech, idx) => (
                      <span
                        key={idx}
                        className="text-xs px-2 py-0.5 rounded bg-slate-800 text-indigo-300 font-mono"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="p-6 pt-0 border-t border-slate-800/60 mt-4 flex items-center justify-between">
                <span className="text-xs text-slate-500 font-mono">
                  {project.featured ? '⭐ Mis en avant' : 'Projet'}
                </span>
                <div className="flex items-center gap-3">
                  {project.github_url && (
                    <a
                      href={project.github_url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-slate-400 hover:text-white transition-colors"
                      title="Code Source"
                    >
                      <Github size={18} />
                    </a>
                  )}
                  {project.demo_url && (
                    <a
                      href={project.demo_url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-indigo-400 hover:text-indigo-300 transition-colors"
                      title="Démonstration"
                    >
                      <ExternalLink size={18} />
                    </a>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
