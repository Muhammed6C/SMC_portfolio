import React, { useState } from 'react';
import { Send, CheckCircle2, AlertCircle } from 'lucide-react';
import { publicApi } from '../../services/api';
import { ContactMessagePayload } from '../../types';

export const ContactPage: React.FC = () => {
  const [formData, setFormData] = useState<ContactMessagePayload>({
    nom_expediteur: '',
    email_expediteur: '',
    sujet: '',
    contenu: '',
  });

  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState<string>('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('loading');
    setErrorMessage('');

    try {
      await publicApi.sendContactMessage(formData);
      setStatus('success');
      setFormData({ nom_expediteur: '', email_expediteur: '', sujet: '', contenu: '' });
    } catch (err: any) {
      setStatus('error');
      setErrorMessage(
        err.response?.data?.message || 'Une erreur est survenue lors de l\'envoi du message.'
      );
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-12 space-y-8">
      <div className="space-y-3 text-center">
        <h1 className="page-title text-3xl font-extrabold">Contact & Collaboration</h1>
        <p className="page-muted text-base">
          Un projet à concrétiser, un besoin d'expertise architecture ou une proposition de poste ? Échangeons.
        </p>
      </div>

      <div className="surface p-8 rounded-2xl shadow-xl">
        {status === 'success' ? (
          <div className="text-center py-12 space-y-4">
            <CheckCircle2 size={48} className="text-emerald-400 mx-auto" />
            <h3 className="page-title text-xl font-bold">Message envoyé !</h3>
            <p className="page-muted text-sm max-w-md mx-auto">
              Merci pour votre message. Je vous répondrai dans les plus brefs délais sur votre adresse email.
            </p>
            <button
              onClick={() => setStatus('idle')}
              className="mt-4 px-4 py-2 surface-subtle page-title text-sm rounded-lg transition-colors"
            >
              Envoyer un autre message
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            {status === 'error' && (
              <div className="p-4 rounded-lg bg-red-950/50 border border-red-800 text-red-300 text-sm flex items-center gap-2">
                <AlertCircle size={18} className="shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="page-muted text-xs font-semibold uppercase tracking-wider">
                  Nom complet *
                </label>
                <input
                  type="text"
                  name="nom_expediteur"
                  required
                  value={formData.nom_expediteur}
                  onChange={handleChange}
                  placeholder="ex: Jean Dupont"
                  className="w-full px-4 py-2.5 rounded-lg border border-[#D4D4D8] bg-white text-[#09090B] placeholder-[#A1A1AA] focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-sm outline-none transition-colors dark:border-[#3F3F46] dark:bg-[#09090B] dark:text-white dark:placeholder-[#71717A]"
                />
              </div>

              <div className="space-y-2">
                <label className="page-muted text-xs font-semibold uppercase tracking-wider">
                  Adresse email *
                </label>
                <input
                  type="email"
                  name="email_expediteur"
                  required
                  value={formData.email_expediteur}
                  onChange={handleChange}
                  placeholder="jean.dupont@example.com"
                  className="w-full px-4 py-2.5 rounded-lg border border-[#D4D4D8] bg-white text-[#09090B] placeholder-[#A1A1AA] focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-sm outline-none transition-colors dark:border-[#3F3F46] dark:bg-[#09090B] dark:text-white dark:placeholder-[#71717A]"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="page-muted text-xs font-semibold uppercase tracking-wider">
                Sujet
              </label>
              <input
                type="text"
                name="sujet"
                value={formData.sujet ?? ''}
                onChange={handleChange}
                placeholder="ex: Proposition d'opportunité Full-Stack / Mission"
                className="w-full px-4 py-2.5 rounded-lg border border-[#D4D4D8] bg-white text-[#09090B] placeholder-[#A1A1AA] focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-sm outline-none transition-colors dark:border-[#3F3F46] dark:bg-[#09090B] dark:text-white dark:placeholder-[#71717A]"
              />
            </div>

            <div className="space-y-2">
              <label className="page-muted text-xs font-semibold uppercase tracking-wider">
                Message *
              </label>
              <textarea
                name="contenu"
                required
                rows={5}
                value={formData.contenu}
                onChange={handleChange}
                placeholder="Détaillez vos besoins ou votre proposition..."
                className="w-full px-4 py-2.5 rounded-lg border border-[#D4D4D8] bg-white text-[#09090B] placeholder-[#A1A1AA] focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-sm outline-none transition-colors resize-none dark:border-[#3F3F46] dark:bg-[#09090B] dark:text-white dark:placeholder-[#71717A]"
              />
            </div>

            <button
              type="submit"
              disabled={status === 'loading'}
              className="w-full py-3 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-medium text-sm flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/20 transition-all"
            >
              {status === 'loading' ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Envoi en cours...
                </>
              ) : (
                <>
                  <Send size={16} />
                  Envoyer le message
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
