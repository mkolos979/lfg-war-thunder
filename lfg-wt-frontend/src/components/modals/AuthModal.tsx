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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.includes("@")) {
      setError("Podaj poprawny adres e-mail.");
      return;
    }
    if (password.length < 6) {
      setError("Hasło musi składać się z co najmniej 6 znaków.");
      return;
    }

    setIsSubmitting(true);
    try {
      if (isRegister) {
        if (nickname.trim().length < 3) {
          setError("Pseudonim w grze musi mieć minimum 3 znaki.");
          return;
        }
        if (password !== confirmPassword) {
          setError("Podane hasła nie są identyczne.");
          return;
        }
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
    <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-4 z-50">
      <div className="bg-[#161c17] border border-[#28332a] rounded-2xl w-full max-w-md p-6">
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
            disabled={isSubmitting}
            className="w-full bg-[#68861c] hover:bg-[#769820] disabled:opacity-50 text-white font-medium text-sm py-2.5 rounded-full transition cursor-pointer"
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
