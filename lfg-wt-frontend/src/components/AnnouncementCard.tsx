import React from "react";
import { Announcement } from "../types/lfg";

interface AnnouncementCardProps {
  announcement: Announcement;
  currentUserNickname?: string;
  onJoin: (announcement: Announcement) => void;
  onOpenDetails: (announcement: Announcement) => void;
  onOpenAuthorProfile: (authorId: string) => void;
  onDelete?: (id: string) => void;
}

export const AnnouncementCard: React.FC<AnnouncementCardProps> = ({
  announcement,
  currentUserNickname,
  onJoin,
  onOpenDetails,
  onOpenAuthorProfile,
  onDelete,
}) => {
  const isJoined = currentUserNickname
    ? announcement.participants.includes(currentUserNickname)
    : false;
  const isFull = announcement.participants.length >= announcement.maxPlayers;

  return (
    <div className="bg-[#161c17] border border-[#242e26] rounded-2xl p-5 flex flex-col justify-between shadow-lg hover:border-[#344337] transition">
      <div>
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-zinc-300 flex items-center justify-center text-zinc-900 font-bold text-sm shrink-0">
              {announcement.authorNickname.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <button
                onClick={() => onOpenAuthorProfile(announcement.authorId)}
                className="text-zinc-100 font-medium text-sm hover:text-[#8eb528] transition block text-left cursor-pointer"
              >
                {announcement.authorNickname}
              </button>
              <span className="text-xs text-zinc-400">
                Karma: {announcement.authorKarma.toFixed(1)}
              </span>
            </div>
          </div>
          <div className="flex flex-col items-end gap-1">
            <span className="text-xs text-zinc-500">
              {announcement.createdAt}
            </span>
            {announcement.sessionInviteUrl && (
              <span className="text-[11px] bg-[#212b23] text-[#8eb528] px-2 py-0.5 rounded-full">
                Pokój Discord aktywny
              </span>
            )}
          </div>
        </div>

        <h3 className="text-white font-semibold text-base mb-3 leading-snug">
          {announcement.title}
        </h3>

        <div className="space-y-1 text-xs text-zinc-300 mb-5">
          <p>
            <span className="text-zinc-400">Tryb:</span> {announcement.mode}
          </p>
          <p>
            <span className="text-zinc-400">Nacja / BR:</span>{" "}
            {announcement.nation} ({announcement.brMin.toFixed(1)} -{" "}
            {announcement.brMax.toFixed(1)})
          </p>
          <p>
            <span className="text-zinc-400">Mikrofon:</span>{" "}
            {announcement.micRequired ? "Wymagany" : "Opcjonalny"}
          </p>
          <p>
            <span className="text-zinc-400">Skład:</span>{" "}
            {announcement.participants.length}/{announcement.maxPlayers} graczy
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between pt-2 border-t border-[#202922]">
        <span
          className={`text-xs ${
            announcement.authorDiscord ? "text-[#5b7a3e]" : "text-zinc-500"
          }`}
        >
          {announcement.authorDiscord ? "Discord podłączony" : "Brak Discorda"}
        </span>

        <div className="flex items-center gap-2">
          {onDelete ? (
            <button
              onClick={() => onDelete(announcement.id)}
              className="bg-red-900/60 hover:bg-red-800 text-red-200 text-xs font-medium px-3.5 py-1.5 rounded-full transition cursor-pointer"
            >
              Usuń
            </button>
          ) : (
            <button
              onClick={() => onJoin(announcement)}
              disabled={isJoined || isFull}
              className={`text-xs font-medium px-4 py-1.5 rounded-full transition ${
                isJoined
                  ? "bg-[#28352a] text-zinc-300 cursor-default"
                  : isFull
                    ? "bg-zinc-800 text-zinc-500 cursor-not-allowed"
                    : "bg-[#68861c] hover:bg-[#769820] text-white cursor-pointer"
              }`}
            >
              {isJoined ? "W składzie" : isFull ? "Pełny" : "Dołącz"}
            </button>
          )}

          <button
            onClick={() => onOpenDetails(announcement)}
            className="bg-[#68861c] hover:bg-[#769820] text-white text-xs font-medium px-4 py-1.5 rounded-full transition cursor-pointer"
          >
            Szczegóły
          </button>
        </div>
      </div>
    </div>
  );
};
