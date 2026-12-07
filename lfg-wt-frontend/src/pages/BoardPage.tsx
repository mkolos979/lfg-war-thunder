import React, { useMemo, useState } from "react";
import { Announcement, FilterCriteria } from "../types/lfg";
import { FilterBar } from "../components/FilterBar";
import { AnnouncementCard } from "../components/AnnouncementCard";

interface BoardPageProps {
  announcements: Announcement[];
  currentUserNickname?: string;
  onJoin: (announcement: Announcement) => void;
  onOpenDetails: (announcement: Announcement) => void;
  onOpenAuthorProfile: (authorId: string) => void;
}

const INITIAL_FILTERS: FilterCriteria = {
  mode: "",
  nation: "",
  brMin: "",
  brMax: "",
  micOnly: false,
};

export const BoardPage: React.FC<BoardPageProps> = ({
  announcements,
  currentUserNickname,
  onJoin,
  onOpenDetails,
  onOpenAuthorProfile,
}) => {
  const [filters, setFilters] = useState<FilterCriteria>(INITIAL_FILTERS);

  const filteredAnnouncements = useMemo(() => {
    return announcements.filter((item) => {
      if (filters.mode && item.mode !== filters.mode) return false;
      if (filters.nation && item.nation !== filters.nation) return false;
      if (filters.micOnly && !item.micRequired) return false;

      if (filters.brMin !== "") {
        const min = parseFloat(filters.brMin);
        if (!isNaN(min) && item.brMax < min) return false;
      }
      if (filters.brMax !== "") {
        const max = parseFloat(filters.brMax);
        if (!isNaN(max) && item.brMin > max) return false;
      }

      return true;
    });
  }, [announcements, filters]);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Tablica ogłoszeń LFG</h1>
        <p className="text-sm text-zinc-400 mt-1">
          Znajdź skład do wspólnej gry w War Thunder według trybu, nacji oraz
          Battle Ratingu.
        </p>
      </div>

      <FilterBar
        filters={filters}
        onChange={setFilters}
        onReset={() => setFilters(INITIAL_FILTERS)}
      />

      {filteredAnnouncements.length === 0 ? (
        <div className="bg-[#161c17] border border-[#242e26] rounded-2xl p-10 text-center">
          <p className="text-zinc-300 font-medium">
            Brak ogłoszeń spełniających wybrane kryteria.
          </p>
          <p className="text-xs text-zinc-500 mt-1">
            Spróbuj rozszerzyć zakres Battle Ratingu lub wyczyścić filtry.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredAnnouncements.map((ann) => (
            <AnnouncementCard
              key={ann.id}
              announcement={ann}
              currentUserNickname={currentUserNickname}
              onJoin={onJoin}
              onOpenDetails={onOpenDetails}
              onOpenAuthorProfile={onOpenAuthorProfile}
            />
          ))}
        </div>
      )}
    </div>
  );
};
