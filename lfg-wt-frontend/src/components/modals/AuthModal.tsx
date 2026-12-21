import React, { useState } from "react";

interface AuthModalProps {
  onClose: () => void;
  onLogin: (email: string, password: string) => Promise<string | null>;
  onRegister: (
    nickname: string,
    email: string,
    password: string,
  ) => Promise<string | null>;
}

const PASSWORD_RULES = [
  {
    id: "length",
    label: "Co najmniej 8 znaków",
    test: (value: string) => value.length >= 8,
  },
  {
    id: "upper",
    label: "Co najmniej jedna wielka litera (A–Z)",
    test: (value: string) => /[A-Z]/.test(value),
  },
  {
    id: "lower",
    label: "Co najmniej jedna mała litera (a–z)",
    test: (value: string) => /[a-z]/.test(value),
  },
  {
    id: "digit",
    label: "Co najmniej jedna cyfra (0–9)",
    test: (value: string) => /[0-9]/.test(value),
  },
  {
    id: "special",
    label: "Co najmniej jeden znak specjalny (!@#$%^&* itp.)",
    test: (value: string) =>
      /[!@#$%^&*()_\-+=[\]{};':"\\|,.<>/?~`]/.test(value),
  },
];

export const AuthModal: React.FC<AuthModalProps> = ({
  onClose,
  onLogin,
  onRegister,
}) => {
  const [isRegister, setIsRegister] = useState(false);
  const [nickname, setNickname] = useState("");
  const [email, setEmail] = useState("pilot123@wt.pl");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const ruleResults = PASSWORD_RULES.map((rule) => ({
    ...rule,
    passed: rule.test(password),
  }));
  const passedCount = ruleResults.filter((r) => r.passed).length;
  const remainingCount = ruleResults.length - passedCount;
  const isPasswordStrong = remainingCount === 0;

  const strengthBarColor =
    passedCount <= 2
      ? "bg-red-500"
      : passedCount <= 4
        ? "bg-amber-400"
        : "bg-[#8eb528]";

  const strengthLabel =
    password.length === 0
      ? "Wymagania hasła"
      : passedCount <= 2
        ? "Słabe hasło"
        : passedCount <= 4
          ? "Średnie hasło"
          : "Silne hasło";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.includes("@")) {
      setError("Podaj poprawny adres e-mail.");
      return;
    }

    if (isRegister) {
      if (nickname.trim().length < 3) {
        setError("Pseudonim w grze musi mieć minimum 3 znaki.");
        return;
      }
      if (!isPasswordStrong) {
        setError("Hasło nie spełnia wszystkich wymagań bezpieczeństwa.");
        return;
      }
      if (password !== confirmPassword) {
        setError("Podane hasła nie są identyczne.");
        return;
      }
    } else if (!password) {
      setError("Podaj hasło.");
      return;
    }

    setIsSubmitting(true);
    try {
      if (isRegister) {
        const regError = await onRegister(
          nickname.trim(),
          email.trim(),
          password,
        );
        if (regError) setError(regError);
        else onClose();
      } else {
        const loginError = await onLogin(email.trim(), password);
        if (loginError) setError(loginError);
        else onClose();
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-[#161c17] border border-[#28332a] rounded-2xl w-full max-w-md p-6 my-8">
        <div className="flex justify-between items-center mb-5">
          <div className="flex gap-2 bg-[#0d110e] p-1 rounded-full border border-[#242e26]">
            <button
              type="button"
              onClick={() => {
                setIsRegister(false);
                setError(null);
              }}
              className={`px-4 py-1 rounded-full text-xs font-medium transition cursor-pointer ${
                !isRegister ? "bg-[#68861c] text-white" : "text-zinc-400"
              }`}
            >
              Logowanie
            </button>
            <button
              type="button"
              onClick={() => {
                setIsRegister(true);
                setError(null);
              }}
              className={`px-4 py-1 rounded-full text-xs font-medium transition cursor-pointer ${
                isRegister ? "bg-[#68861c] text-white" : "text-zinc-400"
              }`}
            >
              Rejestracja
            </button>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-zinc-400 hover:text-white text-lg cursor-pointer"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegister && (
            <div>
              <label className="block text-xs text-zinc-400 mb-1">
                Pseudonim w grze (Nick WT)
              </label>
              <input
                type="text"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder="np. PolishTanker"
                className="w-full bg-[#0d110e] border border-[#28332a] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#68861c]"
              />
            </div>
          )}

          <div>
            <label className="block text-xs text-zinc-400 mb-1">
              Adres e-mail
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="gracz@domena.pl"
              className="w-full bg-[#0d110e] border border-[#28332a] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#68861c]"
            />
          </div>

          <div>
            <label className="block text-xs text-zinc-400 mb-1">Hasło</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-[#0d110e] border border-[#28332a] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#68861c]"
            />

            {isRegister && (
              <div className="mt-2.5 bg-[#0d110e] border border-[#242e26] rounded-xl p-3 space-y-2.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span
                    className={`font-medium ${
                      password.length === 0
                        ? "text-zinc-400"
                        : isPasswordStrong
                          ? "text-[#9ac42c]"
                          : passedCount <= 2
                            ? "text-red-400"
                            : "text-amber-400"
                    }`}
                  >
                    {strengthLabel}
                  </span>
                  <span className="text-zinc-500">
                    {passedCount}/{ruleResults.length}
                  </span>
                </div>

                <div className="h-1.5 w-full bg-[#1a221c] rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-200 ${strengthBarColor}`}
                    style={{
                      width: `${(passedCount / ruleResults.length) * 100}%`,
                    }}
                  />
                </div>

                <ul className="space-y-1">
                  {ruleResults.map((rule) => (
                    <li
                      key={rule.id}
                      className={`flex items-center gap-2 text-[11px] transition-colors ${
                        rule.passed
                          ? "text-[#9ac42c]"
                          : password.length > 0
                            ? "text-amber-400"
                            : "text-zinc-400"
                      }`}
                    >
                      <span className="w-3 text-center font-bold shrink-0">
                        {rule.passed ? "✓" : "○"}
                      </span>
                      <span>{rule.label}</span>
                    </li>
                  ))}
                </ul>

                {password.length > 0 && !isPasswordStrong && (
                  <p className="text-[11px] text-zinc-400 pt-1 border-t border-[#1d261f]">
                    Pozostało do spełnienia: {remainingCount}{" "}
                    {remainingCount === 1
                      ? "warunek"
                      : remainingCount >= 5
                        ? "warunków"
                        : "warunki"}
                  </p>
                )}
              </div>
            )}
          </div>

          {isRegister && (
            <div>
              <label className="block text-xs text-zinc-400 mb-1">
                Powtórz hasło
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full bg-[#0d110e] border border-[#28332a] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#68861c]"
              />
            </div>
          )}

          {error && (
            <p className="text-xs text-red-400 bg-red-950/40 border border-red-900/60 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting || (isRegister && !isPasswordStrong)}
            className="w-full bg-[#68861c] hover:bg-[#769820] disabled:opacity-50 disabled:hover:bg-[#68861c] disabled:cursor-not-allowed text-white font-medium text-sm py-2.5 rounded-full transition cursor-pointer"
          >
            {isSubmitting
              ? "Przetwarzanie..."
              : isRegister
                ? "Utwórz konto"
                : "Zaloguj się"}
          </button>
        </form>
      </div>
    </div>
  );
};
