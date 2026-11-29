import React, { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { adminApi } from '../../services/api';
import { Experience } from '../../types';

export const ExperiencesManagerPage: React.FC = () => {
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchExperiences = async () => {
    try {
      const data = await adminApi.getExperiences();
      setExperiences(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExperiences();
  }, []);

  const handleDelete = async (id: number) => {
    if (!window.confirm('Supprimer cette expérience ?')) return;
    try {
      await adminApi.deleteExperience(id);
      setExperiences((prev) => prev.filter((e) => e.id !== id));
    } catch (err) {
      alert('Erreur suppression');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Gestion des Expériences</h1>
          <p className="text-sm text-slate-400">Timeline du parcours professionnel</p>
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <table className="w-full text-left text-sm text-slate-300">
          <thead className="bg-slate-950/70 text-xs uppercase font-semibold text-slate-400 border-b border-slate-800">
            <tr>
              <th className="p-4">Poste & Entreprise</th>
              <th className="p-4">Période</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {experiences.map((exp) => (
              <tr key={exp.id} className="hover:bg-slate-800/30">
                <td className="p-4">
                  <span className="font-semibold text-white">{exp.role_title}</span>
                  <p className="text-xs text-indigo-400">{exp.company}</p>
                </td>
                <td className="p-4 text-xs font-mono text-slate-400">
                  {exp.start_date} &rarr; {exp.is_current ? 'Présent' : exp.end_date}
                </td>
                <td className="p-4 text-right">
                  <button
                    onClick={() => handleDelete(exp.id)}
                    className="p-1.5 text-slate-400 hover:text-red-400"
                  >
                    <Trash2 size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
