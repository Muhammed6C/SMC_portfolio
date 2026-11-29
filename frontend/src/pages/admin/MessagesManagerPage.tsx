import React, { useEffect, useState } from 'react';
import { Mail, Trash2, CheckCircle, Clock } from 'lucide-react';
import { adminApi } from '../../services/api';
import { Message } from '../../types';

export const MessagesManagerPage: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeMessage, setActiveMessage] = useState<Message | null>(null);

  const fetchMessages = async () => {
    try {
      const data = await adminApi.getMessages();
      setMessages(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
  }, []);

  const handleSelect = async (msg: Message) => {
    setActiveMessage(msg);
    if (!msg.is_read) {
      try {
        await adminApi.markMessageRead(msg.id);
        setMessages((prev) =>
          prev.map((m) => (m.id === msg.id ? { ...m, is_read: true } : m))
        );
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Supprimer ce message ?')) return;
    try {
      await adminApi.deleteMessage(id);
      setMessages((prev) => prev.filter((m) => m.id !== id));
      if (activeMessage?.id === id) setActiveMessage(null);
    } catch (err) {
      alert('Erreur suppression');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Boîte de Réception</h1>
        <p className="text-sm text-slate-400">Demandes de contact reçues depuis le site public</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Liste */}
        <div className="md:col-span-1 bg-slate-900 border border-slate-800 rounded-xl overflow-hidden divide-y divide-slate-800/60 max-h-[600px] overflow-y-auto">
          {loading ? (
            <div className="p-4 text-xs text-slate-500 text-center">Chargement...</div>
          ) : messages.length === 0 ? (
            <div className="p-8 text-xs text-slate-500 text-center">Aucun message reçu.</div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                onClick={() => handleSelect(msg)}
                className={`p-4 cursor-pointer transition-colors ${
                  activeMessage?.id === msg.id
                    ? 'bg-indigo-950/40 border-l-2 border-indigo-500'
                    : 'hover:bg-slate-800/30'
                }`}
              >
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className={`font-semibold ${msg.is_read ? 'text-slate-400' : 'text-white'}`}>
                    {msg.sender_name}
                  </span>
                  {!msg.is_read && (
                    <span className="w-2 h-2 rounded-full bg-indigo-500 shrink-0" />
                  )}
                </div>
                <p className="text-xs text-slate-300 font-medium truncate">{msg.subject || 'Sans sujet'}</p>
                <p className="text-[11px] text-slate-500 line-clamp-1 mt-1">{msg.content}</p>
              </div>
            ))
          )}
        </div>

        {/* Détail */}
        <div className="md:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-6 flex flex-col justify-between">
          {activeMessage ? (
            <div className="space-y-4">
              <div className="flex items-start justify-between border-b border-slate-800 pb-4">
                <div>
                  <h2 className="text-lg font-bold text-white">{activeMessage.subject || 'Sans sujet'}</h2>
                  <p className="text-xs text-slate-400 mt-1">
                    De : <span className="text-slate-200 font-medium">{activeMessage.sender_name}</span> ({activeMessage.sender_email})
                  </p>
                </div>
                <button
                  onClick={() => handleDelete(activeMessage.id)}
                  className="p-1.5 text-slate-400 hover:text-red-400"
                  title="Supprimer"
                >
                  <Trash2 size={18} />
                </button>
              </div>

              <div className="text-sm text-slate-200 whitespace-pre-wrap leading-relaxed py-2">
                {activeMessage.content}
              </div>

              <div className="pt-4 border-t border-slate-800 flex justify-end">
                <a
                  href={`mailto:${activeMessage.sender_email}?subject=Re: ${encodeURIComponent(activeMessage.subject || '')}`}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-medium inline-flex items-center gap-2"
                >
                  <Mail size={14} /> Répondre par Email
                </a>
              </div>
            </div>
          ) : (
            <div className="text-center py-24 text-slate-500 text-sm">
              Sélectionnez un message dans la liste pour afficher son contenu.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
