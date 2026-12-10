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
        <h1 className="page-title text-3xl font-extrabold">Réalisations & Projets</h1>
        <p className="page-muted text-base max-w-2xl">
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
                : 'surface page-muted hover:text-[#09090B] dark:hover:text-[#FAFAFA]'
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
                : 'surface page-muted hover:text-[#09090B] dark:hover:text-[#FAFAFA]'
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
            <div key={i} className="surface h-72 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="page-muted text-center py-20">
          Aucun projet ne correspond à cette technologie pour le moment.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map((project) => (
            <div
              key={project.id}
              className="surface rounded-xl transition-all overflow-hidden flex flex-col justify-between hover:-translate-y-1 hover:shadow-xl"
            >
              <div>
                {project.url_miniature ? (
                  <img
                    src={project.url_miniature}
                    alt={project.titre}
                    className="h-48 w-full object-cover"
                  />
                ) : (
                  <div className="surface-subtle h-48 w-full flex items-center justify-center text-[#71717A]">
                    <Code size={36} />
                  </div>
                )}
                <div className="p-6 space-y-3">
                  <h2 className="page-title text-lg font-bold">{project.titre}</h2>
                  <p className="page-muted text-sm line-clamp-3">{project.resume}</p>
                  
                  <div className="flex flex-wrap gap-1.5 pt-2">
                    {project.technologies?.map((tech, idx) => (
                      <span
                        key={idx}
                        className="text-xs px-2 py-0.5 rounded surface-subtle text-[#3F3F46] dark:text-[#C4B5FD] font-mono"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="p-6 pt-0 border-t border-[#E4E4E7] dark:border-[#27272A] mt-4 flex items-center justify-between">
                <span className="page-muted text-xs font-mono">
                  {project.mis_en_avant ? '⭐ Mis en avant' : 'Projet'}
                </span>
                <div className="flex items-center gap-3">
                  {project.url_github && (
                    <a
                      href={project.url_github}
                      target="_blank"
                      rel="noreferrer"
                      className="page-muted hover:text-[#09090B] dark:hover:text-[#FAFAFA] transition-colors"
                      title="Code Source"
                    >
                      <Github size={18} />
                    </a>
                  )}
                  {project.url_demo && (
                    <a
                      href={project.url_demo}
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
