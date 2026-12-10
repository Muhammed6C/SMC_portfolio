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

  const categories = Array.from(new Set(skills.map((s) => s.categorie)));

  return (
    <div className="max-w-6xl mx-auto px-4 py-12 space-y-12">
      <div className="space-y-3">
        <h1 className="page-title text-3xl font-extrabold">Compétences Techniques</h1>
        <p className="page-muted text-base max-w-2xl">
          Aperçu de mes expertises techniques, outils DevOps et pratiques d'ingénierie logicielle.
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="surface h-48 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {categories.map((category) => (
            <div
              key={category}
              className="surface p-6 rounded-xl space-y-5"
            >
              <h2 className="text-lg font-bold text-indigo-600 dark:text-indigo-400 border-b border-[#E4E4E7] dark:border-[#27272A] pb-3">
                {category}
              </h2>
              <div className="space-y-4">
                {skills
                  .filter((s) => s.categorie === category)
                  .map((skill) => (
                    <div key={skill.id} className="space-y-1.5">
                      <div className="flex justify-between text-sm">
                        <span className="page-title font-medium">{skill.nom}</span>
                        <span className="page-muted font-mono">{skill.niveau_maitrise}%</span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-[#E4E4E7] dark:bg-[#27272A] overflow-hidden">
                        <div
                          className="h-full bg-[#09090B] dark:bg-[#B7FF45] rounded-full transition-all duration-500"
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
    </div>
  );
};
