import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FolderKanban, Award, BriefcaseBusiness, Inbox, ArrowUpRight } from 'lucide-react';
import { adminApi } from '../../services/api';

export const DashboardPage: React.FC = () => {
  const [stats, setStats] = useState({
    projectsCount: 0,
    skillsCount: 0,
    experiencesCount: 0,
    unreadMessagesCount: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [projects, skills, experiences, messages] = await Promise.all([
          adminApi.getProjects(),
          adminApi.getSkills(),
          adminApi.getExperiences(),
          adminApi.getMessages(),
        ]);

        setStats({
          projectsCount: projects.length,
          skillsCount: skills.length,
          experiencesCount: experiences.length,
          unreadMessagesCount: messages.filter((m) => !m.is_read).length,
        });
      } catch (err) {
        console.error('Erreur chargement dashboard', err);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const cards = [
    {
      title: 'Projets référencés',
      count: stats.projectsCount,
      path: '/admin/projects',
      icon: FolderKanban,
      color: 'text-indigo-400 bg-indigo-950/50 border-indigo-800/40',
    },
    {
      title: 'Compétences',
      count: stats.skillsCount,
      path: '/admin/skills',
      icon: Award,
      color: 'text-purple-400 bg-purple-950/50 border-purple-800/40',
    },
    {
      title: 'Expériences',
      count: stats.experiencesCount,
      path: '/admin/experiences',
      icon: BriefcaseBusiness,
      color: 'text-blue-400 bg-blue-950/50 border-blue-800/40',
    },
    {
      title: 'Messages non lus',
      count: stats.unreadMessagesCount,
      path: '/admin/messages',
      icon: Inbox,
      color: 'text-emerald-400 bg-emerald-950/50 border-emerald-800/40',
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white">Tableau de Bord</h1>
        <p className="text-sm text-slate-400 mt-1">
          Gestion centralisée du contenu du portfolio et suivi des prises de contact.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.title}
              to={card.path}
              className={`p-6 rounded-xl border transition-all hover:scale-[1.02] flex flex-col justify-between ${card.color}`}
            >
              <div className="flex items-center justify-between">
                <Icon size={24} />
                <ArrowUpRight size={18} className="opacity-60" />
              </div>
              <div className="mt-4">
                <span className="text-3xl font-extrabold text-white">
                  {loading ? '...' : card.count}
                </span>
                <p className="text-xs text-slate-300 mt-1 font-medium">{card.title}</p>
              </div>
            </Link>
          );
        })}
      </div>

      <div className="p-6 rounded-xl bg-slate-900 border border-slate-800 space-y-4">
        <h2 className="text-base font-semibold text-white">État de l'Infrastructure</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-mono">
          <div className="p-3 bg-slate-950 rounded border border-slate-800">
            <span className="text-slate-500">Moteur Backend :</span> <span className="text-emerald-400">Laravel 13 REST API</span>
          </div>
          <div className="p-3 bg-slate-950 rounded border border-slate-800">
            <span className="text-slate-500">Stockage Médias :</span> <span className="text-indigo-400">Cloudflare R2 Bucket</span>
          </div>
          <div className="p-3 bg-slate-950 rounded border border-slate-800">
            <span className="text-slate-500">Base relationnelle :</span> <span className="text-purple-400">PostgreSQL 16</span>
          </div>
        </div>
      </div>
    </div>
  );
};
