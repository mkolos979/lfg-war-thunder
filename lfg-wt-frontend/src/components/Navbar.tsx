import React from "react";
import { UserProfile } from "../types/lfg";

export type ActiveTab = "board" | "my-announcements" | "profile";

interface NavbarProps {
  currentUser: UserProfile | null;
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  onOpenAuth: () => void;
  onOpenCreateModal: () => void;
  onLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentUser,
  activeTab,
  onSelectTab,
  onOpenAuth,
  onOpenCreateModal,
  onLogout,
}) => {
  return (
    <header className="border-b border-[#1f2721] bg-[#0d110e]/95 sticky top-0 z-30">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <button
            onClick={() => onSelectTab("board")}
            className="text-white font-bold text-xl tracking-wide cursor-pointer"
          >
            LFG WT
          </button>

          <nav className="hidden md:flex items-center gap-2">
            <button
              onClick={() => onSelectTab("board")}
              className={`px-3.5 py-1.5 rounded-full text-sm transition cursor-pointer ${
                activeTab === "board"
                  ? "bg-[#212b23] text-white font-medium"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              Tablica ogłoszeń
            </button>

            {currentUser && (
              <>
                <button
                  onClick={() => onSelectTab("my-announcements")}
                  className={`px-3.5 py-1.5 rounded-full text-sm transition cursor-pointer ${
                    activeTab === "my-announcements"
                      ? "bg-[#212b23] text-white font-medium"
                      : "text-zinc-400 hover:text-white"
                  }`}
                >
                  Moje ogłoszenia
                </button>
                <button
                  onClick={() => onSelectTab("profile")}
                  className={`px-3.5 py-1.5 rounded-full text-sm transition cursor-pointer ${
                    activeTab === "profile"
                      ? "bg-[#212b23] text-white font-medium"
                      : "text-zinc-400 hover:text-white"
                  }`}
                >
                  Mój profil
                </button>
              </>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          {currentUser ? (
            <>
              <button
                onClick={onOpenCreateModal}
                className="bg-[#68861c] hover:bg-[#769820] text-white text-sm font-medium px-4 py-1.5 rounded-full transition cursor-pointer"
              >
                + Dodaj ogłoszenie
              </button>
              <div className="hidden sm:flex flex-col items-end text-xs mr-1">
                <span className="text-zinc-200 font-medium">
                  {currentUser.nickname}
                </span>
                <span className="text-zinc-400">
                  Karma: {currentUser.karma.toFixed(1)}
                </span>
              </div>
              <button
                onClick={onLogout}
                className="border border-[#2c362e] hover:border-zinc-500 text-zinc-300 text-sm px-4 py-1.5 rounded-full transition cursor-pointer"
              >
                Wyloguj
              </button>
            </>
          ) : (
            <button
              onClick={onOpenAuth}
              className="bg-[#68861c] hover:bg-[#769820] text-white text-sm font-semibold px-6 py-1.5 rounded-full transition cursor-pointer"
            >
              Login
            </button>
          )}
        </div>
      </div>

      {/* Nawigacja mobilna (RWD) */}
      {currentUser && (
        <div className="flex md:hidden border-t border-[#1f2721] px-4 py-2 gap-2 overflow-x-auto">
          <button
            onClick={() => onSelectTab("board")}
            className={`px-3 py-1 rounded-full text-xs ${
              activeTab === "board"
                ? "bg-[#212b23] text-white"
                : "text-zinc-400"
            }`}
          >
            Tablica
          </button>
          <button
            onClick={() => onSelectTab("my-announcements")}
            className={`px-3 py-1 rounded-full text-xs ${
              activeTab === "my-announcements"
                ? "bg-[#212b23] text-white"
                : "text-zinc-400"
            }`}
          >
            Moje ogłoszenia
          </button>
          <button
            onClick={() => onSelectTab("profile")}
            className={`px-3 py-1 rounded-full text-xs ${
              activeTab === "profile"
                ? "bg-[#212b23] text-white"
                : "text-zinc-400"
            }`}
          >
            Profil
          </button>
        </div>
      )}
    </header>
  );
};
