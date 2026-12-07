import React, { useState } from "react";
import { Announcement } from "../../types/lfg";

interface AnnouncementDetailsModalProps {
  announcement: Announcement;
  currentUserNickname?: string;
  onClose: () => void;
  onJoin: (announcement: Announcement) => void;
  onLeave: (announcementId: string) => void;
  onStartSession: (announcementId: string) => void;
  onEndSession: (announcementId: string) => void;
  onOpenParticipantProfile: (nickname: string) => void;
}

export const AnnouncementDetailsModal: React.FC<
  AnnouncementDetailsModalProps
> = ({
  announcement,
  currentUserNickname,
  onClose,
  onJoin,
  onLeave,
  onStartSession,
  onEndSession,
  onOpenParticipantProfile,
}) => {
  const [copied, setCopied] = useState(false);

  const isAuthor = currentUserNickname === announcement.authorNickname;
  const isJoined = currentUserNickname
    ? announcement.participants.includes(currentUserNickname)
    : false;
  const isFull = announcement.participants.length >= announcement.maxPlayers;

  const handleCopyDiscord = () => {
    if (!announcement.authorDiscord) return;
    navigator.clipboard.writeText(announcement.authorDiscord);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-4 z-50">
      <div className="bg-[#161c17] border border-[#28332a] rounded-2xl w-full max-w-lg p-6">
        <div className="flex justify-between items-start mb-4">
          <div>
            <span className="text-xs text-zinc-400">
              Dodano {announcement.createdAt}
            </span>
            <h2 className="text-white font-semibold text-lg mt-0.5">
              {announcement.title}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-zinc-400 hover:text-white text-lg cursor-pointer"
          >
            ✕
          </button>
        </div>

        <div className="bg-[#0d110e] border border-[#242e26] rounded-xl p-4 mb-4 space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-zinc-400">Dowódca składu:</span>
            <span className="text-white font-medium">
              {announcement.authorNickname} (Karma:{" "}
              {announcement.authorKarma.toFixed(1)})
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-zinc-400">Tryb / Nacja:</span>
            <span className="text-zinc-200">
              {announcement.mode} • {announcement.nation}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-zinc-400">Przedział BR:</span>
            <span className="text-zinc-200">
              {announcement.brMin.toFixed(1)} - {announcement.brMax.toFixed(1)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-zinc-400">Mikrofon:</span>
            <span className="text-zinc-200">
              {announcement.micRequired ? "Wymagany" : "Opcjonalny"}
            </span>
          </div>
        </div>

        <div className="mb-4">
          <h4 className="text-xs uppercase tracking-wider text-zinc-400 mb-1.5">
            Opis ogłoszenia
          </h4>
          <p className="text-sm text-zinc-300 leading-relaxed">
            {announcement.description}
          </p>
        </div>

        <div className="mb-5">
          <h4 className="text-xs uppercase tracking-wider text-zinc-400 mb-2">
            Uczestnicy ({announcement.participants.length}/
            {announcement.maxPlayers}):
          </h4>
          <div className="flex flex-wrap gap-2">
            {announcement.participants.map((nick) => (
              <button
                key={nick}
                onClick={() => onOpenParticipantProfile(nick)}
                className="bg-[#212b23] hover:bg-[#2d3b30] text-zinc-200 text-xs px-3 py-1 rounded-full transition cursor-pointer"
              >
                {nick}
              </button>
            ))}
          </div>
        </div>

        {/* Sekcja sesji Discord */}
        {announcement.sessionInviteUrl ? (
          <div className="bg-[#1b261d] border border-[#3d5428] rounded-xl p-3.5 mb-5 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-[#9ac42c]">
                  Kanał głosowy Discord jest aktywny!
                </p>
                <p className="text-xs text-zinc-400 mt-0.5">
                  {announcement.sessionInviteUrl}
                </p>
              </div>
              <a
                href={announcement.sessionInviteUrl}
                target="_blank"
                rel="noreferrer"
                className="bg-[#68861c] hover:bg-[#769820] text-white text-xs font-medium px-4 py-2 rounded-full shrink-0 transition"
              >
                Przejdź do Discorda
              </a>
            </div>

            {isAuthor && (
              <button
                onClick={() => onEndSession(announcement.id)}
                className="w-full bg-[#2b382d] hover:bg-[#364739] border border-[#527035] text-white text-xs font-medium py-2 rounded-lg transition cursor-pointer"
              >
                Zakończ sesję i oceń graczy
              </button>
            )}
          </div>
        ) : (
          isAuthor && (
            <div className="mb-5">
              <button
                onClick={() => onStartSession(announcement.id)}
                className="w-full bg-[#243227] hover:bg-[#2e4032] border border-[#44612b] text-[#a7d136] text-xs font-medium py-2.5 rounded-xl transition cursor-pointer"
              >
                Rozpocznij sesję i utwórz pokój głosowy Discord
              </button>
            </div>
          )
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#242e26]">
          {announcement.authorDiscord ? (
            <button
              onClick={handleCopyDiscord}
              className="text-xs bg-[#212b23] hover:bg-[#2a372c] text-zinc-200 px-3.5 py-2 rounded-full transition cursor-pointer"
            >
              {copied
                ? "Skopiowano nick Discord!"
                : `Kopiuj Discord: ${announcement.authorDiscord}`}
            </button>
          ) : (
            <span className="text-xs text-zinc-500">
              Gracz nie podał konta Discord
            </span>
          )}

          {!isAuthor && (
            <>
              {isJoined ? (
                <button
                  onClick={() => onLeave(announcement.id)}
                  className="bg-red-900/60 hover:bg-red-800 text-red-200 text-xs font-medium px-4 py-2 rounded-full transition cursor-pointer"
                >
                  Opuść skład
                </button>
              ) : (
                <button
                  onClick={() => onJoin(announcement)}
                  disabled={isFull}
                  className="bg-[#68861c] hover:bg-[#769820] disabled:bg-zinc-800 disabled:text-zinc-500 text-white text-xs font-medium px-5 py-2 rounded-full transition cursor-pointer"
                >
                  {isFull ? "Skład pełny" : "Dołącz do składu"}
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
