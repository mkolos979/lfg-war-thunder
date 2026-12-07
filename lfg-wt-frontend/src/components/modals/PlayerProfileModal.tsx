import React from "react";
import { PendingSessionReview, UserProfile } from "../../types/lfg";

interface PlayerProfileModalProps {
  player: UserProfile;
  currentUser: UserProfile | null;
  pendingReviewForPlayer?: PendingSessionReview;
  onOpenReview: (review: PendingSessionReview) => void;
  onClose: () => void;
}

export const PlayerProfileModal: React.FC<PlayerProfileModalProps> = ({
  player,
  currentUser,
  pendingReviewForPlayer,
  onOpenReview,
  onClose,
}) => {
  const isOwnProfile = currentUser?.id === player.id;

  return (
    <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-4 z-50">
      <div className="bg-[#161c17] border border-[#28332a] rounded-2xl w-full max-w-md p-6">
        <div className="flex justify-between items-start mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-zinc-300 text-zinc-900 font-bold text-base flex items-center justify-center">
              {player.nickname.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <h2 className="text-white font-semibold text-lg">
                {player.nickname}
              </h2>
              <span className="text-xs text-[#8eb528] font-medium">
                Karma: {player.karma.toFixed(1)} / 5.0 ({player.votesCount}{" "}
                ocen)
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-zinc-400 hover:text-white text-lg cursor-pointer"
          >
            ✕
          </button>
        </div>

        <div className="bg-[#0d110e] border border-[#242e26] rounded-xl p-4 space-y-2.5 text-sm mb-5">
          <div className="flex justify-between">
            <span className="text-zinc-400">Discord:</span>
            <span className="text-zinc-200">
              {player.discordTag || "Nie podano"}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-zinc-400">Mikrofon:</span>
            <span className="text-zinc-200">
              {player.hasMicrophone ? "Tak" : "Nie"}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-zinc-400">Języki:</span>
            <span className="text-zinc-200">{player.languages.join(", ")}</span>
          </div>
        </div>

        {!isOwnProfile && (
          <div className="bg-[#111712] border border-[#242e26] rounded-xl p-3.5 mb-4">
            {pendingReviewForPlayer ? (
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs text-zinc-300">
                  Masz oczekującą ankietę oceny po wspólnej sesji z tym graczem.
                </p>
                <button
                  onClick={() => {
                    onClose();
                    onOpenReview(pendingReviewForPlayer);
                  }}
                  className="bg-[#68861c] hover:bg-[#769820] text-white text-xs font-medium px-3.5 py-2 rounded-full shrink-0 cursor-pointer"
                >
                  Oceń gracza
                </button>
              </div>
            ) : (
              <p className="text-xs text-zinc-400 leading-relaxed">
                System ochrony reputacji: ocenę Karmy można wystawić wyłącznie
                po rozegraniu i zakończeniu wspólnej sesji w składzie.
              </p>
            )}
          </div>
        )}

        <div className="flex justify-end">
          <button
            onClick={onClose}
            className="bg-[#212b23] hover:bg-[#2a372c] text-zinc-200 text-xs font-medium px-5 py-2 rounded-full cursor-pointer"
          >
            Zamknij
          </button>
        </div>
      </div>
    </div>
  );
};
