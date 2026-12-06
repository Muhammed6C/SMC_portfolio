import React from 'react';
import { Github, Linkedin, Mail } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-[#E4E4E7] bg-[#FAFAFA] py-12 text-sm text-[#52525B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <p className="font-medium text-[#09090B] dark:text-[#FAFAFA]">Portfolio Développeur Full-Stack</p>
          <p className="mt-1 text-xs text-[#52525B] dark:text-[#A1A1AA]">
            Architecture découplée React 18, Laravel 13, PostgreSQL & Cloudflare R2.
          </p>
        </div>

        <div className="flex items-center gap-5 text-slate-400">
          <a
            href="https://github.com"
            target="_blank"
            rel="noreferrer"
            className="hover:text-white transition-colors"
            aria-label="GitHub"
          >
            <Github size={20} />
          </a>
          <a
            href="https://linkedin.com"
            target="_blank"
            rel="noreferrer"
            className="hover:text-white transition-colors"
            aria-label="LinkedIn"
          >
            <Linkedin size={20} />
          </a>
          <a
            href="mailto:contact@example.com"
            className="hover:text-white transition-colors"
            aria-label="Email"
          >
            <Mail size={20} />
          </a>
        </div>

        <div className="text-xs text-slate-600">
          &copy; {new Date().getFullYear()} Tous droits réservés.
        </div>
      </div>
    </footer>
  );
};
