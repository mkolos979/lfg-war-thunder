import React, { useCallback, useEffect, useState } from "react";
import {
  Announcement,
  GameMode,
  Nation,
  PendingSessionReview,
  UserProfile,
} from "./types/lfg";
import { api, getAuthToken, setAuthToken } from "./Services/api";
import { ActiveTab, Navbar } from "./components/Navbar";
import { BoardPage } from "./pages/BoardPage";
import { MyAnnouncementsPage } from "./pages/MyAnnouncementsPage";
import { ProfilePage } from "./pages/ProfilePage";
import { AuthModal } from "./components/modals/AuthModal";
import { CreateAnnouncementModal } from "./components/modals/CreateAnnouncementModal";
import { AnnouncementDetailsModal } from "./components/modals/AnnouncementDetailsModal";
import { PlayerProfileModal } from "./components/modals/PlayerProfileModal";
import { SessionReviewModal } from "./components/modals/SessionReviewModal";
import { ActiveAnnouncementLimitModal } from "./components/modals/ActiveAnnouncementLimitModal";

const PENDING_REVIEWS_KEY = "lfg_wt_pending_reviews_api";

export function App() {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [knownUsers, setKnownUsers] = useState<Record<string, UserProfile>>({});
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const [pendingReviews, setPendingReviews] = useState<PendingSessionReview[]>(
    () => {
      const saved = localStorage.getItem(PENDING_REVIEWS_KEY);
      return saved ? JSON.parse(saved) : [];
    },
  );

  const [activeTab, setActiveTab] = useState<ActiveTab>("board");
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isLimitModalOpen, setIsLimitModalOpen] = useState(false);
  const [selectedAnnouncementId, setSelectedAnnouncementId] = useState<
    string | null
  >(null);
  const [viewedPlayerId, setViewedPlayerId] = useState<string | null>(null);
  const [activeReviewModal, setActiveReviewModal] =
    useState<PendingSessionReview | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  useEffect(() => {
    localStorage.setItem(PENDING_REVIEWS_KEY, JSON.stringify(pendingReviews));
  }, [pendingReviews]);

  // Завантаження списку оголошень із бекенду
  const loadAnnouncements = useCallback(async () => {
    try {
      const items = await api.getAnnouncements();
      setAnnouncements(items.map((x) => x.announcement));

      setKnownUsers((prev) => {
        const next = { ...prev };
        items.forEach(({ extractedUsers }) => {
          extractedUsers.forEach((u) => {
            next[u.id] = { ...(next[u.id] || {}), ...u };
          });
        });
        return next;
      });
    } catch (err) {
      console.error("Błąd pobierania ogłoszeń:", err);
    }
  }, []);

  useEffect(() => {
    const init = async () => {
      setIsLoading(true);
      await loadAnnouncements();

      if (getAuthToken()) {
        try {
          const profile = await api.getMyProfile();
          setCurrentUser(profile);
          setKnownUsers((prev) => ({ ...prev, [profile.id]: profile }));
        } catch {
          setAuthToken(null);
          setCurrentUser(null);
        }
      }
      setIsLoading(false);
    };

    init();
  }, [loadAnnouncements]);

  // Automatyczne odświeżanie ogłoszeń co 5 sekund (aktualizacja składu i linku Discord na żywo)
  useEffect(() => {
    const interval = setInterval(() => {
      loadAnnouncements();
    }, 5000);

    return () => clearInterval(interval);
  }, [loadAnnouncements]);

  const userExistingAnnouncement = currentUser
    ? announcements.find((a) => a.authorId === currentUser.id) || null
    : null;

  const userPendingReviews = currentUser
    ? pendingReviews.filter((r) => r.reviewerId === currentUser.id)
    : [];

  useEffect(() => {
    if (currentUser && userPendingReviews.length > 0 && !activeReviewModal) {
      setActiveReviewModal(userPendingReviews[0]);
    }
  }, [currentUser, pendingReviews.length, activeReviewModal]);

  const selectedAnnouncement =
    announcements.find((a) => a.id === selectedAnnouncementId) || null;
  const viewedPlayer = viewedPlayerId
    ? knownUsers[viewedPlayerId] || null
    : null;

  const handleLogin = async (
    email: string,
    password: string,
  ): Promise<string | null> => {
    try {
      await api.login(email, password);
      const profile = await api.getMyProfile();
      setCurrentUser(profile);
      setKnownUsers((prev) => ({ ...prev, [profile.id]: profile }));
      await loadAnnouncements();
      showToast(`Zalogowano jako ${profile.nickname}`);
      return null;
    } catch (err) {
      return err instanceof Error ? err.message : "Błąd logowania.";
    }
  };

  const handleRegister = async (
    nickname: string,
    email: string,
    password: string,
  ): Promise<string | null> => {
    try {
      await api.register(nickname, email, password);
      const profile = await api.getMyProfile();
      setCurrentUser(profile);
      setKnownUsers((prev) => ({ ...prev, [profile.id]: profile }));
      await loadAnnouncements();
      showToast(`Utworzono konto i zalogowano jako ${profile.nickname}`);
      return null;
    } catch (err) {
      return err instanceof Error ? err.message : "Błąd rejestracji.";
    }
  };

  const handleAttemptOpenCreateModal = () => {
    if (!currentUser) {
      setIsAuthOpen(true);
      return;
    }
    if (userExistingAnnouncement) {
      setIsLimitModalOpen(true);
      return;
    }
    setIsCreateOpen(true);
  };

  const handleCreateAnnouncement = async (data: {
    title: string;
    mode: GameMode;
    nation: Nation;
    brMin: number;
    brMax: number;
    micRequired: boolean;
    maxPlayers: number;
    description: string;
  }) => {
    if (!currentUser) return;
    try {
      const { announcement, extractedUsers } =
        await api.createAnnouncement(data);
      setAnnouncements((prev) => [announcement, ...prev]);
      setKnownUsers((prev) => {
        const next = { ...prev };
        extractedUsers.forEach((u) => {
          next[u.id] = { ...(next[u.id] || {}), ...u };
        });
        return next;
      });
      showToast("Opublikowano nowe ogłoszenie LFG!");
    } catch (err) {
      showToast(
        err instanceof Error
          ? err.message
          : "Nie udało się utworzyć ogłoszenia.",
      );
    }
  };

  const handleJoinSquad = async (announcement: Announcement) => {
    if (!currentUser) {
      setIsAuthOpen(true);
      return;
    }
    try {
      const { announcement: updated, extractedUsers } =
        await api.joinAnnouncement(announcement.id);
      setAnnouncements((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item)),
      );
      setKnownUsers((prev) => {
        const next = { ...prev };
        extractedUsers.forEach((u) => {
          next[u.id] = { ...(next[u.id] || {}), ...u };
        });
        return next;
      });
      showToast(`Dołączono do składu: ${updated.title}`);
    } catch (err) {
      showToast(
        err instanceof Error
          ? err.message
          : "Nie udało się dołączyć do składu.",
      );
    }
  };

  const handleLeaveSquad = async (announcementId: string) => {
    if (!currentUser) return;
    try {
      await api.leaveAnnouncement(announcementId);
      setSelectedAnnouncementId(null);
      await loadAnnouncements();
      showToast("Opuszczono skład.");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Błąd podczas opuszczania składu.",
      );
    }
  };

  const handleStartDiscordSession = async (announcementId: string) => {
    try {
      const { announcement: updated } =
        await api.startDiscordSession(announcementId);
      setAnnouncements((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item)),
      );
      showToast("Utworzono pokój głosowy na serwerze Discord!");
    } catch (err) {
      showToast(
        err instanceof Error
          ? err.message
          : "Nie udało się uruchomić sesji Discord.",
      );
    }
  };

  const handleEndDiscordSession = async (announcementId: string) => {
    const targetAnn = announcements.find((a) => a.id === announcementId);
    if (!targetAnn || !currentUser) return;

    try {
      await api.finishDiscordSession(announcementId);

      const allUsersList = Object.values(knownUsers);
      const participantUsers = targetAnn.participants
        .map((nick) => allUsersList.find((u) => u.nickname === nick))
        .filter((u): u is UserProfile => Boolean(u));

      setAnnouncements((prev) => prev.filter((a) => a.id !== announcementId));
      setSelectedAnnouncementId(null);

      const otherTargets = participantUsers.filter(
        (u) => u.id !== currentUser.id,
      );

      if (otherTargets.length === 0) {
        showToast(
          "Sesja została zakończona (brak innych graczy w składzie do oceny).",
        );
        return;
      }

      const myReview: PendingSessionReview = {
        id: `rev_${Date.now()}_${currentUser.id}`,
        announcementId: targetAnn.id,
        announcementTitle: targetAnn.title,
        reviewerId: currentUser.id,
        targetUserIds: otherTargets.map((u) => u.id),
        createdAt: new Date().toISOString(),
      };

      setPendingReviews((prev) => [...prev, myReview]);
      setActiveReviewModal(myReview);
      showToast("Sesja zakończona! Wypełnij krótką ankietę oceny graczy.");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Błąd podczas kończenia sesji.",
      );
    }
  };

  const handleSubmitSessionReview = async (
    reviewId: string,
    ratings: Record<string, number>,
  ) => {
    const review = pendingReviews.find((r) => r.id === reviewId);
    if (!review) return;

    try {
      await api.submitReviews(review.announcementId, ratings);
      await loadAnnouncements();
      setPendingReviews((prev) => prev.filter((r) => r.id !== reviewId));
      setActiveReviewModal(null);
      showToast("Dziękujemy! Oceny Karmy zostały zapisane w bazie.");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Nie udało się zapisać ocen.",
      );
    }
  };

  const handleDeleteAnnouncement = async (id: string) => {
    try {
      await api.leaveAnnouncement(id);
      setAnnouncements((prev) => prev.filter((item) => item.id !== id));
      showToast("Ogłoszenie zostało usunięte.");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Nie udało się usunąć ogłoszenia.",
      );
    }
  };

  const handleSaveProfile = async (updated: UserProfile) => {
    try {
      const saved = await api.updateMyProfile(updated);
      setCurrentUser(saved);
      setKnownUsers((prev) => ({ ...prev, [saved.id]: saved }));
      await loadAnnouncements();
      showToast("Zapisano ustawienia profilu.");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Nie udało się zapisać profilu.",
      );
    }
  };

  const handleOpenProfileByNickname = (nickname: string) => {
    const target = Object.values(knownUsers).find(
      (u) => u.nickname === nickname,
    );
    if (target) {
      setSelectedAnnouncementId(null);
      setViewedPlayerId(target.id);
    }
  };

  return (
    <div className="min-h-screen bg-[#0d110e] text-zinc-100 flex flex-col">
      <Navbar
        currentUser={currentUser}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenAuth={() => setIsAuthOpen(true)}
        onOpenCreateModal={handleAttemptOpenCreateModal}
        onLogout={() => {
          setAuthToken(null);
          setCurrentUser(null);
          setActiveReviewModal(null);
          setActiveTab("board");
          showToast("Wylogowano z systemu.");
        }}
      />

      {currentUser && userPendingReviews.length > 0 && !activeReviewModal && (
        <div className="bg-[#1e2b20] border-b border-[#44612b] px-4 py-2.5">
          <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
            <span className="text-xs text-[#b5e041]">
              Masz oczekującą ankietę oceny graczy po zakończonej sesji!
            </span>
            <button
              onClick={() => setActiveReviewModal(userPendingReviews[0])}
              className="bg-[#68861c] hover:bg-[#769820] text-white text-xs font-medium px-3.5 py-1 rounded-full cursor-pointer"
            >
              Wypełnij ankietę
            </button>
          </div>
        </div>
      )}

      <main className="max-w-6xl w-full mx-auto px-4 py-8 flex-1">
        {isLoading ? (
          <div className="text-center text-zinc-400 text-sm py-20">
            Ładowanie danych z serwera...
          </div>
        ) : (
          <>
            {activeTab === "board" && (
              <BoardPage
                announcements={announcements}
                currentUserNickname={currentUser?.nickname}
                onJoin={handleJoinSquad}
                onOpenDetails={(ann) => setSelectedAnnouncementId(ann.id)}
                onOpenAuthorProfile={(id) => setViewedPlayerId(id)}
              />
            )}

            {activeTab === "my-announcements" && currentUser && (
              <MyAnnouncementsPage
                currentUser={currentUser}
                announcements={announcements}
                onDelete={handleDeleteAnnouncement}
                onOpenDetails={(ann) => setSelectedAnnouncementId(ann.id)}
                onOpenAuthorProfile={(id) => setViewedPlayerId(id)}
              />
            )}

            {activeTab === "profile" && currentUser && (
              <ProfilePage user={currentUser} onSave={handleSaveProfile} />
            )}
          </>
        )}
      </main>

      <footer className="border-t border-[#1c241e] py-4 px-4 mt-12">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-zinc-500">
          <span>
            LFG WT — System doboru graczy War Thunder (Praca inżynierska)
          </span>
          <button
            onClick={() => loadAnnouncements()}
            className="text-zinc-400 hover:text-zinc-200 underline cursor-pointer"
          >
            Odśwież tablicę
          </button>
        </div>
      </footer>

      {toastMessage && (
        <div className="fixed bottom-5 right-5 bg-[#1e2920] border border-[#68861c] text-white text-xs px-4 py-3 rounded-xl shadow-2xl z-50">
          {toastMessage}
        </div>
      )}

      {isAuthOpen && (
        <AuthModal
          onClose={() => setIsAuthOpen(false)}
          onLogin={handleLogin}
          onRegister={handleRegister}
        />
      )}

      {isLimitModalOpen && userExistingAnnouncement && (
        <ActiveAnnouncementLimitModal
          existingAnnouncement={userExistingAnnouncement}
          onClose={() => setIsLimitModalOpen(false)}
          onDeleteAndCreateNew={() => {
            handleDeleteAnnouncement(userExistingAnnouncement.id);
            setIsLimitModalOpen(false);
            setIsCreateOpen(true);
          }}
          onGoToMyAnnouncements={() => {
            setIsLimitModalOpen(false);
            setActiveTab("my-announcements");
          }}
        />
      )}

      {isCreateOpen && currentUser && (
        <CreateAnnouncementModal
          onClose={() => setIsCreateOpen(false)}
          onCreate={handleCreateAnnouncement}
        />
      )}

      {selectedAnnouncement && (
        <AnnouncementDetailsModal
          announcement={selectedAnnouncement}
          currentUserNickname={currentUser?.nickname}
          onClose={() => setSelectedAnnouncementId(null)}
          onJoin={handleJoinSquad}
          onLeave={handleLeaveSquad}
          onStartSession={handleStartDiscordSession}
          onEndSession={handleEndDiscordSession}
          onOpenParticipantProfile={handleOpenProfileByNickname}
        />
      )}

      {viewedPlayer && (
        <PlayerProfileModal
          player={viewedPlayer}
          currentUser={currentUser}
          pendingReviewForPlayer={userPendingReviews.find((r) =>
            r.targetUserIds.includes(viewedPlayer.id),
          )}
          onOpenReview={(rev) => setActiveReviewModal(rev)}
          onClose={() => setViewedPlayerId(null)}
        />
      )}

      {activeReviewModal && (
        <SessionReviewModal
          review={activeReviewModal}
          targets={Object.values(knownUsers).filter((u) =>
            activeReviewModal.targetUserIds.includes(u.id),
          )}
          onSubmit={handleSubmitSessionReview}
          onDismiss={() => setActiveReviewModal(null)}
        />
      )}
    </div>
  );
}

export default App;
