import React from "react";
import {
  FilterCriteria,
  GAME_MODES,
  NATIONS,
  WAR_THUNDER_BRS,
} from "../types/lfg";

interface FilterBarProps {
  filters: FilterCriteria;
  onChange: (filters: FilterCriteria) => void;
  onReset: () => void;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  filters,
  onChange,
  onReset,
}) => {
  return (
    <div className="bg-[#161c17] border border-[#242e26] rounded-2xl p-4 mb-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end">
        <div>
          <label className="block text-xs text-zinc-400 mb-1.5">Tryb gry</label>
          <select
            value={filters.mode}
            onChange={(e) => onChange({ ...filters, mode: e.target.value })}
            className="w-full bg-[#0d110e] border border-[#28332a] rounded-xl px-3 py-2 text-sm text-zinc-100 focus:outline-none focus:border-[#68861c]"
          >
            <option value="">Wszystkie tryby</option>
            {GAME_MODES.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs text-zinc-400 mb-1.5">Nacja</label>
          <select
            value={filters.nation}
            onChange={(e) => onChange({ ...filters, nation: e.target.value })}
            className="w-full bg-[#0d110e] border border-[#28332a] rounded-xl px-3 py-2 text-sm text-zinc-100 focus:outline-none focus:border-[#68861c]"
          >
            <option value="">Wszystkie nacje</option>
            {NATIONS.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs text-zinc-400 mb-1.5">BR od</label>
          <select
            value={filters.brMin}
            onChange={(e) => onChange({ ...filters, brMin: e.target.value })}
            className="w-full bg-[#0d110e] border border-[#28332a] rounded-xl px-3 py-2 text-sm text-zinc-100 focus:outline-none focus:border-[#68861c]"
          >
            <option value="">Dowolny</option>
            {WAR_THUNDER_BRS.map((br) => (
              <option key={br} value={br.toFixed(1)}>
                {br.toFixed(1)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs text-zinc-400 mb-1.5">BR do</label>
          <select
            value={filters.brMax}
            onChange={(e) => onChange({ ...filters, brMax: e.target.value })}
            className="w-full bg-[#0d110e] border border-[#28332a] rounded-xl px-3 py-2 text-sm text-zinc-100 focus:outline-none focus:border-[#68861c]"
          >
            <option value="">Dowolny</option>
            {WAR_THUNDER_BRS.map((br) => (
              <option key={br} value={br.toFixed(1)}>
                {br.toFixed(1)}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center h-[38px]">
          <label className="flex items-center gap-2 text-sm text-zinc-300 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={filters.micOnly}
              onChange={(e) =>
                onChange({ ...filters, micOnly: e.target.checked })
              }
              className="accent-[#68861c] w-4 h-4 rounded"
            />
            Tylko z mikrofonem
          </label>
        </div>

        <div>
          <button
            onClick={onReset}
            className="w-full bg-[#212b23] hover:bg-[#2a372c] text-zinc-200 text-xs font-medium py-2.5 px-4 rounded-xl transition cursor-pointer"
          >
            Wyczyść filtry
          </button>
        </div>
      </div>
    </div>
  );
};
