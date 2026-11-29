import React, { useEffect, useState } from 'react';
import { publicApi } from '../../services/api';
import { Skill } from '../../types';

export const SkillsPage: React.FC = () => {
  const [skills, setSkills] = useState<Skill[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchSkills = async () => {
      try {
        const data = await publicApi.getSkills();
        setSkills(data);
      } catch (err) {
        console.error('Erreur chargement compétences', err);
      } finally {
        setLoading(false);
      }
    };

    fetchSkills();
  }, []);

  const categories = Array.from(new Set(skills.map((s) => s.category)));

  return (
    <div className="max-w-6xl mx-auto px-4 py-12 space-y-12">
      <div className="space-y-3">
        <h1 className="text-3xl font-extrabold text-white">Compétences Techniques</h1>
        <p className="text-slate-400 text-base max-w-2xl">
          Aperçu de mes expertises techniques, outils DevOps et pratiques d'ingénierie logicielle.
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-48 rounded-xl bg-slate-900 animate-pulse border border-slate-800" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {categories.map((category) => (
            <div
              key={category}
              className="p-6 rounded-xl bg-slate-900/60 border border-slate-800 space-y-5"
            >
              <h2 className="text-lg font-bold text-indigo-400 border-b border-slate-800 pb-3">
                {category}
              </h2>
              <div className="space-y-4">
                {skills
                  .filter((s) => s.category === category)
                  .map((skill) => (
                    <div key={skill.id} className="space-y-1.5">
                      <div className="flex justify-between text-sm">
                        <span className="font-medium text-slate-200">{skill.name}</span>
                        <span className="text-slate-500 font-mono">{skill.proficiency}%</span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                        <div
                          className="h-full bg-indigo-500 rounded-full transition-all duration-500"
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
  );
};
