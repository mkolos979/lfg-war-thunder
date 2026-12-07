import React, { useEffect, useState } from "react";
import {
  Announcement,
  GameMode,
  Nation,
  PendingSessionReview,
  UserProfile,
} from "./types/lfg";
import { INITIAL_ANNOUNCEMENTS, INITIAL_USERS } from "./data/mockData";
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

const STORAGE_KEYS = {
  USERS: "lfg_wt_users_v2",
  ANNOUNCEMENTS: "lfg_wt_announcements_v2",
  CURRENT_USER: "lfg_wt_current_user_v2",
  PENDING_REVIEWS: "lfg_wt_pending_reviews_v2",
};

export function App() {
  const [users, setUsers] = useState<UserProfile[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.USERS);
    return saved ? JSON.parse(saved) : INITIAL_USERS;
  });

  const [currentUserId, setCurrentUserId] = useState<string | null>(() => {
    return localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
  });

  const [announcements, setAnnouncements] = useState<Announcement[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.ANNOUNCEMENTS);
    return saved ? JSON.parse(saved) : INITIAL_ANNOUNCEMENTS;
  });

  const [pendingReviews, setPendingReviews] = useState<PendingSessionReview[]>(
    () => {
      const saved = localStorage.getItem(STORAGE_KEYS.PENDING_REVIEWS);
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

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEYS.ANNOUNCEMENTS,
      JSON.stringify(announcements),
    );
  }, [announcements]);

  useEffect(() => {
    if (currentUserId) {
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER, currentUserId);
    } else {
      localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    }
  }, [currentUserId]);

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEYS.PENDING_REVIEWS,
      JSON.stringify(pendingReviews),
    );
  }, [pendingReviews]);

  const currentUser = users.find((u) => u.id === currentUserId) || null;
  const userExistingAnnouncement = currentUser
    ? announcements.find((a) => a.authorId === currentUser.id) || null
    : null;
  const userPendingReviews = currentUser
    ? pendingReviews.filter((r) => r.reviewerId === currentUser.id)
    : [];

  // Automatyczne otwarcie ankiety, jeśli zalogowany użytkownik ma oczekującą ocenę po sesji
  useEffect(() => {
    if (currentUser && userPendingReviews.length > 0 && !activeReviewModal) {
      setActiveReviewModal(userPendingReviews[0]);
    }
  }, [currentUserId, pendingReviews.length]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const selectedAnnouncement =
    announcements.find((a) => a.id === selectedAnnouncementId) || null;
  const viewedPlayer = users.find((u) => u.id === viewedPlayerId) || null;

  const handleLogin = (email: string): string | null => {
    const found = users.find(
      (u) => u.email.toLowerCase() === email.toLowerCase(),
    );
    if (!found) return "Nie znaleziono konta o podanym adresie e-mail.";
    setCurrentUserId(found.id);
    showToast(`Zalogowano jako ${found.nickname}`);
    return null;
  };

  const handleRegister = (nickname: string, email: string): string | null => {
    if (users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
      return "Podany adres e-mail jest już zajęty.";
    }
    const newUser: UserProfile = {
      id: `u_${Date.now()}`,
      email,
      nickname,
      discordTag: "",
      languages: ["Polski"],
      hasMicrophone: true,
      karma: 5.0,
      votesCount: 1,
    };
    setUsers((prev) => [...prev, newUser]);
    setCurrentUserId(newUser.id);
    showToast(`Utworzono konto i zalogowano jako ${nickname}`);
    return null;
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

  const handleCreateAnnouncement = (data: {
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

    const created: Announcement = {
      id: `a_${Date.now()}`,
      authorId: currentUser.id,
      authorNickname: currentUser.nickname,
      authorKarma: currentUser.karma,
      authorDiscord: currentUser.discordTag,
      ...data,
      participants: [currentUser.nickname],
      createdAt: "Przed chwilą",
    };
    setAnnouncements((prev) => [created, ...prev]);
    showToast("Opublikowano nowe ogłoszenie LFG!");
  };

  const handleJoinSquad = (announcement: Announcement) => {
    if (!currentUser) {
      setIsAuthOpen(true);
      return;
    }
    setAnnouncements((prev) =>
      prev.map((item) => {
        if (item.id !== announcement.id) return item;
        if (item.participants.includes(currentUser.nickname)) return item;
        if (item.participants.length >= item.maxPlayers) return item;
        return {
          ...item,
          participants: [...item.participants, currentUser.nickname],
        };
      }),
    );
    showToast(`Dołączono do składu: ${announcement.title}`);
  };

  const handleLeaveSquad = (announcementId: string) => {
    if (!currentUser) return;
    setAnnouncements((prev) =>
      prev.map((item) =>
        item.id === announcementId
          ? {
              ...item,
              participants: item.participants.filter(
                (nick) => nick !== currentUser.nickname,
              ),
            }
          : item,
      ),
    );
    showToast("Opuszczono skład.");
  };

  const handleStartDiscordSession = (announcementId: string) => {
    const roomCode = Math.random().toString(36).substring(2, 8);
    const inviteUrl = `https://discord.gg/wt-lfg-${roomCode}`;
    setAnnouncements((prev) =>
      prev.map((item) =>
        item.id === announcementId
          ? { ...item, sessionInviteUrl: inviteUrl }
          : item,
      ),
    );
    showToast("Utworzono pokój głosowy na serwerze Discord!");
  };

  const handleEndDiscordSession = (announcementId: string) => {
    const targetAnn = announcements.find((a) => a.id === announcementId);
    if (!targetAnn) return;

    const participantUsers = targetAnn.participants
      .map((nick) => users.find((u) => u.nickname === nick))
      .filter((u): u is UserProfile => Boolean(u));

    // Zamykamy ogłoszenie po zakończeniu sesji
    setAnnouncements((prev) => prev.filter((a) => a.id !== announcementId));
    setSelectedAnnouncementId(null);

    if (participantUsers.length <= 1) {
      showToast(
        "Sesja została zakończona (brak innych graczy w składzie do oceny).",
      );
      return;
    }

    // Generujemy ankiety oceny dla każdego uczestnika tej sesji
    const generatedReviews: PendingSessionReview[] = participantUsers.map(
      (reviewer) => ({
        id: `rev_${Date.now()}_${reviewer.id}`,
        announcementId: targetAnn.id,
        announcementTitle: targetAnn.title,
        reviewerId: reviewer.id,
        targetUserIds: participantUsers
          .filter((other) => other.id !== reviewer.id)
          .map((other) => other.id),
        createdAt: new Date().toISOString(),
      }),
    );

    setPendingReviews((prev) => [...prev, ...generatedReviews]);

    const myReview = generatedReviews.find(
      (r) => r.reviewerId === currentUser?.id,
    );
    if (myReview) {
      setActiveReviewModal(myReview);
    }
    showToast("Sesja zakończona! Wypełnij krótką ankietę oceny graczy.");
  };

  const handleSubmitSessionReview = (
    reviewId: string,
    ratings: Record<string, number>,
  ) => {
    setUsers((prev) =>
      prev.map((u) => {
        const sessionRating = ratings[u.id];
        if (sessionRating === undefined) return u;
        const nextCount = u.votesCount + 1;
        const weightedKarma =
          (u.karma * u.votesCount + sessionRating) / nextCount;
        const clampedKarma = Math.max(
          1.0,
          Math.min(5.0, Number(weightedKarma.toFixed(1))),
        );
        return { ...u, karma: clampedKarma, votesCount: nextCount };
      }),
    );

    setPendingReviews((prev) => prev.filter((r) => r.id !== reviewId));
    setActiveReviewModal(null);
    showToast("Dziękujemy! Oceny Karmy zostały zaktualizowane.");
  };

  const handleDeleteAnnouncement = (id: string) => {
    setAnnouncements((prev) => prev.filter((item) => item.id !== id));
    showToast("Ogłoszenie zostało usunięte.");
  };

  const handleSaveProfile = (updated: UserProfile) => {
    setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
    setAnnouncements((prev) =>
      prev.map((ann) =>
        ann.authorId === updated.id
          ? {
              ...ann,
              authorNickname: updated.nickname,
              authorDiscord: updated.discordTag,
            }
          : ann,
      ),
    );
    showToast("Zapisano ustawienia profilu.");
  };

  const handleOpenProfileByNickname = (nickname: string) => {
    const target = users.find((u) => u.nickname === nickname);
    if (target) {
      setSelectedAnnouncementId(null);
      setViewedPlayerId(target.id);
    }
  };

  const handleResetDemoData = () => {
    Object.values(STORAGE_KEYS).forEach((key) => localStorage.removeItem(key));
    setUsers(INITIAL_USERS);
    setAnnouncements(INITIAL_ANNOUNCEMENTS);
    setCurrentUserId(null);
    setPendingReviews([]);
    setActiveReviewModal(null);
    setActiveTab("board");
    showToast("Przywrócono początkowe dane demonstracyjne.");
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
          setCurrentUserId(null);
          setActiveReviewModal(null);
          setActiveTab("board");
          showToast("Wylogowano z systemu.");
        }}
      />

      {/* Baner przypominający o oczekującej ankiecie po sesji */}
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
      </main>

      <footer className="border-t border-[#1c241e] py-4 px-4 mt-12">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-zinc-500">
          <span>
            LFG WT — System doboru graczy War Thunder (Praca inżynierska)
          </span>
          <button
            onClick={handleResetDemoData}
            className="text-zinc-400 hover:text-zinc-200 underline cursor-pointer"
          >
            Resetuj dane demo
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
          targets={users.filter((u) =>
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
