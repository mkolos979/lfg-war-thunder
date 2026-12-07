import React, { useState } from "react";
import { UserProfile } from "../types/lfg";

interface ProfilePageProps {
  user: UserProfile;
  onSave: (updated: UserProfile) => void;
}

const AVAILABLE_LANGUAGES = ["Polski", "Angielski", "Ukraiński", "Niemiecki"];

export const ProfilePage: React.FC<ProfilePageProps> = ({ user, onSave }) => {
  const [nickname, setNickname] = useState(user.nickname);
  const [discordTag, setDiscordTag] = useState(user.discordTag || "");
  const [languages, setLanguages] = useState<string[]>(user.languages);
  const [hasMicrophone, setHasMicrophone] = useState(user.hasMicrophone);
  const [savedNotice, setSavedNotice] = useState(false);

  const toggleLanguage = (lang: string) => {
    setLanguages((prev) =>
      prev.includes(lang)
        ? prev.filter((item) => item !== lang)
        : [...prev, lang],
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (nickname.trim().length < 3) return;

    onSave({
      ...user,
      nickname: nickname.trim(),
      discordTag: discordTag.trim(),
      languages,
      hasMicrophone,
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Podgląd profilu */}
      <div className="bg-[#161c17] border border-[#242e26] rounded-2xl p-6 h-fit">
        <div className="flex items-center gap-4 mb-5">
          <div className="w-14 h-14 rounded-full bg-zinc-300 flex items-center justify-center text-zinc-900 font-bold text-lg">
            {nickname.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <h2 className="text-white font-semibold text-lg">{nickname}</h2>
            <p className="text-xs text-zinc-400">{user.email}</p>
          </div>
        </div>

        <div className="bg-[#0d110e] border border-[#242e26] rounded-xl p-4 space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-zinc-400">Karma:</span>
            <span className="text-[#8eb528] font-semibold">
              {user.karma.toFixed(1)} ({user.votesCount} ocen)
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-zinc-400">Discord:</span>
            <span className="text-zinc-200">
              {discordTag || "Nie podłączono"}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-zinc-400">Mikrofon:</span>
            <span className="text-zinc-200">
              {hasMicrophone ? "Tak" : "Nie"}
            </span>
          </div>
        </div>
      </div>

      {/* Formularz edycji danych gracza */}
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-2 bg-[#161c17] border border-[#242e26] rounded-2xl p-6 space-y-5"
      >
        <h3 className="text-white font-semibold text-lg">
          Ustawienia profilu gracza
        </h3>

        <div>
          <label className="block text-xs text-zinc-400 mb-1">
            Pseudonim w grze (Nick WT)
          </label>
          <input
            type="text"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            className="w-full bg-[#0d110e] border border-[#28332a] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#68861c]"
          />
        </div>

        <div>
          <label className="block text-xs text-zinc-400 mb-1">
            Identyfikator Discord (ułatwia kontakt po dołączeniu do składu)
          </label>
          <input
            type="text"
            placeholder="np. twojnick#1234"
            value={discordTag}
            onChange={(e) => setDiscordTag(e.target.value)}
            className="w-full bg-[#0d110e] border border-[#28332a] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#68861c]"
          />
        </div>

        <div>
          <label className="block text-xs text-zinc-400 mb-2">
            Preferowane języki komunikacji
          </label>
          <div className="flex flex-wrap gap-2">
            {AVAILABLE_LANGUAGES.map((lang) => {
              const active = languages.includes(lang);
              return (
                <button
                  type="button"
                  key={lang}
                  onClick={() => toggleLanguage(lang)}
                  className={`px-3.5 py-1.5 rounded-full text-xs transition cursor-pointer ${
                    active
                      ? "bg-[#68861c] text-white"
                      : "bg-[#0d110e] border border-[#28332a] text-zinc-400"
                  }`}
                >
                  {lang}
                </button>
              );
            })}
          </div>
        </div>

        <label className="flex items-center gap-2 text-sm text-zinc-300 cursor-pointer">
          <input
            type="checkbox"
            checked={hasMicrophone}
            onChange={(e) => setHasMicrophone(e.target.checked)}
            className="accent-[#68861c] w-4 h-4"
          />
          Posiadam sprawny mikrofon
        </label>

        <div className="flex items-center gap-4 pt-2">
          <button
            type="submit"
            className="bg-[#68861c] hover:bg-[#769820] text-white font-medium text-sm px-6 py-2 rounded-full transition cursor-pointer"
          >
            Zapisz zmiany
          </button>
          {savedNotice && (
            <span className="text-xs text-[#8eb528]">
              Zapisano zmiany profilu.
            </span>
          )}
        </div>
      </form>
    </div>
  );
};
