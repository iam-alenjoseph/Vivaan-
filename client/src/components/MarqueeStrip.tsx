import React from 'react';
import { ShieldCheck, Zap, Radio, Sparkles, Truck, MessageCircle, Award } from 'lucide-react';

const ITEMS = [
  { icon: Zap, label: '12V Double Battery Power' },
  { icon: Radio, label: '2.4G Parental Remote Control' },
  { icon: Sparkles, label: 'LED Windshield & Projector Lights' },
  { icon: ShieldCheck, label: '100% Genuine Baybee • Playland • Littlepup' },
  { icon: Truck, label: 'Safe Pan-India Delivery' },
  { icon: MessageCircle, label: 'Instant WhatsApp Ordering' },
  { icon: Award, label: 'Swing Mode + Bluetooth Music' },
];

export const MarqueeStrip: React.FC = () => {
  const repeated = [...ITEMS, ...ITEMS];
  return (
    <div className="overflow-hidden border-y border-orange-100/80 bg-[#17203A] py-3 text-white">
      <div className="animate-marquee flex items-center gap-10 pr-10">
        {repeated.map((item, idx) => {
          const Icon = item.icon;
          return (
            <div
              key={`${item.label}-${idx}`}
              className="flex shrink-0 items-center gap-2.5 text-xs font-bold uppercase tracking-wider text-slate-100"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#FF5E3A]/20 text-[#FFC93C]">
                <Icon size={13} />
              </span>
              <span>{item.label}</span>
              <span className="ml-6 h-1.5 w-1.5 rounded-full bg-[#FF5E3A]/60" />
            </div>
          );
        })}
      </div>
    </div>
  );
};
