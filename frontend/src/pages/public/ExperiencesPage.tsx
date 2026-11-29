import React, { useEffect, useState } from 'react';
import { Calendar, MapPin, CheckCircle2 } from 'lucide-react';
import { publicApi } from '../../services/api';
import { Experience } from '../../types';

export const ExperiencesPage: React.FC = () => {
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchExperiences = async () => {
      try {
        const data = await publicApi.getExperiences();
        setExperiences(data);
      } catch (err) {
        console.error('Erreur chargement expériences', err);
      } finally {
        setLoading(false);
      }
    };

    fetchExperiences();
  }, []);

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-12">
      <div className="space-y-3">
        <h1 className="text-3xl font-extrabold text-white">Parcours Professionnel</h1>
        <p className="text-slate-400 text-base">
          Trajectoire technique, responsabilités menées et réalisations concrètes en entreprise.
        </p>
      </div>

      {loading ? (
        <div className="space-y-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-40 rounded-xl bg-slate-900 animate-pulse border border-slate-800" />
          ))}
        </div>
      ) : (
        <div className="relative border-l border-slate-800 ml-4 space-y-10">
          {experiences.map((exp) => (
            <div key={exp.id} className="relative pl-8 group">
              {/* Dot */}
              <div className="absolute -left-[9px] top-1.5 w-4 h-4 rounded-full bg-slate-950 border-2 border-indigo-500 group-hover:scale-125 transition-transform" />

              <div className="p-6 rounded-xl bg-slate-900/60 border border-slate-800 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h2 className="text-lg font-bold text-white">{exp.role_title}</h2>
                    <p className="text-indigo-400 font-medium text-sm">{exp.company}</p>
                  </div>
                  <div className="flex items-center gap-4 text-xs text-slate-400">
                    <span className="flex items-center gap-1">
                      <Calendar size={14} />
                      {exp.start_date} - {exp.is_current ? 'Présent' : exp.end_date}
                    </span>
                    {exp.location && (
                      <span className="flex items-center gap-1">
                        <MapPin size={14} />
                        {exp.location}
                      </span>
                    )}
                  </div>
                </div>

                {exp.description && (
                  <p className="text-sm text-slate-300 leading-relaxed">{exp.description}</p>
                )}

                {exp.achievements && exp.achievements.length > 0 && (
                  <ul className="space-y-1.5 pt-2">
                    {exp.achievements.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-xs text-slate-400">
                        <CheckCircle2 size={14} className="text-indigo-400 mt-0.5 shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {exp.technologies && exp.technologies.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-2">
                    {exp.technologies.map((t, idx) => (
                      <span
                        key={idx}
                        className="text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-mono"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
