import React, { useState } from "react";
import {
  PendingSessionReview,
  PlayerRatingCriteria,
  UserProfile,
} from "../../types/lfg";

interface SessionReviewModalProps {
  review: PendingSessionReview;
  targets: UserProfile[];
  onSubmit: (
    reviewId: string,
    ratings: Record<string, PlayerRatingCriteria>,
  ) => void;
  onDismiss: () => void;
}

interface PlayerSurveyAnswers {
  communication: number;
  behavior: number;
  requirements: number;
}

const CRITERIA = [
  {
    key: "communication" as const,
    label: "1. Komunikacja i współpraca zespołowa",
    hint: "Czy gracz reagował na komunikaty i współpracował ze składem?",
  },
  {
    key: "behavior" as const,
    label: "2. Kultura osobista i atmosfera",
    hint: "Czy rozgrywka przebiegała bez toksyczności i opuszczania meczu?",
  },
  {
    key: "requirements" as const,
    label: "3. Zgodność z wymaganiami ogłoszenia",
    hint: "Czy gracz posiadał zadeklarowany Battle Rating, nację oraz mikrofon?",
  },
];

export const SessionReviewModal: React.FC<SessionReviewModalProps> = ({
  review,
  targets,
  onSubmit,
  onDismiss,
}) => {
  const [answers, setAnswers] = useState<Record<string, PlayerSurveyAnswers>>(
    () => {
      const initial: Record<string, PlayerSurveyAnswers> = {};
      targets.forEach((t) => {
        initial[t.id] = { communication: 5, behavior: 5, requirements: 5 };
      });
      return initial;
    },
  );

  const handleScoreChange = (
    targetId: string,
    criterion: keyof PlayerSurveyAnswers,
    score: number,
  ) => {
    setAnswers((prev) => ({
      ...prev,
      [targetId]: {
        ...prev[targetId],
        [criterion]: score,
      },
    }));
  };

  const getAverageForPlayer = (targetId: string): number => {
    const a = answers[targetId];
    if (!a) return 5.0;
    const avg = (a.communication + a.behavior + a.requirements) / 3;
    return Number(avg.toFixed(1));
  };

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    const calculatedRatings: Record<string, PlayerRatingCriteria> = {};
    targets.forEach((t) => {
      const a = answers[t.id] ?? {
        communication: 5,
        behavior: 5,
        requirements: 5,
      };
      calculatedRatings[t.id] = {
        communication: a.communication,
        teamwork: a.behavior,
        skill: a.requirements,
      };
    });
    onSubmit(review.id, calculatedRatings);
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-[#161c17] border border-[#3d5428] rounded-2xl w-full max-w-xl p-6 my-8 shadow-2xl">
        <div className="flex justify-between items-start mb-3">
          <div>
            <span className="text-[11px] uppercase tracking-wider text-[#9ac42c] font-semibold">
              Podsumowanie wspólnej gry
            </span>
            <h2 className="text-white font-semibold text-lg mt-0.5">
              Oceń uczestników sesji
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Ogłoszenie:{" "}
              <span className="text-zinc-200">{review.announcementTitle}</span>
            </p>
          </div>
          <button
            onClick={onDismiss}
            title="Oceń później"
            className="text-zinc-400 hover:text-white text-lg cursor-pointer"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleConfirm} className="space-y-5 mt-4">
          {targets.map((player) => {
            const avg = getAverageForPlayer(player.id);
            return (
              <div
                key={player.id}
                className="bg-[#0d110e] border border-[#242e26] rounded-xl p-4 space-y-3"
              >
                <div className="flex items-center justify-between border-b border-[#1d261f] pb-2.5">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-zinc-300 text-zinc-900 font-bold text-xs flex items-center justify-center">
                      {player.nickname.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white">
                        {player.nickname}
                      </p>
                      <p className="text-[11px] text-zinc-400">
                        Obecna Karma: {player.karma.toFixed(1)}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-xs text-zinc-400 block">
                      Ocena sesji
                    </span>
                    <span className="text-sm font-bold text-[#9ac42c]">
                      {avg.toFixed(1)} / 5.0
                    </span>
                  </div>
                </div>

                <div className="space-y-3">
                  {CRITERIA.map((c) => {
                    const currentVal = answers[player.id]?.[c.key] ?? 5;
                    return (
                      <div
                        key={c.key}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                      >
                        <div>
                          <p className="text-xs font-medium text-zinc-200">
                            {c.label}
                          </p>
                          <p className="text-[11px] text-zinc-500">{c.hint}</p>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              onClick={() =>
                                handleScoreChange(player.id, c.key, star)
                              }
                              className={`w-7 h-7 rounded-lg text-xs font-semibold transition cursor-pointer ${
                                star <= currentVal
                                  ? "bg-[#68861c] text-white"
                                  : "bg-[#1a221c] text-zinc-500 hover:text-zinc-300"
                              }`}
                            >
                              {star}
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onDismiss}
              className="bg-[#212b23] hover:bg-[#2a372c] text-zinc-300 text-xs font-medium px-4 py-2 rounded-full cursor-pointer"
            >
              Oceń później
            </button>
            <button
              type="submit"
              className="bg-[#68861c] hover:bg-[#769820] text-white text-xs font-medium px-5 py-2 rounded-full cursor-pointer"
            >
              Zatwierdź oceny Karmy
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
