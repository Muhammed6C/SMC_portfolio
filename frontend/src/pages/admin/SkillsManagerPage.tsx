import React, { useEffect, useState } from 'react';
import { Plus, Trash2, Award } from 'lucide-react';
import { adminApi } from '../../services/api';
import { Skill } from '../../types';

export const SkillsManagerPage: React.FC = () => {
  const [skills, setSkills] = useState<Skill[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [showModal, setShowModal] = useState<boolean>(false);

  const [name, setName] = useState('');
  const [category, setCategory] = useState('Backend');
  const [proficiency, setProficiency] = useState(85);

  const fetchSkills = async () => {
    try {
      const data = await adminApi.getSkills();
      setSkills(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSkills();
  }, []);

  const handleDelete = async (id: number) => {
    if (!window.confirm('Confirmer la suppression de cette compétence ?')) return;
    try {
      await adminApi.deleteSkill(id);
      setSkills((prev) => prev.filter((s) => s.id !== id));
    } catch (err) {
      alert('Erreur suppression');
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      formData.append('name', name);
      formData.append('category', category);
      formData.append('proficiency', proficiency.toString());

      await adminApi.createSkill(formData);
      setShowModal(false);
      setName('');
      await fetchSkills();
    } catch (err) {
      alert('Erreur création');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Gestion des Compétences</h1>
          <p className="text-sm text-slate-400">Catégorisation et niveau de maîtrise</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-sm font-medium"
        >
          <Plus size={16} /> Nouvelle Compétence
        </button>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <table className="w-full text-left text-sm text-slate-300">
          <thead className="bg-slate-950/70 text-xs uppercase font-semibold text-slate-400 border-b border-slate-800">
            <tr>
              <th className="p-4">Compétence</th>
              <th className="p-4">Catégorie</th>
              <th className="p-4">Niveau</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {skills.map((s) => (
              <tr key={s.id} className="hover:bg-slate-800/30">
                <td className="p-4 font-semibold text-white">{s.name}</td>
                <td className="p-4">
                  <span className="text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                    {s.category}
                  </span>
                </td>
                <td className="p-4 font-mono">{s.proficiency}%</td>
                <td className="p-4 text-right">
                  <button
                    onClick={() => handleDelete(s.id)}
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

      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl max-w-sm w-full p-6 space-y-4">
            <h2 className="text-lg font-bold text-white">Ajouter une Compétence</h2>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="text-xs text-slate-400">Nom</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full mt-1 p-2 bg-slate-950 border border-slate-800 rounded text-sm text-white"
                />
              </div>
              <div>
                <label className="text-xs text-slate-400">Catégorie</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full mt-1 p-2 bg-slate-950 border border-slate-800 rounded text-sm text-white"
                >
                  <option value="Frontend">Frontend</option>
                  <option value="Backend">Backend</option>
                  <option value="DevOps">DevOps</option>
                  <option value="Database">Database</option>
                  <option value="Architecture">Architecture</option>
                </select>
              </div>
              <div>
                <label className="text-xs text-slate-400">Maîtrise ({proficiency}%)</label>
                <input
                  type="range"
                  min="10"
                  max="100"
                  value={proficiency}
                  onChange={(e) => setProficiency(Number(e.target.value))}
                  className="w-full mt-1"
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
                <button type="submit" className="px-4 py-1.5 bg-indigo-600 text-white rounded text-xs font-medium">
                  Enregistrer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
