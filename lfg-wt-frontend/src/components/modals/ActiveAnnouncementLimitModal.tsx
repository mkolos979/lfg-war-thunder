import React from "react";
import { Announcement } from "../../types/lfg";

interface ActiveAnnouncementLimitModalProps {
  existingAnnouncement: Announcement;
  onClose: () => void;
  onDeleteAndCreateNew: () => void;
  onGoToMyAnnouncements: () => void;
}

export const ActiveAnnouncementLimitModal: React.FC<
  ActiveAnnouncementLimitModalProps
> = ({
  existingAnnouncement,
  onClose,
  onDeleteAndCreateNew,
  onGoToMyAnnouncements,
}) => {
  return (
    <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-4 z-50">
      <div className="bg-[#161c17] border border-[#28332a] rounded-2xl w-full max-w-md p-6">
        <div className="flex justify-between items-start mb-3">
          <h2 className="text-white font-semibold text-lg">
            Masz już aktywne ogłoszenie
          </h2>
          <button
            onClick={onClose}
            className="text-zinc-400 hover:text-white text-lg cursor-pointer"
          >
            ✕
          </button>
        </div>

        <p className="text-sm text-zinc-300 leading-relaxed mb-4">
          Jeden gracz może posiadać maksymalnie{" "}
          <strong className="text-white">jedno aktywne ogłoszenie</strong> na
          tablicy. Aby dodać nowe, musisz najpierw usunąć poprzednie.
        </p>

        <div className="bg-[#0d110e] border border-[#242e26] rounded-xl p-3.5 mb-5">
          <span className="text-[11px] uppercase tracking-wider text-zinc-500">
            Twoje obecne ogłoszenie:
          </span>
          <p className="text-sm font-semibold text-white mt-0.5">
            {existingAnnouncement.title}
          </p>
          <p className="text-xs text-zinc-400 mt-1">
            {existingAnnouncement.mode} • {existingAnnouncement.nation} (
            {existingAnnouncement.brMin.toFixed(1)} -{" "}
            {existingAnnouncement.brMax.toFixed(1)}) • Skład:{" "}
            {existingAnnouncement.participants.length}/
            {existingAnnouncement.maxPlayers}
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <button
            onClick={onDeleteAndCreateNew}
            className="w-full bg-red-900/70 hover:bg-red-800 text-red-100 text-xs font-medium py-2.5 px-4 rounded-full transition cursor-pointer"
          >
            Usuń obecne ogłoszenie i utwórz nowe
          </button>
          <button
            onClick={onGoToMyAnnouncements}
            className="w-full bg-[#212b23] hover:bg-[#2a372c] text-zinc-200 text-xs font-medium py-2.5 px-4 rounded-full transition cursor-pointer"
          >
            Przejdź do zakładki „Moje ogłoszenia”
          </button>
          <button
            onClick={onClose}
            className="w-full text-zinc-400 hover:text-zinc-200 text-xs py-1.5 transition cursor-pointer"
          >
            Anuluj
          </button>
        </div>
      </div>
    </div>
  );
};
