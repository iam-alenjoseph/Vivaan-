import React from 'react';
import { MessageCircle } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppChatUrl } from '../lib/format';

export const WhatsAppFloat: React.FC = () => {
  const { pathname } = useLocation();
  const { settings } = useStore();

  if (pathname.startsWith('/admin')) return null;

  const url = buildWhatsAppChatUrl(
    settings.whatsapp_number,
    `Hi ${settings.store_name}! I have a question about your toys.`
  );

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with VIVAAN on WhatsApp"
      className="group fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-3 text-white shadow-lg shadow-[#25D366]/30 transition-all hover:-translate-y-0.5 hover:bg-[#1FB858] hover:shadow-xl sm:bottom-6 sm:right-6"
    >
      <MessageCircle size={22} className="fill-white/15" />
      <span className="hidden text-sm font-bold tracking-tight sm:inline">
        WhatsApp Us
      </span>
    </a>
  );
};
