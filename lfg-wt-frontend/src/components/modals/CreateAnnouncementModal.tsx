import React, { useState } from "react";
import {
  GAME_MODES,
  GameMode,
  NATIONS,
  Nation,
  WAR_THUNDER_BRS,
} from "../../types/lfg";

interface CreateAnnouncementModalProps {
  onClose: () => void;
  onCreate: (data: {
    title: string;
    mode: GameMode;
    nation: Nation;
    brMin: number;
    brMax: number;
    micRequired: boolean;
    maxPlayers: number;
    description: string;
  }) => void;
}

export const CreateAnnouncementModal: React.FC<
  CreateAnnouncementModalProps
> = ({ onClose, onCreate }) => {
  const [title, setTitle] = useState("");
  const [mode, setMode] = useState<GameMode>("Realistic Battles");
  const [nation, setNation] = useState<Nation>("Niemcy");
  const [brMin, setBrMin] = useState<number>(6.3);
  const [brMax, setBrMax] = useState<number>(6.7);
  const [micRequired, setMicRequired] = useState<boolean>(true);
  const [maxPlayers, setMaxPlayers] = useState<number>(4);
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");

  const handleBrMinChange = (value: number) => {
    setBrMin(value);
    if (brMax < value) {
      setBrMax(value);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 5) {
      setError("Tytuł ogłoszenia musi mieć co najmniej 5 znaków.");
      return;
    }
    if (brMin > brMax) {
      setError("Minimalny BR nie może być wyższy niż maksymalny BR.");
      return;
    }

    onCreate({
      title: title.trim(),
      mode,
      nation,
      brMin,
      brMax,
      micRequired,
      maxPlayers,
      description: description.trim() || "Szukam graczy do wspólnej gry.",
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-4 z-50">
      <div className="bg-[#161c17] border border-[#28332a] rounded-2xl w-full max-w-lg p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-white font-semibold text-lg">
            Nowe ogłoszenie LFG
          </h2>
          <button
            onClick={onClose}
            className="text-zinc-400 hover:text-white text-lg cursor-pointer"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs text-zinc-400 mb-1">
              Tytuł ogłoszenia
            </label>
            <input
              type="text"
              placeholder="np. Szukam składu do RB 6.3-6.7 Niemcy"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-[#0d110e] border border-[#28332a] rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-[#68861c]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-zinc-400 mb-1">
                Tryb gry
              </label>
              <select
                value={mode}
                onChange={(e) => setMode(e.target.value as GameMode)}
                className="w-full bg-[#0d110e] border border-[#28332a] rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-[#68861c]"
              >
                {GAME_MODES.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs text-zinc-400 mb-1">Nacja</label>
              <select
                value={nation}
                onChange={(e) => setNation(e.target.value as Nation)}
                className="w-full bg-[#0d110e] border border-[#28332a] rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-[#68861c]"
              >
                {NATIONS.map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs text-zinc-400 mb-1">BR min</label>
              <select
                value={brMin}
                onChange={(e) => handleBrMinChange(parseFloat(e.target.value))}
                className="w-full bg-[#0d110e] border border-[#28332a] rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-[#68861c]"
              >
                {WAR_THUNDER_BRS.map((br) => (
                  <option key={br} value={br}>
                    {br.toFixed(1)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs text-zinc-400 mb-1">BR max</label>
              <select
                value={brMax}
                onChange={(e) => setBrMax(parseFloat(e.target.value))}
                className="w-full bg-[#0d110e] border border-[#28332a] rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-[#68861c]"
              >
                {WAR_THUNDER_BRS.filter((br) => br >= brMin).map((br) => (
                  <option key={br} value={br}>
                    {br.toFixed(1)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs text-zinc-400 mb-1">
                Maks. graczy
              </label>
              <select
                value={maxPlayers}
                onChange={(e) => setMaxPlayers(Number(e.target.value))}
                className="w-full bg-[#0d110e] border border-[#28332a] rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-[#68861c]"
              >
                <option value={2}>2 graczy</option>
                <option value={3}>3 graczy</option>
                <option value={4}>4 graczy</option>
              </select>
            </div>
          </div>

          <div>
            <label className="flex items-center gap-2 text-sm text-zinc-300 cursor-pointer">
              <input
                type="checkbox"
                checked={micRequired}
                onChange={(e) => setMicRequired(e.target.checked)}
                className="accent-[#68861c] w-4 h-4"
              />
              Wymagany mikrofon do komunikacji
            </label>
          </div>

          <div>
            <label className="block text-xs text-zinc-400 mb-1">
              Opis i wymagania
            </label>
            <textarea
              rows={3}
              placeholder="Opisz taktykę, pojazdy lub preferowany styl gry..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-[#0d110e] border border-[#28332a] rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-[#68861c]"
            />
          </div>

          {error && <p className="text-xs text-red-400">{error}</p>}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="bg-[#212b23] hover:bg-[#2a372c] text-zinc-300 text-xs font-medium px-4 py-2 rounded-full cursor-pointer"
            >
              Anuluj
            </button>
            <button
              type="submit"
              className="bg-[#68861c] hover:bg-[#769820] text-white text-xs font-medium px-5 py-2 rounded-full cursor-pointer"
            >
              Opublikuj ogłoszenie
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
