import React from 'react';
import { Bell, Clock, X } from 'lucide-react';
import { AlarmItem } from '../types';
import { CornerOrnaments, GreenTurbanEmblem } from './SanctuaryFrame';

interface AlarmRingingModalProps {
  alarm: AlarmItem;
  onDismiss: () => void;
  onSnooze: () => void;
}

export const AlarmRingingModal: React.FC<AlarmRingingModalProps> = ({
  alarm,
  onDismiss,
  onSnooze,
}) => {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="alarm-ring-title"
    >
      <div className="relative sanctuary-card rounded-3xl w-full max-w-sm p-7 text-center overflow-hidden border-[#C9A34A]/65">
        <CornerOrnaments size="md" />

        <div className="flex justify-center mb-3">
          <GreenTurbanEmblem size="md" showHalo />
        </div>

        <div className="inline-flex items-center justify-center gap-2 text-[#C9A34A] text-sm font-medium mb-2">
          <Bell className="w-4 h-4 text-[#c93840]" />
          <span>حان وقت المنبّه</span>
        </div>

        <h2
          id="alarm-ring-title"
          className="font-display text-2xl sm:text-3xl font-bold text-[#F5EFE1] mb-1"
        >
          {alarm.label}
        </h2>

        <p className="font-display text-3xl text-[#C9A34A] tabular-nums mb-3">
          {alarm.time}
        </p>

        {alarm.note && (
          <p className="text-sm text-[#D5CCB6] leading-relaxed mb-6">{alarm.note}</p>
        )}

        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onDismiss}
            className="min-h-[48px] w-full rounded-xl bg-[#0F4A31] border border-[#C9A34A]/70 text-[#F5EFE1] font-medium flex items-center justify-center gap-2 hover:bg-[#145d3e] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4 text-[#C9A34A]" />
            <span>إيقاف المنبّه</span>
          </button>

          <button
            type="button"
            onClick={onSnooze}
            className="min-h-[46px] w-full rounded-xl bg-[#8B1018]/35 border border-[#8B1018]/75 text-[#F5EFE1] text-sm font-medium flex items-center justify-center gap-2 hover:bg-[#8B1018]/55 transition-colors cursor-pointer"
          >
            <Clock className="w-4 h-4 text-[#DFC278]" />
            <span>غفوة ٥ دقائق</span>
          </button>
        </div>
      </div>
    </div>
  );
};
