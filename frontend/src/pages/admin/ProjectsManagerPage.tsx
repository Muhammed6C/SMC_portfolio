import React, { useEffect, useState } from 'react';
import { Plus, Trash2, Edit2, Code, UploadCloud } from 'lucide-react';
import { adminApi } from '../../services/api';
import { Project } from '../../types';

export const ProjectsManagerPage: React.FC = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [showModal, setShowModal] = useState<boolean>(false);
  
  // Formulaire d'ajout
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [techs, setTechs] = useState('');
  const [demoUrl, setDemoUrl] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchProjects = async () => {
    try {
      const data = await adminApi.getProjects();
      setProjects(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const handleDelete = async (id: number) => {
    if (!window.confirm('Confirmer la suppression de ce projet et de son média R2 ?')) return;
    try {
      await adminApi.deleteProject(id);
      setProjects((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      alert('Erreur lors de la suppression');
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('title', title);
      formData.append('summary', summary);
      formData.append('demo_url', demoUrl);
      formData.append('github_url', githubUrl);
      techs.split(',').map((t) => t.trim()).filter(Boolean).forEach((t) => {
        formData.append('technologies[]', t);
      });
      if (thumbnailFile) {
        formData.append('thumbnail', thumbnailFile);
      }

      await adminApi.createProject(formData);
      setShowModal(false);
      setTitle('');
      setSummary('');
      setTechs('');
      setDemoUrl('');
      setGithubUrl('');
      setThumbnailFile(null);
      await fetchProjects();
    } catch (err) {
      alert('Erreur lors de la création');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Gestion des Projets</h1>
          <p className="text-sm text-slate-400">CRUD complet avec upload direct vers Cloudflare R2</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-sm font-medium transition-colors"
        >
          <Plus size={16} /> Nouveau Projet
        </button>
      </div>

      {loading ? (
        <div className="text-slate-500 py-12 text-center">Chargement des projets...</div>
      ) : (
        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
          <table className="w-full text-left text-sm text-slate-300">
            <thead className="bg-slate-950/70 text-xs uppercase font-semibold text-slate-400 border-b border-slate-800">
              <tr>
                <th className="p-4">Projet</th>
                <th className="p-4">Technologies</th>
                <th className="p-4">Statut</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {projects.map((proj) => (
                <tr key={proj.id} className="hover:bg-slate-800/30 transition-colors">
                  <td className="p-4 flex items-center gap-3">
                    {proj.thumbnail_url ? (
                      <img src={proj.thumbnail_url} alt="" className="w-10 h-10 rounded object-cover" />
                    ) : (
                      <div className="w-10 h-10 rounded bg-slate-800 flex items-center justify-center text-slate-600">
                        <Code size={18} />
                      </div>
                    )}
                    <div>
                      <span className="font-semibold text-white">{proj.title}</span>
                      <p className="text-xs text-slate-500 line-clamp-1">{proj.summary}</p>
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="flex flex-wrap gap-1">
                      {proj.technologies?.slice(0, 3).map((t, i) => (
                        <span key={i} className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 font-mono">
                          {t}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="p-4">
                    <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-950/60 text-emerald-400 border border-emerald-800/40">
                      Publié
                    </span>
                  </td>
                  <td className="p-4 text-right space-x-2">
                    <button
                      onClick={() => handleDelete(proj.id)}
                      className="p-1.5 text-slate-400 hover:text-red-400 transition-colors"
                      title="Supprimer"
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal Création */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-6 space-y-4">
            <h2 className="text-lg font-bold text-white">Nouveau Projet</h2>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="text-xs text-slate-400">Titre *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full mt-1 p-2 bg-slate-950 border border-slate-800 rounded text-sm text-white"
                />
              </div>
              <div>
                <label className="text-xs text-slate-400">Résumé *</label>
                <textarea
                  required
                  rows={2}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  className="w-full mt-1 p-2 bg-slate-950 border border-slate-800 rounded text-sm text-white"
                />
              </div>
              <div>
                <label className="text-xs text-slate-400">Technologies (séparées par une virgule)</label>
                <input
                  type="text"
                  placeholder="React, Laravel, PostgreSQL, Docker"
                  value={techs}
                  onChange={(e) => setTechs(e.target.value)}
                  className="w-full mt-1 p-2 bg-slate-950 border border-slate-800 rounded text-sm text-white"
                />
              </div>
              <div>
                <label className="text-xs text-slate-400">Miniature (Upload vers Cloudflare R2)</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setThumbnailFile(e.target.files?.[0] || null)}
                  className="w-full mt-1 text-xs text-slate-400 file:mr-4 file:py-1.5 file:px-3 file:rounded file:border-0 file:text-xs file:bg-slate-800 file:text-slate-200"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-3 py-1.5 bg-slate-800 text-slate-300 rounded text-xs"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-1.5 bg-indigo-600 text-white rounded text-xs font-medium"
                >
                  {submitting ? 'Upload R2 en cours...' : 'Enregistrer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
