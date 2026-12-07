import React from "react";
import { Announcement, UserProfile } from "../types/lfg";
import { AnnouncementCard } from "../components/AnnouncementCard";

interface MyAnnouncementsPageProps {
  currentUser: UserProfile;
  announcements: Announcement[];
  onDelete: (id: string) => void;
  onOpenDetails: (announcement: Announcement) => void;
  onOpenAuthorProfile: (authorId: string) => void;
}

export const MyAnnouncementsPage: React.FC<MyAnnouncementsPageProps> = ({
  currentUser,
  announcements,
  onDelete,
  onOpenDetails,
  onOpenAuthorProfile,
}) => {
  const createdByMe = announcements.filter(
    (a) => a.authorId === currentUser.id,
  );
  const joinedSquads = announcements.filter(
    (a) =>
      a.authorId !== currentUser.id &&
      a.participants.includes(currentUser.nickname),
  );

  return (
    <div className="space-y-8">
      <section>
        <h2 className="text-lg font-semibold text-white mb-4">
          Utworzone przeze mnie ({createdByMe.length})
        </h2>
        {createdByMe.length === 0 ? (
          <p className="text-sm text-zinc-400 bg-[#161c17] border border-[#242e26] rounded-2xl p-6">
            Nie utworzyłeś jeszcze żadnego ogłoszenia.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {createdByMe.map((ann) => (
              <AnnouncementCard
                key={ann.id}
                announcement={ann}
                currentUserNickname={currentUser.nickname}
                onJoin={() => {}}
                onOpenDetails={onOpenDetails}
                onOpenAuthorProfile={onOpenAuthorProfile}
                onDelete={onDelete}
              />
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="text-lg font-semibold text-white mb-4">
          Dołączone składy ({joinedSquads.length})
        </h2>
        {joinedSquads.length === 0 ? (
          <p className="text-sm text-zinc-400 bg-[#161c17] border border-[#242e26] rounded-2xl p-6">
            Nie dołączyłeś jeszcze do żadnego składu.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {joinedSquads.map((ann) => (
              <AnnouncementCard
                key={ann.id}
                announcement={ann}
                currentUserNickname={currentUser.nickname}
                onJoin={() => {}}
                onOpenDetails={onOpenDetails}
                onOpenAuthorProfile={onOpenAuthorProfile}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
