import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  FolderKanban, 
  Award, 
  BriefcaseBusiness, 
  Inbox, 
  LogOut, 
  ExternalLink 
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const AdminSidebar: React.FC = () => {
  const { logout, user } = useAuth();

  const links = [
    { name: 'Tableau de bord', path: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'Projets', path: '/admin/projects', icon: FolderKanban },
    { name: 'Compétences', path: '/admin/skills', icon: Award },
    { name: 'Expériences', path: '/admin/experiences', icon: BriefcaseBusiness },
    { name: 'Messages', path: '/admin/messages', icon: Inbox },
  ];

  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col min-h-screen">
      <div className="p-6 border-b border-slate-800 flex items-center justify-between">
        <div>
          <span className="text-xs font-semibold tracking-wider text-indigo-400 uppercase">
            Administration
          </span>
          <h2 className="text-lg font-bold text-white">Portfolio Studio</h2>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {links.map((link) => {
          const Icon = link.icon;
          return (
            <NavLink
              key={link.path}
              to={link.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                }`
              }
            >
              <Icon size={18} />
              {link.name}
            </NavLink>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-800 space-y-2">
        <a
          href="/"
          target="_blank"
          rel="noreferrer"
          className="flex items-center justify-between px-3 py-2 rounded text-xs text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
        >
          <span>Voir le site public</span>
          <ExternalLink size={14} />
        </a>

        <div className="px-3 py-2 bg-slate-950/50 rounded-lg flex items-center justify-between">
          <div className="truncate">
            <p className="text-xs font-medium text-white truncate">{user?.name || 'Admin'}</p>
            <p className="text-[10px] text-slate-500 truncate">{user?.email}</p>
          </div>
          <button
            onClick={() => logout()}
            title="Se déconnecter"
            className="p-1.5 text-slate-400 hover:text-red-400 transition-colors rounded"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </aside>
  );
};
