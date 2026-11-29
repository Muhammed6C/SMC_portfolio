import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Code2, Briefcase, Wrench, Mail, Terminal } from 'lucide-react';

export const Navbar: React.FC = () => {
  const location = useLocation();

  const navLinks = [
    { name: 'Accueil', path: '/', icon: Terminal },
    { name: 'Projets', path: '/projects', icon: Code2 },
    { name: 'Compétences', path: '/skills', icon: Wrench },
    { name: 'Parcours', path: '/experiences', icon: Briefcase },
    { name: 'Contact', path: '/contact', icon: Mail },
  ];

  return (
    <header className="sticky top-0 z-50 backdrop-blur-md bg-slate-950/80 border-b border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="w-9 h-9 rounded-lg bg-indigo-600 flex items-center justify-center font-bold text-white shadow-md shadow-indigo-500/20 group-hover:scale-105 transition-transform">
            P
          </div>
          <span className="font-semibold text-lg tracking-tight text-white group-hover:text-indigo-400 transition-colors">
            DevPortfolio
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = location.pathname === link.path;
            return (
              <Link
                key={link.path}
                to={link.path}
                className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-all ${
                  isActive
                    ? 'text-indigo-400 bg-indigo-950/40 border border-indigo-800/50 shadow-sm'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900'
                }`}
              >
                <Icon size={16} />
                {link.name}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          <Link
            to="/admin"
            className="text-xs font-mono text-slate-500 hover:text-indigo-400 border border-slate-800 px-2.5 py-1.5 rounded transition-colors"
          >
            /admin
          </Link>
        </div>
      </div>
    </header>
  );
};
