import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const navLinks = [
  { label: 'Projets', to: '/projects' },
  { label: 'Compétences', to: '/skills' },
  { label: 'Expériences', to: '/experiences' },
  { label: 'Contact', to: '/contact' },
];

export const Navbar: React.FC = () => {
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-zinc-200/90 bg-[#FAFAFA]/95 backdrop-blur-md dark:border-[#27272A] dark:bg-[#09090B]/95">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="text-lg font-black tracking-[-0.08em] text-[#09090B] dark:text-[#FAFAFA]"
          aria-label="Accueil M6C"
        >
          M6C.
        </Link>

        <nav className="hidden items-center gap-8 md:flex" aria-label="Navigation principale">
          {navLinks.map((link) => {
            const isActive = location.pathname === link.to;
            return (
              <Link
                key={link.to}
                to={link.to}
                className={`border-b py-5 text-sm transition-colors ${
                  isActive
                    ? 'border-[#09090B] text-[#09090B] dark:border-[#FAFAFA] dark:text-[#FAFAFA]'
                    : 'border-transparent text-[#52525B] hover:text-[#09090B] dark:text-[#A1A1AA] dark:hover:text-[#FAFAFA]'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E4E4E7] text-[#52525B] transition-colors hover:text-[#09090B] dark:border-[#27272A] dark:text-[#A1A1AA] dark:hover:text-[#FAFAFA]"
            aria-label={theme === 'light' ? 'Activer le thème sombre' : 'Activer le thème clair'}
            title={theme === 'light' ? 'Thème sombre' : 'Thème clair'}
          >
            {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
          </button>
          <Link
            to="/contact"
            className="hidden border-b border-[#09090B] py-1 text-sm font-medium text-[#09090B] dark:border-[#FAFAFA] dark:text-[#FAFAFA] sm:block"
          >
            Me contacter
          </Link>
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            className="flex h-9 w-9 items-center justify-center md:hidden"
            aria-label={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          className="border-t border-[#E4E4E7] bg-[#FAFAFA] px-4 py-4 dark:border-[#27272A] dark:bg-[#09090B] md:hidden"
          aria-label="Navigation mobile"
        >
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              onClick={() => setMenuOpen(false)}
              className="block border-b border-[#E4E4E7] py-3 text-sm text-[#52525B] last:border-0 dark:border-[#27272A] dark:text-[#A1A1AA]"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
};
